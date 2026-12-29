import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, MapPin } from 'lucide-react';
import type { CollegeInfo } from '../../types/portal';
import { ASSET_IMAGES } from '../../data/sampleData';
import { getHeroImages, getNextHeroIndex, isSafeMediaUrl } from '../../utils/portalLogic';
import { LazyImage } from '../ui/LazyImage';

interface HeroSectionProps {
  collegeInfo: CollegeInfo;
  loading?: boolean;
  onExplore: () => void;
}

export function HeroSection({ collegeInfo, loading = false, onExplore }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isHeroInView = useInView(sectionRef, { once: false, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();
  const [enableParallax, setEnableParallax] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  React.useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setEnableParallax(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const hasConfiguredHero = useMemo(() => {
    const listHasPhoto =
      Array.isArray(collegeInfo.heroImages) &&
      collegeInfo.heroImages.some((u) => isSafeMediaUrl(u));
    return listHasPhoto || isSafeMediaUrl(collegeInfo.heroImageUrl);
  }, [collegeInfo.heroImages, collegeInfo.heroImageUrl]);

  const heroImages = useMemo(() => {
    if (loading) {
      return [];
    }
    if (!hasConfiguredHero && !collegeInfo.isSamplePreview) {
      return [];
    }
    return getHeroImages(collegeInfo, ASSET_IMAGES.campusHero);
  }, [collegeInfo, hasConfiguredHero, loading]);

  const heroTitle = collegeInfo.name?.trim() || 'GOVT High School';

  React.useEffect(() => {
    if (heroImages.length > 0 && activeImageIndex >= heroImages.length) {
      setActiveImageIndex(0);
    }
  }, [activeImageIndex, heroImages.length]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.01, 1.07]);

  const currentHeroSrc = heroImages[activeImageIndex] ?? '';
  const hasMultiple = heroImages.length > 1;
  const [isTabVisible, setIsTabVisible] = useState(
    () => (typeof document !== 'undefined' ? !document.hidden : true)
  );
  const HERO_SLIDE_INTERVAL_MS = 4500;
  const isAutoPlaying = hasMultiple && isHeroInView && isTabVisible && !prefersReducedMotion;

  React.useEffect(() => {
    const onVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  React.useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActiveImageIndex((prev) => getNextHeroIndex(prev, heroImages.length));
    }, HERO_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, heroImages.length, activeImageIndex]);

  React.useEffect(() => {
    if (!hasMultiple) return;
    const nextUrl = heroImages[getNextHeroIndex(activeImageIndex, heroImages.length)];
    if (!nextUrl) return;
    const img = new window.Image();
    img.decoding = 'async';
    img.src = nextUrl;
  }, [hasMultiple, heroImages, activeImageIndex]);

  const handleCycleHero = () => {
    if (!hasMultiple) return;
    setActiveImageIndex((prev) => getNextHeroIndex(prev, heroImages.length));
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] pt-16 flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/70 to-indigo-50/60"
    >
      {/* Clickable Background Campus Photography Stack */}
      <motion.div
        className={`absolute inset-0 z-0 ${hasMultiple ? 'cursor-pointer' : ''}`}
        style={prefersReducedMotion || !enableParallax ? undefined : { y: bgY, scale: bgScale }}
        onClick={handleCycleHero}
        data-testid="hero-image-surface"
        aria-hidden="true"
      >
        {currentHeroSrc ? (
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={`${currentHeroSrc}-${activeImageIndex}`}
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, x: 36, scale: 1.07 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, x: 0, scale: 1.05 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: -36, scale: 1.05 }
              }
              transition={{ duration: prefersReducedMotion ? 0.25 : 1.25, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <LazyImage
                src={currentHeroSrc}
                alt={`${heroTitle} campus view ${activeImageIndex + 1}`}
                eager
                priority="high"
                sizes="100vw"
                fallbackType="campus"
                fallbackName={heroTitle}
                wrapperClassName="w-full h-full"
                className="w-full h-full object-cover object-center"
              />
            </motion.div>
          </AnimatePresence>
        ) : loading ? (
          <div className="absolute inset-0 skeleton-shimmer" aria-hidden="true" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_75%_25%,rgba(59,130,246,0.16),transparent_65%),radial-gradient(ellipse_75%_60%_at_20%_70%,rgba(99,102,241,0.10),transparent_60%)]" />
        )}

        {/* Soft top-to-bottom airiness + bottom #F8FAFD mist transition keeping signboard & campus crisp */}
        <div
          className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/25 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#F8FAFD] via-white/55 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        {/* Left-weighted soft white shadow behind text for crisp readability without washing out the photo */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_105%_52%_at_36%_50%,rgba(255,255,255,0.78)_0%,rgba(255,255,255,0.52)_46%,rgba(255,255,255,0.10)_76%,transparent_94%)] sm:bg-[radial-gradient(ellipse_68%_56%_at_22%_50%,rgba(255,255,255,0.76)_0%,rgba(255,255,255,0.40)_45%,transparent_76%)] pointer-events-none"
          aria-hidden="true"
        />
      </motion.div>

      {/* Left-Aligned College Name + Instagram-Style Location Subtitle with Repeating Pop-Up */}
      <div
        onClick={handleCycleHero}
        className={`relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-12 flex-1 flex flex-col items-start justify-center text-left ${
          hasMultiple ? 'cursor-pointer select-none' : ''
        }`}
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : isHeroInView
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 20, scale: 0.97 }
          }
          transition={{
            duration: isHeroInView ? 0.68 : 0.25,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="flex flex-col items-start gap-2.5 sm:gap-3.5 max-w-4xl"
        >
          <h1 className="font-display text-[2.6rem] sm:text-6xl lg:text-7xl font-semibold tracking-tight text-slate-950 leading-[1.06] headline-balance [text-shadow:0_2px_18px_rgba(255,255,255,0.95)]">
            {heroTitle}
          </h1>
          {collegeInfo.tagline?.trim() && (
            <p className="font-sans text-base sm:text-xl font-medium text-slate-900/95 leading-relaxed max-w-2xl [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]">
              {collegeInfo.tagline}
            </p>
          )}
          <p className="inline-flex items-center gap-1.5 font-sans text-sm sm:text-base font-medium tracking-[0.03em] text-slate-900/95 [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]">
            <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-900 shrink-0" aria-hidden="true" />
            <span>Ranjol Kheni, Tq &amp; Dist. Bidar</span>
          </p>
        </motion.div>
      </div>

      {/* Bottom Controls: Sleek Compact Progress-Loading Dots + Scroll-Down Indicator */}
      <div className="relative z-10 pb-6 sm:pb-8 flex flex-col items-center gap-3">
        {hasMultiple && (
          <div
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white/60 sm:bg-white/50 backdrop-blur-md border border-white/80 shadow-[0_6px_18px_-8px_rgba(15,23,42,0.18)]"
            role="group"
            aria-label="Campus hero photos"
            data-testid="hero-dots"
          >
            {heroImages.map((_, idx) => {
              const isActive = idx === activeImageIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex(idx);
                  }}
                  aria-label={`Show campus photo ${idx + 1} of ${heroImages.length}`}
                  aria-pressed={isActive}
                  className="relative flex items-center justify-center py-1 px-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-full"
                >
                  {isActive ? (
                    <span
                      data-testid="hero-active-progress-track"
                      className="relative block h-1 sm:h-1.5 w-6 sm:w-9 rounded-full bg-slate-900/20 overflow-hidden"
                    >
                      <motion.span
                        key={`progress-${activeImageIndex}-${isAutoPlaying ? 'run' : 'pause'}`}
                        initial={{ scaleX: isAutoPlaying ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={
                          isAutoPlaying
                            ? { duration: HERO_SLIDE_INTERVAL_MS / 1000, ease: 'linear' }
                            : { duration: 0.2 }
                        }
                        className="absolute inset-0 origin-left rounded-full bg-slate-900"
                      />
                    </span>
                  ) : (
                    <span className="block h-1 w-1 sm:h-1.5 sm:w-1.5 rounded-full bg-slate-600/40 hover:bg-slate-800/70 transition-colors" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onExplore();
          }}
          aria-label="Scroll down to faculty directory"
          className="group flex items-center justify-center w-11 h-11 rounded-full glass-surface text-slate-700 hover:text-blue-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <motion.span
            animate={prefersReducedMotion ? undefined : { y: [0, 4, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
            className="flex items-center justify-center"
          >
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </motion.span>
        </button>
      </div>
    </section>
  );
}
