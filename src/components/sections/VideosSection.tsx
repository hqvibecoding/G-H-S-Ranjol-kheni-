import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Download,
  ExternalLink,
  Film,
  Maximize2,
  Play,
  X,
} from 'lucide-react';
import type { CollegeVideo } from '../../types/portal';
import { downloadMediaFile } from '../../utils/downloadMedia';
import { parseVideoSource, resolveVideoThumbnailUrl, sortVideos } from '../../utils/portalLogic';
import { ExpandableDescription } from '../ui/ExpandableDescription';
import { GlassModal } from '../ui/GlassModal';
import { LazyImage } from '../ui/LazyImage';

interface VideosSectionProps {
  videos: CollegeVideo[];
  loading: boolean;
}

const INITIAL_REEL_COUNT = 6;

export function VideosSection({ videos, loading }: VideosSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visibleReelCount, setVisibleReelCount] = useState(INITIAL_REEL_COUNT);
  const [activeVideo, setActiveVideo] = useState<CollegeVideo | null>(null);
  const [fullScreenVideo, setFullScreenVideo] = useState<CollegeVideo | null>(null);
  const [modalVideoError, setModalVideoError] = useState(false);
  const [fullScreenVideoError, setFullScreenVideoError] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const fullScreenVideoRef = useRef<HTMLVideoElement | null>(null);

  const orderedVideos = useMemo(() => sortVideos(videos), [videos]);
  const featuredVideo = orderedVideos[0] ?? null;
  const featuredSource = useMemo(
    () => (featuredVideo ? parseVideoSource(featuredVideo.videoUrl) : null),
    [featuredVideo]
  );
  const featuredPoster = featuredVideo ? resolveVideoThumbnailUrl(featuredVideo) : undefined;

  const remainingList = useMemo(() => orderedVideos.slice(1), [orderedVideos]);
  const visibleReels = useMemo(
    () => remainingList.slice(0, visibleReelCount),
    [remainingList, visibleReelCount]
  );
  const hiddenReelCount = Math.max(0, remainingList.length - visibleReels.length);

  useEffect(() => {
    setModalVideoError(false);
  }, [activeVideo?.id]);

  useEffect(() => {
    setFullScreenVideoError(false);
  }, [fullScreenVideo?.id]);

  const handleDownloadVideo = useCallback(
    async (vid: CollegeVideo, srcUrl: string) => {
      if (downloadingId === vid.id) return;
      setDownloadingId(vid.id);
      try {
        await downloadMediaFile(srcUrl, vid.title, 'video');
      } finally {
        window.setTimeout(() => {
          setDownloadingId((curr) => (curr === vid.id ? null : curr));
        }, 600);
      }
    },
    [downloadingId]
  );

  const activeSource = useMemo(
    () => (activeVideo ? parseVideoSource(activeVideo.videoUrl) : null),
    [activeVideo]
  );

  const fullScreenSource = useMemo(
    () => (fullScreenVideo ? parseVideoSource(fullScreenVideo.videoUrl) : null),
    [fullScreenVideo]
  );

  const openFullVideo = useCallback((vid: CollegeVideo) => {
    setActiveVideo(null);
    setFullScreenVideo(vid);
  }, []);

  const closeFullVideo = useCallback(() => {
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    setFullScreenVideo(null);
  }, []);

  // Lock body scroll & close fullscreen overlay with Escape
  useEffect(() => {
    if (!fullScreenVideo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeFullVideo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [fullScreenVideo, closeFullVideo]);

  const handleRequestNativeFullscreen = useCallback(() => {
    const videoEl = fullScreenVideoRef.current;
    if (!videoEl) return;
    if (typeof videoEl.requestFullscreen === 'function') {
      void videoEl.requestFullscreen().catch(() => {});
    } else if (
      'webkitEnterFullscreen' in videoEl &&
      typeof (videoEl as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen === 'function'
    ) {
      (videoEl as HTMLVideoElement & { webkitEnterFullscreen: () => void }).webkitEnterFullscreen();
    }
  }, []);

  return (
    <section
      id="videos"
      className="py-14 sm:py-20 scroll-mt-16 overflow-x-clip section-perf-contain"
      data-testid="videos-section"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12"
        >
          <div className="max-w-2xl space-y-2.5 sm:space-y-3">
            <p className="text-[11px] sm:text-xs font-medium uppercase tracking-widest text-blue-800">
              Campus Cinema &amp; Highlights
            </p>
            <h2 className="font-display section-headline-single font-semibold text-slate-950">
              Event Video Archive
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Watch featured school screenings and browse numbered campus film reels in crisp HD—tap any reel to watch or save.
            </p>
          </div>
          {!loading && orderedVideos.length > 0 && (
            <p className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-slate-500 shrink-0">
              {String(orderedVideos.length).padStart(2, '0')} Films Archived
            </p>
          )}
        </motion.div>

        {loading ? (
          <div className="space-y-8">
            <div className="rounded-[2rem] overflow-hidden bg-slate-950/90 border border-slate-800 grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-7 aspect-video skeleton-shimmer opacity-25" />
              <div className="lg:col-span-5 p-8 space-y-4">
                <div className="h-4 w-28 rounded skeleton-shimmer opacity-25" />
                <div className="h-8 w-4/5 rounded skeleton-shimmer opacity-25" />
                <div className="h-4 w-full rounded skeleton-shimmer opacity-25" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-3xl overflow-hidden bg-white border border-slate-200/80 shadow-sm">
                  <div className="aspect-video w-full skeleton-shimmer" />
                  <div className="p-4 space-y-2">
                    <div className="h-5 w-3/4 rounded skeleton-shimmer" />
                    <div className="h-3.5 w-1/2 rounded skeleton-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : !featuredVideo || !featuredSource ? (
          <div className="glass-surface rounded-3xl p-12 text-center text-slate-600">
            No school event videos published yet.
          </div>
        ) : (
          <div className="space-y-10 sm:space-y-12" data-testid="videos-grid">
            {/* Featured Screening Theater Showcase (#01) */}
            <motion.article
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="group relative"
              data-testid="featured-video-card"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[2rem] overflow-hidden bg-gradient-to-br from-slate-950 via-[#0e172a] to-[#13203b] border border-slate-800/90 shadow-[0_32px_70px_-24px_rgba(15,23,42,0.52),inset_0_1px_0_rgba(255,255,255,0.12)]">
                {/* Left Widescreen Preview Stage */}
                <div className="lg:col-span-7 relative aspect-video lg:aspect-auto lg:min-h-[340px] overflow-hidden bg-black">
                  <button
                    type="button"
                    onClick={() => setActiveVideo(featuredVideo)}
                    aria-label={`Play video: ${featuredVideo.title}`}
                    className="absolute inset-0 w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400"
                  >
                    {featuredPoster ? (
                      <LazyImage
                        src={featuredPoster}
                        alt={`${featuredVideo.title} featured screening`}
                        imgWidth={1280}
                        fallbackType="event"
                        fallbackName={featuredVideo.eventName}
                        wrapperClassName="w-full h-full"
                        className="w-full h-full object-cover opacity-90 group-hover:scale-105 group-hover:opacity-100 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                    ) : featuredSource.kind === 'direct' ? (
                      <video
                        src={`${featuredSource.srcUrl}#t=0.5`}
                        preload="metadata"
                        muted
                        playsInline
                        className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700 pointer-events-none"
                      />
                    ) : (
                      <LazyImage
                        src={undefined}
                        alt={`${featuredVideo.title} featured screening`}
                        fallbackType="event"
                        fallbackName={featuredVideo.eventName}
                        wrapperClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-tr from-slate-950/70 via-slate-950/15 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/90 text-slate-950 flex items-center justify-center shadow-[0_18px_38px_-10px_rgba(0,0,0,0.65)] group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                        <Play className="w-7 h-7 fill-current ml-1" />
                      </span>
                    </span>
                  </button>

                  {/* Top-left subtle cinema reel index */}
                  <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 text-[11px] font-mono-tabular uppercase tracking-[0.16em] text-white/95 bg-slate-950/65 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" aria-hidden="true" />
                    <span>01 · Featured</span>
                  </div>
                </div>

                {/* Right Cinema Details Panel */}
                <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 text-white">
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200/90 font-medium">
                      <Film className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{featuredVideo.eventName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{featuredVideo.year}</span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-snug text-white">
                      {featuredVideo.title}
                    </h3>
                    {featuredVideo.description && (
                      <p className="text-sm text-slate-300/90 leading-relaxed line-clamp-3">
                        {featuredVideo.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveVideo(featuredVideo)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-950 hover:bg-blue-50 text-xs sm:text-sm font-semibold shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      Watch Now
                    </button>
                    <button
                      type="button"
                      onClick={() => openFullVideo(featuredVideo)}
                      aria-label={`Full view video: ${featuredVideo.title}`}
                      title="Full Video"
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 text-white border border-white/25 backdrop-blur-md transition-all hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <Maximize2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                    {featuredSource.kind === 'direct' ? (
                      <button
                        type="button"
                        disabled={downloadingId === featuredVideo.id}
                        onClick={() => handleDownloadVideo(featuredVideo, featuredSource.srcUrl)}
                        aria-label={`Download HD video: ${featuredVideo.title}`}
                        title="Download HD"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white border border-blue-400/40 shadow-md transition-all hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                      </button>
                    ) : featuredSource.kind === 'youtube' || featuredSource.kind === 'vimeo' ? (
                      <a
                        href={featuredVideo.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open HD video: ${featuredVideo.title}`}
                        title="Open HD Video"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/40 shadow-md transition-all hover:scale-105"
                      >
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
              <div
                aria-hidden="true"
                className="floating-ground-shadow mx-auto w-[86%] h-4 -mt-1 rounded-full pointer-events-none"
              />
            </motion.article>

            {/* Remaining Videos: Numbered Cinema Reel Grid */}
            {visibleReels.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent" aria-hidden="true" />
                  <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-slate-500 shrink-0">
                    More Campus Reels
                  </p>
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent" aria-hidden="true" />
                </div>

                <div
                  className={`grid gap-6 sm:gap-7 ${
                    visibleReels.length === 1
                      ? 'grid-cols-1 max-w-md mx-auto'
                      : visibleReels.length === 2
                        ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto'
                        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  {visibleReels.map((vid, idx) => {
                    const parsed = parseVideoSource(vid.videoUrl);
                    const posterUrl = resolveVideoThumbnailUrl(vid);
                    const reelNumber = String(idx + 2).padStart(2, '0');

                    return (
                      <motion.article
                        key={vid.id}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{
                          duration: 0.42,
                          delay: (idx % 3) * 0.05,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="group flex flex-col"
                      >
                        <div className="w-full h-full flex flex-col rounded-3xl overflow-hidden bg-slate-950 p-1.5 border border-slate-800/90 shadow-[0_22px_44px_-18px_rgba(15,23,42,0.40)] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_30px_56px_-18px_rgba(15,23,42,0.52)]">
                          <div className="relative aspect-video w-full overflow-hidden rounded-[1.25rem] bg-slate-900">
                            <button
                              type="button"
                              onClick={() => setActiveVideo(vid)}
                              aria-label={`Play video: ${vid.title}`}
                              className="absolute inset-0 w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400"
                            >
                              {posterUrl ? (
                                <LazyImage
                                  src={posterUrl}
                                  alt={`${vid.title} video thumbnail`}
                                  imgWidth={800}
                                  fallbackType="event"
                                  fallbackName={vid.eventName}
                                  wrapperClassName="w-full h-full"
                                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 group-hover:opacity-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                                />
                              ) : parsed.kind === 'direct' ? (
                                <video
                                  src={`${parsed.srcUrl}#t=0.5`}
                                  preload="metadata"
                                  muted
                                  playsInline
                                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                                />
                              ) : (
                                <LazyImage
                                  src={undefined}
                                  alt={`${vid.title} video thumbnail`}
                                  fallbackType="event"
                                  fallbackName={vid.eventName}
                                  wrapperClassName="w-full h-full"
                                  className="w-full h-full object-cover"
                                />
                              )}
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent"
                              />
                              <span
                                aria-hidden="true"
                                className="absolute inset-0 flex items-center justify-center"
                              >
                                <span className="w-12 h-12 rounded-full bg-white/90 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                                  <Play className="w-4 h-4 fill-current ml-0.5" />
                                </span>
                              </span>
                            </button>

                            <span className="pointer-events-none absolute top-2.5 left-2.5 font-mono-tabular text-[10px] font-semibold tracking-wider text-white/95 bg-slate-950/70 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/15">
                              {reelNumber}
                            </span>

                            <button
                              type="button"
                              data-testid={`open-video-card-fullscreen-btn-${idx + 1}`}
                              aria-label={`Full view video: ${vid.title}`}
                              title="Full Video"
                              onClick={(e) => {
                                e.stopPropagation();
                                openFullVideo(vid);
                              }}
                              className="absolute bottom-2.5 right-2.5 z-20 inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-950/65 hover:bg-blue-600 text-white backdrop-blur-md border border-white/30 transition-all hover:scale-105 cursor-pointer"
                            >
                              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setActiveVideo(vid)}
                            className="p-4 flex-1 flex flex-col justify-between gap-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400 rounded-b-[1.25rem]"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-[11px] text-blue-200/80">
                                <span className="truncate font-medium">{vid.eventName}</span>
                                <span className="font-mono-tabular inline-flex items-center gap-1 shrink-0 text-slate-400">
                                  <Calendar className="w-3 h-3" aria-hidden="true" />
                                  {vid.year}
                                </span>
                              </div>
                              <h3 className="font-display text-lg font-semibold text-white leading-snug group-hover:text-blue-200 transition-colors">
                                {vid.title}
                              </h3>
                            </div>
                            {vid.description && (
                              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                                {vid.description}
                              </p>
                            )}
                          </button>
                        </div>

                        <div
                          aria-hidden="true"
                          className="floating-ground-shadow mx-auto w-3/4 h-3 -mt-0.5 rounded-full pointer-events-none"
                        />
                      </motion.article>
                    );
                  })}
                </div>

                {hiddenReelCount > 0 && (
                  <div className="pt-2 flex justify-center">
                    <button
                      type="button"
                      data-testid="videos-show-more-btn"
                      onClick={() => setVisibleReelCount((prev) => prev + INITIAL_REEL_COUNT)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full glass-surface-strong border border-white/90 text-sm font-semibold text-slate-900 shadow-[0_10px_24px_-10px_rgba(15,23,42,0.18)] hover:bg-white hover:text-blue-800 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      Show More Reels
                      <span className="font-mono-tabular text-xs font-medium text-slate-500">
                        ({hiddenReelCount} more)
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      <GlassModal
        open={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        title={activeVideo?.title ?? 'Event Video'}
        maxWidthClass="max-w-4xl"
      >
        {activeVideo && activeSource && (
          <div className="space-y-4">
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-200/80 shadow-lg">
              {activeSource.kind === 'youtube' || activeSource.kind === 'vimeo' ? (
                <iframe
                  src={activeSource.embedUrl}
                  title={activeVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : activeSource.kind === 'direct' ? (
                modalVideoError ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-200 text-sm p-6 text-center">
                    <p>This video could not be streamed right now. You can download it directly in HD.</p>
                    <button
                      type="button"
                      onClick={() => handleDownloadVideo(activeVideo, activeSource.srcUrl)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      Download HD Video
                    </button>
                  </div>
                ) : (
                  <video
                    src={activeSource.srcUrl}
                    poster={resolveVideoThumbnailUrl(activeVideo)}
                    controls
                    autoPlay
                    playsInline
                    preload="metadata"
                    onError={() => setModalVideoError(true)}
                    className="w-full h-full object-contain bg-black"
                  />
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300 text-sm p-6 text-center">
                  Unable to play this video link. Please verify the URL in the Admin Panel.
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-blue-800">{activeVideo.eventName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{activeVideo.year}</span>
              </div>

              <div className="inline-flex items-center gap-2.5">
                <button
                  type="button"
                  data-testid="open-video-fullscreen-btn"
                  aria-label="Full view video"
                  title="Full Video"
                  onClick={() => openFullVideo(activeVideo)}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white backdrop-blur-2xl border border-white/60 shadow-[0_10px_28px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.55)] transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
                >
                  <Maximize2 className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>

                {activeSource.kind === 'direct' ? (
                  <button
                    type="button"
                    data-testid="download-video-hd-btn"
                    aria-label="Download HD video"
                    title="Download HD"
                    disabled={downloadingId === activeVideo.id}
                    onClick={() => handleDownloadVideo(activeVideo, activeSource.srcUrl)}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-blue-600/85 hover:bg-blue-700 disabled:opacity-60 text-white backdrop-blur-2xl border border-white/60 shadow-[0_10px_28px_rgba(29,78,216,0.38),inset_0_1px_0_rgba(255,255,255,0.55)] transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
                  >
                    <Download className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                ) : activeSource.kind === 'youtube' || activeSource.kind === 'vimeo' ? (
                  <a
                    href={activeVideo.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="open-video-hd-link"
                    aria-label="Open HD video"
                    title="Open HD Video"
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-blue-600/85 hover:bg-blue-700 text-white backdrop-blur-2xl border border-white/60 shadow-[0_10px_28px_rgba(29,78,216,0.38),inset_0_1px_0_rgba(255,255,255,0.55)] transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <ExternalLink className="w-[18px] h-[18px]" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>

            {activeVideo.description && (
              <ExpandableDescription
                text={activeVideo.description}
                resetKey={activeVideo.id}
                testIdPrefix="video-description"
              />
            )}
          </div>
        )}
      </GlassModal>

      {/* Edge-to-Edge Full Video Overlay */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {fullScreenVideo && fullScreenSource && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="fixed inset-0 z-[100] bg-slate-950 flex flex-col"
                role="dialog"
                aria-modal="true"
                aria-label={`Full video: ${fullScreenVideo.title}`}
                data-testid="video-fullscreen-overlay"
              >
                {/* Top floating controls */}
                <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-gradient-to-b from-black/80 to-transparent shrink-0">
                  <div className="min-w-0">
                    <h2 className="font-display text-lg sm:text-2xl font-semibold text-white truncate">
                      {fullScreenVideo.title}
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <span>{fullScreenVideo.eventName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{fullScreenVideo.year}</span>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-2 shrink-0">
                    {fullScreenSource.kind === 'direct' && (
                      <>
                        <button
                          type="button"
                          onClick={handleRequestNativeFullscreen}
                          aria-label="Expand native fullscreen"
                          title="Fullscreen"
                          className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white backdrop-blur-xl border border-white/35 transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                        >
                          <Maximize2 className="w-[17px] h-[17px]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={downloadingId === fullScreenVideo.id}
                          onClick={() =>
                            handleDownloadVideo(fullScreenVideo, fullScreenSource.srcUrl)
                          }
                          aria-label="Download HD video"
                          title="Download HD"
                          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-blue-600/85 hover:bg-blue-500 disabled:opacity-60 text-white backdrop-blur-xl border border-white/40 transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                        >
                          <Download className="w-[17px] h-[17px]" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      data-testid="close-video-fullscreen-btn"
                      onClick={closeFullVideo}
                      aria-label="Close full video"
                      title="Close"
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/15 hover:bg-white/28 text-white backdrop-blur-xl border border-white/40 transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                    >
                      <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Full Video Stage */}
                <div className="flex-1 min-h-0 flex items-center justify-center px-2 pb-4 sm:px-6 sm:pb-6">
                  {fullScreenSource.kind === 'youtube' || fullScreenSource.kind === 'vimeo' ? (
                    <iframe
                      src={fullScreenSource.embedUrl}
                      title={fullScreenVideo.title}
                      className="w-full h-full max-w-[1600px] rounded-xl border-0 bg-black"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                    />
                  ) : fullScreenSource.kind === 'direct' ? (
                    fullScreenVideoError ? (
                      <div className="flex flex-col items-center justify-center gap-3 text-slate-200 text-sm text-center px-6">
                        <p>This video could not be streamed right now. You can download it directly in HD.</p>
                        <button
                          type="button"
                          onClick={() =>
                            handleDownloadVideo(fullScreenVideo, fullScreenSource.srcUrl)
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                          Download HD Video
                        </button>
                      </div>
                    ) : (
                      <video
                        ref={fullScreenVideoRef}
                        src={fullScreenSource.srcUrl}
                        poster={resolveVideoThumbnailUrl(fullScreenVideo)}
                        controls
                        autoPlay
                        playsInline
                        preload="metadata"
                        onError={() => setFullScreenVideoError(true)}
                        className="w-full h-full max-w-full max-h-full object-contain bg-black rounded-lg"
                      />
                    )
                  ) : (
                    <p className="text-slate-300 text-sm text-center px-6">
                      Unable to play this video link. Please verify the URL in the Admin Panel.
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
