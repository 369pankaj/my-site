import { useEffect, useMemo, useRef, useState } from 'react';
import type { GalleryEvent } from '../../data/profile';

export interface GallerySlideshowProps {
  events: GalleryEvent[];
}

interface FlatSlide {
  eventId: string;
  eventTitle: string;
  location: string;
  year: string;
  caption: string;
  src: string;
  alt: string;
  slideLabel: string;
}

function EventCarouselCard({
  event,
  onOpenLightbox,
}: {
  event: GalleryEvent;
  onOpenLightbox: (eventId: string, photoIdx: number) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [inView, setInView] = useState(true);
  const [hovering, setHovering] = useState(false);

  const cardRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const count = event.photos.length;
  const activePhoto = event.photos[idx] ?? event.photos[0];

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      setReducedMotion(true);
      setPaused(true);
    }
  }, []);

  useEffect(() => {
    if (!cardRef.current || count <= 1) return;
    const obs = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.15 }
    );
    obs.observe(cardRef.current);
    return () => obs.disconnect();
  }, [count]);

  useEffect(() => {
    if (count <= 1 || paused || reducedMotion || !inView || hovering) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setIdx((prev) => (prev + 1) % count);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [count, paused, reducedMotion, inView, hovering]);

  const prev = () => setIdx((p) => (p - 1 + count) % count);
  const next = () => setIdx((p) => (p + 1) % count);

  return (
    <article
      ref={cardRef}
      className="editorial-card p-4 sm:p-5 flex flex-col gap-3"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <div
        className="relative aspect-[16/10] rounded-md border border-border-soft bg-subtle overflow-hidden select-none group"
        tabIndex={count > 1 ? 0 : undefined}
        aria-roledescription={count > 1 ? 'carousel' : undefined}
        aria-label={event.title}
        onKeyDown={(e) => {
          if (count <= 1) return;
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            prev();
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            next();
          }
        }}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || count <= 1) return;
          const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(dx) > 36) {
            if (dx > 0) prev();
            else next();
          }
        }}
      >
        <button
          type="button"
          onClick={() => onOpenLightbox(event.id, idx)}
          className="block w-full h-full p-0 border-0 bg-transparent cursor-zoom-in"
          aria-label={`Open ${event.title} in full-screen slideshow`}
        >
          <img
            src={activePhoto.src}
            alt={activePhoto.alt}
            className="w-full h-full object-contain transition-opacity duration-300"
            loading="lazy"
            decoding="async"
          />
        </button>

        {/* Top controls bar */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <button
            type="button"
            onClick={() => onOpenLightbox(event.id, idx)}
            className="pointer-events-auto px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-surface text-ink border border-border-strong shadow hover:bg-subtle cursor-pointer"
            aria-label={`Expand ${event.title} slideshow`}
          >
            ⤢ Slideshow
          </button>

          {count > 1 && (
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
                className="px-2 py-1 rounded text-[11px] font-mono font-semibold bg-surface text-ink border border-border-strong shadow hover:bg-subtle cursor-pointer"
              >
                {paused ? 'Play' : 'Auto'}
              </button>
              <span className="px-2 py-1 rounded text-[11px] font-mono font-semibold bg-ink text-[var(--text-on-navy)] border border-border-strong shadow">
                {idx + 1} / {count}
              </span>
            </div>
          )}
        </div>

        {/* Prev / Next arrows for multi-photo events */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label={`Previous photo in ${event.title}`}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface text-ink border border-border-strong shadow flex items-center justify-center text-lg font-bold cursor-pointer hover:bg-subtle"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={`Next photo in ${event.title}`}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface text-ink border border-border-strong shadow flex items-center justify-center text-lg font-bold cursor-pointer hover:bg-subtle"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Thumbnail strip for multi-photo events */}
      {count > 1 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={`${event.title} slide selector`}>
          {event.photos.map((photo, pIdx) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setIdx(pIdx)}
              aria-label={`Show slide ${pIdx + 1} of ${count} in ${event.title}`}
              aria-current={pIdx === idx ? 'true' : undefined}
              className={`w-11 h-8 rounded overflow-hidden p-0 border cursor-pointer bg-subtle shrink-0 transition ${
                pIdx === idx
                  ? 'border-2 border-gold-line ring-1 ring-gold-line opacity-100'
                  : 'border-border-soft opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={photo.src}
                alt=""
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </button>
          ))}
        </div>
      )}

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <h2 className="font-display text-xl font-bold text-ink m-0 leading-snug">{event.title}</h2>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="tag-chip">{event.year}</span>
            <span className="tag-chip">
              {count} {count === 1 ? 'photo' : 'photos'}
            </span>
          </div>
        </div>
        <p className="font-mono text-[11px] text-gold-text m-0 mb-1">{event.location}</p>
        <p className="text-xs text-ink-muted m-0">{event.caption}</p>
      </div>
    </article>
  );
}

export default function GallerySlideshow({ events }: GallerySlideshowProps) {
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [lightboxPlaying, setLightboxPlaying] = useState<boolean>(false);

  const years = useMemo(() => {
    const uniq = Array.from(new Set(events.map((e) => e.year))).sort((a, b) => Number(b) - Number(a));
    return ['ALL', ...uniq];
  }, [events]);

  const filteredEvents = useMemo(
    () => (selectedYear === 'ALL' ? events : events.filter((e) => e.year === selectedYear)),
    [events, selectedYear]
  );

  const flatSlides = useMemo<FlatSlide[]>(() => {
    const out: FlatSlide[] = [];
    for (const ev of filteredEvents) {
      ev.photos.forEach((ph, i) => {
        out.push({
          eventId: ev.id,
          eventTitle: ev.title,
          location: ev.location,
          year: ev.year,
          caption: ev.caption,
          src: ph.src,
          alt: ph.alt,
          slideLabel: `${i + 1} / ${ev.photos.length}`,
        });
      });
    }
    return out;
  }, [filteredEvents]);

  const totalPhotos = useMemo(() => events.reduce((acc, e) => acc + e.photos.length, 0), [events]);

  const openLightbox = (eventId: string, photoIdx: number) => {
    const targetEv = filteredEvents.find((e) => e.id === eventId);
    const targetSrc = targetEv?.photos[photoIdx]?.src;
    const flatIdx = flatSlides.findIndex((s) => s.eventId === eventId && s.src === targetSrc);
    setLightboxIdx(flatIdx >= 0 ? flatIdx : 0);
    setLightboxPlaying(false);
  };

  useEffect(() => {
    if (lightboxIdx === null || !lightboxPlaying || flatSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setLightboxIdx((p) => (p === null ? null : (p + 1) % flatSlides.length));
    }, 3800);
    return () => window.clearInterval(timer);
  }, [lightboxIdx, lightboxPlaying, flatSlides.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setLightboxPlaying(false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setLightboxIdx((p) => (p === null ? null : (p - 1 + flatSlides.length) % flatSlides.length));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setLightboxIdx((p) => (p === null ? null : (p + 1) % flatSlides.length));
      } else if (e.key === ' ') {
        e.preventDefault();
        setLightboxPlaying((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, flatSlides.length]);

  const activeSlide = lightboxIdx !== null ? flatSlides[lightboxIdx] : null;

  return (
    <div>
      {/* Filter & Full-Gallery Slideshow Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-7 pb-4 border-b border-border-soft">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery events by year">
          {years.map((yr) => {
            const count =
              yr === 'ALL'
                ? totalPhotos
                : events.filter((e) => e.year === yr).reduce((acc, e) => acc + e.photos.length, 0);
            const active = selectedYear === yr;
            return (
              <button
                key={yr}
                type="button"
                onClick={() => setSelectedYear(yr)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                  active
                    ? 'bg-ink text-[var(--text-on-navy)] border-ink'
                    : 'bg-surface text-ink-muted border-border-strong hover:text-ink'
                }`}
              >
                {yr === 'ALL' ? `All Years (${count})` : `${yr} (${count})`}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setLightboxIdx(0);
            setLightboxPlaying(true);
          }}
          className="px-4 py-1.5 rounded text-xs font-semibold bg-ink text-[var(--text-on-navy)] border border-ink cursor-pointer hover:opacity-90"
        >
          ▶ Play Full Slideshow ({flatSlides.length} photos)
        </button>
      </div>

      {/* Event Slideshow Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredEvents.map((ev) => (
          <EventCarouselCard key={ev.id} event={ev} onOpenLightbox={openLightbox} />
        ))}
      </div>

      {/* Lightbox Full-Screen Slideshow Modal */}
      {activeSlide && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex flex-col justify-between p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeSlide.eventTitle} slideshow`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-white">
            <div className="min-w-0">
              <p className="font-display text-lg sm:text-xl font-bold m-0 truncate">{activeSlide.eventTitle}</p>
              <p className="font-mono text-xs text-white/75 m-0">
                {activeSlide.location} · {activeSlide.year} · Event slide {activeSlide.slideLabel} · Total {lightboxIdx + 1} / {flatSlides.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxPlaying((v) => !v)}
                className="px-3 py-1.5 rounded text-xs font-mono bg-white/15 text-white border border-white/30 cursor-pointer hover:bg-white/25"
              >
                {lightboxPlaying ? '⏸ Pause' : '▶ Autoplay'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxIdx(null);
                  setLightboxPlaying(false);
                }}
                aria-label="Close slideshow"
                className="px-3 py-1.5 rounded text-xs font-mono bg-white/15 text-white border border-white/30 cursor-pointer hover:bg-white/25"
              >
                ✕ Close
              </button>
            </div>
          </div>

          <div className="relative flex-1 min-h-0 flex items-center justify-center my-3">
            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx - 1 + flatSlides.length) % flatSlides.length)}
              aria-label="Previous photo"
              className="absolute left-1 sm:left-3 z-10 w-10 h-10 rounded-full bg-white/20 text-white border border-white/35 text-xl font-bold cursor-pointer hover:bg-white/30 flex items-center justify-center"
            >
              ‹
            </button>

            <img
              src={activeSlide.src}
              alt={activeSlide.alt}
              className="max-w-full max-h-[72vh] object-contain rounded shadow-2xl"
            />

            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % flatSlides.length)}
              aria-label="Next photo"
              className="absolute right-1 sm:right-3 z-10 w-10 h-10 rounded-full bg-white/20 text-white border border-white/35 text-xl font-bold cursor-pointer hover:bg-white/30 flex items-center justify-center"
            >
              ›
            </button>
          </div>

          <div className="text-center text-white/90 text-xs sm:text-sm max-w-2xl mx-auto">
            {activeSlide.caption}
          </div>
        </div>
      )}
    </div>
  );
}
