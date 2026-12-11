import React from 'react';
import { Sparkles, Compass } from 'lucide-react';

export interface ParsedRadarMatrix {
  isStructured: boolean;
  filters: { label: string; value: string }[];
  cityName: string | null;
  cityReason: string | null;
}

const FILTER_LABELS = [
  'Curiosidade',
  'Profundidade',
  'Repertório',
  'Utilidade',
  'Autoridade',
];

const CITY_BADGE_STYLES: Record<string, string> = {
  Intenção: 'bg-[#9E1F24] text-[#FAF6EC]',
  Ponteiro: 'bg-[#263D1A] text-[#C5F04A]',
  Constância: 'bg-[#7A4B11] text-[#FAF6EC]',
  Repertório: 'bg-[#284257] text-[#FAF6EC]',
  Liberdade: 'bg-[#4E2F5E] text-[#FAF6EC]',
};

export function parseRadarMatrix(rawThesis: string): ParsedRadarMatrix {
  if (!rawThesis || !rawThesis.trim()) {
    return { isStructured: false, filters: [], cityName: null, cityReason: null };
  }

  const lines = rawThesis
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const filters: { label: string; value: string }[] = [];
  let cityName: string | null = null;
  let cityReason: string | null = null;

  for (const line of lines) {
    const cleanLine = line.replace(/^[-•*]\s*/, '').replace(/\*\*/g, '');
    const matchedFilter = FILTER_LABELS.find((lbl) =>
      cleanLine.toLowerCase().startsWith(`${lbl.toLowerCase()}:`)
    );
    if (matchedFilter) {
      const value = cleanLine.slice(matchedFilter.length + 1).trim();
      if (value) filters.push({ label: matchedFilter, value });
      continue;
    }

    if (cleanLine.toLowerCase().startsWith('o final converge para:')) {
      const rest = cleanLine.slice('o final converge para:'.length).trim();
      const commaIdx = rest.indexOf(',');
      if (commaIdx > 0) {
        const rawCity = rest.slice(0, commaIdx).trim();
        cityName = rawCity.charAt(0).toUpperCase() + rawCity.slice(1);
        cityReason = rest.slice(commaIdx + 1).trim();
      } else {
        cityName = rest;
        cityReason = null;
      }
    }
  }

  return {
    isStructured: filters.length >= 3,
    filters,
    cityName,
    cityReason,
  };
}

interface RadarMatrixBlockProps {
  thesis: string;
  accent?: 'red' | 'green' | 'amber';
  fallbackLabel?: string;
}

export const RadarMatrixBlock: React.FC<RadarMatrixBlockProps> = ({
  thesis,
  accent = 'green',
  fallbackLabel = 'Ângulo & tese',
}) => {
  const parsed = parseRadarMatrix(thesis);

  if (!parsed.isStructured) {
    return (
      <div
        className={`rounded-xl p-3.5 text-[#FAF6EC] ${
          accent === 'red' ? 'bg-[#7A181C]' : 'bg-[#263D1A]'
        }`}
      >
        <p
          className={`font-typewriter text-[10px] uppercase tracking-wider mb-1 inline-flex items-center gap-1 ${
            accent === 'red' ? 'text-[#F8D08B]' : 'text-[#C5F04A]'
          }`}
        >
          <Sparkles className="w-3 h-3" />
          {fallbackLabel}
        </p>
        <p className="text-xs text-[#F2EFE8] leading-relaxed whitespace-pre-wrap">
          {thesis}
        </p>
      </div>
    );
  }

  const borderTone =
    accent === 'red'
      ? 'border-[#E5B8BA] bg-[#FDF7F7]'
      : accent === 'amber'
        ? 'border-[#E5CF91] bg-[#FDFBF2]'
        : 'border-[#C7D4A6] bg-[#F5F8EC]';

  const headerTone =
    accent === 'red'
      ? 'text-[#8B181D]'
      : accent === 'amber'
        ? 'text-[#7A4B11]'
        : 'text-[#355524]';

  const cityStyle =
    (parsed.cityName && CITY_BADGE_STYLES[parsed.cityName]) ||
    'bg-[#263D1A] text-[#FAF6EC]';

  return (
    <div className={`rounded-xl border ${borderTone} p-3.5 sm:p-4 space-y-2.5`}>
      <p
        className={`font-typewriter text-[10px] uppercase tracking-wider font-bold inline-flex items-center gap-1.5 ${headerTone}`}
      >
        <Sparkles className="w-3 h-3" />
        Filtros editoriais
      </p>

      <dl className="divide-y divide-dashed divide-[#DED5C1]">
        {parsed.filters.map((f) => (
          <div key={f.label} className="py-1.5 first:pt-0 last:pb-0 text-xs sm:text-[13px] leading-relaxed text-[#242F1C]">
            <dt className="inline font-bold text-[#1E2817]">{f.label}: </dt>
            <dd className="inline text-[#323E29]">{f.value}</dd>
          </div>
        ))}
      </dl>

      {parsed.cityName && (
        <div className="pt-2.5 mt-1 border-t border-[#DDD4BF] flex flex-wrap items-baseline gap-1.5 text-xs sm:text-[13px] leading-relaxed">
          <span className="inline-flex items-center gap-1 font-bold text-[#1E2817] shrink-0">
            <Compass className="w-3.5 h-3.5 text-[#9E1F24] self-center" />
            O final converge para:
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${cityStyle}`}>
            {parsed.cityName}
          </span>
          {parsed.cityReason && (
            <span className="text-[#2D3824]">{parsed.cityReason}</span>
          )}
        </div>
      )}
    </div>
  );
};
