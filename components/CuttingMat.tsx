"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { RulerEdges } from "./RulerEdges";
import { useMatTransform, useWheelZoom } from "@/lib/useMatTransform";

const MAT_WIDTH = 4400;
const MAT_HEIGHT = 3200;

type Props = {
  /** Disable panning + zooming (e.g. in case-study mode). */
  pannable?: boolean;
  children?: ReactNode;
};

/**
 * The green cutting-mat surface. Sized far larger than the viewport so it
 * extends past the edges in any reasonable browser. Pans when the user
 * drags empty space, zooms with Ctrl/Cmd + wheel.
 */
export function CuttingMat({ pannable = true, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const transform = useMatTransform();
  useWheelZoom(transform, containerRef, pannable);

  // When entering a non-pannable state, reset the transform so the gallery
  // is centered and predictable.
  useEffect(() => {
    if (!pannable) transform.reset();
  }, [pannable, transform]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-mat-edge"
      style={{ background: "var(--color-mat-edge)" }}
    >
      <motion.div
        className="mat-vignette absolute top-1/2 left-1/2 mat-surface"
        style={{
          width: MAT_WIDTH,
          height: MAT_HEIGHT,
          marginLeft: -MAT_WIDTH / 2,
          marginTop: -MAT_HEIGHT / 2,
          x: transform.x,
          y: transform.y,
          scale: transform.scale,
          touchAction: "none",
          cursor: pannable ? "grab" : "default",
        }}
        whileTap={pannable ? { cursor: "grabbing" } : undefined}
        drag={pannable}
        dragMomentum={false}
        dragElastic={0.05}
      >
        <RulerEdges width={MAT_WIDTH} height={MAT_HEIGHT} />
        {children}
      </motion.div>
    </div>
  );
}

export const MAT_SIZE = { width: MAT_WIDTH, height: MAT_HEIGHT } as const;
