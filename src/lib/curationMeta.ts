export type RadarLane = 'midia' | 'instagram';

export interface ParsedCurationMeta {
  lane: RadarLane;
  lineLabel: string;
  peakDate: string | null;
  sourceName: string | null;
  isStructured: boolean;
}

/**
 * Parses structured Radar tags used for Diandra:
 *   "Mídia | Linha 2: Decifra | Pico: 02/12/2026 | Mundo do Marketing"
 *   "Só no Instagram | Linha 1: Demanda | Pico: 03/12/2026 | @perfil"
 *
 * Keeps simple tags (e.g. Ana Eliza's "Jaipur · 1876") untouched.
 */
export function parseCurationMeta(rawTag: string): ParsedCurationMeta {
  const clean = (rawTag || '').trim();
  if (!clean.includes('|')) {
    return {
      lane: 'midia',
      lineLabel: clean || 'Marca pessoal',
      peakDate: null,
      sourceName: null,
      isStructured: false,
    };
  }

  const parts = clean
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean);

  let lane: RadarLane = 'midia';
  let lineLabel = 'Marca pessoal';
  let peakDate: string | null = null;
  let sourceName: string | null = null;

  for (const part of parts) {
    const lower = part.toLowerCase();
    if (lower.includes('instagram')) {
      lane = 'instagram';
    } else if (lower === 'mídia' || lower === 'midia' || lower === 'na mídia' || lower === 'na midia') {
      lane = 'midia';
    } else if (lower.startsWith('pico:')) {
      peakDate = part.slice(5).trim();
    } else if (lower.startsWith('data:')) {
      peakDate = part.slice(5).trim();
    } else if (lower.startsWith('linha ')) {
      lineLabel = part;
    } else if (!sourceName) {
      sourceName = part;
    }
  }

  return {
    lane,
    lineLabel,
    peakDate,
    sourceName,
    isStructured: true,
  };
}

export function buildStructuredCurationTag(params: {
  lane: RadarLane;
  lineLabel: string;
  peakDate: string;
  sourceName: string;
}): string {
  const parts: string[] = [
    params.lane === 'instagram' ? 'Só no Instagram' : 'Mídia',
    params.lineLabel.trim() || 'Linha 2: Decifra',
  ];
  if (params.peakDate.trim()) {
    parts.push(`Pico: ${params.peakDate.trim()}`);
  }
  if (params.sourceName.trim()) {
    parts.push(params.sourceName.trim());
  }
  return parts.join(' | ');
}
