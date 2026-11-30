'use client';

import { motion } from 'framer-motion';
import {
  Clock,
  Compass,
  FlameKindling,
  Gem,
  Globe2,
  Moon,
  Sparkles,
  Star,
  Sun,
  Zap,
  RefreshCw,
  AlertCircle,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  Eclipse,
  ScanLine,
} from 'lucide-react';
import { useEffect, useState, useMemo, memo } from 'react';
import Link from 'next/link';

import { useSavedChart } from '../../lib/use-saved-chart';
import { ChartState, WorkspaceHeading } from './workspace-page';
import { calculatePanchang } from '../../lib/astrology/panchangEngine';
import { getCachedReadings, setCachedReadings } from '../../services/ai/cache';
import { track, ANALYTICS_EVENTS } from '../../lib/analytics';
import { THEME } from '../../config/theme';
import { FEATURES } from '../../config/features';
import { ALL_READING_THEMES } from '../../services/ai/promptBuilder';
import type { BirthDetails, ChartResponse, PlanetInfo, AiReading, AiReadingSet, ReadingTheme } from '../../lib/types/chart';

// ---------------------------------------------------------------------------
// Icon map for planets
// ---------------------------------------------------------------------------
const PLANET_ICONS: Record<string, React.ElementType> = {
  Sun: Sun,
  Moon: Moon,
  Mercury: Zap,
  Venus: Gem,
  Mars: FlameKindling,
  Jupiter: Globe2,
  Saturn: Compass,
  Rahu: Star,
  Ketu: Star,
};

// ---------------------------------------------------------------------------
// Ordinal suffix helper
// ---------------------------------------------------------------------------
function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}

// ---------------------------------------------------------------------------
// StatCard
// ---------------------------------------------------------------------------
const StatCard = memo(function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <motion.div

      transition={{ duration: 0.25 }}
      style={{ willChange: 'transform' }}
      className="group relative flex min-w-0 flex-col gap-1 overflow-hidden rounded-2xl border border-white/5 bg-surface p-4 sm:p-5"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 transition-opacity group-hover:opacity-20" style={{ color }}>
        <Star size={64} className="blur-xl" />
      </div>
      <p className="text-xs font-medium text-secondary relative z-10">{label}</p>
      <p className="relative z-10 mt-1 truncate font-display text-[clamp(1.15rem,6vw,1.875rem)] font-medium text-text sm:mt-2">{value}</p>
      <p className="relative z-10 mt-1 truncate text-[11px] text-secondary sm:text-xs">{sub}</p>
    </motion.div>
  );
});

// ---------------------------------------------------------------------------
// PlanetRow
// ---------------------------------------------------------------------------
const PlanetRow = memo(function PlanetRow({ planet, index }: { planet: PlanetInfo; index: number }) {
  const Icon = PLANET_ICONS[planet.name] ?? Star;
  const color = THEME.planetColors[planet.name] ?? THEME.colors.gold;

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 + index * 0.06, duration: 0.4 }}
      style={{ willChange: 'transform, opacity' }}
      className="grid grid-cols-[2rem_minmax(3rem,1fr)_minmax(4rem,1fr)_auto] items-center gap-2 border-b border-white/10 py-3 last:border-0 sm:gap-3"
    >
      <div
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/5"
        style={{ background: `${color}10`, color }}
      >
        <Icon size={14} />
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-text">
          {planet.name}
          {planet.retrograde && (
            <span className="ml-1.5 text-[10px] text-gold opacity-80">℞</span>
          )}
        </p>
      </div>
      <div className="grid gap-0.5 text-xs text-secondary min-[390px]:grid-cols-2 min-[390px]:gap-2">
        <span className="min-w-0">{planet.sign}</span>
        <span className="tabular-nums">{planet.degree.toFixed(2)}°</span>
      </div>
      <span className="rounded bg-surface px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-secondary border border-white/5">
        {ordinal(planet.house)} house
      </span>
    </motion.div>
  );
});

