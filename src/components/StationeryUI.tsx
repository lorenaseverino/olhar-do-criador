import React from 'react';
import { MonsteraPenIcon } from './BrandMarks';
import costelaSvg from '../assets/brand/costela.svg';
import asteriscoSvg from '../assets/brand/asterisco.svg';
import foneSvg from '../assets/brand/fone.svg';
import estatuaSvg from '../assets/brand/estatua.svg';

/** Olive botanical wax seal stamped at top of feature cards (inspired by reference image) */
export const WaxSeal: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <div
    className={`inline-flex items-center justify-center relative select-none ${className}`}
    aria-hidden="true"
  >
    <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
      <defs>
        <radialGradient id="waxGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#94A458" />
          <stop offset="55%" stopColor="#6B7E3C" />
          <stop offset="100%" stopColor="#465726" />
        </radialGradient>
      </defs>
      {/* Organic uneven wax perimeter */}
      <path
        d="M41 5 C53 4 64 11 71 21 C77 31 76 46 71 57 C65 68 54 75 41 75 C28 76 15 70 9 58 C3 46 5 31 11 20 C17 10 29 6 41 5 Z"
        fill="url(#waxGrad)"
      />
      {/* Pressed wax rim */}
      <circle
        cx="40"
        cy="40"
        r="25"
        fill="none"
        stroke="#4A5B28"
        strokeWidth="2.4"
        opacity="0.7"
      />
      <circle
        cx="40"
        cy="40"
        r="22.5"
        fill="none"
        stroke="#B3C275"
        strokeWidth="0.9"
        opacity="0.55"
      />
    </svg>
    <MonsteraPenIcon className="w-5 h-6 text-[#35451B] absolute drop-shadow-[0_1px_0_rgba(210,225,150,0.45)]" />
  </div>
);

/** Dark forest green stationery binder clip (inspired by layered paper reference) */
export const BinderClip: React.FC<{ className?: string }> = ({ className = 'w-9 h-10' }) => (
  <svg
    viewBox="0 0 48 54"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`drop-shadow-sm select-none ${className}`}
    aria-hidden="true"
  >
    {/* Silver wire handle */}
    <path
      d="M19 24 L16 11 C15 5 19 2 24 2 C29 2 33 5 32 11 L29 24"
      stroke="#A7ABA2"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M21 24 L19 13 C18.5 8.5 21 6 24 6 C27 6 29.5 8.5 29 13 L27 24"
      stroke="#6C7266"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    {/* Dark green metal clamp body */}
    <path
      d="M8 22 H40 L43 44 C43 46 41.5 47 39.5 47 H8.5 C6.5 47 5 46 5 44 L8 22 Z"
      fill="#1F4726"
    />
    <path d="M8 22 H40 L41 28 H7 L8 22 Z" fill="#2E6136" />
    <path
      d="M7 42 C11 45 15 41 19 44 C22 46 26 46 29 44 C33 41 37 45 41 42"
      stroke="#143219"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

interface LaceCardProps {
  children: React.ReactNode;
  className?: string;
  compact?: boolean;
  accent?: 'none' | 'wax' | 'clip';
}

/** Artisanal vintage doily lace-bordered card used consistently across Olhar do Criador */
export const LaceCard: React.FC<LaceCardProps> = ({
  children,
  className = '',
  compact = false,
  accent = 'none',
}) => (
  <div className={`${compact ? 'lace-card-sm' : 'lace-card'} ${className}`}>
    {accent === 'wax' && (
      <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <WaxSeal className="w-11 h-11" />
      </div>
    )}
    {children}
  </div>
);

/** Photographed hand-stitched raw linen square patch card with high-contrast readable interior */
export const StitchedPatchCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className="stitched-patch-card">
    <div className={`rounded-xl bg-[#FBF8F1]/96 border border-[#DDD4BE] shadow-xs ${className}`}>
      {children}
    </div>
  </div>
);

export interface MilestoneItem {
  dateLabel: string;
  dayNum?: number;
  title: string;
  symbol: 'costela' | 'asterisco' | 'fone' | 'estatua';
}

