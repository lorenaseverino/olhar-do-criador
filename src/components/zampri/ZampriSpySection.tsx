import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Flame,
  Globe,
  Layers,
  Link2,
  Plus,
  Radar,
  RotateCcw,
  Search,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import type { Client } from '../../types';
import { useZampriStore } from './useZampriStore';
import {
  evaluateMamarSpy,
  type EvaluatedSpyCreative,
  type MamarSpySnapshot,
  type SpyLabel,
  type SpyTriageMap,
} from './mamarSpyEngine';

export type SpyChannel = 'Meta Ads' | 'Instagram' | 'YouTube' | 'TikTok' | 'Landing Page' | 'Outro';
export type SpyStatus = 'analisar' | 'modelar' | 'testado' | 'arquivado';

export interface SpyAdItem {
  id: string;
  advertiserName: string;
  adUrl: string;
  advertiserPageUrl: string;
  channel: SpyChannel;
  status: SpyStatus;
  notes: string;
  addedBy: string;
  createdAt: string;
}

type SpyMainTab = 'creatives' | 'competitors' | 'references' | 'brain';
type CreativeFilterMode = 'top50' | 'champions' | 'dr' | 'pending' | 'non_dr' | 'all';

const CHANNELS: SpyChannel[] = [
  'Meta Ads',
  'Instagram',
  'YouTube',
  'TikTok',
  'Landing Page',
  'Outro',
];

const STATUS_META: Record<
  SpyStatus,
  { label: string; badgeClass: string; activePillClass: string }
> = {
  analisar: {
    label: 'Analisar',
    badgeClass: 'bg-[#FFF4E8] text-[#B45309] border-[#F59B0A]/40',
    activePillClass: 'bg-[#F59B0A] text-[#000114]',
  },
  modelar: {
    label: 'Modelar',
    badgeClass: 'bg-[#FFF1EB] text-[#F5400A] border-[#F5400A]/35',
    activePillClass: 'bg-[#F5400A] text-white',
  },
  testado: {
    label: 'Testado',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    activePillClass: 'bg-emerald-600 text-white',
  },
  arquivado: {
    label: 'Arquivado',
    badgeClass: 'bg-[#F4F4F5] text-[#646464] border-[#E4E4E7]',
    activePillClass: 'bg-[#000114] text-white',
  },
};

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function getDisplayHost(raw: string): string {
  if (!raw.trim()) return '';
  try {
    const parsed = new URL(normalizeUrl(raw));
    const path = parsed.pathname.length > 28 ? `${parsed.pathname.slice(0, 28)}…` : parsed.pathname;
    return `${parsed.hostname.replace(/^www\./, '')}${path === '/' ? '' : path}`;
  } catch {
    return raw.slice(0, 48);
  }
}

function inferAdvertiserName(name: string, advertiserPageUrl: string, adUrl: string): string {
  if (name.trim()) return name.trim();
  const candidate = advertiserPageUrl.trim() || adUrl.trim();
  if (!candidate) return 'Anunciante sem nome';
  try {
    const parsed = new URL(normalizeUrl(candidate));
    const host = parsed.hostname.replace(/^www\./, '');
    const firstSegment = parsed.pathname.split('/').filter(Boolean)[0];
    if (host.includes('instagram.com') && firstSegment) {
      return `@${firstSegment.replace(/^@/, '')}`;
    }
    return host;
  } catch {
    return 'Anunciante sem nome';
  }
}

function formatDatePtBr(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });
  } catch {
    return '';
  }
}