// ---------------------------------------------------------------------------
// ReadingCard — AI insight card
// ---------------------------------------------------------------------------
const ReadingCard = memo(function ReadingCard({ reading, index, streaming }: { reading: AiReading; index: number; streaming?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.45 }}
      style={{ willChange: 'transform, opacity' }}
      className="group relative pb-6 mb-6 border-b border-white/5 last:border-0 last:mb-0 last:pb-0"
    >
      <div className="mb-3 flex items-center gap-3">
        <div className="text-xl opacity-80">
          {reading.emoji}
        </div>
        <h3 className="font-display text-sm font-semibold tracking-wide text-text uppercase">{reading.title}</h3>
        {streaming && (
          <motion.span
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="ml-auto h-1.5 w-1.5 rounded-full bg-gold"
          />
        )}
      </div>
      <p className="text-[14px] leading-relaxed text-secondary sm:pr-8">{reading.description}</p>
    </motion.div>
  );
});

// ---------------------------------------------------------------------------
// ReadingCardSkeleton
// ---------------------------------------------------------------------------
const ReadingCardSkeleton = memo(function ReadingCardSkeleton({ index }: { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.08 }}
      className="group relative pb-6 mb-6 border-b border-white/5 last:border-0 last:mb-0 last:pb-0"
    >
      <div className="mb-3 flex items-center gap-3">
        <motion.div
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: index * 0.2 }}
          className="h-6 w-6 rounded-full bg-white/20"
        />
        <motion.div
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: index * 0.2 + 0.1 }}
          className="h-4 w-32 rounded bg-white/20"
        />
      </div>
      <div className="flex flex-col gap-2">
        <motion.div
          animate={{ opacity: [0.05, 0.15, 0.05] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: index * 0.2 + 0.2 }}
          className="h-3 w-full rounded bg-white/20"
        />
        <motion.div
          animate={{ opacity: [0.05, 0.15, 0.05] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: index * 0.2 + 0.3 }}
          className="h-3 w-4/5 rounded bg-white/20"
        />
        <motion.div
          animate={{ opacity: [0.05, 0.15, 0.05] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: index * 0.2 + 0.4 }}
          className="h-3 w-3/5 rounded bg-white/20"
        />
      </div>
    </motion.div>
  );
});

