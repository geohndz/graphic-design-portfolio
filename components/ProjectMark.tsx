import Image from "next/image";
import type { Project } from "@/lib/projects";
import { findCategory } from "@/lib/projects";
import { PlaceholderCutout } from "./PlaceholderCutout";

/** Shared mat-style cutout + label pill (desktop cards and mobile stack). */
export function ProjectMark({ project }: { project: Project }) {
  const category = findCategory(project.category);
  const Icon = category?.icon;

  return (
    <div
      className="flex flex-col items-center"
      style={{ width: project.cutoutSize.w }}
    >
      <div
        className="relative"
        style={{ width: project.cutoutSize.w, height: project.cutoutSize.h }}
      >
        {project.cutout ? (
          <Image
            src={project.cutout}
            alt={project.title}
            width={project.cutoutSize.w}
            height={project.cutoutSize.h}
            priority={false}
            draggable={false}
            className="cutout-shadow object-contain"
          />
        ) : (
          <PlaceholderCutout
            width={project.cutoutSize.w}
            height={project.cutoutSize.h}
            label={project.title}
          />
        )}
      </div>

      <div
        className="-mt-3 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-medium text-zinc-800 shadow-[var(--shadow-pill)] backdrop-blur"
        style={
          category
            ? {
                boxShadow: `var(--shadow-pill), inset 0 0 0 1px color-mix(in srgb, ${category.accent} 35%, transparent)`,
              }
            : undefined
        }
      >
        {Icon ? (
          <span
            className="grid h-5 w-5 place-items-center rounded-full"
            style={{
              backgroundColor: category
                ? `color-mix(in srgb, ${category.accent} 18%, white)`
                : undefined,
              color: category?.accent ?? undefined,
            }}
          >
            <Icon size={12} />
          </span>
        ) : null}
        <span className="whitespace-nowrap">{project.title}</span>
      </div>
    </div>
  );
}
