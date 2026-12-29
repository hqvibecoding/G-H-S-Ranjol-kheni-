import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import type { CollegeInfo } from '../../types/portal';
import { buildWhatsAppUrl } from '../../utils/portalLogic';

const FACEBOOK_PAGE_URL = 'https://www.facebook.com/profile.php?id=61586512371938';
const CREATOR_LINKEDIN_URL = 'https://www.linkedin.com/company/hqvibecoding/';
const ADMIN_HOLD_DURATION_MS = 5000;
const HOLD_RING_RADIUS = 13;
const HOLD_RING_CIRCUMFERENCE = 2 * Math.PI * HOLD_RING_RADIUS;

interface FooterProps {
  collegeInfo: CollegeInfo;
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({
  collegeInfo,
  onNavigateSection,
  onOpenAdmin,
}: FooterProps) {
  const prefersReducedMotion = useReducedMotion();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isHoldingTrigger, setIsHoldingTrigger] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  const cancelAdminHold = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsHoldingTrigger(false);
  }, []);

  const startAdminHold = useCallback(() => {
    if (holdTimerRef.current !== null) return;
    setIsHoldingTrigger(true);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      setIsHoldingTrigger(false);
      onOpenAdmin();
    }, ADMIN_HOLD_DURATION_MS);
  }, [onOpenAdmin]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      <footer className="mt-16 sm:mt-24 rounded-t-[2rem] sm:rounded-t-[3rem] border-t border-white bg-gradient-to-b from-white via-[#f5f8fd] to-[#e9eff8] shadow-[inset_0_1px_0_rgba(255,255,255,1),0_-20px_48px_-26px_rgba(15,23,42,0.12)] section-perf-contain">

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-14 sm:pt-20 pb-20 sm:pb-12">
          {/* Top Signature Institutional Band */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 sm:pb-14">
            {/* Column 1: Institutional Crest & About */}
            <div className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-white flex items-center justify-center shrink-0 shadow-[0_12px_24px_-8px_rgba(15,23,42,0.45),inset_0_1px_0_rgba(255,255,255,0.25)]">
                  <GraduationCap className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-2xl sm:text-[1.7rem] font-semibold text-slate-950 leading-tight">
                    {collegeInfo.name}
                  </h2>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-blue-800/80 font-medium mt-0.5 font-mono-tabular">
                    Est. {collegeInfo.establishedYear}
                    {collegeInfo.isSamplePreview ? ' · Sample Preview' : ''}
                  </p>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-[1.75] max-w-sm">
                {collegeInfo.about}
              </p>
            </div>

            {/* Column 2: Quick Navigation */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Explore
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {[
                  { id: 'hero', label: 'School Home' },
                  { id: 'faculty', label: 'Faculty & Staff' },
                  { id: 'events', label: 'School Events' },
                  { id: 'sports', label: 'Sports & Honors' },
                  { id: 'timeline', label: 'School History' },
                ].map((link) => (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateSection(link.id);
                      }}
                      className="inline-flex items-center gap-1.5 hover:text-blue-800 hover:translate-x-0.5 transition-all duration-200"
                    >
                      <span>{link.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Legacy Archive */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Archive
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li>
                  <a
                    href="#results"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection('results');
                    }}
                    className="inline-flex items-center gap-1.5 hover:text-blue-800 hover:translate-x-0.5 transition-all duration-200"
                  >
                    Academic Results
                  </a>
                </li>
                <li>
                  <a
                    href="#achievements"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection('achievements');
                    }}
                    className="inline-flex items-center gap-1.5 hover:text-blue-800 hover:translate-x-0.5 transition-all duration-200"
                  >
                    Achievements Gallery
                  </a>
                </li>
                <li>
                  <a
                    href="#drawings"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection('drawings');
                    }}
                    className="inline-flex items-center gap-1.5 hover:text-blue-800 hover:translate-x-0.5 transition-all duration-200"
                  >
                    Drawing Gallery
                  </a>
                </li>
                <li>
                  <a
                    href="#videos"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection('videos');
                    }}
                    className="inline-flex items-center gap-1.5 hover:text-blue-800 hover:translate-x-0.5 transition-all duration-200"
                  >
                    Event Video Archive
                  </a>
                </li>
                <li>
                  <a
                    href="#sports"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection('sports');
                    }}
                    className="inline-flex items-center gap-1.5 hover:text-blue-800 hover:translate-x-0.5 transition-all duration-200"
                  >
                    Sports &amp; Achievements
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact & Official Channels */}
            <div className="lg:col-span-4 space-y-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Campus Office
              </h3>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-xl bg-white border border-white shadow-[0_6px_14px_-6px_rgba(15,23,42,0.12)] flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-blue-800" aria-hidden="true" />
                  </span>
                  <span className="leading-relaxed">{collegeInfo.address}</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-white border border-white shadow-[0_6px_14px_-6px_rgba(15,23,42,0.12)] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-blue-800" aria-hidden="true" />
                  </span>
                  <a
                    href={`mailto:${collegeInfo.email}`}
                    className="hover:text-blue-800 transition-colors break-all"
                  >
                    {collegeInfo.email}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-white border border-white shadow-[0_6px_14px_-6px_rgba(15,23,42,0.12)] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-blue-800" aria-hidden="true" />
                  </span>
                  <a
                    href={`tel:${collegeInfo.phone.replace(/[^\d+]/g, '')}`}
                    className="font-mono-tabular hover:text-blue-800 transition-colors"
                  >
                    {collegeInfo.phone}
                  </a>
                </li>
              </ul>

              <div className="pt-2 flex items-center gap-3">
                <a
                  href={FACEBOOK_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit us on Facebook"
                  title="Facebook"
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 shadow-[0_6px_14px_-6px_rgba(15,23,42,0.12)] flex items-center justify-center text-slate-600 hover:text-[#1877F2] hover:border-[#1877F2]/30 hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-[18px] h-[18px] fill-current"
                    aria-hidden="true"
                  >
                    <path d="M22 12.06C22 6.504 17.523 2 12 2S2 6.504 2 12.06c0 5.022 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.522 1.492-3.915 3.777-3.915 1.094 0 2.238.197 2.238.197v2.476h-1.26c-1.243 0-1.63.775-1.63 1.57v1.887h2.773l-.443 2.91h-2.33V22c4.78-.756 8.437-4.918 8.437-9.94Z" />
                  </svg>
                </a>
                {(() => {
                  const whatsappUrl = buildWhatsAppUrl(collegeInfo.phone);
                  if (!whatsappUrl) return null;
                  return (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Chat with us on WhatsApp"
                      title="WhatsApp"
                      className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 shadow-[0_6px_14px_-6px_rgba(15,23,42,0.12)] flex items-center justify-center text-slate-600 hover:text-[#16a34a] hover:border-[#16a34a]/30 hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-[18px] h-[18px] fill-current"
                        aria-hidden="true"
                      >
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm0 18.15h-.01c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.21 8.21 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.21 8.23Zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.16 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.17-.48-.29Z" />
                      </svg>
                    </a>
                  );
                })()}
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-300/70 to-transparent" aria-hidden="true" />

          {/* Crisp Bottom Institutional Credit Strip */}
          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} {collegeInfo.name} · Crafted with pride by the Graduating Class.
            </p>
            <div className="flex items-center gap-4">
              {collegeInfo.isSamplePreview && (
                <p className="text-[11px] uppercase tracking-[0.14em] text-slate-400 font-medium">
                  Sample Institutional Preview
                </p>
              )}
              <button
                type="button"
                data-testid="stealth-admin-trigger"
                aria-label="Footer marker"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  if (e.pointerType === 'mouse' && e.button !== 0) return;
                  startAdminHold();
                }}
                onPointerUp={cancelAdminHold}
                onPointerLeave={cancelAdminHold}
                onPointerCancel={cancelAdminHold}
                onBlur={cancelAdminHold}
                onKeyDown={(e) => {
                  if (e.repeat) return;
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    startAdminHold();
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    cancelAdminHold();
                  }
                }}
                className="relative inline-flex items-center justify-center w-11 h-11 rounded-full select-none touch-manipulation [-webkit-touch-callout:none] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-300 cursor-default"
              >
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                    isHoldingTrigger ? 'bg-blue-700/70' : 'bg-slate-300/60'
                  }`}
                />
                {isHoldingTrigger && (
                  <svg
                    viewBox="0 0 32 32"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 m-auto w-8 h-8 -rotate-90"
                  >
                    <circle
                      cx="16"
                      cy="16"
                      r={HOLD_RING_RADIUS}
                      fill="none"
                      stroke="rgba(148,163,184,0.28)"
                      strokeWidth="2"
                    />
                    <motion.circle
                      cx="16"
                      cy="16"
                      r={HOLD_RING_RADIUS}
                      fill="none"
                      stroke="rgba(29,78,216,0.75)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray={HOLD_RING_CIRCUMFERENCE}
                      initial={{ strokeDashoffset: HOLD_RING_CIRCUMFERENCE }}
                      animate={{ strokeDashoffset: 0 }}
                      transition={{
                        duration: ADMIN_HOLD_DURATION_MS / 1000,
                        ease: 'linear',
                      }}
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Creator Signature */}
          <div className="mt-5 pt-4 border-t border-slate-200/75 flex items-center justify-center text-center">
            <p className="text-xs tracking-[0.03em] text-slate-500">
              Made by{' '}
              <a
                href={CREATOR_LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-800 hover:text-blue-800 underline decoration-slate-300 underline-offset-4 hover:decoration-blue-700 transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                James Bond
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Back-to-Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={scrollToTop}
            aria-label="Back to top"
            className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-30 w-11 h-11 rounded-full glass-surface-strong text-slate-800 hover:text-blue-800 flex items-center justify-center shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ArrowUp className="w-5 h-5" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
