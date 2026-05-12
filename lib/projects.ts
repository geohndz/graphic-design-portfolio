/**
 * Site config (bio, categories, types) lives here.
 *
 * **Projects** are loaded from disk: for each `public/projects/<slug>/` folder,
 * add `project.json` (see `schemas/project.schema.json`) plus optional
 * `thumbnail.png` and numbered gallery files (`1.jpg`, `2.png`, …).
 * Run `npm run sync-projects` after changing folders (also runs before dev/build).
 */

import type { ComponentType, SVGProps } from "react";
import {
  Layers,
  Book,
  Application,
  Box,
  Pen,
  Email,
  LogoLinkedin,
  LogoInstagram,
  LogoGithub,
} from "@carbon/icons-react";
import { projectsFromFolders } from "./projects.generated";

export type CarbonIcon = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;

export type Category = {
  id: string;
  label: string;
  icon: CarbonIcon;
  /** Hex fill accent (e.g. `#ea580c`) for chips, filters, and icons. */
  accent: string;
};

export const categories: Category[] = [
  { id: "branding", label: "Branding", icon: Layers as CarbonIcon, accent: "#ea580c" },
  { id: "editorial", label: "Editorial", icon: Book as CarbonIcon, accent: "#be123c" },
  { id: "digital", label: "Digital", icon: Application as CarbonIcon, accent: "#0284c7" },
  { id: "packaging", label: "Packaging", icon: Box as CarbonIcon, accent: "#15803d" },
  { id: "illustration", label: "Illustration", icon: Pen as CarbonIcon, accent: "#7c3aed" },
];

export type CaseStudySection = {
  heading?: string;
  body: string; // markdown
};

export type CaseStudy = {
  role: string;
  tools: string[];
  intro: string;
  sections: CaseStudySection[];
};

export type Project = {
  slug: string;
  title: string;
  year: number;
  category: Category["id"];
  /** Path to a transparent PNG cutout. If omitted, a gray placeholder renders. */
  cutout?: string;
  /** Intrinsic display size of the cutout on the mat (in CSS px). */
  cutoutSize: { w: number; h: number };
  /** Case study gallery images (rectangular, full-bleed). */
  gallery: string[];
  /** Optional click-to-flip booklet pages sourced from `booklet/` folder. */
  booklet?: {
    pages: Array<{ src: string; width: number; height: number }>;
  };
  /** Where the card sits by default on the mat (centered coordinate space). */
  defaultPosition: { x: number; y: number; rotate: number };
  caseStudy: CaseStudy;
};

export const projects: Project[] = projectsFromFolders;

export type ContactLink = {
  label: string;
  href: string;
  icon: CarbonIcon;
};

export const bio = {
  name: "Your Name",
  blurb:
    "Graphic designer working across identity, editorial, and packaging. Based wherever the cutting mat is.",
  links: [
    { label: "Email", href: "mailto:hello@example.com", icon: Email as CarbonIcon },
    { label: "LinkedIn", href: "https://linkedin.com/in/you", icon: LogoLinkedin as CarbonIcon },
    { label: "Instagram", href: "https://instagram.com/you", icon: LogoInstagram as CarbonIcon },
    { label: "GitHub", href: "https://github.com/you", icon: LogoGithub as CarbonIcon },
  ] satisfies ContactLink[],
  bioPosition: { x: -540, y: 60, rotate: -2 },
  resumePosition: { x: 540, y: 0, rotate: 3 },
} as const;

export function findProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function findCategory(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}
