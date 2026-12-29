import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award, BookOpen, Calendar, Milestone, Quote } from 'lucide-react';
import type { TimelineMilestone } from '../../types/portal';
import {
  buildOfficialSchoolHistory,
  sortTimelineChronological,
} from '../../utils/portalLogic';

interface TimelineSectionProps {
  milestones: TimelineMilestone[];
  loading: boolean;
  establishedYear?: number;
  facultyCount?: number;
  resultsCount?: number;
  achievementsCount?: number;
  eventsCount?: number;
  videosCount?: number;
}

export function TimelineSection({
  milestones,
  loading,
  establishedYear,
  facultyCount,
  resultsCount,
  achievementsCount,
  eventsCount,
  videosCount,
}: TimelineSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const baseYear =
    typeof establishedYear === 'number' && establishedYear >= 1800 && establishedYear <= 2026
      ? establishedYear
      : 1965;
  const yearsServing = Math.max(60, new Date().getFullYear() - baseYear);

  const displayedMilestones = useMemo(() => {
    const source =
      milestones.length > 0
        ? milestones
        : buildOfficialSchoolHistory({
            establishedYear: baseYear,
            facultyCount,
            eventsCount,
            videosCount,
            achievementsCount,
            hasResults: Boolean(resultsCount && resultsCount > 0),
          });
    return sortTimelineChronological(source);
  }, [
    milestones,
    baseYear,
    facultyCount,
    eventsCount,
    videosCount,
    achievementsCount,
    resultsCount,
  ]);

  const highlightStats = [
    {
      label: 'Years of Service',
      value: `${yearsServing}+`,
      detail: `Since ${baseYear}`,
      icon: Milestone,
    },
    {
      label: 'Educators & Staff',
      value: facultyCount && facultyCount > 0 ? String(facultyCount) : '13',
      detail: 'Dedicated school team',
      icon: BookOpen,
    },
    {
      label: 'Key Honors',
      value: achievementsCount && achievementsCount > 0 ? String(achievementsCount) : '3',
      detail: 'Taluka & State level',
      icon: Award,
    },
    {
      label: 'Campus Highlights',
      value:
        (eventsCount ?? 0) + (videosCount ?? 0) > 0
          ? String((eventsCount ?? 0) + (videosCount ?? 0))
          : '8',
      detail: 'Events & videos archived',
      icon: Calendar,
    },
  ];

  return (
    <section
      id="timeline"
      className="py-14 sm:py-20 scroll-mt-16 overflow-x-clip section-perf-contain"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-2.5 sm:space-y-3 mb-8 sm:mb-10"
        >
          <p className="text-[11px] sm:text-xs font-medium uppercase tracking-widest text-blue-800">
            Institutional Heritage · Since {baseYear}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.12] font-semibold text-slate-950">
            A Glorious Educational Journey Since {baseYear}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Government High School, Ranjol Kheni celebrates over {yearsServing} years of dedicated educational service—advancing rural education, nurturing generations of alumni, and achieving proud academic milestones across Bidar District and Karnataka.
          </p>
        </motion.div>

        {/* Heritage Summary Strip (editorial hairline dividers, zero pill clutter) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface-strong rounded-3xl p-5 sm:p-7 mb-12 sm:mb-16 border border-slate-200/80"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-slate-200/80">
            {highlightStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className={`${
                    idx < 2 ? 'pb-4 lg:pb-1 pt-1' : 'pt-4 pb-1 lg:pt-1 border-t border-slate-200/80 lg:border-t-0'
                  } ${
                    idx % 2 === 0 ? 'pr-4 lg:px-6' : 'pl-4 lg:px-6 border-l border-slate-200/80 lg:border-l-0'
                  } ${idx === 0 ? 'lg:pl-2' : ''} ${
                    idx === highlightStats.length - 1 ? 'lg:pr-2' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-blue-800 mb-1.5">
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{stat.label}</span>
                  </div>
                  <p className="font-display text-3xl sm:text-4xl font-semibold text-slate-950 font-mono-tabular leading-none">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5">{stat.detail}</p>
                </div>
              );
            })}
          </div>
        </motion.div>

        {loading ? (
          <div className="relative max-w-5xl mx-auto">
            <div
              className="absolute left-4 md:left-1/2 top-2 bottom-2 w-px bg-gradient-to-b from-blue-200 via-slate-300 to-blue-200 md:-translate-x-1/2"
              aria-hidden="true"
            />
            <div className="space-y-10 sm:space-y-12">
              {Array.from({ length: 4 }).map((_, i) => {
                const isRight = i % 2 === 1;
                return (
                  <div
                    key={i}
                    className={`relative flex items-start md:items-center ${
                      isRight ? 'md:flex-row-reverse' : 'md:flex-row'
                    }`}
                  >
                    <div
                      className="absolute left-4 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-slate-200 skeleton-shimmer z-10 mt-1 md:mt-0"
                      aria-hidden="true"
                    />
                    <div className="hidden md:block md:w-1/2" />
                    <div
                      className={`pl-12 md:pl-0 w-full md:w-1/2 ${
                        isRight ? 'md:pr-12' : 'md:pl-12'
                      }`}
                    >
                      <div className="glass-surface rounded-2xl p-6 space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-14 rounded-md skeleton-shimmer" />
                          <div className="h-3.5 w-24 rounded-md skeleton-shimmer" />
                        </div>
                        <div className="h-6 w-2/3 rounded-lg skeleton-shimmer" />
                        <div className="space-y-2">
                          <div className="h-3.5 w-full rounded-md skeleton-shimmer" />
                          <div className="h-3.5 w-4/5 rounded-md skeleton-shimmer" />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="relative max-w-5xl mx-auto">
            {/* Vertical Timeline Rail */}
            <div
              className="absolute left-4 md:left-1/2 top-2 bottom-2 w-px bg-gradient-to-b from-blue-300 via-slate-300 to-blue-300 md:-translate-x-1/2"
              aria-hidden="true"
            />

            <div className="space-y-8 sm:space-y-11">
              {displayedMilestones.map((item, idx) => {
                const isRight = idx % 2 === 1;
                return (
                  <motion.div
                    key={item.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.42,
                      delay: (idx % 4) * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`relative flex items-start md:items-center ${
                      isRight ? 'md:flex-row-reverse' : 'md:flex-row'
                    }`}
                  >
                    {/* Timeline Node Marker */}
                    <div
                      className="absolute left-4 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-blue-700 flex items-center justify-center shadow-sm z-10 mt-1 md:mt-0"
                      aria-hidden="true"
                    >
                      <Milestone className="w-3.5 h-3.5 text-blue-800" />
                    </div>

                    {/* Spacer on desktop for alternating side */}
                    <div className="hidden md:block md:w-1/2" />

                    {/* Alternating Card */}
                    <div
                      className={`pl-12 md:pl-0 w-full md:w-1/2 ${
                        isRight ? 'md:pr-12' : 'md:pl-12'
                      }`}
                    >
                      <div className="glass-surface rounded-2xl p-5 sm:p-6 border border-white/90 hover:bg-white/95 transition-colors space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono-tabular font-semibold text-blue-800 text-sm">
                            {item.year}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                        </div>
                        <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Closing Legacy Tribute */}
        <motion.blockquote
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 sm:mt-18 max-w-3xl mx-auto text-center glass-surface rounded-3xl px-6 sm:px-10 py-8 sm:py-10 border border-blue-100/80 space-y-3"
        >
          <Quote className="w-6 h-6 text-blue-700/70 mx-auto" aria-hidden="true" />
          <p className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 leading-snug">
            The school&apos;s history is its legacy, and its students are its greatest achievement.
          </p>
          <footer className="text-xs font-medium uppercase tracking-widest text-slate-500">
            Government High School, Ranjol Kheni · Bidar, Karnataka
          </footer>
        </motion.blockquote>
      </div>
    </section>
  );
}