// ---------------------------------------------------------------------------
// Main Dashboard
// ---------------------------------------------------------------------------
export function Dashboard() {
  const { state, retry } = useSavedChart();
  const birth = state.status === 'ready' ? state.data.birthDetails : null;
  const chart = state.status === 'ready' ? state.data.chart : null;
  const [readingAttempt, setReadingAttempt] = useState(0);
  const [readings, setReadings] = useState<AiReading[]>([]);
  const [readingsLoading, setReadingsLoading] = useState(false);
  const [readingsError, setReadingsError] = useState<string | null>(null);
  const [streamingTheme, setStreamingTheme] = useState<ReadingTheme | null>(null);

  const todayPanchang = useMemo(() => {
    try {
      const lat = birth?.latitude ?? 28.6139;
      const lon = birth?.longitude ?? 77.2090;
      const tz = birth?.timezone ?? 'Asia/Kolkata';
      const city = birth?.displayPlace ?? birth?.place ?? 'New Delhi';
      return calculatePanchang(new Date(), lat, lon, tz, city);
    } catch {
      return null;
    }
  }, [birth]);

  useEffect(() => {
    if (chart) track(ANALYTICS_EVENTS.DASHBOARD_VIEWED);
  }, [chart]);

  useEffect(() => {
    if (!birth || !chart) return;
    const controller = new AbortController();
    async function fetchReadings(birthData: BirthDetails, chartData: ChartResponse) {
      if (!FEATURES.aiReadings) return;

      // Check cache first
      const cached = getCachedReadings(birthData);
      if (cached) {
        setReadings(cached.readings as AiReading[]);
        return;
      }

      setReadingsLoading(true);
      setReadingsError(null);
      setReadings([]);

      track(ANALYTICS_EVENTS.READING_STARTED, { themes: ALL_READING_THEMES.length });

      const collected: AiReading[] = [];

      for (const theme of ALL_READING_THEMES) {
        if (controller.signal.aborted) return;
        setStreamingTheme(theme);
        try {
          const res = await fetch('/api/reading', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ theme, birth: birthData, chart: chartData, stream: false }),
            signal: controller.signal,
          });

          if (res.ok) {
            const reading: AiReading = await res.json();
            if (controller.signal.aborted) return;
            collected.push(reading);
            // Reveal card as it arrives (progressive)
            setReadings((prev) => {
              const updated = [...prev, reading].sort((a, b) => a.priority - b.priority);
              return updated;
            });
          }
        } catch {
          // Skip failed theme — don't block the rest
        }
      }

      if (controller.signal.aborted) return;
      setStreamingTheme(null);
      setReadingsLoading(false);

      if (collected.length !== ALL_READING_THEMES.length) {
        setReadingsError(collected.length === 0 ? 'Readings are temporarily unavailable. Try again to regenerate them.' : 'Some readings could not be generated. Try again to load the full set.');
      } else {
        const readingSet: AiReadingSet = { readings: collected, generatedAt: new Date().toISOString(), chartHash: '' };
        setCachedReadings(birthData, readingSet);
        track(ANALYTICS_EVENTS.READING_COMPLETED, { count: collected.length });
      }
    }
    void fetchReadings(birth, chart);
    return () => controller.abort();
  }, [birth, chart, readingAttempt]);

  if (state.status !== 'ready') {
    return (
      <div className="workspace-page">
        <WorkspaceHeading title="Your overview" description="Open your birth chart, planetary periods, and Astra readings." icon={Eclipse} />
        <ChartState status={state.status} onRetry={retry} title="Create your birth chart" description="Enter your birth details to open your personalized Astra workspace." />
      </div>
    );
  }
  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  const { birthDetails: details, chart: personalChart } = state.data;
  return (
    <div className="workspace-page">
      <header className="workspace-overview-hero">
        <Eclipse size={30} aria-hidden="true" />
        <h1>{details.name}’s sky</h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed">
          {details.displayPlace ?? details.place} · <time dateTime={details.date}>{details.date}</time>
          {details.knownTime && details.time ? ' · ' + details.time : ' · Birth time estimated'}
        </p>
        <Link href="/birth-form?mode=update" className="astra-button astra-button-secondary mt-5">Edit birth details <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </header>

      <nav aria-label="Explore your chart" className="workspace-quick-links">
        {[
          { href: '/dashboard/chart', label: 'Open birth chart', Icon: ScanLine },
          { href: '/dashboard/timeline', label: 'Explore Dasha timeline', Icon: Clock },
          { href: '/ask-astra', label: 'Ask about your chart', Icon: Sparkles },
        ].map(({ href, label, Icon }) => (
          <Link href={href} key={href}><Icon size={17} aria-hidden="true" /> {label} <ArrowRight size={15} aria-hidden="true" /></Link>
        ))}
      </nav>
      {/* ---- Stat row ---- */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:mb-8 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Sun Sign" value={personalChart.sunSign} sub={`${THEME.elementMap[personalChart.sunSign] ?? ''} Sign`} color={THEME.signColors[personalChart.sunSign] ?? THEME.colors.gold} />
        <StatCard label="Moon Sign" value={personalChart.moonSign} sub={`${personalChart.nakshatra.name} Nakshatra`} color={THEME.signColors[personalChart.moonSign] ?? THEME.colors.blue} />
        <StatCard label="Ascendant" value={personalChart.ascendant.sign} sub={`${personalChart.ascendant.degree.toFixed(1)}° Rising`} color={THEME.colors.gold} />
        <StatCard label="Mahadasha" value={personalChart.dasha.mahadasha} sub={`${personalChart.dasha.remainingYears.toFixed(1)} yrs remaining`} color={THEME.colors.green} />
      </div>

      {/* ---- Today's Panchang Banner ---- */}
      {todayPanchang && (
        <motion.div

          className="mb-8 relative overflow-hidden rounded-[24px] border border-white/5 bg-gradient-to-r from-surface via-surface to-gold/5 p-6 shadow-premium-card"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start md:items-center gap-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gold/10 border border-gold/20 text-gold">
                <Calendar size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Today’s Panchang</span>
                </div>
                <h2 className="font-display text-xl font-medium text-text">
                  {todayPanchang.tithi.paksha} {todayPanchang.tithi.name} · {todayPanchang.nakshatra.name} (Pada {todayPanchang.nakshatra.pada})
                </h2>
                <p className="text-xs text-secondary mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>Yoga: <strong className="text-text font-medium">{todayPanchang.yoga.name}</strong></span>
                  <span>•</span>
                  <span>Karana: <strong className="text-text font-medium">{todayPanchang.karana.name}</strong></span>
                  <span>•</span>
                  <span>Vaar: <strong className="text-text font-medium">{todayPanchang.vaar.name}</strong> ({todayPanchang.vaar.ruler})</span>
                  <span>•</span>
                  <span>Rahu Kaal: <strong className="text-rose-300 font-medium">{todayPanchang.timings.rahuKaal.start} – {todayPanchang.timings.rahuKaal.end}</strong></span>
                </p>
              </div>
            </div>
            <Link href="/dashboard/panchang" className="astra-button astra-button-secondary shrink-0">View today’s Panchang <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
        </motion.div>
      )}

      {/* ---- Main grid ---- */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">

        {/* Left — Planetary positions */}
        <motion.section className="workspace-panel p-4 sm:p-6">
          <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold/80 flex items-center gap-2">
            <Compass size={12} className="opacity-70" />
            Planetary Positions
          </p>
          <div className="flex flex-col gap-1">
            {personalChart.planets.map((planet, i) => (
              <PlanetRow key={planet.name} planet={planet} index={i} />
            ))}
          </div>
        </motion.section>

        {/* Right — AI Readings + Dasha Timeline */}
        <div className="flex flex-col gap-6">

          {/* AI Readings */}
          <motion.section className="workspace-panel p-4 sm:p-6">
            <div className="mb-8 flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold/80 flex items-center gap-2">
                <Sparkles size={12} className="opacity-70" />
                AI Readings
              </p>
              {readingsLoading && (
                <motion.span
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                  className="text-[11px] font-medium tracking-wide text-secondary/60 uppercase"
                >
                  {streamingTheme ? `Generating ${streamingTheme}…` : 'Loading…'}
                </motion.span>
              )}
              {readingsError && !readingsLoading && (
                <button
                  onClick={() => setReadingAttempt((previous) => previous + 1)}
                  className="flex items-center gap-1.5 text-xs font-medium text-gold hover:text-text transition"
                >
                  <RefreshCw size={11} /> Retry
                </button>
              )}
            </div>

            <div className="flex flex-col">
              {/* Show readings as they arrive */}
              {readings.map((reading, i) => (
                <ReadingCard
                  key={reading.id}
                  reading={reading}
                  index={i}
                  streaming={streamingTheme === reading.theme}
                />
              ))}

              {/* Skeletons for pending readings */}
              {readingsLoading && Array.from({ length: Math.max(0, 3 - readings.length) }).map((_, i) => (
                <ReadingCardSkeleton key={i} index={i} />
              ))}

              {/* Error state */}
              {readingsError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-[13px] text-red-400">
                  <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
                  <span role="alert">{readingsError}</span>
                </div>
              )}
            </div>
          </motion.section>

          {/* Dasha Timeline */}
          <motion.section className="workspace-panel p-4 sm:p-6">
            <p className="mb-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold/80 flex items-center gap-2">
              <Clock size={12} className="opacity-70" />
              Vimshottari Dasha
            </p>
            <div className="relative flex flex-col gap-0 pl-2">
              <div className="absolute bottom-4 left-[27px] top-4 w-[1px] bg-white/5" />
              {[
                {
                  title: `${personalChart.dasha.mahadasha} Mahadasha`,
                  sub: `${personalChart.dasha.antardasha} Antardasha`,
                  period: `${personalChart.dasha.startDate} → ${personalChart.dasha.endDate}`,
                  body: `${personalChart.dasha.remainingYears.toFixed(1)} years remaining in this phase.`,
                  color: THEME.planetColors[personalChart.dasha.mahadasha] ?? THEME.colors.gold,
                  active: true,
                },
              ].map((phase) => (
                <div key={phase.title} className="relative flex items-start gap-6 pb-6 last:pb-0">
                  <div
                    className="relative z-10 mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/5 bg-surface"
                  >
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ background: phase.active ? phase.color : 'rgba(255,255,255,0.2)' }}
                    />
                    {phase.active && (
                       <div className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ background: phase.color }} />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <p className="text-[15px] font-semibold text-text">{phase.title}</p>
                      {phase.active && (
                        <span className="rounded bg-[#34D399]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#34D399] border border-[#34D399]/20">
                          Now
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-gold/90 mt-1">{phase.sub}</p>
                    <p className="text-[11px] text-secondary/60 uppercase tracking-widest mt-1 mb-2">{phase.period}</p>
                    <p className="text-[13px] leading-relaxed text-secondary">{phase.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}
