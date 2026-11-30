'use client';

import Link from 'next/link';
import { X, ArrowUpRight, ScanLine, Sun, Moon, Zap, Gem, FlameKindling, Globe2, Compass, Star } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useSavedChart } from '../../lib/use-saved-chart';
import { ChartState, WorkspaceHeading } from './workspace-page';
import { THEME } from '../../config/theme';
import type { PlanetInfo } from '../../lib/types/chart';

type ChartMode = 'birth' | 'navamsa' | 'transit';
type ChartPoint = { name: string; sign: string; house: number; degree?: number; retrograde?: boolean };

const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const HOUSE_CENTERS: Record<number, [number, number]> = {
  1: [150, 56], 2: [75, 25], 3: [25, 75], 4: [56, 150],
  5: [25, 225], 6: [75, 275], 7: [150, 244], 8: [225, 275],
  9: [275, 225], 10: [244, 150], 11: [275, 75], 12: [225, 25],
};

function NorthIndianChart({ title, ascendantSign, points }: { title: string; ascendantSign: string; points: ChartPoint[] }) {
  const ascIndex = Math.max(0, SIGNS.indexOf(ascendantSign));
  const groups = Array.from({ length: 12 }, (_, i) => ({ house: i + 1, sign: SIGNS[(ascIndex + i) % 12], planets: points.filter((p) => p.house === i + 1) }));
  return <div className="rounded-2xl border border-white/10 bg-[#f8f1df] p-3 text-[#6f3825]">
    <h3 className="mb-2 text-center text-sm font-semibold text-[#6f3825]">{title}</h3>
    <div className="mx-auto max-w-[420px]">
      <svg viewBox="0 0 300 300" role="img" aria-label={`${title} North Indian chart`} className="w-full">
        <rect x="2" y="2" width="296" height="296" fill="#fbf6e9" stroke="#8c6048" strokeWidth="2" />
        <path d="M2 2L298 298M298 2L2 298M150 2L298 150L150 298L2 150Z" fill="none" stroke="#8c6048" strokeWidth="1.5" />
        {groups.map(({ house, sign, planets }) => {
          const [x, y] = HOUSE_CENTERS[house];
          return <g key={house} textAnchor="middle" fontFamily="Arial, sans-serif">
            <text x={x} y={y - 13} fontSize="9" fill="#a14e35">{house}{house === 1 ? ' · Lagna' : ' · House'}</text>
            <text x={x} y={y} fontSize="10" fontWeight="bold">{sign}</text>
            <text x={x} y={y + 13} fontSize="9" fill="#334c9b">{planets.map((p) => p.name).join(', ') || '—'}</text>
          </g>;
        })}
      </svg>
    </div>
    <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10px] text-[#745541]">
      {points.map((p) => <span key={`${p.name}-${p.house}`}>{p.name}: {p.sign}{p.degree !== undefined ? ` ${p.degree.toFixed(1)}°` : ''}{p.retrograde ? ' ℞' : ''}</span>)}
    </div>
  </div>;
}

function navamsaSign(longitude: number): string {
  return SIGNS[Math.floor((((longitude % 360) + 360) % 360 * 9) % 360 / 30)];
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}

function getPlanetInsight(planet: PlanetInfo): { short: string; long: string } {
  const houseThemes: Record<number, string> = {
    1: 'your personality and self-expression',
    2: 'your resources, voice and values',
    3: 'communication and courage',
    4: 'home, roots and emotional security',
    5: 'creativity, romance and joy',
    6: 'service, health and daily routines',
    7: 'partnerships and relationships',
    8: 'transformation and hidden depths',
    9: 'philosophy, expansion and higher truth',
    10: 'career, reputation and public life',
    11: 'community, goals and social networks',
    12: 'solitude, spirituality and liberation',
  };
  const retroNote = planet.retrograde
    ? ' Its retrograde motion turns energy inward, deepening its themes.'
    : '';
  const houseTheme = houseThemes[planet.house] ?? 'life themes';
  const short = `${planet.name} in ${planet.sign} shapes ${houseTheme}.${planet.retrograde ? ' (℞)' : ''}`;
  const long = `${planet.name} placed in ${planet.sign} at ${planet.degree.toFixed(1)}° occupies your ${ordinal(planet.house)} house, which governs ${houseTheme}. This placement brings ${planet.sign}'s qualities into focus in this life domain.${retroNote} The ${planet.name}'s natural significations blend with ${planet.sign}'s energy to create a unique expression in your chart.`;
  return { short, long };
}

// ─── Planet Icon Map ─────────────────────────────────────────────────────────

