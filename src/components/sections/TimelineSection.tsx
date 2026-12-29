import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award, BookOpen, Calendar, Maximize2, Milestone, Quote } from 'lucide-react';
import type { TimelineMilestone } from '../../types/portal';
import {
  buildOfficialSchoolHistory,
  sortTimelineChronological,
} from '../../utils/portalLogic';
import { GlassModal } from '../ui/GlassModal';
import { SpotlightCard } from '../ui/SpotlightCard';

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

// 7 distinct jewel-toned palettes so every History card has its own unmistakable color
const SPOTLIGHT_PALETTES = [
  {
    primary: 'rgba(16, 185, 129, 0.30)',
    secondary: 'rgba(6, 182, 212, 0.20)',
    nodeBorder: 'border-emerald-500',
    iconColor: 'text-emerald-700',
    iconHoverColor: 'group-hover:text-emerald-700',
    yearColor: 'text-emerald-800',
  },
  {
    primary: 'rgba(37, 99, 235, 0.30)',
    secondary: 'rgba(79, 70, 229, 0.20)',
    nodeBorder: 'border-blue-600',
    iconColor: 'text-blue-700',
    iconHoverColor: 'group-hover:text-blue-700',
    yearColor: 'text-blue-800',
  },
  {
    primary: 'rgba(245, 158, 11, 0.32)',
    secondary: 'rgba(249, 115, 22, 0.20)',
    nodeBorder: 'border-amber-500',
    iconColor: 'text-amber-700',
    iconHoverColor: 'group-hover:text-amber-700',
    yearColor: 'text-amber-800',
  },
  {
    primary: 'rgba(244, 63, 94, 0.30)',
    secondary: 'rgba(236, 72, 153, 0.18)',
    nodeBorder: 'border-rose-500',
    iconColor: 'text-rose-700',
    iconHoverColor: 'group-hover:text-rose-700',
    yearColor: 'text-rose-800',
  },
  {
    primary: 'rgba(124, 58, 237, 0.30)',
    secondary: 'rgba(168, 85, 247, 0.20)',
    nodeBorder: 'border-violet-600',
    iconColor: 'text-violet-700',
    iconHoverColor: 'group-hover:text-violet-700',
    yearColor: 'text-violet-800',
  },
  {
    primary: 'rgba(6, 182, 212, 0.30)',
    secondary: 'rgba(59, 130, 246, 0.20)',
    nodeBorder: 'border-cyan-500',
    iconColor: 'text-cyan-700',
    iconHoverColor: 'group-hover:text-cyan-700',
    yearColor: 'text-cyan-800',
  },
  {
    primary: 'rgba(249, 115, 22, 0.30)',
    secondary: 'rgba(239, 68, 68, 0.18)',
    nodeBorder: 'border-orange-500',
    iconColor: 'text-orange-700',
    iconHoverColor: 'group-hover:text-orange-700',
    yearColor: 'text-orange-800',
  },
];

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
  const [activeMilestone, setActiveMilestone] = useState<TimelineMilestone | null>(null);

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
      accent: 'text-emerald-700',
    },
    {
      label: 'Educators & Staff',
      value: facultyCount && facultyCount > 0 ? String(facultyCount) : '13',
      detail: 'Dedicated school team',
      icon: BookOpen,
      accent: 'text-blue-700',
    },
    {
      label: 'Key Honors',
      value: achievementsCount && achievementsCount > 0 ? String(achievementsCount) : '3',
      detail: 'Taluka & State level',
      icon: Award,
      accent: 'text-amber-700',
    },
    {
      label: 'Campus Highlights',
      value:
        (eventsCount ?? 0) + (videosCount ?? 0) > 0
          ? String((eventsCount ?? 0) + (videosCount ?? 0))
          : '8',
      detail: 'Events & videos archived',
      icon: Calendar,
      accent: 'text-violet-700',
    },
  ];

  const activeIndex = activeMilestone
    ? displayedMilestones.findIndex((m) => m.id === activeMilestone.id)
    : -1;
  const activePalette =
    SPOTLIGHT_PALETTES[Math.max(0, activeIndex) % SPOTLIGHT_PALETTES.length];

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

        {/* Heritage Summary Strip with Elevated Multi-Color Glass */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12 sm:mb-16"
        >
          <SpotlightCard
            spotlightColor="rgba(37, 99, 235, 0.24)"
            secondaryColor="rgba(16, 185, 129, 0.18)"
            autoPhase={0.3}
            className="p-5 sm:p-7 rounded-3xl hover:-translate-y-1"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-slate-200/70">
              {highlightStats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className={`${
                      idx < 2
                        ? 'pb-4 lg:pb-1 pt-1'
                        : 'pt-4 pb-1 lg:pt-1 border-t border-slate-200/70 lg:border-t-0'
                    } ${
                      idx % 2 === 0
                        ? 'pr-4 lg:px-6'
                        : 'pl-4 lg:px-6 border-l border-slate-200/70 lg:border-l-0'
                    } ${idx === 0 ? 'lg:pl-2' : ''} ${
                      idx === highlightStats.length - 1 ? 'lg:pr-2' : ''
                    }`}
                  >
                    <div className={`flex items-center gap-2 text-xs font-medium ${stat.accent} mb-1.5`}>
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
          </SpotlightCard>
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
            {/* Colorful Gradient Vertical Timeline Rail */}
            <div
              className="absolute left-4 md:left-1/2 top-2 bottom-2 w-[2px] bg-gradient-to-b from-emerald-400 via-blue-500 to-violet-500 opacity-55 md:-translate-x-1/2 rounded-full"
              aria-hidden="true"
            />

            <div className="space-y-9 sm:space-y-12">
              {displayedMilestones.map((item, idx) => {
                const isRight = idx % 2 === 1;
                const palette = SPOTLIGHT_PALETTES[idx % SPOTLIGHT_PALETTES.length];
                return (
                  <motion.div
                    key={item.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.48,
                      delay: (idx % 4) * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`relative flex items-start md:items-center ${
                      isRight ? 'md:flex-row-reverse' : 'md:flex-row'
                    }`}
                  >
                    {/* Color-Coded Timeline Node Marker */}
                    <div
                      className={`absolute left-4 md:left-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white/95 backdrop-blur-md border-2 ${palette.nodeBorder} flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(15,23,42,0.22)] z-10 mt-1 md:mt-0`}
                      aria-hidden="true"
                    >
                      <Milestone className={`w-4 h-4 ${palette.iconColor}`} />
                    </div>

                    {/* Spacer on desktop for alternating side */}
                    <div className="hidden md:block md:w-1/2" />

                    {/* Elevated Distinct-Color Glass Spotlight Card */}
                    <div
                      className={`pl-14 md:pl-0 w-full md:w-1/2 ${
                        isRight ? 'md:pr-12' : 'md:pl-12'
                      }`}
                    >
                      <div className="relative">
                        <SpotlightCard
                          spotlightColor={palette.primary}
                          secondaryColor={palette.secondary}
                          autoPhase={idx * 1.15}
                          role="button"
                          tabIndex={0}
                          data-testid={`history-card-${idx}`}
                          aria-label={`Read full milestone: ${item.year} ${item.title}`}
                          onClick={() => setActiveMilestone(item)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveMilestone(item);
                            }
                          }}
                          className="group rounded-3xl p-5 sm:p-6 -translate-y-0.5 hover:-translate-y-2 hover:bg-white/75 hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_32px_62px_-16px_rgba(15,23,42,0.26),0_14px_28px_-12px_rgba(15,23,42,0.14)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`font-mono-tabular font-bold ${palette.yearColor} text-sm`}>
                                  {item.year}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-medium">{item.category}</span>
                              </div>
                              <Maximize2
                                className={`w-3.5 h-3.5 text-slate-400 ${palette.iconHoverColor} transition-colors shrink-0`}
                                aria-hidden="true"
                              />
                            </div>
                            <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 leading-snug">
                              {item.title}
                            </h3>
                            <p className="text-sm text-slate-700 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </SpotlightCard>
                        {/* Grounded floating lift shadow underneath each card */}
                        <div
                          aria-hidden="true"
                          className="floating-ground-shadow mx-auto w-[80%] h-3 -mt-0.5 rounded-full pointer-events-none"
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Closing Legacy Tribute with Elevated Indigo/Amber Glass */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 sm:mt-18 max-w-3xl mx-auto"
        >
          <SpotlightCard
            spotlightColor="rgba(124, 58, 237, 0.28)"
            secondaryColor="rgba(245, 158, 11, 0.20)"
            autoPhase={2.2}
            className="rounded-3xl px-6 sm:px-10 py-8 sm:py-10 text-center hover:-translate-y-1.5"
          >
            <blockquote className="space-y-3">
              <Quote className="w-6 h-6 text-violet-700/80 mx-auto" aria-hidden="true" />
              <p className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 leading-snug">
                The school&apos;s history is its legacy, and its students are its greatest achievement.
              </p>
              <footer className="text-xs font-medium uppercase tracking-widest text-slate-500">
                Government High School, Ranjol Kheni · Bidar, Karnataka
              </footer>
            </blockquote>
          </SpotlightCard>
        </motion.div>
      </div>

      {/* History Milestone Elevated Glass Spotlight Popup */}
      <GlassModal
        open={Boolean(activeMilestone)}
        onClose={() => setActiveMilestone(null)}
        title={activeMilestone?.title ?? 'School History'}
        maxWidthClass="max-w-2xl"
      >
        {activeMilestone && (
          <SpotlightCard
            spotlightColor={activePalette.primary}
            secondaryColor={activePalette.secondary}
            autoPhase={0.9}
            data-testid="history-popup-spotlight"
            className="rounded-3xl p-6 sm:p-8"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
                <span
                  className={`inline-flex items-center gap-1.5 font-mono-tabular font-bold ${activePalette.yearColor} text-sm`}
                >
                  <Milestone className={`w-4 h-4 ${activePalette.iconColor}`} aria-hidden="true" />
                  {activeMilestone.year}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-700">
                  {activeMilestone.category}
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 leading-snug">
                {activeMilestone.title}
              </h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {activeMilestone.description}
              </p>
              <p className="pt-2 text-xs uppercase tracking-widest text-slate-500">
                Government High School, Ranjol Kheni · Est. {baseYear}
              </p>
            </div>
          </SpotlightCard>
        )}
      </GlassModal>
    </section>
  );
}
