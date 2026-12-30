import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
} from 'lucide-react';
import type { AchievementPhoto } from '../../types/portal';
import { downloadMediaFile } from '../../utils/downloadMedia';
import {
  getNextLightboxIndex,
  getPrevLightboxIndex,
  sortAchievements,
} from '../../utils/portalLogic';
import { ExpandableDescription } from '../ui/ExpandableDescription';
import { GlassModal } from '../ui/GlassModal';
import { LazyImage } from '../ui/LazyImage';

interface AchievementsSectionProps {
  achievements: AchievementPhoto[];
  loading: boolean;
}

const MAX_VISIBLE_STACK = 4;
const SWIPE_DISTANCE_THRESHOLD = 60;
const SWIPE_VELOCITY_THRESHOLD = 280;

// Tilted, tucked stack offsets mimicking Instagram / Snapchat message photo decks
const STACK_SLOTS = [
  { rotate: 0, x: 0, y: 0, scale: 1, opacity: 1, zIndex: 40 },
  { rotate: -5.5, x: -20, y: 10, scale: 0.955, opacity: 0.96, zIndex: 30 },
  { rotate: 6, x: 22, y: 16, scale: 0.91, opacity: 0.9, zIndex: 20 },
  { rotate: -8.5, x: -28, y: 22, scale: 0.865, opacity: 0.82, zIndex: 10 },
];

