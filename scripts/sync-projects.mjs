/**
 * Scans public/projects/<slug>/ for project.json + numbered gallery images,
 * then writes lib/projects.generated.ts for type-safe imports.
 *
 * Convention:
 * - public/projects/<slug>/project.json   — metadata (see schemas/project.schema.json)
 * - public/projects/<slug>/<thumbnail>    — mat thumbnail/cutout (filename from JSON, default thumbnail.png)
 * - public/projects/<slug>/<n>.<ext>      — gallery frames in numeric order (1.png, 2.jpg, …)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { imageSize } from "image-size";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const PROJECTS_DIR = path.join(ROOT, "public", "projects");
const OUT_FILE = path.join(ROOT, "lib", "projects.generated.ts");

const NUMERIC_IMAGE_RE = /^(\d+)\.(png|jpe?g|webp|gif)$/i;
const IMAGE_FILE_RE = /\.(png|jpe?g|webp|gif)$/i;
const MAX_CUTOUT_SIDE = 260;
const FALLBACK_CUTOUT_SIZE = { w: 220, h: 260 };

function listSlugs() {
  if (!fs.existsSync(PROJECTS_DIR)) return [];
  return fs
    .readdirSync(PROJECTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));
}

function readGalleryPaths(slug, dirAbs) {
  const names = fs.readdirSync(dirAbs);
  const numbered = [];
  for (const name of names) {
    const m = name.match(NUMERIC_IMAGE_RE);
    if (!m) continue;
    numbered.push({ name, n: Number.parseInt(m[1], 10) });
  }
  numbered.sort((a, b) => a.n - b.n || a.name.localeCompare(b.name));
  return numbered.map(({ name }) => `/projects/${slug}/${name}`);
}

function readBookletPages(slug, dirAbs) {
  const bookletDirAbs = path.join(dirAbs, "booklet");
  if (!fs.existsSync(bookletDirAbs)) return [];

  const pageFiles = fs
    .readdirSync(bookletDirAbs)
    .filter((name) => IMAGE_FILE_RE.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

  const pages = [];
  for (const fileName of pageFiles) {
    const abs = path.join(bookletDirAbs, fileName);
    try {
      const dimensions = imageSize(fs.readFileSync(abs));
      if (!dimensions.width || !dimensions.height) continue;
      pages.push({
        src: `/projects/${slug}/booklet/${fileName}`,
        width: dimensions.width,
        height: dimensions.height,
      });
    } catch (err) {
      console.warn(
        `[sync-projects] could not read booklet image "${abs}": ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }

  return pages;
}

function safeJsonParse(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in ${filePath}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

function isValidCutoutSize(value) {
  return Boolean(
    value &&
      typeof value === "object" &&
      typeof value.w === "number" &&
      Number.isFinite(value.w) &&
      value.w > 0 &&
      typeof value.h === "number" &&
      Number.isFinite(value.h) &&
      value.h > 0,
  );
}

function deriveCutoutSize(meta, thumbAbs) {
  // Keep manual override available for edge cases.
  if (isValidCutoutSize(meta.cutoutSize)) {
    return { w: meta.cutoutSize.w, h: meta.cutoutSize.h };
  }

  if (thumbAbs && fs.existsSync(thumbAbs)) {
    try {
      const dimensions = imageSize(fs.readFileSync(thumbAbs));
      if (dimensions.width && dimensions.height) {
        const longestSide = Math.max(dimensions.width, dimensions.height);
        const scale = longestSide > MAX_CUTOUT_SIDE ? MAX_CUTOUT_SIDE / longestSide : 1;
        return {
          w: Math.max(1, Math.round(dimensions.width * scale)),
          h: Math.max(1, Math.round(dimensions.height * scale)),
        };
      }
    } catch (err) {
      console.warn(
        `[sync-projects] could not read thumbnail size for "${thumbAbs}": ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }

  return FALLBACK_CUTOUT_SIZE;
}

function main() {
  const slugs = listSlugs();
  const rows = [];

  for (const slug of slugs) {
    const dirAbs = path.join(PROJECTS_DIR, slug);
    const metaPath = path.join(dirAbs, "project.json");
    if (!fs.existsSync(metaPath)) {
      console.warn(`[sync-projects] skip "${slug}": missing project.json`);
      continue;
    }

    const meta = safeJsonParse(metaPath);
    const thumbnailName =
      typeof meta.thumbnail === "string" && meta.thumbnail.length > 0
        ? meta.thumbnail
        : "thumbnail.png";
    const thumbAbs = path.join(dirAbs, thumbnailName);
    const cutout = fs.existsSync(thumbAbs) ? `/projects/${slug}/${thumbnailName}` : undefined;
    const cutoutSize = deriveCutoutSize(meta, fs.existsSync(thumbAbs) ? thumbAbs : null);

    const gallery = readGalleryPaths(slug, dirAbs);
    const bookletPages = readBookletPages(slug, dirAbs);

    rows.push({
      order: typeof meta.order === "number" ? meta.order : 1000,
      project: {
        slug,
        title: meta.title,
        year: meta.year,
        category: meta.category,
        ...(cutout ? { cutout } : {}),
        cutoutSize,
        gallery,
        ...(bookletPages.length > 0 ? { booklet: { pages: bookletPages } } : {}),
        defaultPosition: meta.defaultPosition,
        caseStudy: meta.caseStudy,
      },
    });
  }

  rows.sort((a, b) => a.order - b.order || a.project.slug.localeCompare(b.project.slug));
  const projects = rows.map((r) => r.project);

  const banner =
    "// AUTO-GENERATED by scripts/sync-projects.mjs — do not edit by hand.\n" +
    '// Run: npm run sync-projects (also runs before dev/build)\n' +
    'import type { Project } from "./projects";\n\n';

  const json = JSON.stringify(projects, null, 2);
  const body = `export const projectsFromFolders: Project[] = ${json};\n`;

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, banner + body, "utf8");

  console.log(
    `[sync-projects] wrote ${projects.length} project(s) → lib/projects.generated.ts`,
  );
}

main();
