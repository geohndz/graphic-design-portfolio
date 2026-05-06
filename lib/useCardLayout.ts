"use client";

import { useCallback, useEffect, useState } from "react";

export type CardPosition = { x: number; y: number; rotate: number };
export type CardLayout = Record<string, CardPosition>;

const STORAGE_KEY = "cutting-mat:layout:v1";

/**
 * Stores card positions in localStorage so a visitor's rearrangement persists
 * across reloads. Falls back to the project's `defaultPosition` when no
 * override is stored.
 */
export function useCardLayout() {
  const [layout, setLayout] = useState<CardLayout>({});

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) setLayout(JSON.parse(raw) as CardLayout);
      } catch {
        // ignore parse errors — start fresh
      }
    });
  }, []);

  const setPosition = useCallback((id: string, position: CardPosition) => {
    setLayout((prev) => {
      const next = { ...prev, [id]: position };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // localStorage may be unavailable (private mode); silently ignore.
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setLayout({});
  }, []);

  return { layout, setPosition, reset } as const;
}

export function getPosition(
  layout: CardLayout,
  id: string,
  fallback: CardPosition,
): CardPosition {
  return layout[id] ?? fallback;
}