export function AchievementsSection({
  achievements,
  loading,
}: AchievementsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [frontIndex, setFrontIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState<-1 | 1>(1);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const didDragRef = useRef(false);

  const orderedAchievements = useMemo(
    () => sortAchievements(achievements),
    [achievements]
  );

  const total = orderedAchievements.length;

  useEffect(() => {
    if (frontIndex >= total && total > 0) {
      setFrontIndex(0);
    }
  }, [frontIndex, total]);

  const dragX = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-280, 0, 280], [-16, 0, 16]);
  const dragScale = useTransform(dragX, [-280, 0, 280], [0.97, 1, 0.97]);

  const advanceStack = useCallback(
    (direction: -1 | 1) => {
      if (total <= 1) return;
      setExitDirection(direction);
      setFrontIndex((prev) =>
        direction === 1 ? (prev + 1) % total : (prev - 1 + total) % total
      );
      window.requestAnimationFrame(() => {
        dragX.set(0);
      });
    },
    [total, dragX]
  );

  const handleDragStart = useCallback(() => {
    didDragRef.current = true;
  }, []);

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const swipedRight =
        info.offset.x > SWIPE_DISTANCE_THRESHOLD ||
        info.velocity.x > SWIPE_VELOCITY_THRESHOLD;
      const swipedLeft =
        info.offset.x < -SWIPE_DISTANCE_THRESHOLD ||
        info.velocity.x < -SWIPE_VELOCITY_THRESHOLD;

      if (swipedRight) {
        // Swipe RIGHT -> fly card smoothly off to the RIGHT
        advanceStack(1);
      } else if (swipedLeft) {
        // Swipe LEFT -> fly card smoothly off to the LEFT
        advanceStack(-1);
      }
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 90);
    },
    [advanceStack]
  );

  const handleDownloadAchievement = async (item: AchievementPhoto) => {
    if (downloadingId === item.id) return;
    setDownloadingId(item.id);
    try {
      await downloadMediaFile(item.photoUrl, item.title, 'image');
    } finally {
      window.setTimeout(() => {
        setDownloadingId((curr) => (curr === item.id ? null : curr));
      }, 600);
    }
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && total > 1) {
        setActiveIndex((prev) =>
          prev === null ? null : getNextLightboxIndex(prev, total)
        );
      } else if (e.key === 'ArrowLeft' && total > 1) {
        setActiveIndex((prev) =>
          prev === null ? null : getPrevLightboxIndex(prev, total)
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, total]);

  const stackItems = useMemo(() => {
    if (total === 0) return [];
    const count = Math.min(total, MAX_VISIBLE_STACK);
    return Array.from({ length: count }, (_, depth) => {
      const index = (frontIndex + depth) % total;
      return {
        item: orderedAchievements[index],
        index,
        depth,
      };
    });
  }, [orderedAchievements, frontIndex, total]);

  const activeItem =
    activeIndex !== null ? orderedAchievements[activeIndex] ?? null : null;
  const frontItem = total > 0 ? orderedAchievements[frontIndex] ?? null : null;

  return (
    <section
      id="achievements"
      className="py-14 sm:py-20 scroll-mt-16 overflow-x-clip section-perf-contain"
      data-testid="achievements-section"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Editorial Intro & Active Card Controls */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 space-y-5"
          >
            <div className="space-y-2.5 sm:space-y-3">
              <p className="text-[11px] sm:text-xs font-medium uppercase tracking-widest text-blue-800">
                School Honors &amp; Recognition
              </p>
              <h2 className="font-display section-headline-single font-semibold text-slate-950">
                Achievements
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Slide or flick the top photo left or right to peel smoothly through our proudest awards, certificates, and trophies.
              </p>
            </div>

            {frontItem && !loading && (
              <div className="glass-surface-strong rounded-3xl p-5 sm:p-6 border border-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_18px_38px_-16px_rgba(15,23,42,0.16)] space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular font-semibold text-blue-800">
                    {frontItem.year}
                  </span>
                  <span className="font-mono-tabular text-slate-500">
                    {frontIndex + 1} / {total}
                  </span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 leading-snug">
                  {frontItem.title}
                </h3>
                {frontItem.description && (
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {frontItem.description}
                  </p>
                )}

                <div className="pt-1 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2">
                    {total > 1 && (
                      <>
                        <button
                          type="button"
                          data-testid="achievement-stack-prev-btn"
                          aria-label="Swipe left to previous achievement"
                          onClick={() => advanceStack(-1)}
                          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-800 shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          data-testid="achievement-stack-next-btn"
                          aria-label="Swipe right to next achievement"
                          onClick={() => advanceStack(1)}
                          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-950 hover:bg-blue-900 text-white shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>

                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="achievement-open-lightbox-btn"
                      onClick={() => setActiveIndex(frontIndex)}
                      aria-label={`Open full view: ${frontItem.title}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-800 shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <Maximize2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                    {frontItem.photoUrl && (
                      <button
                        type="button"
                        disabled={downloadingId === frontItem.id}
                        onClick={() => handleDownloadAchievement(frontItem)}
                        aria-label={`Download HD photo: ${frontItem.title}`}
                        title="Download HD"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Right: Enlarged High-Quality Instagram / Snapchat Swipeable Photo Deck */}
          <div className="lg:col-span-8 flex flex-col items-center justify-center">
            {loading ? (
              <div className="relative w-full max-w-[400px] sm:max-w-[540px] lg:max-w-[600px] xl:max-w-[640px] aspect-[5/4] sm:aspect-[4/3]">
                <div className="absolute inset-0 rounded-[2rem] bg-white/70 border border-white -rotate-6 -translate-x-5 translate-y-2.5 scale-95 shadow-lg" />
                <div className="absolute inset-0 rounded-[2rem] overflow-hidden border border-white bg-white shadow-xl skeleton-shimmer" />
              </div>
            ) : total === 0 ? (
              <div className="glass-surface rounded-3xl p-12 text-center text-slate-600 w-full max-w-lg">
                No achievement photos uploaded yet.
              </div>
            ) : (
              <div className="w-full flex flex-col items-center gap-6 px-2 sm:px-6">
                <div
                  className="relative w-full max-w-[calc(100vw-2.75rem)] sm:max-w-[540px] lg:max-w-[600px] xl:max-w-[650px] aspect-[5/4] sm:aspect-[4/3] select-none touch-pan-y"
                  data-testid="achievements-stack"
                >
                  {/* Soft ambient ground shadow beneath the tilted deck */}
                  <div
                    aria-hidden="true"
                    className="floating-ground-shadow absolute -bottom-7 inset-x-10 h-6 rounded-full pointer-events-none"
                  />

                  <AnimatePresence initial={false} mode="popLayout" custom={exitDirection}>
                    {stackItems
                      .slice()
                      .reverse()
                      .map(({ item, index, depth }) => {
                        const slot = STACK_SLOTS[depth] ?? STACK_SLOTS[STACK_SLOTS.length - 1];
                        const isFront = depth === 0;

                        return (
                          <motion.div
                            key={`${item.id}-${index}`}
                            custom={exitDirection}
                            variants={{
                              exit: (dir: -1 | 1) =>
                                prefersReducedMotion
                                  ? { opacity: 0 }
                                  : {
                                      x: dir * 620,
                                      y: -30,
                                      rotate: dir * 24,
                                      opacity: 0,
                                      scale: 0.92,
                                      transition: {
                                        duration: 0.34,
                                        ease: [0.22, 1, 0.36, 1],
                                      },
                                    },
                            }}
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : {
                                    scale: slot.scale * 0.94,
                                    opacity: 0,
                                    x: slot.x,
                                    y: slot.y + 18,
                                    rotate: slot.rotate,
                                  }
                            }
                            animate={{
                              scale: slot.scale,
                              opacity: slot.opacity,
                              x: slot.x,
                              y: slot.y,
                              rotate: slot.rotate,
                              zIndex: slot.zIndex,
                            }}
                            exit="exit"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0.15 }
                                : {
                                    type: 'spring',
                                    stiffness: 240,
                                    damping: 26,
                                    mass: 0.9,
                                  }
                            }
                            style={
                              isFront
                                ? {
                                    x: dragX,
                                    rotate: dragRotate,
                                    scale: dragScale,
                                    zIndex: slot.zIndex,
                                  }
                                : { zIndex: slot.zIndex }
                            }
                            drag={isFront && total > 1 ? 'x' : false}
                            dragConstraints={{ left: 0, right: 0 }}
                            dragElastic={0.92}
                            dragMomentum={false}
                            onDragStart={isFront ? handleDragStart : undefined}
                            onDragEnd={isFront ? handleDragEnd : undefined}
                            whileDrag={{ cursor: 'grabbing', scale: 1.01 }}
                            data-testid={
                              isFront ? 'achievement-stack-front-card' : `achievement-stack-card-${depth}`
                            }
                            className={`absolute inset-0 rounded-[2rem] sm:rounded-[2.25rem] overflow-hidden bg-white p-2 sm:p-3 border border-white/95 shadow-[0_28px_60px_-16px_rgba(15,23,42,0.34),0_10px_24px_-8px_rgba(15,23,42,0.16)] will-change-transform ${
                              isFront
                                ? total > 1
                                  ? 'cursor-grab'
                                  : 'cursor-pointer'
                                : 'pointer-events-none'
                            }`}
                          >
                            <div
                              role="button"
                              tabIndex={isFront ? 0 : -1}
                              aria-label={
                                isFront ? `View achievement photo: ${item.title}` : undefined
                              }
                              onClick={() => {
                                if (!isFront || didDragRef.current) return;
                                setActiveIndex(index);
                              }}
                              onKeyDown={(e) => {
                                if (!isFront) return;
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setActiveIndex(index);
                                } else if (e.key === 'ArrowRight') {
                                  e.preventDefault();
                                  advanceStack(1);
                                } else if (e.key === 'ArrowLeft') {
                                  e.preventDefault();
                                  advanceStack(-1);
                                }
                              }}
                              className="relative w-full h-full rounded-[1.5rem] sm:rounded-[1.7rem] overflow-hidden bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                            >
                              <LazyImage
                                src={item.photoUrl}
                                alt={item.title}
                                imgWidth={1400}
                                eager={isFront || depth === 1}
                                fallbackType="sport"
                                fallbackName={item.title}
                                wrapperClassName="w-full h-full pointer-events-none"
                                className="w-full h-full object-cover pointer-events-none select-none"
                              />
                              <div
                                aria-hidden="true"
                                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/78 via-slate-950/28 to-transparent pointer-events-none"
                              />
                              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3 text-white pointer-events-none">
                                <div className="min-w-0">
                                  <p className="font-mono-tabular text-xs font-semibold text-blue-200">
                                    {item.year}
                                  </p>
                                  <p className="font-display text-lg sm:text-2xl font-semibold leading-tight truncate">
                                    {item.title}
                                  </p>
                                </div>
                                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/20 backdrop-blur-md border border-white/35 shrink-0">
                                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                  </AnimatePresence>
                </div>

                {/* Sleek position dots below the enlarged tilted deck */}
                {total > 1 && (
                  <div
                    className="pt-4 flex items-center justify-center gap-1.5 flex-wrap max-w-[360px]"
                    aria-label="Achievement card position"
                  >
                    {orderedAchievements.slice(0, Math.min(total, 12)).map((item, idx) => {
                      const isActive = idx === frontIndex % Math.min(total, 12);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-label={`Show achievement ${idx + 1}: ${item.title}`}
                          onClick={() => {
                            setExitDirection(idx >= frontIndex ? 1 : -1);
                            setFrontIndex(idx);
                            dragX.set(0);
                          }}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            isActive
                              ? 'w-7 bg-blue-700'
                              : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Achievement Photo Lightbox Popup */}
      <GlassModal
        open={Boolean(activeItem)}
        onClose={() => setActiveIndex(null)}
        title={activeItem?.title ?? 'Achievement Photo'}
        maxWidthClass="max-w-5xl"
      >
        {activeItem && activeIndex !== null && (
          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              <LazyImage
                src={activeItem.photoUrl}
                alt={activeItem.title}
                imgWidth={1800}
                fallbackType="sport"
                fallbackName={activeItem.title}
                wrapperClassName="w-full"
                loadingMinHeightClass="min-h-[200px] sm:min-h-[340px]"
                className="block w-full h-auto max-h-[56dvh] sm:max-h-[70dvh] object-contain mx-auto bg-slate-950/5"
              />
              {total > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous achievement photo"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev === null ? null : getPrevLightboxIndex(prev, total)
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-950/55 hover:bg-slate-950/80 text-white backdrop-blur-md border border-white/40 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next achievement photo"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev === null ? null : getNextLightboxIndex(prev, total)
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-950/55 hover:bg-slate-950/80 text-white backdrop-blur-md border border-white/40 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-blue-800">
                    {activeItem.year}
                  </span>
                  {total > 1 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {activeIndex + 1} / {total}
                      </span>
                    </>
                  )}
                </div>
                {activeItem.description && (
                  <ExpandableDescription
                    text={activeItem.description}
                    resetKey={activeItem.id}
                    testIdPrefix="achievement-description"
                  />
                )}
              </div>

              {activeItem.photoUrl && (
                <button
                  type="button"
                  data-testid="download-achievement-hd-btn"
                  aria-label="Download HD achievement photo"
                  title="Download HD"
                  disabled={downloadingId === activeItem.id}
                  onClick={() => handleDownloadAchievement(activeItem)}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-slate-900/90 hover:bg-blue-800 disabled:opacity-60 text-white backdrop-blur-md border border-white/30 shadow-[0_8px_20px_rgba(15,23,42,0.18)] transition-all duration-200 hover:scale-105 active:scale-95 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
                >
                  <Download className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </GlassModal>
    </section>
  );
}
