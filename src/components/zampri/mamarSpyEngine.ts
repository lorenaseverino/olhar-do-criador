export type SpyLabel = 'dr' | 'non_dr' | 'pending';

export interface SpyTriageOverride {
  label: SpyLabel;
  tag?: string;
  notes?: string;
  updatedAt: string;
}

export type SpyTriageMap = Record<string, SpyTriageOverride>;

export interface SpyChampionMeta {
  champion_score: number;
  is_champion: boolean;
  is_super_champion: boolean;
  longevity_badge: string;
  dup_badge: string;
}

export interface SpyCreativeAnalysis {
  niche_score: number;
  dr_format_score: number;
  tiers_hit: number[];
  matched_keywords: string[];
  dr_hits: string[];
  is_stealth_pain_dr: boolean;
}

export type SpyFeatureTuple = [string, string, number];

export interface RawSpyCreative {
  id: string;
  library_id: string;
  page_name: string;
  page_handle: string;
  funnel_type: string;
  offer_name: string;
  ticket_hint: string;
  media_type: string;
  started_running_date: string;
  days_active: number;
  duplicates_count: number;
  headline: string;
  copy_text: string;
  transcript_text: string;
  cta_text: string;
  destination_url: string;
  domain: string;
  meta_direct_ad_url: string;
  meta_search_url: string;
  meta_page_search_url: string;
  label: SpyLabel;
  label_tag: string;
  label_notes: string;
  champion: SpyChampionMeta;
  analysis: SpyCreativeAnalysis;
  features: SpyFeatureTuple[];
}

export interface SpyTaxonomySubcategory {
  id: string;
  label: string;
  keywords: string[];
}

export interface SpyTaxonomyTier {
  id: string;
  tier: number;
  label: string;
  weight: number;
  subcategories: SpyTaxonomySubcategory[];
}

export interface SpySurgicalPreset {
  title: string;
  query: string;
  tier: string;
  meta_url: string;
}

export interface SpyTaxonomySummary {
  total_keywords: number;
  tiers: SpyTaxonomyTier[];
  surgical_presets: SpySurgicalPreset[];
}

export interface MamarSpySnapshot {
  schema_version: number;
  exported_at: string;
  total_pool_count: number;
  creatives: RawSpyCreative[];
  taxonomy: SpyTaxonomySummary;
}

export interface SpyLearnedSignal {
  feature: string;
  label: string;
  dr_count: number;
  non_dr_count: number;
  log_odds: number;
  weight_pts: number;
}

export interface SpyAdaptiveReason {
  label: string;
  pts: number;
}

export interface EvaluatedSpyCreative extends RawSpyCreative {
  scores: {
    niche_score: number;
    champion_score: number;
    dr_format_score: number;
    base_score: number;
    adaptive_delta: number;
    final_score: number;
  };
  adaptive_reasons: SpyAdaptiveReason[];
  rank: number;
  in_top_50: boolean;
}

export interface SpyMonitoredOffer {
  page_name: string;
  page_handle: string;
  offer_name: string;
  funnel_type: string;
  ticket_hint: string;
  domain: string;
  destination_url: string;
  meta_page_search_url: string;
  accepted_dr_count: number;
  candidate_count: number;
  max_days_active: number;
  max_duplicates: number;
  avg_score: number;
  top_keywords: string[];
  status: 'Confirmada (DR aceito)' | 'Sugerida pelo spy (campeã)';
  roi_heat_index: number;
  creatives_count: number;
}

export interface EvaluatedSpyState {
  exported_at: string;
  total_pool_count: number;
  all_creatives: EvaluatedSpyCreative[];
  top_50: EvaluatedSpyCreative[];
  monitored_offers: SpyMonitoredOffer[];
  memory: {
    stats: {
      total_labeled: number;
      accepted_dr: number;
      rejected_non_dr: number;
      confidence_factor: number;
      intelligence_level: string;
      intelligence_pct: number;
      learned_features_count: number;
    };
    top_positive_signals: SpyLearnedSignal[];
    top_negative_signals: SpyLearnedSignal[];
  };
  taxonomy: SpyTaxonomySummary;
}

function normalizeKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * Recalcula integralmente o modelo Bayesiano Log-Odds no navegador usando o snapshot
 * exportado do SQLite local + eventuais triagens feitas na nuvem (Supabase).
 */
