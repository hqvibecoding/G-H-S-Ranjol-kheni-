import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

interface GlassModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

let activeModalLockCount = 0;
let savedBodyOverflow = '';

export function lockBodyScroll() {
  if (typeof document === 'undefined') return () => {};
  if (activeModalLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeModalLockCount += 1;
  return () => {
    activeModalLockCount = Math.max(0, activeModalLockCount - 1);
    if (activeModalLockCount === 0) {
      document.body.style.overflow = savedBodyOverflow;
    }
  };
}

export function GlassModal({
  open,
  onClose,
  title,
  maxWidthClass = 'max-w-2xl',
  children,
}: GlassModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const unlock = lockBodyScroll();
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unlock();
    };
  }, [open, onClose]);

  const modalContent = (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] w-full h-[100dvh] flex items-center justify-center p-3 sm:p-6 overflow-hidden overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: 8 }
            }
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 my-auto w-full ${maxWidthClass} glass-surface-strong rounded-2xl sm:rounded-3xl max-h-[85dvh] sm:max-h-[88dvh] flex flex-col overflow-hidden`}
          >
            <div className="shrink-0 z-20 flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 bg-white/90 backdrop-blur-md border-b border-slate-200/70">
              <h2 className="font-display text-lg sm:text-2xl font-semibold text-slate-900 truncate">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-7">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(modalContent, document.body);
}