function formatDateTimePtBr(iso: string): string {
  try {
    return new Date(iso).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

interface ZampriSpySectionProps {
  client: Client;
  isAdmin: boolean;
  currentAuthorName?: string;
}

export const ZampriSpySection: React.FC<ZampriSpySectionProps> = ({
  client,
  isAdmin,
  currentAuthorName,
}) => {
  // 1. Referências salvas manualmente ou enviadas do radar (100% compatível com ad_spy_v1)
  const [items, setItems, { saving: savingRefs, syncedCloud: syncedRefs }] = useZampriStore<
    SpyAdItem[]
  >(client.id, 'ad_spy_v1', []);

  // 2. Triagens DR / Não-DR feitas na nuvem sobre o snapshot do MAMAR Ad Spy
  const [triageMap, setTriageMap, { saving: savingTriage, syncedCloud: syncedTriage }] =
    useZampriStore<SpyTriageMap>(client.id, 'ad_spy_triage_v1', {});

  // 3. Snapshot estático exportado pelo agente mamar-ad-spy (carregado sob demanda)
  const [snapshot, setSnapshot] = useState<MamarSpySnapshot | null>(null);
  const [loadingSnapshot, setLoadingSnapshot] = useState(true);
  const [snapshotError, setSnapshotError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const base = import.meta.env.BASE_URL || '/';
    const url = `${base.endsWith('/') ? base : `${base}/`}data/mamar-spy-snapshot.json`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<MamarSpySnapshot>;
      })
      .then((data) => {
        if (!active) return;
        setSnapshot(data);
        setLoadingSnapshot(false);
      })
      .catch(() => {
        if (!active) return;
        setSnapshotError('Não foi possível carregar a base do radar agora.');
        setLoadingSnapshot(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const evaluated = useMemo(() => {
    if (!snapshot) return null;
    return evaluateMamarSpy(snapshot, triageMap);
  }, [snapshot, triageMap]);

  // Navegação interna
  const [activeTab, setActiveTab] = useState<SpyMainTab>('creatives');

  // Filtros da aba Top criativos
  const [creativeMode, setCreativeMode] = useState<CreativeFilterMode>('top50');
  const [creativeSearch, setCreativeSearch] = useState('');
  const [pageFilter, setPageFilter] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(20);
  const [expandedCopyIds, setExpandedCopyIds] = useState<Record<string, boolean>>({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  // Filtros da aba Radar de concorrentes
  const [competitorSearch, setCompetitorSearch] = useState('');
  const [competitorOnlyConfirmed, setCompetitorOnlyConfirmed] = useState(false);

  // Estado da aba Referências (formulário manual)
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [advertiserName, setAdvertiserName] = useState('');
  const [adUrl, setAdUrl] = useState('');
  const [advertiserPageUrl, setAdvertiserPageUrl] = useState('');
  const [channel, setChannel] = useState<SpyChannel>('Meta Ads');
  const [status, setStatus] = useState<SpyStatus>('analisar');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [refSearchTerm, setRefSearchTerm] = useState('');
  const [refStatusFilter, setRefStatusFilter] = useState<'todos' | SpyStatus>('todos');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Filtragem de criativos
  const filteredCreatives = useMemo(() => {
    if (!evaluated) return [];
    const q = creativeSearch.trim().toLowerCase();

    return evaluated.all_creatives.filter((c) => {
      if (pageFilter && c.page_name !== pageFilter) return false;

      if (!pageFilter) {
        if (creativeMode === 'top50' && !c.in_top_50) return false;
        if (creativeMode === 'champions' && (!c.champion.is_champion || c.label === 'non_dr')) {
          return false;
        }
        if (creativeMode === 'dr' && c.label !== 'dr') return false;
        if (creativeMode === 'pending' && c.label !== 'pending') return false;
        if (creativeMode === 'non_dr' && c.label !== 'non_dr') return false;
      }

      if (!isAdmin && c.label === 'non_dr') return false;

      if (!q) return true;
      return (
        c.page_name.toLowerCase().includes(q) ||
        c.offer_name.toLowerCase().includes(q) ||
        c.headline.toLowerCase().includes(q) ||
        c.copy_text.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        c.analysis.matched_keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [evaluated, creativeMode, creativeSearch, pageFilter, isAdmin]);

  // Filtragem de concorrentes
  const filteredCompetitors = useMemo(() => {
    if (!evaluated) return [];
    const q = competitorSearch.trim().toLowerCase();
    return evaluated.monitored_offers.filter((offer) => {
      if (competitorOnlyConfirmed && offer.accepted_dr_count === 0) return false;
      if (!q) return true;
      return (
        offer.page_name.toLowerCase().includes(q) ||
        offer.offer_name.toLowerCase().includes(q) ||
        offer.domain.toLowerCase().includes(q) ||
        offer.top_keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [evaluated, competitorSearch, competitorOnlyConfirmed]);

  // Filtragem de referências manuais
  const filteredRefs = useMemo(() => {
    const q = refSearchTerm.trim().toLowerCase();
    return items.filter((item) => {
      if (refStatusFilter !== 'todos' && item.status !== refStatusFilter) return false;
      if (!q) return true;
      return (
        item.advertiserName.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.adUrl.toLowerCase().includes(q) ||
        item.advertiserPageUrl.toLowerCase().includes(q) ||
        item.channel.toLowerCase().includes(q)
      );
    });
  }, [items, refSearchTerm, refStatusFilter]);

  const savedAdUrls = useMemo(() => new Set(items.map((i) => i.adUrl)), [items]);

  // Ações de triagem Bayesiana (Admin)
  const classifyCreative = (creativeId: string, label: SpyLabel) => {
    if (!isAdmin) return;
    setTriageMap((prev) => ({
      ...prev,
      [creativeId]: {
        label,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  // Salvar criativo do radar em Referências para modelar
  const saveCreativeToReferences = (creative: EvaluatedSpyCreative) => {
    const targetAdUrl = creative.meta_direct_ad_url || creative.meta_search_url;
    if (savedAdUrls.has(targetAdUrl)) {
      setSavedNoticeId(creative.id);
      setTimeout(() => setSavedNoticeId(null), 1600);
      return;
    }

    const summaryParts = [
      `Score ${creative.scores.final_score} · ${creative.champion.longevity_badge} · ${creative.champion.dup_badge}`,
      creative.headline ? `Headline: ${creative.headline}` : '',
      creative.copy_text ? `Trecho: ${creative.copy_text.slice(0, 220)}` : '',
    ].filter(Boolean);

    const newItem: SpyAdItem = {
      id: `spy-${Date.now()}`,
      advertiserName: creative.page_name,
      adUrl: targetAdUrl,
      advertiserPageUrl: creative.meta_page_search_url || creative.destination_url,
      channel: 'Meta Ads',
      status: 'modelar',
      notes: summaryParts.join('\n'),
      addedBy: currentAuthorName || (isAdmin ? 'Zampri' : client.name),
      createdAt: new Date().toISOString(),
    };

    setItems((prev) => [newItem, ...prev]);
    setSavedNoticeId(creative.id);
    setTimeout(() => setSavedNoticeId(null), 1800);
  };

  // Exportar triagens feitas na nuvem para reimportar no spy.db local
  const exportCloudTriages = () => {
    const payload = {
      exported_at: new Date().toISOString(),
      client_id: client.id,
      overrides_count: Object.keys(triageMap).length,
      overrides: triageMap,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mamar-spy-triagens-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // CRUD das referências manuais
  const resetForm = () => {
    setEditingId(null);
    setAdvertiserName('');
    setAdUrl('');
    setAdvertiserPageUrl('');
    setChannel('Meta Ads');
    setStatus('analisar');
    setNotes('');
    setFormError(null);
  };

  const openNewForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (item: SpyAdItem) => {
    setEditingId(item.id);
    setAdvertiserName(item.advertiserName);
    setAdUrl(item.adUrl);
    setAdvertiserPageUrl(item.advertiserPageUrl);
    setChannel(item.channel);
    setStatus(item.status);
    setNotes(item.notes);
    setFormError(null);
    setShowForm(true);
  };

  const handleSubmitRef = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAdUrl = normalizeUrl(adUrl);
    const cleanPageUrl = normalizeUrl(advertiserPageUrl);
    if (!cleanAdUrl && !cleanPageUrl) {
      setFormError('Cole pelo menos o link do anúncio ou o link da página do anunciante.');
      return;
    }

    const finalName = inferAdvertiserName(advertiserName, cleanPageUrl, cleanAdUrl);
    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                advertiserName: finalName,
                adUrl: cleanAdUrl,
                advertiserPageUrl: cleanPageUrl,
                channel,
                status,
                notes: notes.trim(),
              }
            : item
        )
      );
    } else {
      const next: SpyAdItem = {
        id: `spy-${Date.now()}`,
        advertiserName: finalName,
        adUrl: cleanAdUrl,
        advertiserPageUrl: cleanPageUrl,
        channel,
        status,
        notes: notes.trim(),
        addedBy: currentAuthorName || (isAdmin ? 'Zampri' : client.name),
        createdAt: new Date().toISOString(),
      };
      setItems((prev) => [next, ...prev]);
    }

    resetForm();
    setShowForm(false);
  };

  const handleCopy = (key: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const jumpToCompetitorCreatives = (pageName: string) => {
    setPageFilter(pageName);
    setCreativeSearch('');
    setVisibleLimit(40);
    setActiveTab('creatives');
  };

  const savingAny = savingRefs || savingTriage;
  const syncedAny = syncedRefs || syncedTriage;
  const cloudOverridesCount = Object.keys(triageMap).length;

  return (
    <div className="space-y-6 max-w-[760px] mx-auto pb-12">
      {/* Zampri Hero Banner */}
      <div className="rounded-2xl zampri-hero-banner text-white p-6 border border-white/15 shadow-[0_16px_38px_rgba(0,1,20,0.3)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59B0A]">
              Inteligência competitiva · Meta Ad Library Brasil
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              Radar de concorrentes e criativos
            </h1>
            <p className="text-xs sm:text-sm text-[#D4D4D8] mt-1">
              Criativos ativos do nicho de amamentação, gestação e 0 a 3 anos ranqueados por
              longevidade, escala de duplicações e memória adaptativa.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-[11px] font-bold text-white">
              <Cloud className="w-3.5 h-3.5 text-[#F59B0A]" />
              {savingAny ? 'Salvando...' : syncedAny ? 'Sincronizado na nuvem' : 'Modo local'}
            </span>
            {evaluated && (
              <span className="text-[10.5px] text-[#D4D4D8]">
                Base atualizada: {formatDateTimePtBr(evaluated.exported_at)}
              </span>
            )}
          </div>
        </div>

        {/* KPI Snapshot Strip */}
        {evaluated && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="rounded-xl bg-black/45 border border-white/12 p-3">
              <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
                Pool monitorado
              </p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                {evaluated.total_pool_count} criativos
              </p>
              <p className="text-[10.5px] text-[#F59B0A]">
                {evaluated.memory.stats.accepted_dr} confirmados DR
              </p>
            </div>
            <div className="rounded-xl bg-black/45 border border-white/12 p-3">
              <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
                Concorrentes ativos
              </p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                {evaluated.monitored_offers.length} ofertas
              </p>
              <p className="text-[10.5px] text-[#E4E4E7]">Escala e longevidade</p>
            </div>
            <div className="rounded-xl bg-black/45 border border-white/12 p-3">
              <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
                Memória adaptativa
              </p>
              <p className="text-lg font-extrabold text-[#F59B0A] mt-0.5">
                {evaluated.memory.stats.intelligence_pct}%
              </p>
              <p className="text-[10.5px] text-[#E4E4E7]">
                {evaluated.memory.stats.learned_features_count} sinais aprendidos
              </p>
            </div>
            <div className="rounded-xl bg-black/45 border border-white/12 p-3">
              <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
                Para modelar
              </p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                {items.length} salvos
              </p>
              <p className="text-[10.5px] text-emerald-300">
                {items.filter((i) => i.status === 'modelar').length} prontos para roteiro
              </p>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
          {(
            [
              {
                id: 'creatives' as const,
                label: 'Top criativos',
                icon: <Flame className="w-3.5 h-3.5" />,
                adminOnly: false,
              },
              {
                id: 'competitors' as const,
                label: `Concorrentes (${evaluated?.monitored_offers.length ?? 0})`,
                icon: <Radar className="w-3.5 h-3.5" />,
                adminOnly: false,
              },
              {
                id: 'references' as const,
                label: `Para modelar (${items.length})`,
                icon: <Eye className="w-3.5 h-3.5" />,
                adminOnly: false,
              },
              {
                id: 'brain' as const,
                label: 'Memória e taxonomia',
                icon: <Brain className="w-3.5 h-3.5" />,
                adminOnly: true,
              },
            ] as const
          )
            .filter((t) => !t.adminOnly || isAdmin)
            .map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#F5400A] text-white'
                    : 'bg-white/8 text-[#D4D4D8] hover:bg-white/15'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
        </div>
      </div>

      {/* Loading / Error State */}
      {loadingSnapshot && activeTab !== 'references' && (
        <div className="rounded-2xl bg-white/96 border border-white/80 p-8 text-center text-xs font-semibold text-[#646464]">
          Carregando base de criativos e memória adaptativa...
        </div>
      )}

      {snapshotError && activeTab !== 'references' && (
        <div className="rounded-2xl bg-white/96 border border-[#F59B0A]/50 p-6 text-center text-xs font-semibold text-[#323232]">
          {snapshotError}
        </div>
      )}

      {/* TAB 1: TOP CRIATIVOS ESCALANDO */}
      {activeTab === 'creatives' && evaluated && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#646464] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={creativeSearch}
                  onChange={(e) => {
                    setCreativeSearch(e.target.value);
                    setVisibleLimit(20);
                  }}
                  placeholder="Buscar por concorrente, dor, copy, palavra-chave ou domínio..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F9F9F9] border border-[#D4D4D8] text-xs font-medium text-[#000114]"
                />
              </div>
              {pageFilter && (
                <button
                  type="button"
                  onClick={() => setPageFilter(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#000114] text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Página: {pageFilter}
                  <X className="w-3.5 h-3.5 text-[#F59B0A]" />
                </button>
              )}
            </div>

            {!pageFilter && (
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'top50' as const, label: 'Top 50', adminOnly: false },
                    { id: 'champions' as const, label: 'Campeões (+14d / 4+)', adminOnly: false },
                    {
                      id: 'dr' as const,
                      label: `Confirmados DR (${evaluated.memory.stats.accepted_dr})`,
                      adminOnly: false,
                    },
                    { id: 'pending' as const, label: 'Pendentes de triagem', adminOnly: true },
                    {
                      id: 'non_dr' as const,
                      label: `Bloqueados (${evaluated.memory.stats.rejected_non_dr})`,
                      adminOnly: true,
                    },
                    { id: 'all' as const, label: `Todos (${evaluated.total_pool_count})`, adminOnly: false },
                  ] as const
                )
                  .filter((f) => !f.adminOnly || isAdmin)
                  .map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setCreativeMode(f.id);
                        setVisibleLimit(20);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        creativeMode === f.id
                          ? 'bg-[#000114] text-white'
                          : 'bg-[#F9F9F9] border border-[#D4D4D8] text-[#323232] hover:border-[#F5400A]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
              </div>
            )}

            <p className="text-[11px] font-semibold text-[#646464]">
              Exibindo {Math.min(visibleLimit, filteredCreatives.length)} de{' '}
              {filteredCreatives.length} criativos
              {isAdmin && ' · Clique em Direct Response ou Não-DR para treinar a memória ao vivo.'}
            </p>
          </div>

          <div className="space-y-3">
            {filteredCreatives.slice(0, visibleLimit).map((creative) => {
              const isExpanded = Boolean(expandedCopyIds[creative.id]);
              const bodyText = creative.copy_text || creative.transcript_text || '';
              const isLong = bodyText.length > 260;
              const targetAdUrl = creative.meta_direct_ad_url || creative.meta_search_url;
              const alreadySaved = savedAdUrls.has(targetAdUrl);

              return (
                <article
                  key={creative.id}
                  className={`rounded-2xl bg-white/96 border shadow-[0_8px_22px_rgba(0,1,20,0.08)] p-4 sm:p-5 space-y-3 ${
                    creative.label === 'dr'
                      ? 'border-emerald-300/90'
                      : creative.label === 'non_dr'
                        ? 'border-[#E4E4E7] opacity-70'
                        : 'border-white/80'
                  }`}
                >
                  {/* Header Row */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-[#000114] text-white text-[11px] font-extrabold">
                          #{creative.rank}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPageFilter(creative.page_name)}
                          className="text-sm font-extrabold text-[#000114] hover:text-[#F5400A] text-left cursor-pointer"
                        >
                          {creative.page_name}
                        </button>
                        {creative.label === 'dr' && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10.5px] font-bold">
                            Direct Response
                          </span>
                        )}
                        {creative.label === 'non_dr' && (
                          <span className="px-2 py-0.5 rounded-full bg-[#F4F4F5] border border-[#D4D4D8] text-[#646464] text-[10.5px] font-bold">
                            Ruído bloqueado
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[10.5px]">
                        <span className="px-2 py-0.5 rounded bg-[#FFF3EE] text-[#D64505] font-bold">
                          {creative.champion.longevity_badge}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#FFF8EB] text-[#B45309] font-bold">
                          {creative.champion.dup_badge}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#F4F4F6] text-[#323232] font-semibold">
                          {creative.media_type === 'video' ? 'Vídeo' : 'Imagem / Carrossel'}
                        </span>
                        {creative.domain && (
                          <span className="inline-flex items-center gap-1 text-[#646464] font-medium">
                            <Globe className="w-3 h-3" />
                            {creative.domain}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="px-2.5 py-1 rounded-xl bg-[#000114] text-white text-xs font-extrabold">
                        {creative.scores.final_score} pts
                      </div>
                      {isAdmin && creative.scores.adaptive_delta !== 0 && (
                        <p
                          className={`text-[10px] font-bold mt-0.5 ${
                            creative.scores.adaptive_delta > 0
                              ? 'text-emerald-700'
                              : 'text-[#646464]'
                          }`}
                        >
                          {creative.scores.adaptive_delta > 0 ? '+' : ''}
                          {creative.scores.adaptive_delta} memória
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Headline & Copy */}
                  {creative.headline && creative.headline !== creative.page_name && (
                    <p className="text-xs font-bold text-[#000114] bg-[#F9F9F9] border border-[#E4E4E7] rounded-lg px-3 py-2">
                      {creative.headline}
                    </p>
                  )}

                  {bodyText && (
                    <div className="text-xs leading-relaxed text-[#323232] whitespace-pre-line">
                      {isLong && !isExpanded ? `${bodyText.slice(0, 260)}...` : bodyText}
                      {isLong && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCopyIds((prev) => ({
                              ...prev,
                              [creative.id]: !isExpanded,
                            }))
                          }
                          className="ml-1.5 inline-flex items-center gap-0.5 text-[#F5400A] font-bold cursor-pointer"
                        >
                          {isExpanded ? (
                            <>
                              Ver menos <ChevronUp className="w-3 h-3" />
                            </>
                          ) : (
                            <>
                              Ler texto completo <ChevronDown className="w-3 h-3" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Keywords & Adaptive Signals */}
                  {(creative.analysis.matched_keywords.length > 0 ||
                    (isAdmin && creative.adaptive_reasons.length > 0)) && (
                    <div className="flex flex-wrap gap-1.5">
                      {creative.analysis.matched_keywords.slice(0, 6).map((kw) => (
                        <span
                          key={kw}
                          className="px-2 py-0.5 rounded-full bg-[#F4F4F6] text-[#323232] text-[10.5px] font-semibold"
                        >
                          {kw}
                        </span>
                      ))}
                      {isAdmin &&
                        creative.adaptive_reasons.slice(0, 3).map((reason) => (
                          <span
                            key={reason.label}
                            className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                              reason.pts > 0
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-[#F4F4F5] text-[#646464]'
                            }`}
                          >
                            {reason.label} ({reason.pts > 0 ? '+' : ''}
                            {reason.pts})
                          </span>
                        ))}
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E4E4E7]">
                    <div className="flex flex-wrap items-center gap-2">
                      {targetAdUrl && (
                        <a
                          href={targetAdUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#000114] hover:bg-[#323232] text-white text-[11px] font-semibold transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-[#F59B0A]" />
                          Ver anúncio na Meta
                        </a>
                      )}
                      {creative.meta_page_search_url && (
                        <a
                          href={creative.meta_page_search_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F9F9F9] hover:bg-[#FFF3EE] border border-[#D4D4D8] text-[#323232] text-[11px] font-semibold transition-colors"
                        >
                          Todos da página
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => saveCreativeToReferences(creative)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          alreadySaved || savedNoticeId === creative.id
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                            : 'bg-[#FFF3EE] border border-[#F5400A]/30 text-[#D64505] hover:bg-[#F5400A] hover:text-white'
                        }`}
                      >
                        {alreadySaved || savedNoticeId === creative.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Salvo para modelar
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            Salvar para modelar
                          </>
                        )}
                      </button>
                    </div>

                    {/* Admin Bayesian Triage */}
                    {isAdmin && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => classifyCreative(creative.id, 'dr')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            creative.label === 'dr'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#F9F9F9] border border-[#D4D4D8] text-[#323232] hover:border-emerald-500 hover:text-emerald-700'
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                          DR
                        </button>
                        <button
                          type="button"
                          onClick={() => classifyCreative(creative.id, 'non_dr')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            creative.label === 'non_dr'
                              ? 'bg-[#323232] text-white'
                              : 'bg-[#F9F9F9] border border-[#D4D4D8] text-[#646464] hover:border-[#323232] hover:text-[#000114]'
                          }`}
                        >
                          <ThumbsDown className="w-3 h-3" />
                          Não-DR
                        </button>
                        {creative.label !== 'pending' && (
                          <button
                            type="button"
                            onClick={() => classifyCreative(creative.id, 'pending')}
                            title="Voltar para pendente"
                            className="p-1.5 rounded-lg text-[#646464] hover:bg-[#F4F4F5] hover:text-[#000114] cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}

            {filteredCreatives.length > visibleLimit && (
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 20)}
                className="w-full py-3 rounded-xl bg-white/95 border border-[#D4D4D8] hover:border-[#F5400A] text-xs font-extrabold text-[#000114] cursor-pointer transition-colors"
              >
                Carregar mais criativos ({filteredCreatives.length - visibleLimit} restantes)
              </button>
            )}

            {filteredCreatives.length === 0 && (
              <div className="rounded-2xl bg-white/96 border border-white/80 p-8 text-center text-xs font-semibold text-[#646464]">
                Nenhum criativo encontrado com esses filtros.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: RADAR DE CONCORRENTES MONITORADOS */}
      {activeTab === 'competitors' && evaluated && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#646464] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={competitorSearch}
                onChange={(e) => setCompetitorSearch(e.target.value)}
                placeholder="Buscar concorrente, domínio ou palavra-chave..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F9F9F9] border border-[#D4D4D8] text-xs font-medium text-[#000114]"
              />
            </div>
            <button
              type="button"
              onClick={() => setCompetitorOnlyConfirmed((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors shrink-0 ${
                competitorOnlyConfirmed
                  ? 'bg-[#F5400A] text-white'
                  : 'bg-[#F9F9F9] border border-[#D4D4D8] text-[#323232]'
              }`}
            >
              Só DR confirmados
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {filteredCompetitors.map((offer, idx) => (
              <div
                key={offer.page_name}
                className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_8px_22px_rgba(0,1,20,0.08)] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10.5px] font-bold text-[#F5400A]">
                        #{idx + 1} · Calor ROI {offer.roi_heat_index}
                      </span>
                      <h3 className="text-sm font-extrabold text-[#000114] leading-snug mt-0.5">
                        {offer.page_name}
                      </h3>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        offer.accepted_dr_count > 0
                          ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                          : 'bg-[#FFF4E8] border border-[#F59B0A]/40 text-[#B45309]'
                      }`}
                    >
                      {offer.accepted_dr_count > 0
                        ? `${offer.accepted_dr_count} DR`
                        : 'Campeã sugerida'}
                    </span>
                  </div>

                  {offer.offer_name && offer.offer_name !== offer.page_name && (
                    <p className="text-xs text-[#323232] line-clamp-2">{offer.offer_name}</p>
                  )}

                  <div className="flex flex-wrap gap-1.5 text-[10.5px]">
                    <span className="px-2 py-0.5 rounded bg-[#FFF3EE] text-[#D64505] font-bold">
                      Máx {offer.max_days_active}d ativos
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#FFF8EB] text-[#B45309] font-bold">
                      {offer.max_duplicates} duplicados
                    </span>
                    {offer.domain && (
                      <span className="px-2 py-0.5 rounded bg-[#F4F4F6] text-[#646464] font-medium truncate max-w-[180px]">
                        {offer.domain}
                      </span>
                    )}
                  </div>

                  {offer.top_keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {offer.top_keywords.slice(0, 4).map((kw) => (
                        <span
                          key={kw}
                          className="px-2 py-0.5 rounded-full bg-[#F9F9F9] border border-[#E4E4E7] text-[10px] font-semibold text-[#323232]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E4E4E7]">
                  <button
                    type="button"
                    onClick={() => jumpToCompetitorCreatives(offer.page_name)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#000114] hover:bg-[#323232] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Ver criativos ({offer.creatives_count})
                  </button>
                  {offer.meta_page_search_url && (
                    <a
                      href={offer.meta_page_search_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F9F9F9] hover:bg-[#FFF3EE] border border-[#D4D4D8] text-[#323232] text-[11px] font-semibold"
                    >
                      <ExternalLink className="w-3 h-3 text-[#F5400A]" />
                      Meta
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: REFERÊNCIAS SALVAS PARA MODELAR (ad_spy_v1) */}
      {activeTab === 'references' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#000114]">
                  Biblioteca de referências para modelar
                </h2>
                <p className="text-xs text-[#646464]">
                  Anúncios salvos do radar ou cadastrados manualmente para roteirizar e testar.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewForm}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5400A] hover:bg-[#D63606] text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar referência
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#646464] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={refSearchTerm}
                  onChange={(e) => setRefSearchTerm(e.target.value)}
                  placeholder="Buscar nas referências salvas..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F9F9F9] border border-[#D4D4D8] text-xs font-medium text-[#000114]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['todos', 'analisar', 'modelar', 'testado', 'arquivado'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setRefStatusFilter(st)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      refStatusFilter === st
                        ? 'bg-[#000114] text-white'
                        : 'bg-[#F9F9F9] border border-[#D4D4D8] text-[#323232]'
                    }`}
                  >
                    {st === 'todos' ? 'Todos' : STATUS_META[st].label}
                  </button>
                ))}
              </div>
            </div>

            {showForm && (
              <form
                onSubmit={handleSubmitRef}
                className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-[#000114]">
                    {editingId ? 'Editar referência' : 'Nova referência manual'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setShowForm(false);
                    }}
                    className="text-[#646464] hover:text-[#000114] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={advertiserName}
                    onChange={(e) => setAdvertiserName(e.target.value)}
                    placeholder="Nome do anunciante / página"
                    className="px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={channel}
                      onChange={(e) => setChannel(e.target.value as SpyChannel)}
                      className="px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                    >
                      {CHANNELS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as SpyStatus)}
                      className="px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                    >
                      {(Object.keys(STATUS_META) as SpyStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={adUrl}
                    onChange={(e) => setAdUrl(e.target.value)}
                    placeholder="Link do anúncio (Meta Ad Library, Reel, etc.)"
                    className="px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                  />
                  <input
                    type="text"
                    value={advertiserPageUrl}
                    onChange={(e) => setAdvertiserPageUrl(e.target.value)}
                    placeholder="Link da página / perfil do anunciante"
                    className="px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                  />
                </div>

                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gancho, mecanismo, ângulo ou ideia de adaptação para a Fernanda..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                />

                {formError && (
                  <p className="text-xs font-semibold text-[#D64505]">{formError}</p>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setShowForm(false);
                    }}
                    className="px-3 py-1.5 text-xs text-[#646464] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[#000114] text-white text-xs font-bold cursor-pointer"
                  >
                    {editingId ? 'Salvar alterações' : 'Adicionar'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {filteredRefs.length === 0 ? (
            <div className="rounded-2xl bg-white/96 border border-white/80 p-8 text-center space-y-2">
              <p className="text-sm font-bold text-[#000114]">Nenhuma referência salva ainda</p>
              <p className="text-xs text-[#646464]">
                Clique em "Salvar para modelar" em qualquer anúncio da aba Top criativos ou adicione
                um link manual acima.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRefs.map((item) => {
                const meta = STATUS_META[item.status];
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_8px_22px_rgba(0,1,20,0.08)] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-extrabold text-[#000114]">
                            {item.advertiserName}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10.5px] font-bold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#F4F4F6] text-[#323232] text-[10.5px] font-semibold">
                            {item.channel}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#646464] mt-0.5">
                          Salvo por {item.addedBy} em {formatDatePtBr(item.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditForm(item)}
                          className="p-1.5 rounded-lg text-[#646464] hover:bg-[#F4F4F5] hover:text-[#000114] cursor-pointer"
                          title="Editar"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                          className="p-1.5 rounded-lg text-[#646464] hover:bg-[#F4F4F5] hover:text-[#000114] cursor-pointer"
                          title="Excluir"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {item.notes && (
                      <p className="text-xs leading-relaxed text-[#323232] whitespace-pre-line">
                        {item.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E4E4E7]">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.adUrl && (
                          <a
                            href={item.adUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#000114] text-white text-[11px] font-semibold"
                          >
                            <ExternalLink className="w-3 h-3 text-[#F59B0A]" />
                            Abrir anúncio
                          </a>
                        )}
                        {item.advertiserPageUrl && (
                          <a
                            href={item.advertiserPageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F9F9F9] border border-[#D4D4D8] text-[#323232] text-[11px] font-semibold"
                          >
                            <Link2 className="w-3 h-3" />
                            {getDisplayHost(item.advertiserPageUrl)}
                          </a>
                        )}
                        {item.adUrl && (
                          <button
                            type="button"
                            onClick={() => handleCopy(item.id, item.adUrl)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#646464] hover:text-[#000114] cursor-pointer"
                          >
                            {copiedKey === item.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" /> Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copiar link
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {(Object.keys(STATUS_META) as SpyStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              setItems((prev) =>
                                prev.map((x) => (x.id === item.id ? { ...x, status: st } : x))
                              )
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                              item.status === st
                                ? STATUS_META[st].activePillClass
                                : 'bg-[#F4F4F5] text-[#646464] hover:text-[#000114]'
                            }`}
                          >
                            {STATUS_META[st].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4 (ADMIN ONLY): MEMÓRIA ADAPTATIVA BAYESIANA E TAXONOMIA */}
      {activeTab === 'brain' && isAdmin && evaluated && (
        <div className="space-y-4">
          {/* Brain Meter */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                  Cérebro Bayesiano Log-Odds · Admin
                </span>
                <h2 className="text-lg font-extrabold text-[#000114]">
                  {evaluated.memory.stats.intelligence_level} ({evaluated.memory.stats.intelligence_pct}%)
                </h2>
                <p className="text-xs text-[#646464] mt-0.5">
                  {evaluated.memory.stats.total_labeled} triagens ({evaluated.memory.stats.accepted_dr}{' '}
                  DR aceitos · {evaluated.memory.stats.rejected_non_dr} ruídos bloqueados ·{' '}
                  {evaluated.memory.stats.learned_features_count} sinais calibrados)
                </p>
              </div>
              {cloudOverridesCount > 0 && (
                <button
                  type="button"
                  onClick={exportCloudTriages}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#000114] text-white text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#F59B0A]" />
                  Exportar {cloudOverridesCount} triagens da nuvem
                </button>
              )}
            </div>

            <div className="h-2.5 w-full rounded-full bg-[#E4E4E7] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F5400A] transition-all duration-300"
                style={{ width: `${evaluated.memory.stats.intelligence_pct}%` }}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-1">
              <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3.5 space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  Sinais positivos (Direct Response)
                </h3>
                <div className="space-y-1.5">
                  {evaluated.memory.top_positive_signals.slice(0, 10).map((sig) => (
                    <div
                      key={sig.feature}
                      className="flex items-center justify-between gap-2 text-xs bg-white rounded-lg border border-[#E4E4E7] px-2.5 py-1.5"
                    >
                      <span className="font-semibold text-[#000114] truncate">{sig.label}</span>
                      <span className="text-[11px] font-extrabold text-emerald-700 shrink-0">
                        +{sig.weight_pts} ({sig.dr_count}/{sig.non_dr_count})
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3.5 space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#323232]">
                  Ruídos bloqueados (Não-DR)
                </h3>
                <div className="space-y-1.5">
                  {evaluated.memory.top_negative_signals.slice(0, 10).map((sig) => (
                    <div
                      key={sig.feature}
                      className="flex items-center justify-between gap-2 text-xs bg-white rounded-lg border border-[#E4E4E7] px-2.5 py-1.5"
                    >
                      <span className="font-semibold text-[#323232] truncate">{sig.label}</span>
                      <span className="text-[11px] font-extrabold text-[#646464] shrink-0">
                        {sig.weight_pts} ({sig.dr_count}/{sig.non_dr_count})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 12 Surgical Meta Ad Library Presets */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F5400A]" />
              <h3 className="text-base font-extrabold text-[#000114]">
                Buscas cirúrgicas prontas na Meta Ad Library ({evaluated.taxonomy.surgical_presets.length})
              </h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {evaluated.taxonomy.surgical_presets.map((preset) => (
                <a
                  key={preset.title}
                  href={preset.meta_url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-[#F9F9F9] hover:bg-[#FFF3EE] border border-[#E4E4E7] hover:border-[#F5400A]/50 p-3 flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#000114] truncate">{preset.title}</p>
                    <p className="text-[11px] text-[#646464] truncate mt-0.5">{preset.query}</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-[#F5400A] shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* 3-Tier Taxonomy */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#F5400A]" />
              <h3 className="text-base font-extrabold text-[#000114]">
                Taxonomia das 3 camadas ({evaluated.taxonomy.total_keywords} palavras-chave)
              </h3>
            </div>
            <div className="space-y-3">
              {evaluated.taxonomy.tiers.map((tier) => (
                <div
                  key={tier.id}
                  className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3.5 space-y-2"
                >
                  <p className="text-xs font-extrabold text-[#000114]">
                    {tier.label} · Peso {tier.weight}
                  </p>
                  <div className="space-y-2">
                    {tier.subcategories.map((sub) => (
                      <div key={sub.id}>
                        <p className="text-[11px] font-bold text-[#646464] mb-1">{sub.label}</p>
                        <div className="flex flex-wrap gap-1">
                          {sub.keywords.map((kw) => (
                            <span
                              key={kw}
                              className="px-2 py-0.5 rounded-full bg-white border border-[#E4E4E7] text-[10.5px] font-medium text-[#323232]"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
