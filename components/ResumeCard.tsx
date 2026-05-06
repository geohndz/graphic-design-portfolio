"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue } from "framer-motion";
import { Document, Download } from "@carbon/icons-react";
import type { CardPosition } from "@/lib/useCardLayout";

type Props = {
  position: CardPosition;
  blurred?: boolean;
  onPositionChange: (next: CardPosition) => void;
};

const DRAG_THRESHOLD_PX = 10;

function triggerResumeDownload() {
  const link = document.createElement("a");
  link.href = "/resume.pdf";
  link.download = "resume.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function ResumeCard({ position, blurred, onPositionChange }: Props) {
  const x = useMotionValue(position.x);
  const y = useMotionValue(position.y);
  const dragExceededThreshold = useRef(false);

  useEffect(() => {
    x.set(position.x);
    y.set(position.y);
  }, [position.x, position.y, x, y]);

  return (
    <motion.div
      className={`absolute top-1/2 left-1/2 cursor-pointer select-none transition-[filter] duration-200 ${
        blurred ? "mat-defocus" : ""
      }`}
      style={{ x, y, rotate: position.rotate, touchAction: "none" }}
      onPointerDown={(event) => {
        dragExceededThreshold.current = false;
        event.stopPropagation();
      }}
      drag
      dragMomentum={false}
      dragElastic={0}
      whileDrag={{ scale: 1.03, zIndex: 50 }}
      onDrag={(_, info) => {
        if (Math.hypot(info.offset.x, info.offset.y) > DRAG_THRESHOLD_PX) {
          dragExceededThreshold.current = true;
        }
      }}
      onDragEnd={() =>
        onPositionChange({ x: x.get(), y: y.get(), rotate: position.rotate })
      }
      onPointerUp={() => {
        if (dragExceededThreshold.current) return;
        triggerResumeDownload();
      }}
    >
      <div className="-translate-x-1/2 -translate-y-1/2 flex w-44 flex-col items-stretch rounded-md bg-white px-3.5 py-3 shadow-[var(--shadow-cutout)] ring-1 ring-black/5">
        <div className="flex items-center gap-2 text-zinc-700">
          <Document size={20} />
          <div className="flex-1">
            <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              File
            </div>
            <div className="text-[13px] font-medium leading-tight">Resume.pdf</div>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-dashed border-zinc-200 pt-2 text-[11px] text-zinc-500">
          <span>Click to download</span>
          <Download size={14} />
        </div>
      </div>
    </motion.div>
  );
}