const SYMBOL_SRC: Record<MilestoneItem['symbol'], { src: string; alt: string }> = {
  costela: { src: costelaSvg, alt: 'Costela-de-Adão' },
  asterisco: { src: asteriscoSvg, alt: 'Asterisco editorial' },
  fone: { src: foneSvg, alt: 'Fone' },
  estatua: { src: estatuaSvg, alt: 'Estátua histórica' },
};

const SYMBOL_CYCLE: MilestoneItem['symbol'][] = ['costela', 'asterisco', 'fone', 'estatua'];

/** Parses "• 04/12 | Descrição" lines from welcome_note into structured calendar milestones */
export function parseMilestonesFromNote(note: string): {
  introText: string;
  milestones: MilestoneItem[];
} {
  const lines = note.split('\n');
  const introLines: string[] = [];
  const milestones: MilestoneItem[] = [];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (trimmed.startsWith('•') || trimmed.startsWith('- ')) {
      const clean = trimmed.replace(/^[•-]\s*/, '');
      const sepIdx = clean.indexOf('|');
      if (sepIdx !== -1) {
        const left = clean.slice(0, sepIdx).trim();
        const right = clean.slice(sepIdx + 1).trim();
        const dayMatch = left.match(/^(\d{1,2})\/12/);
        const dayNum = dayMatch ? Number(dayMatch[1]) : undefined;
        milestones.push({
          dateLabel: left,
          dayNum,
          title: right,
          symbol: SYMBOL_CYCLE[milestones.length % SYMBOL_CYCLE.length],
        });
        continue;
      }
    }
    if (trimmed.toLowerCase().includes('próximos marcos combinados')) {
      continue;
    }
    introLines.push(raw);
  }

  return {
    introText: introLines.join('\n').trim(),
    milestones,
  };
}

export interface CalendarHighlightRange {
  startDay: number;
  endDay: number;
  label: string;
  title: string;
}

export interface CalendarScriptDeadline {
  dayNum?: number;
  dateLabel: string;
  code: string;
  symbol: MilestoneItem['symbol'];
}

export interface CalendarTeamScheduleEntry {
  dayNum?: number;
  dateLabel: string;
  label: string;
  symbol: MilestoneItem['symbol'];
}

export interface CalendarTeamGroup {
  label: string;
  daysText: string;
  symbol: MilestoneItem['symbol'];
}

interface BrandCalendarProps {
  milestones: MilestoneItem[];
  scriptDeadlines?: CalendarScriptDeadline[];
  teamSchedule?: CalendarTeamScheduleEntry[];
  teamGroups?: CalendarTeamGroup[];
  highlightRange?: CalendarHighlightRange;
  sectionTitle?: string;
  legendLabel?: string;
  footerNote?: string;
}