type IconComponent = React.ComponentType<{ size?: number; className?: string; color?: string; style?: React.CSSProperties }>;

const PLANET_ICONS: Record<string, IconComponent> = {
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

// ─── Planet Card ─────────────────────────────────────────────────────────────

interface PlanetCardProps {
  planet: PlanetInfo;
  onClick: (planet: PlanetInfo) => void;
}

function PlanetCard({ planet, onClick }: PlanetCardProps) {
  const Icon = PLANET_ICONS[planet.name] ?? Star;
  const color =
    (THEME.planetColors as Record<string, string>)[planet.name] ?? '#D4AF37';
  const insight = getPlanetInsight(planet);

  return (
    <button type="button" onClick={() => onClick(planet)} aria-haspopup="dialog" className="workspace-panel group grid w-full gap-3 p-4 text-left transition-colors hover:bg-surface-hover sm:p-5">
      <span className="flex items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: color + "20" }}><Icon size={18} style={{ color }} aria-hidden="true" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-text">{planet.name}{planet.retrograde ? " (retrograde)" : ""}</span>
          <span className="block text-xs text-gold">{planet.sign}</span>
        </span>
        <ArrowUpRight size={15} className="shrink-0 text-secondary group-hover:text-gold" aria-hidden="true" />
      </span>
      <span className="flex justify-between gap-3 border-t border-white/10 pt-3 text-xs text-secondary">
        <span>{ordinal(planet.house)} house</span><span className="tabular-nums">{planet.degree.toFixed(2)}°</span>
      </span>
      <span className="text-xs leading-relaxed text-secondary">{insight.short}</span>
    </button>
  );
}

// ─── Modal ───────────────────────────────────────────────────────────────────

interface ModalProps {
  planet: PlanetInfo | null;
  onClose: () => void;
}

function PlanetModal({ planet, onClose }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (planet && !element?.open) element?.showModal();
    if (!planet && element?.open) element.close();
  }, [planet]);

  return (
    <dialog ref={dialog} className="workspace-detail-dialog" aria-labelledby="planet-title" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      {planet && <ModalContent planet={planet} onClose={onClose} />}
    </dialog>
  );
}

