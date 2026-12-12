import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Lightbulb,
  Link2,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import type { Client } from '../../types';
import {
  FERNANDA_AD_LINKS,
  FERNANDA_CP02_SUMMARY,
  INITIAL_ADS_MIRROR,
  INITIAL_FINANCE_ENTRIES,
  INITIAL_IMPROVEMENTS,
  INITIAL_PURCHASE_PATTERNS,
  INITIAL_VALIDATED_VIDEOS,
  WELCOME_DM_TEMPLATES,
  type AdMirrorRow,
  type FinanceEntry,
  type ImprovementItem,
  type PurchasePatternRow,
  type ValidatedVideoItem,
} from './fernandaData';
import { useZampriStore } from './useZampriStore';

// ============================================================================
// 1. ESPELHAMENTO DE ANÚNCIOS (META MARKETING API) + PADRÃO DE COMPRAS
// ============================================================================
export const ZampriAdsPatternsSection: React.FC<{ client: Client; isAdmin: boolean }> = ({
  client,
  isAdmin,
}) => {
  const [subTab, setSubTab] = useState<'mirror' | 'validated' | 'patterns'>('mirror');
  const [ads, setAds] = useZampriStore<AdMirrorRow[]>(
    client.id,
    'ads_mirror_rows_v1',
    INITIAL_ADS_MIRROR
  );
  const [validatedVideos, setValidatedVideos] = useZampriStore<ValidatedVideoItem[]>(
    client.id,
    'validated_videos_v1',
    INITIAL_VALIDATED_VIDEOS
  );
  const [showAddValidated, setShowAddValidated] = useState(false);
  const [newVideo, setNewVideo] = useState({
    title: '',
    format: 'Reel' as ValidatedVideoItem['format'],
    pillar: 'Autópsias da indústria',
    hook: '',
    performance: '',
    whyItWorked: '',
    sourceDoc: 'Instagram @fernandalimapediatria',
  });
  const [metaConfig, setMetaConfig] = useZampriStore(client.id, 'meta_api_config_v1', {
    adAccountId: 'act_PENDENTE_MATHEUS',
    utmPattern:
      'utm_source=meta&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&ad_id={{ad.id}}',
    webhookUrl: 'Supabase Edge Function (Hubla → zampri_workspace_state)',
    connected: false,
    notes: 'Aguardando Matheus criar System User read-only (permissão ads_read) no Meta Business Manager.',
  });
  const [patterns, setPatterns] = useZampriStore<PurchasePatternRow[]>(
    client.id,
    'purchase_patterns_v1',
    INITIAL_PURCHASE_PATTERNS
  );

  const [showAddPattern, setShowAddPattern] = useState(false);
  const [newPattern, setNewPattern] = useState<Omit<PurchasePatternRow, 'id'>>({
    date: new Date().toISOString().slice(0, 10),
    weekday: 'Sáb',
    hourSlot: 'Noite (18h às 24h)',
    product: 'Curso amamentação (Hubla)',
    amount: 188,
    profile: 'Gestante',
    source: 'Anúncio Meta',
  });

  const totals = useMemo(() => {
    const spend = ads.reduce((s, a) => s + a.spend, 0);
    const clicks = ads.reduce((s, a) => s + a.clicks, 0);
    const sales = ads.reduce((s, a) => s + a.sales, 0);
    const revenue = ads.reduce((s, a) => s + a.revenue, 0);
    const cpa = sales > 0 ? Math.round(spend / sales) : 0;
    const roas = spend > 0 ? (revenue / spend).toFixed(2) : '0.00';
    return { spend, clicks, sales, revenue, cpa, roas };
  }, [ads]);

  const slotCounts = useMemo(() => {
    const slots: PurchasePatternRow['hourSlot'][] = [
      'Madrugada (00h às 06h)',
      'Manhã (06h às 12h)',
      'Tarde (12h às 18h)',
      'Noite (18h às 24h)',
    ];
    return slots.map((slot) => ({
      slot,
      count: patterns.filter((p) => p.hourSlot === slot).length,
    }));
  }, [patterns]);

  const dayCounts = useMemo(() => {
    const days: PurchasePatternRow['weekday'][] = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    return days.map((d) => ({
      day: d,
      count: patterns.filter((p) => p.weekday === d).length,
    }));
  }, [patterns]);

  const handleAddPattern = (e: React.FormEvent) => {
    e.preventDefault();
    setPatterns((prev) => [{ id: `pp-${Date.now()}`, ...newPattern }, ...prev]);
    setShowAddPattern(false);
  };

  const handleAddValidated = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideo.title.trim()) return;
    setValidatedVideos((prev) => [{ id: `val-${Date.now()}`, ...newVideo }, ...prev]);
    setNewVideo({
      title: '',
      format: 'Reel',
      pillar: 'Autópsias da indústria',
      hook: '',
      performance: '',
      whyItWorked: '',
      sourceDoc: 'Instagram @fernandalimapediatria',
    });
    setShowAddValidated(false);
  };

  return (
    <div className="space-y-6 max-w-[760px] mx-auto pb-12">
      <div className="rounded-2xl zampri-hero-banner text-white p-6 border border-white/15 shadow-[0_16px_38px_rgba(0,1,20,0.3)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59B0A]">
              Anúncios · Links oficiais · Vídeos validados
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              Anúncios e métricas
            </h1>
            <p className="text-xs sm:text-sm text-[#D4D4D8] mt-1">
              Links diretos dos criativos, desempenho de campanhas, vídeos orgânicos mais validados
              e mapa de horários das compradoras em um só lugar.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-xl text-xs font-bold border bg-[#F59B0A]/20 text-[#F59B0A] border-[#F59B0A]/40">
            {metaConfig.connected ? 'Meta API conectada' : 'Pronto p/ Matheus conectar'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => setSubTab('mirror')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === 'mirror'
                ? 'bg-[#F5400A] text-white'
                : 'bg-white/10 text-[#D4D4D8] hover:bg-white/15'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Anúncios e links
          </button>
          <button
            type="button"
            onClick={() => setSubTab('validated')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === 'validated'
                ? 'bg-[#F5400A] text-white'
                : 'bg-white/10 text-[#D4D4D8] hover:bg-white/15'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Vídeos mais validados ({validatedVideos.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('patterns')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === 'patterns'
                ? 'bg-[#F5400A] text-white'
                : 'bg-white/10 text-[#D4D4D8] hover:bg-white/15'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Padrão de compras
          </button>
        </div>
      </div>

      {subTab === 'mirror' && (
        <div className="space-y-5">
          {/* Official Existing Ad Links (Drive + Docs + ClickUp) */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                Acervo ativo · Leva 1 e Leva 2
              </span>
              <h2 className="text-base font-extrabold text-[#000114]">
                Links oficiais dos anúncios já prontos e em gravação
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {FERNANDA_AD_LINKS.map((adLk) => (
                <a
                  key={adLk.url}
                  href={adLk.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-[#F9F9F9] hover:bg-[#FFF5EB] border border-[#E4E4E7] hover:border-[#F5400A]/50 p-3 flex items-center justify-between gap-2 transition-colors"
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#000114]">{adLk.label}</p>
                    <p className="text-[11px] text-[#646464]">{adLk.type}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#F5400A] shrink-0" />
                </a>
              ))}
            </div>

            {/* Verified CP02 + Leva 1 Data from WhatsApp Funil */}
            <div className="rounded-xl bg-[#000114] text-white p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#F59B0A]">{FERNANDA_CP02_SUMMARY.period}</span>
                <span className="text-[11px] text-[#D4D4D8]">
                  Conta total (25 campanhas): {FERNANDA_CP02_SUMMARY.accountImpressions.toLocaleString('pt-BR')} impr · CPM R$ {FERNANDA_CP02_SUMMARY.accountAvgCpm.toFixed(2)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg bg-white/8 p-2.5">
                  <p className="text-[10px] text-[#A4A4A4] uppercase">Impressões CP02</p>
                  <p className="text-base font-extrabold text-white">
                    {FERNANDA_CP02_SUMMARY.impressions.toLocaleString('pt-BR')}
                  </p>
                </div>
                <div className="rounded-lg bg-white/8 p-2.5">
                  <p className="text-[10px] text-[#A4A4A4] uppercase">Alcance CP02</p>
                  <p className="text-base font-extrabold text-white">
                    {FERNANDA_CP02_SUMMARY.reach.toLocaleString('pt-BR')}
                  </p>
                </div>
                <div className="rounded-lg bg-white/8 p-2.5">
                  <p className="text-[10px] text-[#A4A4A4] uppercase">CPM médio CP02</p>
                  <p className="text-base font-extrabold text-[#F59B0A]">
                    R$ {FERNANDA_CP02_SUMMARY.avgCpm.toFixed(2)}
                  </p>
                </div>
              </div>
              <p className="text-[#E4E4E7] leading-relaxed">{FERNANDA_CP02_SUMMARY.winnersNote}</p>
            </div>

            {/* Compliance Alert (Zero Red, pure Zampri warm amber) */}
            <div className="rounded-xl bg-[#FFF5EB] border border-[#F59B0A]/60 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7C2D12]">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#F5400A] shrink-0 mt-0.5" />
                <span>{FERNANDA_CP02_SUMMARY.complianceAlertText}</span>
              </div>
              <a
                href={FERNANDA_CP02_SUMMARY.complianceAlertUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#000114] text-[#F59B0A] text-[11px] font-bold shrink-0"
              >
                Ver na Biblioteca
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Official Meta API Security Explanation */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-extrabold text-[#000114]">
                  Como espelhar anúncios com 0% de risco de a Meta identificar robô
                </h2>
                <p className="text-xs text-[#646464] leading-relaxed">
                  <strong>Nunca</strong> usar scraper ou extensão de navegador na Biblioteca de
                  Anúncios. O método 100% oficial (exatamente igual à <strong>UTMify</strong>,
                  Reportei e Looker Studio) usa a <strong>Meta Marketing API oficial</strong> via{' '}
                  <strong>System User Token</strong> somente leitura (<code>ads_read</code>) guardado
                  em servidor (Supabase Edge Function), cruzado com UTMs dinâmicas (
                  <code>ad_id=&#123;&#123;ad.id&#125;&#125;</code>) e webhooks da Hubla.
                </p>
              </div>
            </div>

            {isAdmin && (
              <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-[#323232] mb-1">
                    ID da conta de anúncios (Matheus preencher)
                  </label>
                  <input
                    type="text"
                    value={metaConfig.adAccountId}
                    onChange={(e) => setMetaConfig((c) => ({ ...c, adAccountId: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4D4D8] font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#323232] mb-1">
                    Padrão UTM obrigatório nos anúncios (estilo UTMify)
                  </label>
                  <input
                    type="text"
                    value={metaConfig.utmPattern}
                    onChange={(e) => setMetaConfig((c) => ({ ...c, utmPattern: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4D4D8] font-mono text-[11px]"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-[#646464]">
                    Checklist Matheus: Business Settings → System Users → permissão{' '}
                    <code>ads_read</code> → salvar token nos Secrets da Edge Function (nunca no
                    frontend).
                  </span>
                  <button
                    type="button"
                    onClick={() => setMetaConfig((c) => ({ ...c, connected: !c.connected }))}
                    className="px-3 py-1.5 rounded-lg bg-[#000114] text-white text-xs font-semibold cursor-pointer"
                  >
                    {metaConfig.connected ? 'Marcar como pendente' : 'Marcar API como conectada'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4">
              <p className="text-[10.5px] font-bold uppercase text-[#646464]">Investido (histórico)</p>
              <p className="text-2xl font-extrabold text-[#000114] mt-1">R$ {totals.spend}</p>
            </div>
            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4">
              <p className="text-[10.5px] font-bold uppercase text-[#646464]">Cliques no link</p>
              <p className="text-2xl font-extrabold text-[#000114] mt-1">{totals.clicks}</p>
            </div>
            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4">
              <p className="text-[10.5px] font-bold uppercase text-[#646464]">Vendas rastreadas</p>
              <p className="text-2xl font-extrabold text-[#F5400A] mt-1">
                {totals.sales} <span className="text-xs font-bold text-[#646464]">(CPA R$ {totals.cpa})</span>
              </p>
            </div>
            <div className="rounded-2xl bg-[#000114] text-white p-4">
              <p className="text-[10.5px] font-bold uppercase text-[#A4A4A4]">Receita / ROAS</p>
              <p className="text-2xl font-extrabold text-[#F59B0A] mt-1">
                R$ {totals.revenue} <span className="text-xs text-white">({totals.roas}x)</span>
              </p>
            </div>
          </div>

          {/* Mirrored Ads Table */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#000114]">
                Criativos e resultados espelhados para a Fernanda
              </h3>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() =>
                    setAds((prev) => [
                      {
                        id: `ad-${Date.now()}`,
                        adName: 'Novo criativo (editar título)',
                        campaign: 'Workshop 16/01 · Captação',
                        status: 'ativo',
                        spend: 0,
                        impressions: 0,
                        clicks: 0,
                        playRatePct: 0,
                        sales: 0,
                        revenue: 0,
                        diagnosis: 'Aguardando 72h de dados limpos.',
                      },
                      ...prev,
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#000114] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#F59B0A]" />
                  Adicionar anúncio
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E4E4E7] text-[10.5px] uppercase text-[#646464]">
                    <th className="py-2 pr-3">Criativo / Campanha</th>
                    <th className="py-2 px-2">Status</th>
                    <th className="py-2 px-2 text-right">Gasto</th>
                    <th className="py-2 px-2 text-right">Cliques</th>
                    <th className="py-2 px-2 text-right">Play VTurb</th>
                    <th className="py-2 px-2 text-right">Vendas</th>
                    <th className="py-2 pl-2">Diagnóstico</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F1F4]">
                  {ads.map((ad) => (
                    <tr key={ad.id}>
                      <td className="py-3 pr-3">
                        <p className="font-bold text-[#000114]">{ad.adName}</p>
                        <p className="text-[11px] text-[#646464]">{ad.campaign}</p>
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            ad.status === 'ativo'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ad.status === 'em_criacao'
                                ? 'bg-[#FFF3EE] text-[#D64505]'
                                : 'bg-[#F4F4F6] text-[#646464]'
                          }`}
                        >
                          {ad.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right font-semibold">R$ {ad.spend}</td>
                      <td className="py-3 px-2 text-right">{ad.clicks}</td>
                      <td className="py-3 px-2 text-right">{ad.playRatePct}%</td>
                      <td className="py-3 px-2 text-right font-extrabold text-[#F5400A]">
                        {ad.sales}
                      </td>
                      <td className="py-3 pl-2 text-[11px] text-[#646464] max-w-[260px]">
                        {ad.diagnosis}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'validated' && (
        <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                Acervo validado · @fernandalimapediatria
              </span>
              <h2 className="text-base font-extrabold text-[#000114]">
                Vídeos e carrosséis mais validados (base para novos anúncios e Reels)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddValidated((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#000114] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#F59B0A]" />
              Adicionar conteúdo
            </button>
          </div>

          {showAddValidated && (
            <form
              onSubmit={handleAddValidated}
              className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 grid sm:grid-cols-12 gap-2.5 text-xs"
            >
              <input
                type="text"
                required
                placeholder="Título do vídeo ou carrossel"
                value={newVideo.title}
                onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                className="sm:col-span-6 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8]"
              />
              <select
                value={newVideo.format}
                onChange={(e) =>
                  setNewVideo({ ...newVideo, format: e.target.value as ValidatedVideoItem['format'] })
                }
                className="sm:col-span-3 px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8]"
              >
                <option value="Reel">Reel</option>
                <option value="Carrossel">Carrossel</option>
              </select>
              <input
                type="text"
                placeholder="Pilar editorial"
                value={newVideo.pillar}
                onChange={(e) => setNewVideo({ ...newVideo, pillar: e.target.value })}
                className="sm:col-span-3 px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8]"
              />
              <input
                type="text"
                placeholder="Gancho / Hook"
                value={newVideo.hook}
                onChange={(e) => setNewVideo({ ...newVideo, hook: e.target.value })}
                className="sm:col-span-6 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8]"
              />
              <input
                type="text"
                placeholder="Métrica / resultado (ex: 180k views, 4k salvamentos)"
                value={newVideo.performance}
                onChange={(e) => setNewVideo({ ...newVideo, performance: e.target.value })}
                className="sm:col-span-6 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8]"
              />
              <input
                type="text"
                placeholder="Por que funcionou?"
                value={newVideo.whyItWorked}
                onChange={(e) => setNewVideo({ ...newVideo, whyItWorked: e.target.value })}
                className="sm:col-span-9 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8]"
              />
              <div className="sm:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddValidated(false)}
                  className="px-3 py-1.5 text-[#646464] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#F5400A] text-white font-semibold cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {validatedVideos.map((v) => (
              <div
                key={v.id}
                className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#000114] text-[#F59B0A] text-[10px] font-bold">
                      {v.format}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#FFF5EB] text-[#D64505] text-[10px] font-bold">
                      {v.pillar}
                    </span>
                    <span className="text-[10.5px] text-[#646464]">{v.sourceDoc}</span>
                  </div>
                </div>
                <p className="text-sm font-extrabold text-[#000114]">{v.title}</p>
                <p className="text-xs font-semibold text-[#F5400A]">{v.performance}</p>
                {v.hook && (
                  <p className="text-xs text-[#323232] italic">Hook: “{v.hook}”</p>
                )}
                {v.whyItWorked && (
                  <p className="text-xs text-[#646464] leading-relaxed">{v.whyItWorked}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'patterns' && (
        <div className="space-y-5">
          {/* Heatmaps */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
              <h3 className="text-base font-extrabold text-[#000114]">
                Faixas horárias com maior volume de compras
              </h3>
              <div className="space-y-2.5">
                {slotCounts.map((item) => {
                  const pct =
                    patterns.length > 0 ? Math.round((item.count / patterns.length) * 100) : 0;
                  return (
                    <div key={item.slot} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-[#323232]">{item.slot}</span>
                        <span className="text-[#000114]">
                          {item.count} compra(s) ({pct}%)
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-[#F4F4F6] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(item.count > 0 ? 10 : 0, pct)}%`,
                            background: 'linear-gradient(90deg, #F5400A, #F59B0A)',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
              <h3 className="text-base font-extrabold text-[#000114]">
                Distribuição por dia da semana
              </h3>
              <div className="grid grid-cols-7 gap-2 pt-2">
                {dayCounts.map((d) => (
                  <div
                    key={d.day}
                    className={`rounded-xl p-3 text-center border ${
                      d.count > 0
                        ? 'bg-[#000114] text-white border-[#F5400A]'
                        : 'bg-[#F9F9F9] text-[#646464] border-[#E4E4E7]'
                    }`}
                  >
                    <p className="text-[11px] font-bold">{d.day}</p>
                    <p
                      className={`text-xl font-extrabold mt-1 ${
                        d.count > 0 ? 'text-[#F59B0A]' : 'text-[#A4A4A4]'
                      }`}
                    >
                      {d.count}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#646464] leading-relaxed pt-1">
                <strong>Hipótese em construção (reunião 07/11 e 07/12):</strong> fins de semana e
                período noturno concentram compras de mães e gestantes no nicho saúde (85% de
                consumo médio na Hubla). Registrar cada venda aqui para afinar horários de stories e
                verba de tráfego.
              </p>
            </div>
          </div>

          {/* Purchase Pattern Log */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#000114]">
                Registro vivo de compradoras e horários
              </h3>
              <button
                type="button"
                onClick={() => setShowAddPattern((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F5400A] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Registrar compra
              </button>
            </div>

            {showAddPattern && (
              <form
                onSubmit={handleAddPattern}
                className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3.5 grid sm:grid-cols-12 gap-2.5"
              >
                <input
                  type="date"
                  value={newPattern.date}
                  onChange={(e) => setNewPattern({ ...newPattern, date: e.target.value })}
                  className="sm:col-span-2 px-2 py-1.5 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                />
                <select
                  value={newPattern.weekday}
                  onChange={(e) =>
                    setNewPattern({
                      ...newPattern,
                      weekday: e.target.value as PurchasePatternRow['weekday'],
                    })
                  }
                  className="sm:col-span-2 px-2 py-1.5 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                >
                  {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  value={newPattern.hourSlot}
                  onChange={(e) =>
                    setNewPattern({
                      ...newPattern,
                      hourSlot: e.target.value as PurchasePatternRow['hourSlot'],
                    })
                  }
                  className="sm:col-span-3 px-2 py-1.5 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                >
                  <option value="Madrugada (00h às 06h)">Madrugada (00h às 06h)</option>
                  <option value="Manhã (06h às 12h)">Manhã (06h às 12h)</option>
                  <option value="Tarde (12h às 18h)">Tarde (12h às 18h)</option>
                  <option value="Noite (18h às 24h)">Noite (18h às 24h)</option>
                </select>
                <input
                  type="text"
                  placeholder="Perfil (ex: Gestante 32 sem)"
                  value={newPattern.profile}
                  onChange={(e) => setNewPattern({ ...newPattern, profile: e.target.value })}
                  className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-[#000114] text-white text-xs font-semibold cursor-pointer"
                >
                  Salvar
                </button>
              </form>
            )}

            <div className="space-y-2">
              {patterns.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#000114] text-[#F59B0A] font-bold">
                      {p.weekday} · {p.hourSlot}
                    </span>
                    <span className="font-bold text-[#000114]">{p.product}</span>
                    <span className="text-[#646464]">{p.profile}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[#646464]">{p.source}</span>
                    <span className="font-extrabold text-[#F5400A]">R$ {p.amount}</span>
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

// ============================================================================
// 2. FINANCEIRO, COMISSÕES E REPASSES (TRANSPARÊNCIA CONTRATUAL)
// ============================================================================
export const ZampriFinanceSection: React.FC<{ client: Client; isAdmin: boolean }> = ({
  client,
  isAdmin,
}) => {
  const [entries, setEntries] = useZampriStore<FinanceEntry[]>(
    client.id,
    'finance_entries_v1',
    INITIAL_FINANCE_ENTRIES
  );
  const [defaultSplit, setDefaultSplit] = useZampriStore<number>(
    client.id,
    'finance_split_pct_v1',
    50
  );
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    buyerName: '',
    product: 'Curso amamentação (ex-MAMAR)',
    platform: 'Hubla' as FinanceEntry['platform'],
    grossAmount: 188,
    platformFee: 16.9,
    notes: '',
  });

  const summary = useMemo(() => {
    let gross = 0;
    let fees = 0;
    let net = 0;
    let fernandaTotal = 0;
    let sentTotal = 0;
    let pendingTotal = 0;
    let pendingCount = 0;

    for (const e of entries) {
      const eNet = Math.max(0, e.grossAmount - e.platformFee);
      const ferShare = (eNet * e.fernandaPct) / 100;
      gross += e.grossAmount;
      fees += e.platformFee;
      net += eNet;
      fernandaTotal += ferShare;
      if (e.status === 'enviado') sentTotal += ferShare;
      else {
        pendingTotal += ferShare;
        pendingCount += 1;
      }
    }
    return { gross, fees, net, fernandaTotal, sentTotal, pendingTotal, pendingCount };
  }, [entries]);

  const applySplitToAll = (pct: number) => {
    setDefaultSplit(pct);
    setEntries((prev) => prev.map((e) => ({ ...e, fernandaPct: pct })));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.buyerName.trim()) return;
    setEntries((prev) => [
      {
        id: `fin-${Date.now()}`,
        date: form.date,
        buyerName: form.buyerName.trim(),
        product: form.product,
        platform: form.platform,
        grossAmount: Number(form.grossAmount) || 0,
        platformFee: Number(form.platformFee) || 0,
        fernandaPct: defaultSplit,
        status: 'pendente',
        receiptUrl: '',
        notes: form.notes.trim(),
      },
      ...prev,
    ]);
    setForm({
      date: new Date().toISOString().slice(0, 10),
      buyerName: '',
      product: 'Curso amamentação (ex-MAMAR)',
      platform: 'Hubla',
      grossAmount: 188,
      platformFee: 16.9,
      notes: '',
    });
    setShowAdd(false);
  };

  const fmt = (n: number) =>
    n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="space-y-6 max-w-[760px] mx-auto pb-12">
      <div className="rounded-2xl zampri-hero-banner text-white p-6 border border-white/15 shadow-[0_16px_38px_rgba(0,1,20,0.3)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59B0A]">
              Transparência contratual · Hubla e divisão de lucros
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              Financeiro, comissões e repasses para a Fernanda
            </h1>
            <p className="text-xs sm:text-sm text-[#D4D4D8] mt-1">
              Controle transparente de vendas, taxas, divisão de lucros e comprovantes, mantendo o
              alinhamento da parceria até o marco das 10 primeiras vendas (sociedade).
            </p>
          </div>
          {isAdmin && (
            <div className="rounded-xl bg-white/8 border border-white/15 px-3.5 py-2.5">
              <label className="block text-[10px] uppercase tracking-wider text-[#A4A4A4] font-semibold">
                % Fernanda no contrato
              </label>
              <div className="flex items-center gap-1.5 mt-1">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={defaultSplit}
                  onChange={(e) => applySplitToAll(Math.min(100, Math.max(1, Number(e.target.value) || 50)))}
                  className="w-16 px-2 py-0.5 rounded bg-white/15 text-white font-extrabold text-sm text-center border border-white/20"
                />
                <span className="text-xs text-[#F59B0A] font-bold">% líquido</span>
              </div>
            </div>
          )}
        </div>

        {/* Pending Payout Alert */}
        {summary.pendingCount > 0 && (
          <div className="rounded-xl bg-[#F5400A]/25 border border-[#F5400A] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs">
              <AlertTriangle className="w-4 h-4 text-[#F59B0A] shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-white">
                  Ação prioritária: {summary.pendingCount} venda(s) já realizada(s) com repasse
                  pendente ({fmt(summary.pendingTotal)})
                </p>
                <p className="text-[#FDE68A] mt-0.5">
                  Enviar o primeiro lote de comissão à Fernanda destrava imediatamente a confiança
                  financeira combinada em 07/11.
                </p>
              </div>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  setEntries((prev) => prev.map((e) => ({ ...e, status: 'enviado' })))
                }
                className="px-3.5 py-2 rounded-xl bg-[#F5400A] hover:bg-[#F59B0A] hover:text-[#000114] text-white text-xs font-extrabold cursor-pointer transition-colors"
              >
                Marcar lote como enviado ✓
              </button>
            )}
          </div>
        )}
      </div>

      {/* KPI Row (clean 2x2) */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4">
          <p className="text-[10.5px] font-bold uppercase text-[#646464]">Faturamento bruto</p>
          <p className="text-2xl font-extrabold text-[#000114] mt-1">{fmt(summary.gross)}</p>
          <p className="text-[11px] text-[#646464]">Taxas: {fmt(summary.fees)}</p>
        </div>
        <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4">
          <p className="text-[10.5px] font-bold uppercase text-[#646464]">Lucro líquido</p>
          <p className="text-2xl font-extrabold text-[#000114] mt-1">{fmt(summary.net)}</p>
          <p className="text-[11px] text-[#646464]">Marco contrato: {entries.length} / 10 vendas</p>
        </div>
        <div className="rounded-2xl bg-[#FFF5EB] border border-[#F59B0A]/60 p-4">
          <p className="text-[10.5px] font-bold uppercase text-[#D64505]">Pendente p/ Fernanda</p>
          <p className="text-2xl font-extrabold text-[#F5400A] mt-1">{fmt(summary.pendingTotal)}</p>
          <p className="text-[11px] text-[#7C2D12]">{summary.pendingCount} venda(s) em aberto</p>
        </div>
        <div className="rounded-2xl bg-[#000114] text-white p-4">
          <p className="text-[10.5px] font-bold uppercase text-[#F59B0A]">Já enviado à Fernanda</p>
          <p className="text-2xl font-extrabold text-white mt-1">{fmt(summary.sentTotal)}</p>
          <p className="text-[11px] text-[#D4D4D8]">Split atual: {defaultSplit}%</p>
        </div>
      </div>

      {/* Ledger */}
      <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-[#F5400A]" />
            <h2 className="text-base font-extrabold text-[#000114]">
              Extrato de vendas e repasses
            </h2>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#000114] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#F59B0A]" />
              Lançar venda
            </button>
          )}
        </div>

        {showAdd && isAdmin && (
          <form
            onSubmit={handleAdd}
            className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 grid sm:grid-cols-12 gap-2.5"
          >
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="sm:col-span-2 px-2 py-1.5 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <input
              type="text"
              required
              placeholder="Nome da compradora"
              value={form.buyerName}
              onChange={(e) => setForm({ ...form, buyerName: e.target.value })}
              className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <input
              type="text"
              placeholder="Produto"
              value={form.product}
              onChange={(e) => setForm({ ...form, product: e.target.value })}
              className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <input
              type="number"
              step="0.01"
              placeholder="Bruto R$"
              value={form.grossAmount}
              onChange={(e) => setForm({ ...form, grossAmount: Number(e.target.value) })}
              className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <input
              type="number"
              step="0.01"
              placeholder="Taxa R$"
              value={form.platformFee}
              onChange={(e) => setForm({ ...form, platformFee: Number(e.target.value) })}
              className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <input
              type="text"
              placeholder="Observação / comprovante"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="sm:col-span-9 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <div className="sm:col-span-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-3 py-1.5 text-xs text-[#646464] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#F5400A] text-white text-xs font-semibold cursor-pointer"
              >
                Salvar
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E4E4E7] text-[10.5px] uppercase text-[#646464]">
                <th className="py-2 pr-3">Data / Compradora</th>
                <th className="py-2 px-2">Produto</th>
                <th className="py-2 px-2 text-right">Bruto</th>
                <th className="py-2 px-2 text-right">Líquido</th>
                <th className="py-2 px-2 text-right">Parte Fernanda</th>
                <th className="py-2 px-2 text-center">Status</th>
                {isAdmin && <th className="py-2 pl-2"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F1F4]">
              {entries.map((e) => {
                const net = Math.max(0, e.grossAmount - e.platformFee);
                const ferShare = (net * e.fernandaPct) / 100;
                return (
                  <tr key={e.id}>
                    <td className="py-3 pr-3">
                      <p className="font-bold text-[#000114]">{e.buyerName}</p>
                      <p className="text-[11px] text-[#646464]">
                        {e.date} · {e.platform}
                      </p>
                      {e.notes && <p className="text-[10.5px] text-[#646464] mt-0.5">{e.notes}</p>}
                    </td>
                    <td className="py-3 px-2 font-medium text-[#323232]">{e.product}</td>
                    <td className="py-3 px-2 text-right">{fmt(e.grossAmount)}</td>
                    <td className="py-3 px-2 text-right">{fmt(net)}</td>
                    <td className="py-3 px-2 text-right font-extrabold text-[#000114]">
                      {fmt(ferShare)} <span className="text-[10px] text-[#646464]">({e.fernandaPct}%)</span>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <button
                        type="button"
                        disabled={!isAdmin}
                        onClick={() =>
                          setEntries((prev) =>
                            prev.map((row) =>
                              row.id === e.id
                                ? { ...row, status: row.status === 'enviado' ? 'pendente' : 'enviado' }
                                : row
                            )
                          )
                        }
                        className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold uppercase ${
                          isAdmin ? 'cursor-pointer' : ''
                        } ${
                          e.status === 'enviado'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-[#FFF3EE] text-[#D64505]'
                        }`}
                      >
                        {e.status}
                      </button>
                    </td>
                    {isAdmin && (
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => setEntries((prev) => prev.filter((r) => r.id !== e.id))}
                          className="p-1 text-[#A4A4A4] hover:text-[#F5400A] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. SUGESTÕES DE MELHORIA GERAL + BOAS-VINDAS A NOVOS SEGUIDORES (META / MANYCHAT)
// ============================================================================
export const ZampriImprovementsSection: React.FC<{ client: Client; isAdmin: boolean }> = ({
  client,
}) => {
  const [items, setItems] = useZampriStore<ImprovementItem[]>(
    client.id,
    'improvements_v1',
    INITIAL_IMPROVEMENTS
  );
  const [showAdd, setShowAdd] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newItem, setNewItem] = useState({
    title: '',
    category: 'Aquisição e DM' as ImprovementItem['category'],
    impact: 'alto' as ImprovementItem['impact'],
    author: 'Lorena',
    details: '',
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;
    setItems((prev) => [
      {
        id: `imp-${Date.now()}`,
        title: newItem.title.trim(),
        category: newItem.category,
        impact: newItem.impact,
        status: 'sugerido',
        author: newItem.author,
        details: newItem.details.trim(),
      },
      ...prev,
    ]);
    setNewItem({
      title: '',
      category: 'Aquisição e DM',
      impact: 'alto',
      author: 'Lorena',
      details: '',
    });
    setShowAdd(false);
  };

  const copyWelcome = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6 max-w-[760px] mx-auto pb-12">
      <div className="rounded-2xl zampri-hero-banner text-white p-6 border border-white/15 shadow-[0_16px_38px_rgba(0,1,20,0.3)]">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59B0A]">
          Evolução contínua · Automação segura
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
          Sugestões de melhoria e boas-vindas para novos seguidores
        </h1>
        <p className="text-xs sm:text-sm text-[#D4D4D8] mt-1">
          Espaço aberto para otimizações do projeto + diagnóstico técnico sobre mensagens de
          boas-vindas no Instagram via Meta AI / ManyChat com proteção total contra bloqueios.
        </p>
      </div>

      {/* Technical Research Card: Welcome DM to New Followers */}
      <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FFF3EE] text-[#F5400A] flex items-center justify-center shrink-0">
            <Send className="w-4 h-4" />
          </div>
          <div className="space-y-1.5">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#D64505]">
              Diagnóstico técnico verificado · Política oficial da Meta
            </span>
            <h2 className="text-lg font-extrabold text-[#000114]">
              Boas-vindas automáticas para novos seguidores: o que é possível sem risco de banimento
            </h2>
            <div className="grid sm:grid-cols-3 gap-3 pt-1 text-xs">
              <div className="rounded-xl bg-[#FFF5EB] border border-[#FED7AA] p-3 text-[#7C2D12]">
                <p className="font-extrabold mb-1">1. O que NÃO existe / dá bloqueio</p>
                <p className="leading-relaxed">
                  A API pública da Meta não libera webhook aberto de <code>novo seguidor</code> e
                  clicar em um Google Doc não pode disparar DM. Extensões/robôs paralelos geram
                  shadowban ou bloqueio da conta.
                </p>
              </div>
              <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3 text-[#78350F]">
                <p className="font-extrabold mb-1">2. Único caminho oficial (ManyChat)</p>
                <p className="leading-relaxed">
                  A Meta lançou o beta <strong>Follow to DM</strong> em parceria exclusiva com o{' '}
                  <strong>ManyChat</strong> (sujeito à elegibilidade da conta). Ação imediata:
                  checar no painel do ManyChat se <code>@fernandalimapediatria</code> já está
                  liberada.
                </p>
              </div>
              <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3 text-[#323232]">
                <p className="font-extrabold text-[#000114] mb-1">3. Alternativa 100% liberada hoje</p>
                <p className="leading-relaxed">
                  Ativar <strong>Comment-to-DM</strong> e <strong>Story-Reply-to-DM</strong> no
                  ManyChat (100% permitido) + usar os botões de <strong>1 clique abaixo</strong>{' '}
                  para o comercial abordar novos seguidores manualmente sem risco.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 1-Click Welcome Templates */}
        <div className="grid md:grid-cols-3 gap-3 pt-2">
          {WELCOME_DM_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-extrabold text-[#000114]">{tpl.title}</p>
                <p className="text-[10.5px] font-semibold text-[#F5400A]">{tpl.channel}</p>
                <p className="text-xs text-[#323232] leading-relaxed">“{tpl.text}”</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyWelcome(tpl.id, tpl.text)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#000114] text-white text-xs font-semibold cursor-pointer"
                >
                  {copiedId === tpl.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#F59B0A]" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#F59B0A]" />
                      Copiar DM
                    </>
                  )}
                </button>
                <a
                  href="https://www.instagram.com/direct/inbox/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFF3EE] text-[#D64505] text-xs font-bold hover:bg-[#F5400A] hover:text-white transition-colors"
                  title="Abrir Instagram Direct"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  IG
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* General Improvement Suggestions Board */}
      <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-[#F5400A]" />
            <h2 className="text-base font-extrabold text-[#000114]">
              Banco vivo de sugestões de melhoria geral
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#F5400A] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Nova sugestão
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 grid sm:grid-cols-12 gap-2.5"
          >
            <input
              type="text"
              required
              placeholder="Título da melhoria..."
              value={newItem.title}
              onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
              className="sm:col-span-6 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <select
              value={newItem.category}
              onChange={(e) =>
                setNewItem({ ...newItem, category: e.target.value as ImprovementItem['category'] })
              }
              className="sm:col-span-3 px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            >
              <option value="Aquisição e DM">Aquisição e DM</option>
              <option value="Produto e entrega">Produto e entrega</option>
              <option value="Tráfego e VSL">Tráfego e VSL</option>
              <option value="Operação e rotina">Operação e rotina</option>
              <option value="Branding">Branding</option>
            </select>
            <select
              value={newItem.impact}
              onChange={(e) =>
                setNewItem({ ...newItem, impact: e.target.value as ImprovementItem['impact'] })
              }
              className="sm:col-span-3 px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            >
              <option value="alto">Impacto alto</option>
              <option value="medio">Impacto médio</option>
            </select>
            <textarea
              rows={2}
              placeholder="Detalhes e como aplicar..."
              value={newItem.details}
              onChange={(e) => setNewItem({ ...newItem, details: e.target.value })}
              className="sm:col-span-9 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <div className="sm:col-span-3 flex items-end justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-3 py-2 text-xs text-[#646464] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#000114] text-white text-xs font-semibold cursor-pointer"
              >
                Salvar
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 flex flex-wrap items-start justify-between gap-3"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#000114] text-[#F59B0A] text-[10px] font-bold">
                    {item.category}
                  </span>
                  <span className="text-[10.5px] font-bold text-[#F5400A] uppercase">
                    Impacto {item.impact}
                  </span>
                  <span className="text-[11px] text-[#646464]">por {item.author}</span>
                </div>
                <p className="text-sm font-bold text-[#000114]">{item.title}</p>
                {item.details && (
                  <p className="text-xs text-[#646464] leading-relaxed">{item.details}</p>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {(['sugerido', 'em_analise', 'aprovado', 'aplicado'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      setItems((prev) =>
                        prev.map((r) => (r.id === item.id ? { ...r, status: st } : r))
                      )
                    }
                    className={`px-2 py-1 rounded-md text-[10.5px] font-bold cursor-pointer ${
                      item.status === st
                        ? st === 'aplicado'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#000114] text-[#F59B0A]'
                        : 'bg-white border border-[#E4E4E7] text-[#646464]'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-[#FFF3EE] border border-[#F5400A]/25 p-3.5 text-xs text-[#7C2D12] flex items-center gap-2">
          <Link2 className="w-4 h-4 text-[#F5400A] shrink-0" />
          <span>
            <Sparkles className="w-3.5 h-3.5 inline mr-1 text-[#F5400A]" />
            <strong>Dica prática:</strong> deixe o link de entrada da Fernanda já com o visual da
            Zampri usando <code>?brand=zampri&amp;client=fernanda-lima</code>.
          </span>
        </div>
      </div>
    </div>
  );
};
