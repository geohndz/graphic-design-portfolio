"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useSpring } from "framer-motion";

type BookletPage = { src: string; width: number; height: number };

type Props = {
  pages: BookletPage[];
  title: string;
  compact?: boolean;
};

const MAX_COVER_TILT_DEG = 6;

/** Encodes ~max on-screen width so `next/image` requests enough pixels (incl. DPR). */
const BOOKLET_IMG_QUALITY = 88;

function bookletSizes(compact: boolean, layout: "half" | "full"): string {
  if (layout === "half") {
    return compact ? "(max-width: 767px) 48vw, 440px" : "(max-width: 767px) 48vw, 540px";
  }
  return compact ? "(max-width: 767px) 92vw, 440px" : "(max-width: 767px) 92vw, 540px";
}

export function BookletViewer({ pages, title, compact = false }: Props) {
  const [index, setIndex] = useState(0);
  const [turning, setTurning] = useState<null | { dir: 1 | -1; to: number }>(null);
  const reduceMotion = useReducedMotion();
  const tiltX = useSpring(0, { stiffness: 260, damping: 26, mass: 0.35 });
  const tiltY = useSpring(0, { stiffness: 260, damping: 26, mass: 0.35 });

  const total = pages.length;
  const last = Math.max(0, total - 1);

  const pageAspect = useMemo(() => {
    const page = pages[Math.min(index, last)] ?? pages[0];
    if (!page || page.height <= 0) return 0.7;
    return page.width / page.height;
  }, [pages, index, last]);

  const bookAspect = pageAspect * 2;
  const frameMaxWidth = compact ? 880 : 1080;

  const isSingleAt = (i: number) => total < 3 || i === 0 || i === last;
  const pageAt = (i: number) => pages[Math.max(0, Math.min(i, last))];

  const getTargetForNext = (from: number) => {
    if (from >= last) return from;
    if (from === 0) return Math.min(1, last);
    if (from >= last - 1) return last;
    return Math.min(from + 2, last);
  };

  const getTargetForPrev = (from: number) => {
    if (from <= 0) return 0;
    if (from === last) return Math.max(1, last - 2);
    if (from <= 1) return 0;
    return Math.max(1, from - 2);
  };

  const goNext = () => {
    if (turning) return;
    const to = getTargetForNext(index);
    if (to === index) return;
    setTurning({ dir: 1, to });
  };

  const goPrev = () => {
    if (turning) return;
    const to = getTargetForPrev(index);
    if (to === index) return;
    setTurning({ dir: -1, to });
  };

  // During animation: show destination underneath; after: show settled state
  const displayIndex = turning ? turning.to : index;
  const displayIsSingle = isSingleAt(displayIndex);
  const displayIsCover = displayIndex === 0;
  const displayCurrent = pageAt(displayIndex);
  const displayRight = !displayIsSingle ? pageAt(displayIndex + 1) : null;

  // Which page is on the flipping card (front face)
  const sourceIsSingle = isSingleAt(index);
  const sourceCurrent = pageAt(index);
  const sourceRight = !sourceIsSingle ? pageAt(index + 1) : null;
  const turningPage =
    turning?.dir === 1
      ? sourceIsSingle ? sourceCurrent : sourceRight
      : sourceCurrent;

  const coverCornerPage = pages.length > 2 ? pageAt(Math.min(2, last)) : null;

  const tiltActive =
    displayIsSingle && !turning && !reduceMotion;

  useEffect(() => {
    if (!tiltActive) {
      tiltX.set(0);
      tiltY.set(0);
    }
  }, [tiltActive, tiltX, tiltY]);

  if (pages.length === 0) return null;

  const frameStyle = displayIsSingle
    ? { maxWidth: frameMaxWidth / 2, aspectRatio: `${pageAspect}` }
    : { maxWidth: frameMaxWidth, aspectRatio: `${bookAspect}` };

  const sizesSpreadHalf = bookletSizes(compact, "half");
  const sizesSinglePage = bookletSizes(compact, "full");
  const coverIsVisible = displayIsSingle && displayIndex === 0 && !turning;

  return (
    <div className={compact ? "w-full" : "absolute inset-0 grid place-items-center p-8"}>
      <div className="w-full max-w-5xl">
        <div className="mb-3 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.15em] text-white/70">
          <span>{title} booklet</span>
          <span>{displayIndex + 1} / {total}</span>
        </div>

        {/*
          Frame has NO overflow:hidden — that would flatten the 3D context.
          Rounded corners + clipping live on the inner content layer instead.
        */}
        {/*
          Shadow lives on the tilting layer (motion.div below), not this outer
          frame — otherwise cover/back tilt reads wrong: art moves but shadow stays flat.
        */}
        <div
          className="relative mx-auto"
          style={{ width: "100%", ...(frameStyle as CSSProperties) }}
          onPointerMove={(event) => {
            if (!tiltActive) return;
            const r = event.currentTarget.getBoundingClientRect();
            const nx = ((event.clientX - r.left) / r.width) * 2 - 1;
            const ny = ((event.clientY - r.top) / r.height) * 2 - 1;
            tiltX.set(-ny * MAX_COVER_TILT_DEG);
            tiltY.set(nx * MAX_COVER_TILT_DEG);
          }}
          onPointerLeave={() => {
            tiltX.set(0);
            tiltY.set(0);
          }}
          onClick={(event) => {
            const r = event.currentTarget.getBoundingClientRect();
            if (event.clientX < r.left + r.width / 2) goPrev();
            else goNext();
          }}
          onPointerDown={(event) => event.stopPropagation()}
          role="button"
          aria-label={`${title} booklet viewer`}
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === " ") { event.preventDefault(); goNext(); }
            else if (event.key === "ArrowLeft") { event.preventDefault(); goPrev(); }
          }}
        >
          <div
            className="h-full w-full"
            style={{
              perspective: "1100px",
              perspectiveOrigin: "50% 50%",
            }}
          >
            <motion.div
              className="h-full w-full rounded-lg shadow-2xl will-change-transform"
              style={{
                transformStyle: "preserve-3d",
                rotateX: tiltActive ? tiltX : 0,
                rotateY: tiltActive ? tiltY : 0,
              }}
            >
              {/* ── Content layer: destination spread, clipped + rounded ──────── */}
              <div className={`absolute inset-0 overflow-hidden rounded-lg ${
                displayIsSingle ? "" : "bg-zinc-900/20"
              }`}>
                {displayIsSingle && displayCurrent ? (
                  <div className="relative h-full w-full">
                    <Image
                      src={displayCurrent.src}
                      alt={`${title} page ${displayIndex + 1}`}
                      width={displayCurrent.width}
                      height={displayCurrent.height}
                      sizes={sizesSinglePage}
                      quality={BOOKLET_IMG_QUALITY}
                      priority={coverIsVisible}
                      className="h-full w-full object-contain [transform:translateZ(0)]"
                    />
                    {displayIsCover && coverCornerPage ? (
                      <div
                        className="absolute right-0 bottom-0 h-14 w-14 overflow-hidden"
                        style={{
                          clipPath: "polygon(100% 0, 0 100%, 100% 100%)",
                          transform: "translate(2px, 2px)",
                        }}
                        aria-hidden
                      >
                        <Image
                          src={coverCornerPage.src}
                          alt=""
                          width={coverCornerPage.width}
                          height={coverCornerPage.height}
                          sizes="112px"
                          quality={BOOKLET_IMG_QUALITY}
                          className="h-full w-full object-cover"
                          style={{ objectPosition: "50% 40%" }}
                        />
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="grid h-full w-full grid-cols-2">
                    <div className="relative">
                      {displayCurrent ? (
                        <Image
                          src={displayCurrent.src}
                          alt={`${title} page ${displayIndex + 1}`}
                          width={displayCurrent.width}
                          height={displayCurrent.height}
                          sizes={sizesSpreadHalf}
                          quality={BOOKLET_IMG_QUALITY}
                          className="h-full w-full object-contain [transform:translateZ(0)]"
                        />
                      ) : null}
                    </div>
                    <div className="relative">
                      {displayRight ? (
                        <Image
                          src={displayRight.src}
                          alt={`${title} page ${Math.min(displayIndex + 2, total)}`}
                          width={displayRight.width}
                          height={displayRight.height}
                          sizes={sizesSpreadHalf}
                          quality={BOOKLET_IMG_QUALITY}
                          className="h-full w-full object-contain [transform:translateZ(0)]"
                        />
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* ── 3D flip card ─────────────────────────────────────────────── */}
          {turning && turningPage ? (
            /*
              Perspective wrapper: sets the 3D viewport for the card.
              Must NOT have overflow:hidden or transform — just perspective.
            */
            <div
              style={{
                position: "absolute",
                top: 0, bottom: 0,
                width: "50%",
                ...(turning.dir > 0 ? { right: 0 } : { left: 0 }),
                perspective: "1200px",
                perspectiveOrigin: turning.dir > 0 ? "left center" : "right center",
                zIndex: 10,
              }}
            >
              <motion.div
                style={{
                  width: "100%",
                  height: "100%",
                  transformStyle: "preserve-3d",
                  transformOrigin: turning.dir > 0 ? "left center" : "right center",
                  position: "relative",
                }}
                initial={{ rotateY: 0 }}
                animate={{ rotateY: turning.dir > 0 ? -180 : 180 }}
                transition={{ duration: 0.52, ease: [0.25, 0.8, 0.25, 1] }}
                onAnimationComplete={() => {
                  setIndex(turning.to);
                  setTurning(null);
                }}
              >
                {/* Front face: the page that folds away */}
                <div
                  style={{
                    position: "absolute", inset: 0,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    overflow: "hidden",
                  }}
                >
                  <Image
                    src={turningPage.src}
                    alt={`${title} turning`}
                    width={turningPage.width}
                    height={turningPage.height}
                    sizes={sourceIsSingle ? sizesSinglePage : sizesSpreadHalf}
                    quality={BOOKLET_IMG_QUALITY}
                    fetchPriority="high"
                    className="h-full w-full object-contain [transform:translateZ(0)]"
                  />
                  {/* Shadow builds toward the spine as the page lifts */}
                  <div
                    style={{
                      position: "absolute", inset: 0,
                      pointerEvents: "none",
                      background: turning.dir > 0
                        ? "linear-gradient(to left, rgba(0,0,0,0.32), transparent 55%)"
                        : "linear-gradient(to right, rgba(0,0,0,0.32), transparent 55%)",
                    }}
                  />
                </div>

                {/* Back face: thin paper reveal — destination is already visible underneath */}
                <div
                  style={{
                    position: "absolute", inset: 0,
                    transform: "rotateY(180deg)",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    background: "rgba(245,240,230,0.08)",
                    overflow: "hidden",
                  }}
                />
              </motion.div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
