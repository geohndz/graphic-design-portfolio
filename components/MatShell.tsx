"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import { Reset } from "@carbon/icons-react";
import { CuttingMat } from "./CuttingMat";
import { ProjectCard } from "./ProjectCard";
import { BioCard } from "./BioCard";
import { ResumeCard } from "./ResumeCard";
import { CategoryToolbar } from "./CategoryToolbar";
import { GalleryStack } from "./GalleryStack";
import { BookletViewer } from "./BookletViewer";
import { bio, findCategory, findProject, projects } from "@/lib/projects";
import { getPosition, useCardLayout } from "@/lib/useCardLayout";

type Props = {
  /** Slot populated by `app/projects/[slug]/page.tsx` when a case study is open. */
  children: ReactNode;
};

/**
 * Top-level layout. The mat and the case-study panel live side-by-side. The
 * panel animates between width 0 and 25%, which lets the mat (using flex-1)
 * naturally fill the remaining width without needing its own width animation.
 */
export function MatShell({ children }: Props) {
  const pathname = usePathname() ?? "/";
  const slugMatch = pathname.match(/^\/projects\/([^/?#]+)/);
  const activeSlug = slugMatch?.[1];
  const activeProject = activeSlug ? findProject(activeSlug) : undefined;
  const isCaseStudy = Boolean(activeProject);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [hoveredProjectSlug, setHoveredProjectSlug] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { layout, setPosition, reset } = useCardLayout();
  const hasProjectHover = hoveredProjectSlug != null;

  const selectedProjects = activeCategory
    ? projects.filter((project) => project.category === activeCategory)
    : projects;
  const selectedIndexBySlug = new Map(
    selectedProjects.map((project, index) => [project.slug, index]),
  );

  const getDesktopFilterPosition = (
    project: (typeof projects)[number],
    basePosition: { x: number; y: number; rotate: number },
  ) => {
    if (!activeCategory) return basePosition;

    const isSelected = project.category === activeCategory;
    if (isSelected) {
      const selectedCount = selectedProjects.length;
      const index = selectedIndexBySlug.get(project.slug) ?? 0;
      const cols = Math.min(3, selectedCount);
      const row = Math.floor(index / cols);
      const col = index % cols;
      const spacingX = 290;
      const spacingY = 210;
      const startX = -((Math.min(cols, selectedCount) - 1) * spacingX) / 2;

      return {
        ...basePosition,
        x: startX + col * spacingX,
        y: -90 + row * spacingY,
        rotate: 0,
      };
    }

    const side = basePosition.x < 0 ? -1 : 1;
    const laneY = Math.max(-230, Math.min(230, basePosition.y * 0.6));
    return {
      ...basePosition,
      x: side * 980 + (Math.abs(basePosition.y) % 120),
      y: laneY,
      rotate: side < 0 ? -8 : 8,
    };
  };

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const visibleProjects = projects.filter((project) => {
    if (activeCategory == null) return true;
    return project.category === activeCategory;
  });

  if (isMobileViewport) {
    if (isCaseStudy && activeProject) {
      return (
        <div className="fixed inset-0 overflow-y-auto overflow-x-hidden bg-mat-edge">
          <div className="relative min-h-full mat-surface">
            <div className="relative bg-white">{children}</div>
            <div className="border-t border-zinc-200 bg-mat-edge px-4 py-6">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/80">
                Project Gallery
              </h2>
              {activeProject.booklet?.pages?.length ? (
                <BookletViewer
                  pages={activeProject.booklet.pages}
                  title={activeProject.title}
                  compact
                />
              ) : (
                <div className="space-y-4">
                  {activeProject.gallery.map((src, i) => (
                    <div
                      key={`${activeProject.slug}-mobile-gallery-${i}`}
                      className="overflow-hidden rounded-md ring-1 ring-white/15"
                      style={{ aspectRatio: "16 / 10" }}
                    >
                      <Image
                        src={src}
                        alt={`${activeProject.title} — image ${i + 1}`}
                        width={1200}
                        height={750}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 overflow-y-auto overflow-x-hidden bg-mat-edge">
        <div className="min-h-full mat-surface">
        <div className="sticky top-0 z-20 border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur">
          <CategoryToolbar active={activeCategory} onSelect={setActiveCategory} />
        </div>
        <div className="px-4 py-5">
          <div className="space-y-4">
            {visibleProjects.map((project) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="block rounded-xl bg-white p-4 shadow-[var(--shadow-pill)] ring-1 ring-black/5"
                aria-label={`Open case study: ${project.title}`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                    {project.cutout ? (
                      <Image
                        src={project.cutout}
                        alt={project.title}
                        width={project.cutoutSize.w}
                        height={project.cutoutSize.h}
                        className="h-full w-full object-contain p-2"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-zinc-500">
                        No image
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-zinc-900">
                      {project.title}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-zinc-500">
                      {findCategory(project.category)?.label ?? "Project"}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
        </div>
      </div>
    );
  }

  return (
    <MotionConfig transition={{ type: "spring", stiffness: 220, damping: 30 }}>
      <div className="fixed inset-0 flex">
        <motion.aside
          className="relative h-full shrink-0 overflow-hidden bg-white"
          initial={false}
          animate={{ width: isCaseStudy ? "34%" : "0%" }}
        >
          {/* Children (the case study writeup) only render when active so we
              don't keep stale content sitting under the collapsed panel. */}
          {isCaseStudy ? (
            <div className="absolute inset-0">{children}</div>
          ) : null}
        </motion.aside>

        <div className="relative h-full flex-1">
          <CuttingMat pannable={!isCaseStudy}>
            {!isCaseStudy &&
              projects.map((project) => {
                const basePosition = getPosition(
                  layout,
                  project.slug,
                  project.defaultPosition,
                );
                const filteredPosition = getDesktopFilterPosition(project, basePosition);
                return (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    hidden={false}
                    blurred={hasProjectHover && hoveredProjectSlug !== project.slug}
                    onHoverChange={(hovered) =>
                      setHoveredProjectSlug(hovered ? project.slug : null)
                    }
                    position={filteredPosition}
                    onPositionChange={(next) => setPosition(project.slug, next)}
                  />
                );
              })}

            {!isCaseStudy && activeCategory == null && (
              <>
                <BioCard
                  blurred={hasProjectHover}
                  position={getPosition(layout, "__bio", bio.bioPosition)}
                  onPositionChange={(next) => setPosition("__bio", next)}
                />
                <ResumeCard
                  blurred={hasProjectHover}
                  position={getPosition(layout, "__resume", bio.resumePosition)}
                  onPositionChange={(next) => setPosition("__resume", next)}
                />
              </>
            )}
          </CuttingMat>

          {isCaseStudy && activeProject
            ? activeProject.booklet?.pages?.length
              ? (
                <BookletViewer pages={activeProject.booklet.pages} title={activeProject.title} />
                )
              : (
                <GalleryStack project={activeProject} />
                )
            : null}

          {!isCaseStudy && (
            <>
              <CategoryToolbar active={activeCategory} onSelect={setActiveCategory} />
              <button
                type="button"
                onClick={reset}
                className="absolute top-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-700 shadow-[var(--shadow-pill)] ring-1 ring-black/5 transition-colors hover:bg-white"
                title="Reset card layout"
              >
                <Reset size={14} />
                Reset
              </button>
            </>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