/** Editorial December 2026 calendar + milestone cards marked with Lorena's official brand symbols */
export const BrandCalendar: React.FC<BrandCalendarProps> = ({
  milestones,
  scriptDeadlines,
  teamSchedule,
  teamGroups,
  highlightRange,
  sectionTitle = 'Próximos marcos combinados',
  legendLabel = 'Marcos combinados',
  footerNote,
}) => {
  // December 2026 starts on Tuesday (weekday index 2 if Sun=0: D S T Q Q S S)
  const weekdays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const startOffset = 2; // Dec 1, 2026 = Tuesday
  const totalDays = 31;

  const markedByDay = new Map<number, MilestoneItem>();
  milestones.forEach((m) => {
    if (m.dayNum) markedByDay.set(m.dayNum, m);
  });

  const scriptByDay = new Map<number, CalendarScriptDeadline>();
  (scriptDeadlines || []).forEach((item) => {
    if (item.dayNum) scriptByDay.set(item.dayNum, item);
  });

  const teamByDay = new Map<number, CalendarTeamScheduleEntry>();
  (teamSchedule || []).forEach((item) => {
    if (item.dayNum) teamByDay.set(item.dayNum, item);
  });

  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  return (
    <div className="grid md:grid-cols-12 gap-5 items-start">
      {/* Mini Editorial Calendar, Dezembro 2026 */}
      <div className="md:col-span-5 rounded-xl stitched-inner p-4">
        <div className="flex items-center justify-between border-b border-[#D5CBB5] pb-2 mb-3">
          <span className="font-typewriter text-[11px] uppercase tracking-widest text-[#4A6D38] font-bold">
            Dezembro · 2026
          </span>
          <img src={asteriscoSvg} alt="" className="w-4 h-4 opacity-80" />
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
          {weekdays.map((w, i) => (
            <span
              key={i}
              className="font-typewriter text-[10px] font-bold text-[#7A836E]"
            >
              {w}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (!day) return <div key={idx} className="h-12" />;
            const mark = markedByDay.get(day);
            const scriptMark = scriptByDay.get(day);
            const teamMark = teamByDay.get(day);
            const isHighlightedDay =
              highlightRange !== undefined &&
              day >= highlightRange.startDay &&
              day <= highlightRange.endDay;

            const tooltipParts: string[] = [];
            if (mark) tooltipParts.push(`${mark.dateLabel} · ${mark.title}`);
            if (scriptMark) tooltipParts.push(`Reels série ${scriptMark.code} (${scriptMark.dateLabel})`);
            if (teamMark) tooltipParts.push(`${teamMark.label} (${teamMark.dateLabel})`);
            if (tooltipParts.length === 0 && isHighlightedDay) tooltipParts.push(highlightRange.title);

            return (
              <div
                key={idx}
                title={tooltipParts.length > 0 ? tooltipParts.join(' · ') : undefined}
                className={`h-12 rounded-lg flex flex-col items-center justify-center relative text-[11px] transition-all px-0.5 ${
                  mark
                    ? 'bg-[#263D1A] text-[#FAF6EC] font-semibold shadow-xs ring-1 ring-[#A4B05B]'
                    : scriptMark
                      ? 'bg-[#FBF7EB] text-[#1E2817] font-semibold border border-[#8EA34B] shadow-xs'
                      : teamMark && isHighlightedDay
                        ? 'bg-[#E2E8CA] text-[#263D1A] font-medium border border-[#B5C484]'
                        : teamMark
                          ? 'bg-[#F5EFE0] text-[#263D1A] font-medium border border-[#D8CEB6]'
                          : isHighlightedDay
                            ? 'bg-[#DCE3C2] text-[#263D1A] font-medium'
                            : 'text-[#4F5A45]'
                }`}
              >
                {mark ? (
                  <>
                    <span className="leading-none text-[10px]">{day}</span>
                    <img
                      src={SYMBOL_SRC[mark.symbol].src}
                      alt={SYMBOL_SRC[mark.symbol].alt}
                      className="w-3.5 h-3.5 object-contain brightness-0 invert opacity-95 mt-0.5"
                    />
                  </>
                ) : scriptMark ? (
                  <>
                    <div className="flex items-center justify-center gap-0.5 leading-none">
                      <span className="text-[9.5px] font-bold">{day}</span>
                      {teamMark && (
                        <img
                          src={SYMBOL_SRC[teamMark.symbol].src}
                          alt={SYMBOL_SRC[teamMark.symbol].alt}
                          className={`w-2.5 h-2.5 object-contain ${
                            teamMark.symbol === 'estatua' ? 'brightness-75 contrast-125' : ''
                          }`}
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-center gap-0.5 leading-none mt-1">
                      <img
                        src={SYMBOL_SRC[scriptMark.symbol].src}
                        alt={SYMBOL_SRC[scriptMark.symbol].alt}
                        className={`w-2.5 h-2.5 object-contain ${
                          scriptMark.symbol === 'estatua' ? 'brightness-75 contrast-125' : ''
                        }`}
                      />
                      <span className="font-typewriter text-[8.5px] font-bold text-[#263D1A]">
                        {scriptMark.code}
                      </span>
                    </div>
                  </>
                ) : teamMark ? (
                  <>
                    <span className="leading-none text-[9.5px] font-semibold">{day}</span>
                    <img
                      src={SYMBOL_SRC[teamMark.symbol].src}
                      alt={SYMBOL_SRC[teamMark.symbol].alt}
                      className={`w-3.5 h-3.5 object-contain mt-1 ${
                        teamMark.symbol === 'estatua' ? 'brightness-75 contrast-125' : ''
                      }`}
                    />
                  </>
                ) : (
                  <span>{day}</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#E1D8C5] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] text-[#5C6851] font-typewriter">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#263D1A] inline-block" />
            {legendLabel}
          </span>
          {scriptDeadlines && scriptDeadlines.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <img src={SYMBOL_SRC[scriptDeadlines[0].symbol].src} alt="" className="w-3 h-3 object-contain" />
              Reels da série
            </span>
          )}
          {teamGroups &&
            teamGroups.map((group) => (
              <span key={group.label} className="inline-flex items-center gap-1">
                <img
                  src={SYMBOL_SRC[group.symbol].src}
                  alt=""
                  className={`w-3 h-3 object-contain ${
                    group.symbol === 'estatua' ? 'brightness-75 contrast-125' : ''
                  }`}
                />
                {group.label}
              </span>
            ))}
          {highlightRange && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#DCE3C2] inline-block" />
              {highlightRange.label}
            </span>
          )}
        </div>
      </div>

      {/* Milestone cards marked with Lorena's brand symbols */}
      <div className="md:col-span-7 space-y-2.5">
        <p className="font-typewriter text-[11px] uppercase tracking-widest text-[#4A6D38] font-bold mb-1">
          {sectionTitle}
        </p>
        {milestones.map((m, idx) => {
          const sym = SYMBOL_SRC[m.symbol];
          return (
            <div
              key={idx}
              className="flex items-start gap-3 p-3 rounded-xl bg-[#F3ECDC]/75 border border-[#DDD4BE]"
            >
              <div className="w-10 h-10 rounded-lg bg-[#E4E8D2] border border-[#C5CE9F] flex items-center justify-center shrink-0 p-1.5">
                <img
                  src={sym.src}
                  alt={sym.alt}
                  className={`w-full h-full object-contain ${
                    m.symbol === 'estatua' ? 'brightness-75 contrast-125' : ''
                  }`}
                />
              </div>
              <div className="min-w-0">
                <span className="inline-block font-typewriter text-[11px] font-bold text-[#263D1A] bg-[#DCE4BC] px-2 py-0.5 rounded mb-1">
                  {m.dateLabel}
                </span>
                <p className="text-xs sm:text-[13px] text-[#26311E] leading-relaxed">
                  {m.title}
                </p>
              </div>
            </div>
          );
        })}

        {scriptDeadlines && scriptDeadlines.length > 0 && (
          <div className="pt-2 space-y-2">
            <p className="font-typewriter text-[10.5px] uppercase tracking-widest text-[#4A6D38] font-bold">
              Reels da série nos dias limite
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {scriptDeadlines.map((item) => {
                const sym = SYMBOL_SRC[item.symbol];
                return (
                  <div
                    key={`${item.code}-${item.dateLabel}`}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#F3ECDC]/75 border border-[#DDD4BE]"
                  >
                    <div className="w-7 h-7 rounded-md bg-[#E4E8D2] border border-[#C5CE9F] flex items-center justify-center shrink-0 p-1">
                      <img
                        src={sym.src}
                        alt={sym.alt}
                        className={`w-full h-full object-contain ${
                          item.symbol === 'estatua' ? 'brightness-75 contrast-125' : ''
                        }`}
                      />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <div className="font-typewriter text-xs font-bold text-[#263D1A]">
                        {item.code}
                      </div>
                      <div className="text-[11px] text-[#55614A] truncate">
                        {item.dateLabel}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {teamGroups && teamGroups.length > 0 && (
          <div className="pt-1.5 grid sm:grid-cols-2 gap-2">
            {teamGroups.map((group) => {
              const sym = SYMBOL_SRC[group.symbol];
              return (
                <div
                  key={group.label}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#F3ECDC]/75 border border-[#DDD4BE]"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#E4E8D2] border border-[#C5CE9F] flex items-center justify-center shrink-0 p-1">
                    <img
                      src={sym.src}
                      alt={sym.alt}
                      className={`w-full h-full object-contain ${
                        group.symbol === 'estatua' ? 'brightness-75 contrast-125' : ''
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-typewriter text-[11px] font-bold text-[#263D1A]">
                      {group.label}
                    </div>
                    <div className="text-[11px] text-[#55614A] leading-snug">
                      {group.daysText}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {footerNote && (
          <p className="text-[11.5px] text-[#55614A] pt-1 leading-relaxed">
            {footerNote}
          </p>
        )}
      </div>
    </div>
  );
};