export function evaluateMamarSpy(
  snapshot: MamarSpySnapshot,
  triageOverrides: SpyTriageMap
): EvaluatedSpyState {
  const merged: RawSpyCreative[] = snapshot.creatives.map((c) => {
    const ov = triageOverrides[c.id];
    if (!ov) return c;
    return {
      ...c,
      label: ov.label,
      label_tag: ov.tag ?? c.label_tag,
      label_notes: ov.notes ?? c.label_notes,
    };
  });

  const drRows = merged.filter((r) => r.label === 'dr');
  const nonDrRows = merged.filter((r) => r.label === 'non_dr');
  const nDr = drRows.length;
  const nNonDr = nonDrRows.length;
  const totalLabeled = nDr + nNonDr;

  const countsDr = new Map<string, number>();
  const countsNonDr = new Map<string, number>();
  const labelsMap = new Map<string, string>();
  const multMap = new Map<string, number>();

  for (const row of drRows) {
    for (const [fkey, flabel, mult] of row.features) {
      countsDr.set(fkey, (countsDr.get(fkey) ?? 0) + 1);
      labelsMap.set(fkey, flabel);
      multMap.set(fkey, mult);
    }
  }

  for (const row of nonDrRows) {
    for (const [fkey, flabel, mult] of row.features) {
      countsNonDr.set(fkey, (countsNonDr.get(fkey) ?? 0) + 1);
      labelsMap.set(fkey, flabel);
      multMap.set(fkey, mult);
    }
  }

  const alpha = 0.85;
  const confidence = totalLabeled > 0 ? Math.min(1, totalLabeled / 7) : 0;

  const allKeys = new Set<string>([...countsDr.keys(), ...countsNonDr.keys()]);
  const weightsMap = new Map<string, SpyLearnedSignal>();

  for (const fkey of allKeys) {
    const c1 = countsDr.get(fkey) ?? 0;
    const c0 = countsNonDr.get(fkey) ?? 0;
    if (fkey.startsWith('bigram:') && c1 + c0 < 2) continue;

    const p1 = (c1 + alpha) / (nDr + 2 * alpha);
    const p0 = (c0 + alpha) / (nNonDr + 2 * alpha);
    const logit1 = Math.log(p1 / Math.max(1e-6, 1 - p1));
    const logit0 = Math.log(p0 / Math.max(1e-6, 1 - p0));
    const rawLogOdds = logit1 - logit0;
    const mult = multMap.get(fkey) ?? 1;
    const effectiveW = round2(rawLogOdds * mult * confidence * 3.8);

    if (Math.abs(effectiveW) >= 0.15) {
      weightsMap.set(fkey, {
        feature: fkey,
        label: labelsMap.get(fkey) ?? fkey,
        dr_count: c1,
        non_dr_count: c0,
        log_odds: round3(rawLogOdds),
        weight_pts: effectiveW,
      });
    }
  }

  const allSignals = Array.from(weightsMap.values());
  const topPositive = allSignals
    .filter((s) => s.weight_pts > 0)
    .sort((a, b) => b.weight_pts - a.weight_pts)
    .slice(0, 16);
  const topNegative = allSignals
    .filter((s) => s.weight_pts < 0)
    .sort((a, b) => a.weight_pts - b.weight_pts)
    .slice(0, 16);

  let intelligenceLevel = 'Aguardando 1ª triagem';
  let intelligencePct = 15;
  if (totalLabeled >= 30) {
    intelligenceLevel = 'Cérebro mestre Direct Response';
    intelligencePct = Math.min(99, 93 + Math.floor((totalLabeled - 30) / 3));
  } else if (totalLabeled >= 15) {
    intelligenceLevel = 'Spy inteligente (alta precisão)';
    intelligencePct = 76 + Math.floor((totalLabeled - 15) * 1.1);
  } else if (totalLabeled >= 5) {
    intelligenceLevel = 'Calibrado para o nicho';
    intelligencePct = 55 + (totalLabeled - 5) * 2;
  } else if (totalLabeled > 0) {
    intelligenceLevel = 'Aquecendo memória';
    intelligencePct = 32 + totalLabeled * 5;
  }

  const enriched: EvaluatedSpyCreative[] = merged.map((row) => {
    let adaptiveRaw = 0;
    const reasons: SpyAdaptiveReason[] = [];

    for (const [fkey] of row.features) {
      const w = weightsMap.get(fkey);
      if (w) {
        adaptiveRaw += w.weight_pts;
        reasons.push({ label: w.label, pts: w.weight_pts });
      }
    }

    reasons.sort((a, b) => Math.abs(b.pts) - Math.abs(a.pts));
    const adaptiveDelta = Math.max(-28, Math.min(28, round1(adaptiveRaw)));
    const baseScore =
      row.analysis.niche_score + row.champion.champion_score + row.analysis.dr_format_score;
    const finalScore = Math.max(1, Math.min(99.5, round1(baseScore + adaptiveDelta)));

    return {
      ...row,
      scores: {
        niche_score: row.analysis.niche_score,
        champion_score: row.champion.champion_score,
        dr_format_score: row.analysis.dr_format_score,
        base_score: round1(baseScore),
        adaptive_delta: adaptiveDelta,
        final_score: finalScore,
      },
      adaptive_reasons: reasons.slice(0, 5),
      rank: 0,
      in_top_50: false,
    };
  });

  enriched.sort((a, b) => {
    const aActive = a.label === 'non_dr' ? 0 : 1;
    const bActive = b.label === 'non_dr' ? 0 : 1;
    if (bActive !== aActive) return bActive - aActive;
    if (b.scores.final_score !== a.scores.final_score) {
      return b.scores.final_score - a.scores.final_score;
    }
    if (b.days_active !== a.days_active) return b.days_active - a.days_active;
    return b.duplicates_count - a.duplicates_count;
  });

  enriched.forEach((item, index) => {
    item.rank = index + 1;
    item.in_top_50 = index < 50;
  });

  // Agrupa ofertas concorrentes para monitoramento
  const grouped = new Map<
    string,
    {
      offer: Omit<SpyMonitoredOffer, 'avg_score' | 'top_keywords' | 'status' | 'roi_heat_index'>;
      scores: number[];
      keywords: Set<string>;
    }
  >();

  for (const item of enriched) {
    if (item.label === 'non_dr') continue;
    if (item.label !== 'dr' && !(item.champion.is_champion && item.scores.final_score >= 68)) {
      continue;
    }

    const pKey = normalizeKey(item.page_name);
    let bucket = grouped.get(pKey);
    if (!bucket) {
      bucket = {
        offer: {
          page_name: item.page_name,
          page_handle: item.page_handle,
          offer_name: item.offer_name || item.headline || 'Oferta monitorada',
          funnel_type: item.funnel_type || 'Infoproduto / DR',
          ticket_hint: item.ticket_hint || '',
          domain: item.domain || '',
          destination_url: item.destination_url || '',
          meta_page_search_url: item.meta_page_search_url,
          accepted_dr_count: 0,
          candidate_count: 0,
          max_days_active: 0,
          max_duplicates: 0,
          creatives_count: 0,
        },
        scores: [],
        keywords: new Set<string>(),
      };
      grouped.set(pKey, bucket);
    }

    if (item.label === 'dr') {
      bucket.offer.accepted_dr_count += 1;
    } else {
      bucket.offer.candidate_count += 1;
    }
    bucket.offer.creatives_count += 1;
    bucket.offer.max_days_active = Math.max(bucket.offer.max_days_active, item.days_active);
    bucket.offer.max_duplicates = Math.max(bucket.offer.max_duplicates, item.duplicates_count);
    if (!bucket.offer.domain && item.domain) bucket.offer.domain = item.domain;
    bucket.scores.push(item.scores.final_score);
    for (const kw of item.analysis.matched_keywords.slice(0, 5)) {
      bucket.keywords.add(kw);
    }
  }

  const monitoredOffers: SpyMonitoredOffer[] = Array.from(grouped.values()).map((bucket) => {
    const avgScore = round1(
      bucket.scores.reduce((acc, s) => acc + s, 0) / Math.max(1, bucket.scores.length)
    );
    const roiHeat = round1(
      avgScore +
        bucket.offer.accepted_dr_count * 12 +
        Math.min(25, bucket.offer.max_days_active * 0.4) +
        Math.min(20, bucket.offer.max_duplicates * 2)
    );
    return {
      ...bucket.offer,
      avg_score: avgScore,
      top_keywords: Array.from(bucket.keywords).sort().slice(0, 8),
      status:
        bucket.offer.accepted_dr_count > 0
          ? 'Confirmada (DR aceito)'
          : 'Sugerida pelo spy (campeã)',
      roi_heat_index: roiHeat,
    };
  });

  monitoredOffers.sort((a, b) => {
    const aConf = a.accepted_dr_count > 0 ? 1 : 0;
    const bConf = b.accepted_dr_count > 0 ? 1 : 0;
    if (bConf !== aConf) return bConf - aConf;
    return b.roi_heat_index - a.roi_heat_index;
  });

  return {
    exported_at: snapshot.exported_at,
    total_pool_count: enriched.length,
    all_creatives: enriched,
    top_50: enriched.slice(0, 50),
    monitored_offers: monitoredOffers,
    memory: {
      stats: {
        total_labeled: totalLabeled,
        accepted_dr: nDr,
        rejected_non_dr: nNonDr,
        confidence_factor: round2(confidence),
        intelligence_level: intelligenceLevel,
        intelligence_pct: intelligencePct,
        learned_features_count: weightsMap.size,
      },
      top_positive_signals: topPositive,
      top_negative_signals: topNegative,
    },
    taxonomy: snapshot.taxonomy,
  };
}
