"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useMotionValue, type MotionValue } from "framer-motion";

export type MatTransform = {
  x: MotionValue<number>;
  y: MotionValue<number>;
  scale: MotionValue<number>;
  /** Reset pan and zoom back to the origin. */
  reset: () => void;
};

const MIN_SCALE = 0.5;
const MAX_SCALE = 1.5;

/** Initial zoom below 1 = zoomed out so more of the mat is visible by default. */
export const DEFAULT_MAT_SCALE = 0.82;

/**
 * Provides shared motion values for the cutting mat's pan + zoom. The mat
 * uses these values directly via `style={{ x, y, scale }}` so animations
 * stay on the compositor.
 */
export function useMatTransform(initial?: { x?: number; y?: number; scale?: number }): MatTransform {
  const x = useMotionValue(initial?.x ?? 0);
  const y = useMotionValue(initial?.y ?? 0);
  const scale = useMotionValue(initial?.scale ?? DEFAULT_MAT_SCALE);

  const reset = useCallback(() => {
    x.set(0);
    y.set(0);
    scale.set(initial?.scale ?? DEFAULT_MAT_SCALE);
  }, [x, y, scale, initial?.scale]);

  return useMemo(() => ({ x, y, scale, reset }), [x, y, scale, reset]);
}

/**
 * Wires Ctrl/Cmd + wheel to zoom the mat around the cursor.
 * Returns an event handler intended for the outer (viewport) container.
 */
export function makeWheelZoomHandler(
  transform: MatTransform,
  containerRef: React.RefObject<HTMLElement | null>,
) {
  return (event: WheelEvent) => {
    if (!containerRef.current) return;
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();

    const rect = containerRef.current.getBoundingClientRect();
    const cursorX = event.clientX - rect.left - rect.width / 2;
    const cursorY = event.clientY - rect.top - rect.height / 2;

    const currentScale = transform.scale.get();
    const delta = -event.deltaY * 0.0015;
    const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, currentScale * (1 + delta)));
    if (nextScale === currentScale) return;

    const ratio = nextScale / currentScale;
    transform.x.set((transform.x.get() - cursorX) * ratio + cursorX);
    transform.y.set((transform.y.get() - cursorY) * ratio + cursorY);
    transform.scale.set(nextScale);
  };
}

/** Hook variant that attaches the wheel handler with a non-passive listener. */
export function useWheelZoom(
  transform: MatTransform,
  containerRef: React.RefObject<HTMLElement | null>,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) return;
    const node = containerRef.current;
    if (!node) return;
    const handler = makeWheelZoomHandler(transform, containerRef);
    node.addEventListener("wheel", handler, { passive: false });
    return () => node.removeEventListener("wheel", handler);
  }, [enabled, transform, containerRef]);
}

/** Standalone helper for a zoom button. */
export function zoomBy(transform: MatTransform, factor: number) {
  const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, transform.scale.get() * factor));
  transform.scale.set(next);
}

export const MAT_ZOOM_BOUNDS = { min: MIN_SCALE, max: MAX_SCALE } as const;
