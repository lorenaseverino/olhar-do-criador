export type RadarLane = 'all' | 'diandra' | 'curadoria' | 'midia' | 'instagram';

export interface ParsedCurationMeta {
  lane: RadarLane;
  originGroup: 'diandra' | 'curadoria';
  formatLabel: string;
  profileLabel: string | null;
  cityLabel: string | null;
  lineLabel: string;
  peakDate: string | null;
  sourceName: string | null;
  isStructured: boolean;
}

const KNOWN_CITIES = ['Intenção', 'Ponteiro', 'Constância', 'Repertório', 'Liberdade'];

/**
 * Parses structured Radar tags used for Diandra:
 *   New format:
 *     "Diandra | Diva na Cadeira · Nada é Óbvio | @segueadi | Intenção"
 *     "Curadoria | Substack no Escritório | @segueadi.daily | Ponteiro"
 *     "Curadoria | Mapa Mental | @segueadi.daily | Intenção"
 *   Legacy format:
 *     "Mídia | Linha 2: Decifra | Pico: 02/12/2026 | Mundo do Marketing"
 *     "Só no Instagram | Linha 1: Demanda | Pico: 03/12/2026 | @perfil"
 *
 * Keeps simple tags (e.g. Ana Eliza's "Jaipur · 1876") untouched.
 */
export function parseCurationMeta(rawTag: string): ParsedCurationMeta {
  const clean = (rawTag || '').trim();
  if (!clean.includes('|')) {
    return {
      lane: 'curadoria',
      originGroup: 'curadoria',
      formatLabel: clean || 'Marca pessoal',
      profileLabel: null,
      cityLabel: null,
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

  let lane: RadarLane = 'curadoria';
  let originGroup: 'diandra' | 'curadoria' = 'curadoria';
  let formatLabel = '';
  let profileLabel: string | null = null;
  let cityLabel: string | null = null;
  let lineLabel = 'Marca pessoal';
  let peakDate: string | null = null;
  let sourceName: string | null = null;

  for (const part of parts) {
    const lower = part.toLowerCase();
    const matchedCity = KNOWN_CITIES.find((c) => c.toLowerCase() === lower);

    if (lower === 'diandra' || lower.includes('sugestão da diandra')) {
      lane = 'diandra';
      originGroup = 'diandra';
    } else if (lower === 'curadoria' || lower === 'lorena') {
      lane = 'curadoria';
      originGroup = 'curadoria';
    } else if (lower.includes('instagram')) {
      lane = 'instagram';
    } else if (lower === 'mídia' || lower === 'midia' || lower === 'na mídia' || lower === 'na midia') {
      lane = 'midia';
    } else if (matchedCity) {
      cityLabel = matchedCity;
    } else if (part.startsWith('@segueadi')) {
      profileLabel = part;
    } else if (lower.startsWith('pico:')) {
      peakDate = part.slice(5).trim();
    } else if (lower.startsWith('data:')) {
      peakDate = part.slice(5).trim();
    } else if (lower.startsWith('linha ')) {
      lineLabel = part;
    } else if (!formatLabel) {
      formatLabel = part;
      lineLabel = part;
    } else if (!sourceName) {
      sourceName = part;
    }
  }

  return {
    lane,
    originGroup,
    formatLabel: formatLabel || lineLabel,
    profileLabel,
    cityLabel,
    lineLabel,
    peakDate,
    sourceName,
    isStructured: true,
  };
}

export function buildStructuredCurationTag(params: {
  lane: RadarLane;
  lineLabel: string;
  peakDate?: string;
  sourceName?: string;
  profileLabel?: string;
  cityLabel?: string;
}): string {
  if (params.lane === 'diandra' || params.lane === 'curadoria') {
    const parts: string[] = [
      params.lane === 'diandra' ? 'Diandra' : 'Curadoria',
      params.lineLabel.trim() ||
        (params.lane === 'diandra' ? 'Diva na Cadeira · Nada é Óbvio' : 'Substack no Escritório'),
    ];
    if (params.profileLabel?.trim()) parts.push(params.profileLabel.trim());
    if (params.cityLabel?.trim()) parts.push(params.cityLabel.trim());
    return parts.join(' | ');
  }

  const parts: string[] = [
    params.lane === 'instagram' ? 'Só no Instagram' : 'Mídia',
    params.lineLabel.trim() || 'Linha 2: Decifra',
  ];
  if (params.peakDate?.trim()) {
    parts.push(`Pico: ${params.peakDate.trim()}`);
  }
  if (params.sourceName?.trim()) {
    parts.push(params.sourceName.trim());
  }
  return parts.join(' | ');
}
