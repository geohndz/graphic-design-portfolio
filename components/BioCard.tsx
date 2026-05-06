"use client";

import { useEffect } from "react";
import { motion, useMotionValue } from "framer-motion";
import { bio } from "@/lib/projects";
import type { CardPosition } from "@/lib/useCardLayout";

type Props = {
  position: CardPosition;
  blurred?: boolean;
  onPositionChange: (next: CardPosition) => void;
};

/**
 * Index-card-style piece holding the short bio + contact methods. Drags but
 * doesn't open a panel.
 */
export function BioCard({ position, blurred, onPositionChange }: Props) {
  const x = useMotionValue(position.x);
  const y = useMotionValue(position.y);

  useEffect(() => {
    x.set(position.x);
    y.set(position.y);
  }, [position.x, position.y, x, y]);

  return (
    <motion.div
      className={`absolute top-1/2 left-1/2 select-none transition-[filter] duration-200 ${
        blurred ? "mat-defocus" : ""
      }`}
      style={{ x, y, rotate: position.rotate, touchAction: "none" }}
      onPointerDown={(event) => event.stopPropagation()}
      drag
      dragMomentum={false}
      dragElastic={0}
      whileDrag={{ scale: 1.03, zIndex: 50 }}
      onDragEnd={() =>
        onPositionChange({ x: x.get(), y: y.get(), rotate: position.rotate })
      }
    >
      <div className="-translate-x-1/2 -translate-y-1/2 w-72 rounded-md bg-[#fffaf0] px-5 py-4 shadow-[var(--shadow-cutout)] ring-1 ring-black/5">
        <div className="flex items-baseline justify-between gap-3 border-b border-zinc-200 pb-2">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
            About
          </h2>
          <span className="font-mono text-[11px] text-zinc-400">{bio.name}</span>
        </div>
        <p className="mt-3 text-[13px] leading-snug text-zinc-700">{bio.blurb}</p>
        <ul className="mt-3 grid grid-cols-2 gap-1.5">
          {bio.links.map(({ label, href, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="group flex items-center gap-1.5 rounded px-1.5 py-1 text-[12px] text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <Icon size={14} />
                <span className="truncate">{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
