"use client";

import { motion } from "framer-motion";
import { categories } from "@/lib/projects";

type Props = {
  active: string | null;
  onSelect: (id: string | null) => void;
};

/**
 * Bottom-center floating pill with one Carbon-icon button per category.
 * Clicking the active category clears the filter.
 */
export function CategoryToolbar({ active, onSelect }: Props) {
  return (
    <motion.div
      className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center"
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.15, type: "spring", stiffness: 220, damping: 24 }}
    >
      <div
        className="pointer-events-auto flex items-center gap-1 rounded-full bg-white/95 p-1.5 shadow-[var(--shadow-pill)] ring-1 ring-black/5 backdrop-blur"
        role="toolbar"
        aria-label="Filter projects by category"
      >
        {categories.map(({ id, label, icon: Icon, accent }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isActive}
              aria-label={`Filter projects: ${label}`}
              onClick={() => onSelect(isActive ? null : id)}
              className={[
                "group relative grid h-10 w-10 place-items-center rounded-full transition-colors",
                isActive ? "text-white shadow-inner" : "hover:bg-zinc-100",
              ].join(" ")}
              style={
                isActive
                  ? { backgroundColor: accent }
                  : undefined
              }
            >
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-lg ring-1 ring-white/10 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {label}
              </span>
              <span
                className="grid place-items-center"
                style={{ color: isActive ? "#ffffff" : accent }}
              >
                <Icon size={18} aria-hidden />
              </span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
