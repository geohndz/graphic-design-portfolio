"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { PlaceholderCutout } from "./PlaceholderCutout";
import type { Project } from "@/lib/projects";

type Props = {
  project: Project;
};

/**
 * Vertically scrollable stack of the active project's gallery images,
 * shown inside the mat panel during case-study mode.
 */
export function GalleryStack({ project }: Props) {
  const items =
    project.gallery.length > 0
      ? project.gallery.map((src, i) => ({ src, key: `${project.slug}-${i}` }))
      : // No gallery yet — fall back to two stacked placeholder rectangles
        [
          { src: null, key: `${project.slug}-ph-1` },
          { src: null, key: `${project.slug}-ph-2` },
        ];

  return (
    <div className="absolute inset-0 overflow-y-auto overflow-x-hidden">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-8 py-12">
        {items.map((item, i) => (
          <motion.div
            key={item.key}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.06, duration: 0.4 }}
            className="overflow-hidden rounded-md bg-white/5 ring-1 ring-white/10"
          >
            {item.src ? (
              <Image
                src={item.src}
                alt={`${project.title} — image ${i + 1}`}
                width={1200}
                height={750}
                className="h-auto w-full object-contain"
              />
            ) : (
              <div className="flex min-h-64 w-full items-center justify-center">
                <PlaceholderCutout width={520} height={325} label={project.title} />
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
