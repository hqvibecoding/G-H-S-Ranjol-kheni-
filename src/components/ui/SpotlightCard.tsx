import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  secondaryColor?: string;
  /** Offset phase (radians) so neighboring cards shimmer out of sync on mobile/touch. */
  autoPhase?: number;
  /** Subtle colored glass wash visible even at rest so each card shows its own distinct color. */
  ambientTint?: boolean;
}

/**
 * Elevated frosted glass card with a silky cursor-tracking radial spotlight glow on desktop
 * and a calm, battery-friendly automatic orbital glow on touch/phone devices.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(16, 185, 129, 0.28)',
  secondaryColor = 'rgba(6, 182, 212, 0.18)',
  autoPhase = 0,
  ambientTint = true,
  onMouseMove,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const ambientRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const borderGlowRef = useRef<HTMLDivElement | null>(null);
  const pointerActiveRef = useRef(false);
  const focusedRef = useRef(false);
  const visibleRef = useRef(true);
  const prefersReducedMotion = useReducedMotion();

  // Soft resting colored glass tint so adjacent cards always display distinct colors
  useEffect(() => {
    const ambient = ambientRef.current;
    if (!ambient) return;
    if (!ambientTint) {
      ambient.style.opacity = '0';
      return;
    }
    ambient.style.opacity = '1';
    ambient.style.background = `radial-gradient(ellipse 95% 85% at 15% 10%, ${spotlightColor}, transparent 72%), radial-gradient(ellipse 85% 75% at 90% 92%, ${secondaryColor}, transparent 72%)`;
  }, [ambientTint, spotlightColor, secondaryColor]);

  const applySpotlight = (x: number, y: number, opacity: number) => {
    const glow = glowRef.current;
    const borderGlow = borderGlowRef.current;
    if (glow) {
      glow.style.opacity = String(opacity);
      glow.style.background = `radial-gradient(290px circle at ${x}px ${y}px, ${spotlightColor}, ${secondaryColor} 44%, transparent 78%)`;
    }
    if (borderGlow) {
      borderGlow.style.opacity = String(opacity > 0 ? Math.min(1, opacity + 0.15) : 0);
      borderGlow.style.background = `radial-gradient(240px circle at ${x}px ${y}px, ${spotlightColor}, transparent 72%)`;
    }
  };

  // Automatic gentle spotlight motion on touch/phone devices (or when no hover pointer exists)
  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    const card = cardRef.current;
    if (!card) return;

    const coarseQuery = window.matchMedia('(hover: none), (pointer: coarse)');
    let rafId: number | null = null;
    let observer: IntersectionObserver | null = null;

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const startAutoLoop = () => {
      stopLoop();
      if (!coarseQuery.matches || !visibleRef.current) return;

      const tick = (now: number) => {
        if (!visibleRef.current || !coarseQuery.matches) {
          rafId = null;
          return;
        }
        if (!pointerActiveRef.current && !focusedRef.current) {
          const rect = card.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const t = now * 0.00075 + autoPhase;
            const x = rect.width * (0.5 + 0.42 * Math.cos(t));
            const y = rect.height * (0.5 + 0.36 * Math.sin(t * 1.35));
            applySpotlight(x, y, 0.78);
          }
        }
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          visibleRef.current = entries.some((entry) => entry.isIntersecting);
          if (visibleRef.current && coarseQuery.matches) {
            startAutoLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(card);
    }

    const onMediaChange = () => {
      if (coarseQuery.matches) {
        startAutoLoop();
      } else {
        stopLoop();
        if (!pointerActiveRef.current && !focusedRef.current) {
          applySpotlight(0, 0, 0);
        }
      }
    };

    coarseQuery.addEventListener?.('change', onMediaChange);
    if (coarseQuery.matches) {
      startAutoLoop();
    }

    return () => {
      stopLoop();
      observer?.disconnect();
      coarseQuery.removeEventListener?.('change', onMediaChange);
    };
  }, [autoPhase, prefersReducedMotion, spotlightColor, secondaryColor]);

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (card && !focusedRef.current) {
      const rect = card.getBoundingClientRect();
      applySpotlight(e.clientX - rect.left, e.clientY - rect.top, 0.92);
    }
    onMouseMove?.(e);
  };

  const handlePointerEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    pointerActiveRef.current = true;
    const card = cardRef.current;
    if (card) {
      const rect = card.getBoundingClientRect();
      applySpotlight(e.clientX - rect.left, e.clientY - rect.top, 0.92);
    }
    onMouseEnter?.(e);
  };

  const handlePointerLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    pointerActiveRef.current = false;
    if (!focusedRef.current) {
      const isTouchOnly =
        typeof window !== 'undefined' &&
        window.matchMedia('(hover: none), (pointer: coarse)').matches;
      if (!isTouchOnly) {
        applySpotlight(0, 0, 0);
      }
    }
    onMouseLeave?.(e);
  };

  const handleFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    focusedRef.current = true;
    const card = cardRef.current;
    if (card) {
      const rect = card.getBoundingClientRect();
      applySpotlight(rect.width / 2, rect.height / 2, 0.78);
    }
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    focusedRef.current = false;
    const isTouchOnly =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (!isTouchOnly && !pointerActiveRef.current) {
      applySpotlight(0, 0, 0);
    }
    onBlur?.(e);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handlePointerMove}
      onMouseEnter={handlePointerEnter}
      onMouseLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={`relative overflow-hidden rounded-3xl bg-white/62 backdrop-blur-2xl border border-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.55),0_26px_54px_-18px_rgba(15,23,42,0.20),0_12px_24px_-12px_rgba(15,23,42,0.12)] transition-[transform,box-shadow,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${className}`}
      {...rest}
    >
      {/* Persistent soft colored glass tint unique to each card */}
      <div
        ref={ambientRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 ease-in-out"
      />
      {/* Interactive mouse-tracking / phone auto-gliding spotlight */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 ease-in-out"
      />
      {/* Luminous glass edge accent following the spotlight */}
      <div
        ref={borderGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 ease-in-out [mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] [mask-composite:exclude] [-webkit-mask-composite:xor] p-[1.5px]"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
