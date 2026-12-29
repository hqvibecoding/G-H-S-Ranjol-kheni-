import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getResultDescriptionPreview } from '../../utils/portalLogic';

interface ExpandableDescriptionProps {
  text: string;
  className?: string;
  testIdPrefix?: string;
  /** Reset expanded state when the active item changes. */
  resetKey?: string;
}

export function ExpandableDescription({
  text,
  className = 'text-sm sm:text-base text-slate-700 leading-relaxed',
  testIdPrefix = 'media-description',
  resetKey,
}: ExpandableDescriptionProps) {
  const [expanded, setExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const previewRef = useRef<HTMLParagraphElement | null>(null);
  const expandedRef = useRef<HTMLDivElement | null>(null);

  const preview = useMemo(() => getResultDescriptionPreview(text), [text]);

  useEffect(() => {
    setExpanded(false);
  }, [resetKey, text]);

  useEffect(() => {
    if (!expanded) return;
    const frame = window.requestAnimationFrame(() => {
      expandedRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [expanded]);

  useEffect(() => {
    if (expanded) return;
    const el = previewRef.current;
    if (!el) return;

    const measure = () => {
      setIsOverflowing(el.scrollWidth > el.clientWidth + 1);
    };

    measure();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (observer) observer.observe(el);
    window.addEventListener('resize', measure);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [expanded, preview.firstLine]);

  if (!preview.fullText) return null;

  const showMoreButton = preview.hasExtraLines || isOverflowing;

  if (expanded) {
    return (
      <div ref={expandedRef} className="min-w-0">
        <p
          data-testid={`${testIdPrefix}-full`}
          className={`${className} whitespace-pre-line break-words`}
        >
          {preview.fullText}{' '}
          <button
            type="button"
            data-testid={`${testIdPrefix}-less-btn`}
            aria-expanded={true}
            onClick={() => setExpanded(false)}
            className="inline text-sm font-semibold text-blue-700 hover:text-blue-900 underline-offset-2 hover:underline transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            Less
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-baseline gap-2 min-w-0 max-w-full">
      <p
        ref={previewRef}
        data-testid={`${testIdPrefix}-preview`}
        className={`${className} truncate min-w-0`}
      >
        {preview.firstLine}
      </p>
      {showMoreButton && (
        <button
          type="button"
          data-testid={`${testIdPrefix}-more-btn`}
          aria-expanded={false}
          onClick={() => setExpanded(true)}
          className="shrink-0 text-sm font-semibold text-blue-700 hover:text-blue-900 underline-offset-2 hover:underline transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
        >
          More
        </button>
      )}
    </div>
  );
}
