import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, MapPin } from 'lucide-react';
import type { CollegeInfo } from '../../types/portal';
import { ASSET_IMAGES } from '../../data/sampleData';
import { LazyImage } from '../ui/LazyImage';

interface HeroSectionProps {
  collegeInfo: CollegeInfo;
  onExplore: () => void;
}

export function HeroSection({ collegeInfo, onExplore }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isHeroInView = useInView(sectionRef, { once: false, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();
  const [enableParallax, setEnableParallax] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setEnableParallax(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.01, 1.07]);

  const heroSrc = collegeInfo.heroImageUrl || ASSET_IMAGES.campusHero;

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] pt-16 flex flex-col justify-between overflow-hidden bg-slate-50"
    >
      {/* Background Campus Photograph with subtle scale-in & desktop-only parallax */}
      <motion.div
        className="absolute inset-0 z-0"
        style={prefersReducedMotion || !enableParallax ? undefined : { y: bgY, scale: bgScale }}
        initial={prefersReducedMotion ? false : { opacity: 0.55 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
      >
        <LazyImage
          src={heroSrc}
          alt={`${collegeInfo.name} campus facade`}
          eager
          priority="high"
          fallbackType="campus"
          fallbackName={collegeInfo.name}
          wrapperClassName="w-full h-full"
          className="w-full h-full object-cover object-center"
        />
        {/* Left-weighted luminous scrim keeping campus visible while highlighting left-aligned title */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/25 to-[#F8FAFD]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_22%_50%,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.58)_42%,transparent_76%)]"
          aria-hidden="true"
        />
      </motion.div>

      {/* Left-Aligned College Name + Instagram-Style Location Subtitle with Repeating Pop-Up */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-12 flex-1 flex flex-col items-start justify-center text-left">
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
          <h1 className="font-display text-[2.6rem] sm:text-6xl lg:text-7xl font-semibold tracking-tight text-slate-950 leading-[1.06] headline-balance drop-shadow-[0_2px_20px_rgba(255,255,255,1)]">
            {collegeInfo.name}
          </h1>
          <p className="inline-flex items-center gap-1.5 font-sans text-sm sm:text-base font-medium tracking-[0.03em] text-slate-800/95 drop-shadow-[0_1px_12px_rgba(255,255,255,0.95)]">
            <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-900 shrink-0" aria-hidden="true" />
            <span>Bengaluru, Karnataka</span>
          </p>
        </motion.div>
      </div>

      {/* Scroll-Down Indicator */}
      <div className="relative z-10 pb-8 flex justify-center">
        <button
          type="button"
          onClick={onExplore}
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