function ModalContent({ planet, onClose }: { planet: PlanetInfo; onClose: () => void }) {
  const Icon = PLANET_ICONS[planet.name] ?? Star;
  const color =
    (THEME.planetColors as Record<string, string>)[planet.name] ?? '#D4AF37';
  const insight = getPlanetInsight(planet);

  return (
    <div
      className="relative w-full p-5 sm:p-7"
    >
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        className="workspace-icon-button absolute right-4 top-4"
        aria-label="Close planetary details"
      >
        <X size={14} />
      </button>

      {/* Large icon */}
      <div className="mb-6 flex flex-col items-center gap-4 text-center">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-full"
          style={{
            background: `${color}18`,
            boxShadow: `0 0 48px 0 ${color}60`,
          }}
        >
          <Icon size={36} style={{ color }} />
        </div>

        <div>
          <h2 id="planet-title" className="flex items-center justify-center gap-2 text-2xl font-bold text-white">
            {planet.name}
            {planet.retrograde && (
              <span className="text-amber-400 text-lg font-bold">℞</span>
            )}
          </h2>
          {planet.retrograde && (
            <p className="mt-0.5 text-xs text-amber-400/70">Retrograde</p>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        {[
          { label: 'Sign', value: planet.sign },
          { label: 'House', value: ordinal(planet.house) },
          { label: 'Degree', value: `${planet.degree.toFixed(2)}°` },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="rounded-2xl border border-white/8 bg-white/[0.04] px-3 py-3 text-center"
          >
            <p className="mb-0.5 text-[10px] uppercase tracking-widest text-white/40">
              {label}
            </p>
            <p
              className="text-sm font-semibold"
              style={{ color: label === 'Sign' ? '#D4AF37' : '#ffffff' }}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Expanded interpretation */}
      <p className="mb-6 text-sm leading-relaxed text-white/60">
        {insight.long}
      </p>

      {/* CTA */}
      <Link href="/ask-astra" className="astra-button">Discuss with Astra <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </div>
  );
}

export function PlanetDashboard() {
  const { state, retry } = useSavedChart();
  const [chartMode, setChartMode] = useState<ChartMode>('birth');
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetInfo | null>(null);
  const [transitPlanets, setTransitPlanets] = useState<ChartPoint[] | null>(null);
  const [transitError, setTransitError] = useState(false);
  const [transitAttempt, setTransitAttempt] = useState(0);
  const chartResponse = state.status === 'ready' ? state.data.chart : null;
  const ascendant = chartResponse?.ascendant;
  const nakshatra = chartResponse?.nakshatra;
  const ascendantSign = ascendant?.sign;

  useEffect(() => {
    if (chartMode !== 'transit' || !ascendantSign || transitPlanets) return;
    const controller = new AbortController();
    async function loadTransits(sign: string) {
      setTransitError(false);
      try {
        const response = await fetch('/api/transits', { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]) });
        if (!response.ok) throw new Error('Transit request failed');
        const data = await response.json() as { planets: { name: string; sign: string; longitude: number; retrograde: boolean }[] };
        if (controller.signal.aborted) return;
        setTransitPlanets(data.planets.map((planet) => ({
          ...planet, degree: planet.longitude % 30,
          house: ((SIGNS.indexOf(planet.sign) - SIGNS.indexOf(sign) + 12) % 12) + 1,
        })));
      } catch {
        if (!controller.signal.aborted) setTransitError(true);
      }
    }
    void loadTransits(ascendantSign);
    return () => controller.abort();
  }, [chartMode, ascendantSign, transitAttempt, transitPlanets]);

  return (
    <div className="workspace-page">
      <WorkspaceHeading title="Planetary positions" icon={ScanLine} description={ascendant && nakshatra ?
        <>Ascendant {ascendant.sign} ({ascendant.degree.toFixed(1)}°) · {nakshatra.name} Nakshatra, Pada {nakshatra.pada}</> :
        "Explore the planets, signs, and houses in your Vedic birth chart."} />
      {state.status !== 'ready' ? (
        <ChartState status={state.status} onRetry={retry} title="Start with your birth chart" description="Create a chart to explore your planetary positions." />
      ) : <>
      <section className="workspace-panel mb-6 p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-lg font-semibold text-white">Your Vedic Charts</h2><p className="text-xs text-white/45">North Indian format · whole sign houses</p></div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Chart type">
            {([{ id: 'birth', label: 'Birth (D1)' }, { id: 'navamsa', label: 'Navamsa (D9)' }, { id: 'transit', label: 'Transit' }] as const).map((tab) => <button key={tab.id} type="button" aria-pressed={chartMode === tab.id} onClick={() => setChartMode(tab.id)} className={`rounded-lg border px-3 py-2.5 text-xs transition ${chartMode === tab.id ? 'border-gold/50 bg-gold/10 text-gold' : 'border-white/10 text-white/55 hover:text-white'}`}>{tab.label}</button>)}
          </div>
        </div>
        {chartMode === 'birth' && chartResponse && <NorthIndianChart title="Rashi · Birth Chart (D1)" ascendantSign={chartResponse.ascendant.sign} points={chartResponse.planets.map((p) => ({ name: p.name, sign: p.sign, house: p.house, degree: p.degree, retrograde: p.retrograde }))} />}
        {chartMode === 'navamsa' && chartResponse && <NorthIndianChart title="Navamsa Chart (D9)" ascendantSign={navamsaSign(chartResponse.ascendant.longitude)} points={chartResponse.planets.map((p) => { const longitude = (p.longitude * 9) % 360; const sign = navamsaSign(p.longitude); const house = ((SIGNS.indexOf(sign) - SIGNS.indexOf(navamsaSign(chartResponse.ascendant.longitude)) + 12) % 12) + 1; return { name: p.name, sign, house, degree: longitude % 30, retrograde: p.retrograde }; })} />}
        {chartMode === 'transit' && transitPlanets && <NorthIndianChart title="Current Sidereal Transits · Houses from your Ascendant" ascendantSign={chartResponse?.ascendant.sign ?? 'Aries'} points={transitPlanets} />}
        {chartMode === 'transit' && !transitPlanets && <div className="rounded-xl bg-white/5 p-4 text-sm text-secondary" role={transitError ? "alert" : "status"}>{transitError ? <>Transit positions couldn’t be loaded. <button type="button" className="ml-2 text-gold underline" onClick={() => setTransitAttempt((attempt) => attempt + 1)}>Try again</button></> : "Loading current transit positions…"}</div>}
      </section>

      {/* ── Planet Grid ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.data.chart.planets.map((planet) => (
          <PlanetCard
            key={planet.name}
            planet={planet}
            onClick={setSelectedPlanet}
          />
        ))}
      </div>

      {/* ── Modal ── */}
      <PlanetModal planet={selectedPlanet} onClose={() => setSelectedPlanet(null)} />
      </>}
    </div>
  );
}
