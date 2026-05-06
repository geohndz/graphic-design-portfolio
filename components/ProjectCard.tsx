"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import type { Project } from "@/lib/projects";
import { findCategory } from "@/lib/projects";
import { PlaceholderCutout } from "./PlaceholderCutout";
import type { CardPosition } from "@/lib/useCardLayout";

type Props = {
  project: Project;
  position: CardPosition;
  hidden?: boolean;
  blurred?: boolean;
  onHoverChange?: (hovered: boolean) => void;
  onPositionChange: (next: CardPosition) => void;
};

export function ProjectCard({
  project,
  position,
  hidden,
  blurred,
  onHoverChange,
  onPositionChange,
}: Props) {
  const prefersReducedMotion = useReducedMotion();
  const x = useMotionValue(position.x);
  const y = useMotionValue(position.y);
  const dragExceededThreshold = useRef(false);
  const [isHovered, setIsHovered] = useState(false);
  const category = findCategory(project.category);
  const Icon = category?.icon;
  const href = `/projects/${project.slug}`;

  useEffect(() => {
    const controlsX = animate(x, position.x, {
      type: "spring",
      stiffness: 320,
      damping: 34,
    });
    const controlsY = animate(y, position.y, {
      type: "spring",
      stiffness: 320,
      damping: 34,
    });
    return () => {
      controlsX.stop();
      controlsY.stop();
    };
  }, [position.x, position.y, x, y]);

  return (
    <motion.div
      className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none transition-[filter] duration-200 ${
        blurred ? "mat-defocus" : ""
      }`}
      style={{ x, y, touchAction: "none" }}
      drag={!hidden}
      dragMomentum={false}
      dragElastic={0}
      whileDrag={{ scale: 1.04, zIndex: 50 }}
      animate={{
        opacity: hidden ? 0 : 1,
        scale:
          hidden ? 0.85 : isHovered && !prefersReducedMotion ? 1.12 : 1,
        rotate:
          isHovered && !prefersReducedMotion ? 0 : position.rotate,
        pointerEvents: hidden ? "none" : "auto",
      }}
      transition={{ type: "spring", stiffness: 280, damping: 28 }}
      onHoverStart={() => {
        setIsHovered(true);
        onHoverChange?.(true);
      }}
      onHoverEnd={() => {
        setIsHovered(false);
        onHoverChange?.(false);
      }}
      onPointerDown={(event) => {
        dragExceededThreshold.current = false;
        // Don't let the mat's drag gesture steal pointer events from cards.
        event.stopPropagation();
      }}
      onDrag={(_, info) => {
        if (Math.hypot(info.offset.x, info.offset.y) > 10) {
          dragExceededThreshold.current = true;
        }
      }}
      onDragEnd={() =>
        onPositionChange({ x: x.get(), y: y.get(), rotate: position.rotate })
      }
    >
      <Link
        href={href}
        prefetch
        aria-label={`Open case study: ${project.title}`}
        tabIndex={hidden ? -1 : 0}
        className="inline-block focus-visible:outline-none"
        onFocus={() => {
          setIsHovered(true);
          onHoverChange?.(true);
        }}
        onBlur={() => {
          setIsHovered(false);
          onHoverChange?.(false);
        }}
        onClick={(event) => {
          if (hidden || dragExceededThreshold.current) {
            event.preventDefault();
            return;
          }
          // If route changes while hovered, clear focus-blur state proactively.
          onHoverChange?.(false);
        }}
      >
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

          <div className="-mt-3 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-medium text-zinc-800 shadow-[var(--shadow-pill)] backdrop-blur">
            {Icon ? (
              <span className="grid h-5 w-5 place-items-center rounded-full bg-zinc-100 text-zinc-700">
                <Icon size={12} />
              </span>
            ) : null}
            <span className="whitespace-nowrap">{project.title}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
