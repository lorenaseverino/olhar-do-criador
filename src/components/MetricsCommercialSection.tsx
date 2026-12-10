import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Target,
  TrendingUp,
  Eye,
  Clock,
  MousePointerClick,
  Share2,
  Bookmark,
  Heart,
  MessageCircle,
  Repeat2,
  UserPlus,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Compass,
  Award,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import type {
  Client,
  CommercialGoalItem,
  ContentMetricItem,
  GoalPillar,
  GoalStatus,
} from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';

interface MetricsCommercialSectionProps {
  client: Client;
  isAdmin: boolean;
  metrics: ContentMetricItem[];
  goals: CommercialGoalItem[];
  onRefresh: () => void;
}

const PILLAR_META: Record<GoalPillar, { label: string; badge: string }> = {
  comercial: { label: 'Comercial & Receita', badge: 'bg-[#F9E3E4] text-[#8B181D]' },
  alcance: { label: 'Alcance & Retenção', badge: 'bg-[#E6EAD2] text-[#263D1A]' },
  posicionamento: { label: 'Casa Vorus', badge: 'bg-[#EFE7D4] text-[#4E3C16]' },
  producao: { label: 'Produção & Qualidade', badge: 'bg-sky-100 text-sky-900' },
};

const GOAL_STATUS_META: Record<GoalStatus, { label: string; style: string }> = {
  no_alvo: { label: 'No alvo', style: 'bg-[#DCFCE7] text-[#15803D]' },
  em_andamento: { label: 'Em andamento', style: 'bg-[#FEF3C7] text-[#92400E]' },
  atencao: { label: 'Atenção', style: 'bg-[#FEE2E2] text-[#B91C1C]' },
  concluido: { label: 'Concluído', style: 'bg-[#263D1A] text-[#C5F04A]' },
};

const CASA_VORUS_EVIDENCES = [
  'Coerência entre o que cria e o que produz nas redes, voltando a ter facilidade para gravar.',
  'Ser chamada para crescer e participar de grandes negócios.',
  'Ter a opinião solicitada sobre negócios e comportamento fora do digital.',
  'Passar a ser chamada pelo nome (Diandra Santos) em vez de SegueaDi.',
  'Vender ofertas e projetos acima de R$ 300 mil com facilidade.',
];

const VIDI_OFFER_LADDER = [
  {
    name: 'Efeito Di',
    ticket: '~R$ 450',
    role: 'Porta de entrada e volume via tráfego pago / VSL',
    contentRole: 'Anúncios winners (Remessas 1, 2 e 230) sem dominar o feed orgânico',
  },
  {
    name: 'LMP',
    ticket: 'Método',
    role: 'Método estruturado migrando para webinário semanal',
    contentRole: 'YouTube técnico (7 a 15 min) + Linha 2 (Nada é Óbvio)',
  },
  {
    name: 'Gênesis',
    ticket: 'R$ 20k a R$ 25k',
    role: 'Acompanhamento de 6 meses para empresários e especialistas',
    contentRole: 'CTA principal da Linha 1 (Demanda) e vídeos de posicionamento',
  },
  {
    name: 'Serviço Completo / AMP',
    ticket: 'R$ 80k a R$ 100k',
    role: 'Execução pronta com o time da VIDI (assertividade de 85%)',
    contentRole: 'Provas de mecanismo + Linha 3 (A Empresária Decide)',
  },
  {
    name: 'Grandes Negócios 2027',
    ticket: 'R$ 300 mil+',
    role: 'Projetos corporativos, mercado financeiro e conselho',
    contentRole: 'Posicionamento maduro Casa Vorus, LinkedIn, palestras e YouTube',
  },
];

function formatInt(n: number | null | undefined): string {
  if (n === null || n === undefined) return 'n/d';
  return n.toLocaleString('pt-BR');
}

function formatPct(n: number | null | undefined): string {
  if (n === null || n === undefined) return 'n/d';
  return `${n.toFixed(1).replace('.', ',')}%`;
}

export const MetricsCommercialSection: React.FC<MetricsCommercialSectionProps> = ({
  client,
  isAdmin,
  metrics,
  goals,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'goals' | 'videos' | 'strategy'>('goals');
  const [pillarFilter, setPillarFilter] = useState<'all' | GoalPillar>('all');
  const [authorFilter, setAuthorFilter] = useState<'all' | 'lorena' | 'diandra'>('all');

  // Admin modal state for Goals
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null);
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalForm, setGoalForm] = useState({
    pillar: 'comercial' as GoalPillar,
    horizon: 'Dezembro 2026',
    title: '',
    current_value: '',
    target_value: '',
    progress_pct: 30,
    owner_label: 'Lorena + Silvestro',
    notes: '',
    status: 'em_andamento' as GoalStatus,
  });

  // Admin modal state for Video Metrics
  const [showMetricForm, setShowMetricForm] = useState(false);
  const [editingMetricId, setEditingMetricId] = useState<number | null>(null);
  const [savingMetric, setSavingMetric] = useState(false);
  const [metricForm, setMetricForm] = useState({
    script_code: '',
    title: '',
    channel: 'Reels',
    editorial_line: 'Linha 2: Decifra',
    authored_by: 'Lorena (roteiro)',
    published_date: '',
    duration_label: '',
    views: 0,
    viewers: 0,
    avg_watch_seconds: 0,
    skip_rate: '',
    likes: 0,
    comments: 0,
    reposts: 0,
    shares: 0,
    saves: 0,
    profile_visits: '',
    bio_link_clicks: '',
    new_followers: 0,
    feed_source_pct: '',
    diagnosis: '',
  });

  const summary = useMemo(() => {
    const totalViews = metrics.reduce((acc, m) => acc + (m.views || 0), 0);
    const totalViewers = metrics.reduce((acc, m) => acc + (m.viewers || 0), 0);
    const totalBioClicks = metrics.reduce((acc, m) => acc + (m.bio_link_clicks || 0), 0);
    const totalProfileVisits = metrics.reduce((acc, m) => acc + (m.profile_visits || 0), 0);
    const totalFollowers = metrics.reduce((acc, m) => acc + (m.new_followers || 0), 0);
    const totalShares = metrics.reduce((acc, m) => acc + (m.shares || 0), 0);
    const totalSaves = metrics.reduce((acc, m) => acc + (m.saves || 0), 0);

    const skips = metrics.map((m) => m.skip_rate).filter((v): v is number => v !== null);
    const avgSkip = skips.length > 0 ? skips.reduce((a, b) => a + b, 0) / skips.length : null;

    const watches = metrics.map((m) => m.avg_watch_seconds).filter((v) => v > 0);
    const avgWatch = watches.length > 0 ? watches.reduce((a, b) => a + b, 0) / watches.length : 0;

    return {
      totalViews,
      totalViewers,
      totalBioClicks,
      totalProfileVisits,
      totalFollowers,
      totalShares,
      totalSaves,
      avgSkip,
      avgWatch,
    };
  }, [metrics]);

  const filteredGoals = useMemo(
    () => (pillarFilter === 'all' ? goals : goals.filter((g) => g.pillar === pillarFilter)),
    [goals, pillarFilter]
  );

  const filteredMetrics = useMemo(() => {
    if (authorFilter === 'all') return metrics;
    if (authorFilter === 'lorena') {
      return metrics.filter((m) => m.authored_by.toLowerCase().includes('lorena'));
    }
    return metrics.filter((m) => !m.authored_by.toLowerCase().includes('lorena'));
  }, [metrics, authorFilter]);

  const openNewGoal = () => {
    setEditingGoalId(null);
    setGoalForm({
      pillar: 'comercial',
      horizon: 'Dezembro 2026',
      title: '',
      current_value: '',
      target_value: '',
      progress_pct: 25,
      owner_label: 'Lorena + Silvestro',
      notes: '',
      status: 'em_andamento',
    });
    setShowGoalForm(true);
  };

  const openEditGoal = (g: CommercialGoalItem) => {
    setEditingGoalId(g.id);
    setGoalForm({
      pillar: g.pillar,
      horizon: g.horizon,
      title: g.title,
      current_value: g.current_value,
      target_value: g.target_value,
      progress_pct: g.progress_pct,
      owner_label: g.owner_label,
      notes: g.notes,
      status: g.status,
    });
    setShowGoalForm(true);
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalForm.title.trim()) return;
    setSavingGoal(true);
    if (editingGoalId) {
      await supabase
        .from('commercial_goals')
        .update({
          pillar: goalForm.pillar,
          horizon: goalForm.horizon.trim(),
          title: goalForm.title.trim(),
          current_value: goalForm.current_value.trim(),
          target_value: goalForm.target_value.trim(),
          progress_pct: Math.max(0, Math.min(100, Number(goalForm.progress_pct) || 0)),
          owner_label: goalForm.owner_label.trim(),
          notes: goalForm.notes.trim(),
          status: goalForm.status,
        })
        .eq('id', editingGoalId);
    } else {
      await supabase.from('commercial_goals').insert({
        client_id: client.id,
        pillar: goalForm.pillar,
        horizon: goalForm.horizon.trim(),
        title: goalForm.title.trim(),
        current_value: goalForm.current_value.trim(),
        target_value: goalForm.target_value.trim(),
        progress_pct: Math.max(0, Math.min(100, Number(goalForm.progress_pct) || 0)),
        owner_label: goalForm.owner_label.trim(),
        notes: goalForm.notes.trim(),
        status: goalForm.status,
        sort_order: goals.length + 1,
      });
    }
    setSavingGoal(false);
    setShowGoalForm(false);
    setEditingGoalId(null);
    onRefresh();
  };

  const handleDeleteGoal = async (id: number) => {
    if (!window.confirm('Remover esta meta?')) return;
    await supabase.from('commercial_goals').delete().eq('id', id);
    onRefresh();
  };

  const openNewMetric = () => {
    setEditingMetricId(null);
    setMetricForm({
      script_code: '',
      title: '',
      channel: 'Reels',
      editorial_line: 'Linha 2: Decifra',
      authored_by: 'Lorena (roteiro)',
      published_date: '',
      duration_label: '',
      views: 0,
      viewers: 0,
      avg_watch_seconds: 0,
      skip_rate: '',
      likes: 0,
      comments: 0,
      reposts: 0,
      shares: 0,
      saves: 0,
      profile_visits: '',
      bio_link_clicks: '',
      new_followers: 0,
      feed_source_pct: '',
      diagnosis: '',
    });
    setShowMetricForm(true);
  };

  const openEditMetric = (m: ContentMetricItem) => {
    setEditingMetricId(m.id);
    setMetricForm({
      script_code: m.script_code,
      title: m.title,
      channel: m.channel,
      editorial_line: m.editorial_line,
      authored_by: m.authored_by,
      published_date: m.published_date,
      duration_label: m.duration_label,
      views: m.views,
      viewers: m.viewers,
      avg_watch_seconds: m.avg_watch_seconds,
      skip_rate: m.skip_rate !== null ? String(m.skip_rate) : '',
      likes: m.likes,
      comments: m.comments,
      reposts: m.reposts,
      shares: m.shares,
      saves: m.saves,
      profile_visits: m.profile_visits !== null ? String(m.profile_visits) : '',
      bio_link_clicks: m.bio_link_clicks !== null ? String(m.bio_link_clicks) : '',
      new_followers: m.new_followers,
      feed_source_pct: m.feed_source_pct !== null ? String(m.feed_source_pct) : '',
      diagnosis: m.diagnosis,
    });
    setShowMetricForm(true);
  };

  const handleSaveMetric = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metricForm.title.trim()) return;
    setSavingMetric(true);
    const parseOptNum = (s: string) => {
      const cleaned = s.trim().replace(',', '.');
      if (!cleaned) return null;
      const n = Number(cleaned);
      return Number.isFinite(n) ? n : null;
    };
    const payload = {
      script_code: metricForm.script_code.trim(),
      title: metricForm.title.trim(),
      channel: metricForm.channel,
      editorial_line: metricForm.editorial_line.trim(),
      authored_by: metricForm.authored_by.trim(),
      published_date: metricForm.published_date.trim(),
      duration_label: metricForm.duration_label.trim(),
      views: Number(metricForm.views) || 0,
      viewers: Number(metricForm.viewers) || 0,
      avg_watch_seconds: Number(metricForm.avg_watch_seconds) || 0,
      skip_rate: parseOptNum(metricForm.skip_rate),
      likes: Number(metricForm.likes) || 0,
      comments: Number(metricForm.comments) || 0,
      reposts: Number(metricForm.reposts) || 0,
      shares: Number(metricForm.shares) || 0,
      saves: Number(metricForm.saves) || 0,
      profile_visits: parseOptNum(metricForm.profile_visits),
      bio_link_clicks: parseOptNum(metricForm.bio_link_clicks),
      new_followers: Number(metricForm.new_followers) || 0,
      feed_source_pct: parseOptNum(metricForm.feed_source_pct),
      diagnosis: metricForm.diagnosis.trim(),
    };
    if (editingMetricId) {
      await supabase.from('content_metrics').update(payload).eq('id', editingMetricId);
    } else {
      await supabase.from('content_metrics').insert({
        client_id: client.id,
        ...payload,
        sort_order: metrics.length + 1,
      });
    }
    setSavingMetric(false);
    setShowMetricForm(false);
    setEditingMetricId(null);
    onRefresh();
  };

  const handleDeleteMetric = async (id: number) => {
    if (!window.confirm('Remover este registro de métrica?')) return;
    await supabase.from('content_metrics').delete().eq('id', id);
    onRefresh();
  };

  return (
    <div className="space-y-6 max-w-[900px] mx-auto">
      {/* Executive Header Card */}
      <LaceCard accent="wax" className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="font-hand text-xl text-[#9E1F24] leading-none">
              Cidade Ponteiro · Dados & Geração de Demanda
            </span>
            <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight mt-0.5">
              Métricas & Comercial
            </h1>
            <p className="text-xs sm:text-sm text-[#4F5B46] mt-1 max-w-2xl leading-relaxed">
              Painel central de KPIs, metas comerciais e desempenho dos conteúdos publicados, conectando o que vai ao ar com o posicionamento da Casa Vorus e a escada de ofertas da VIDI.
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap gap-2">
              {activeTab === 'videos' ? (
                <button
                  type="button"
                  onClick={openNewMetric}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C5F04A]" />
                  Registrar vídeo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openNewGoal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C5F04A]" />
                  Nova meta
                </button>
              )}
            </div>
          )}
        </div>

        {/* 4 Executive Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl stitched-inner p-3.5 space-y-1">
            <div className="flex items-center justify-between text-[10.5px] font-typewriter uppercase tracking-wider text-[#55614A]">
              <span>Alcance ({metrics.length} vídeos)</span>
              <Eye className="w-3.5 h-3.5 text-[#4A6D38]" />
            </div>
            <p className="font-editorial text-2xl font-medium text-[#1E2817]">
              {formatInt(summary.totalViews)}
            </p>
            <p className="text-[11px] text-[#55614A]">
              {formatInt(summary.totalViewers)} visualizadores únicos
            </p>
          </div>

          <div className="rounded-xl stitched-inner p-3.5 space-y-1">
            <div className="flex items-center justify-between text-[10.5px] font-typewriter uppercase tracking-wider text-[#55614A]">
              <span>Pulados (0 a 3s)</span>
              <AlertTriangle className="w-3.5 h-3.5 text-[#9E1F24]" />
            </div>
            <p className="font-editorial text-2xl font-medium text-[#9E1F24]">
              {formatPct(summary.avgSkip)}
            </p>
            <p className="text-[11px] text-[#55614A]">
              Meta dez: <strong className="text-[#263D1A]">&lt; 45%</strong>
            </p>
          </div>

          <div className="rounded-xl stitched-inner p-3.5 space-y-1">
            <div className="flex items-center justify-between text-[10.5px] font-typewriter uppercase tracking-wider text-[#55614A]">
              <span>Tempo médio</span>
              <Clock className="w-3.5 h-3.5 text-[#4A6D38]" />
            </div>
            <p className="font-editorial text-2xl font-medium text-[#1E2817]">
              {summary.avgWatch.toFixed(1).replace('.', ',')} s
            </p>
            <p className="text-[11px] text-[#55614A]">
              Meta dez: <strong className="text-[#263D1A]">&gt; 18 s</strong>
            </p>
          </div>

          <div className="rounded-xl stitched-inner p-3.5 space-y-1">
            <div className="flex items-center justify-between text-[10.5px] font-typewriter uppercase tracking-wider text-[#55614A]">
              <span>Intenção comercial</span>
              <MousePointerClick className="w-3.5 h-3.5 text-[#9E1F24]" />
            </div>
            <p className="font-editorial text-2xl font-medium text-[#1E2817]">
              {summary.totalBioClicks} bio · {summary.totalFollowers} seg
            </p>
            <p className="text-[11px] text-[#55614A]">
              {formatInt(summary.totalProfileVisits)}+ visitas · {summary.totalSaves} salvam.
            </p>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="pt-2 border-t border-dashed border-[#D8CEB9]">
          <div className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex rounded-xl bg-[#ECE6D5] p-1 border border-[#D4CBB6] gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('goals')}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'goals'
                  ? 'bg-[#263D1A] text-[#C5F04A] shadow-xs'
                  : 'text-[#3F4A36] hover:text-[#1E2817]'
              }`}
            >
              <Target className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Metas & KPIs ({goals.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('videos')}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'videos'
                  ? 'bg-[#9E1F24] text-[#FAF6EC] shadow-xs'
                  : 'text-[#3F4A36] hover:text-[#1E2817]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Vídeos ({metrics.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('strategy')}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'strategy'
                  ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                  : 'text-[#3F4A36] hover:text-[#1E2817]'
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Visão Comercial</span>
            </button>
          </div>
        </div>
      </LaceCard>

      {/* Admin Forms */}
      {isAdmin && showGoalForm && (
        <LaceCard accent="clip" className="p-5 sm:p-6">
          <form onSubmit={handleSaveGoal} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#263D1A]">
                {editingGoalId ? 'Editar meta' : 'Nova meta comercial ou editorial'}
              </h2>
              <button
                type="button"
                onClick={() => setShowGoalForm(false)}
                className="p-1.5 rounded-lg text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Pilar</label>
                <select
                  value={goalForm.pillar}
                  onChange={(e) => setGoalForm({ ...goalForm, pillar: e.target.value as GoalPillar })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                >
                  {Object.entries(PILLAR_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Horizonte</label>
                <input
                  type="text"
                  value={goalForm.horizon}
                  onChange={(e) => setGoalForm({ ...goalForm, horizon: e.target.value })}
                  placeholder="Dezembro 2026"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Status</label>
                <select
                  value={goalForm.status}
                  onChange={(e) => setGoalForm({ ...goalForm, status: e.target.value as GoalStatus })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                >
                  {Object.entries(GOAL_STATUS_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">Meta / KPI *</label>
              <input
                type="text"
                required
                value={goalForm.title}
                onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Cenário atual</label>
                <input
                  type="text"
                  value={goalForm.current_value}
                  onChange={(e) => setGoalForm({ ...goalForm, current_value: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Meta alvo</label>
                <input
                  type="text"
                  value={goalForm.target_value}
                  onChange={(e) => setGoalForm({ ...goalForm, target_value: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Responsáveis</label>
                <input
                  type="text"
                  value={goalForm.owner_label}
                  onChange={(e) => setGoalForm({ ...goalForm, owner_label: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">
                  Avanço ({goalForm.progress_pct}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={goalForm.progress_pct}
                  onChange={(e) => setGoalForm({ ...goalForm, progress_pct: Number(e.target.value) })}
                  className="w-full accent-[#263D1A] mt-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">Critério e próximos passos</label>
              <textarea
                rows={3}
                value={goalForm.notes}
                onChange={(e) => setGoalForm({ ...goalForm, notes: e.target.value })}
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowGoalForm(false)}
                className="px-3.5 py-2 rounded-xl text-xs text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingGoal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                {savingGoal ? 'Salvando...' : 'Salvar meta'}
              </button>
            </div>
          </form>
        </LaceCard>
      )}

      {isAdmin && showMetricForm && (
        <LaceCard accent="clip" className="p-5 sm:p-6">
          <form onSubmit={handleSaveMetric} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#263D1A]">
                {editingMetricId ? 'Editar métrica de vídeo' : 'Registrar desempenho de vídeo'}
              </h2>
              <button
                type="button"
                onClick={() => setShowMetricForm(false)}
                className="p-1.5 rounded-lg text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-12 gap-3">
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Código</label>
                <input
                  type="text"
                  value={metricForm.script_code}
                  onChange={(e) => setMetricForm({ ...metricForm, script_code: e.target.value })}
                  placeholder="R5-#1 · R20"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm font-mono"
                />
              </div>
              <div className="sm:col-span-9">
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={metricForm.title}
                  onChange={(e) => setMetricForm({ ...metricForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Linha Editorial</label>
                <input
                  type="text"
                  value={metricForm.editorial_line}
                  onChange={(e) => setMetricForm({ ...metricForm, editorial_line: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Autoria</label>
                <input
                  type="text"
                  value={metricForm.authored_by}
                  onChange={(e) => setMetricForm({ ...metricForm, authored_by: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Data</label>
                <input
                  type="text"
                  value={metricForm.published_date}
                  onChange={(e) => setMetricForm({ ...metricForm, published_date: e.target.value })}
                  placeholder="10/12/2026"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Duração</label>
                <input
                  type="text"
                  value={metricForm.duration_label}
                  onChange={(e) => setMetricForm({ ...metricForm, duration_label: e.target.value })}
                  placeholder="1:30"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Views</label>
                <input
                  type="number"
                  value={metricForm.views}
                  onChange={(e) => setMetricForm({ ...metricForm, views: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Visualizadores</label>
                <input
                  type="number"
                  value={metricForm.viewers}
                  onChange={(e) => setMetricForm({ ...metricForm, viewers: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Tempo médio (s)</label>
                <input
                  type="number"
                  value={metricForm.avg_watch_seconds}
                  onChange={(e) => setMetricForm({ ...metricForm, avg_watch_seconds: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Taxa pulados (%)</label>
                <input
                  type="text"
                  value={metricForm.skip_rate}
                  onChange={(e) => setMetricForm({ ...metricForm, skip_rate: e.target.value })}
                  placeholder="48.5"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Curtidas</label>
                <input
                  type="number"
                  value={metricForm.likes}
                  onChange={(e) => setMetricForm({ ...metricForm, likes: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Compartilh.</label>
                <input
                  type="number"
                  value={metricForm.shares}
                  onChange={(e) => setMetricForm({ ...metricForm, shares: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Salvamentos</label>
                <input
                  type="number"
                  value={metricForm.saves}
                  onChange={(e) => setMetricForm({ ...metricForm, saves: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Cliques Bio</label>
                <input
                  type="text"
                  value={metricForm.bio_link_clicks}
                  onChange={(e) => setMetricForm({ ...metricForm, bio_link_clicks: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">Diagnóstico e decisão</label>
              <textarea
                rows={2}
                value={metricForm.diagnosis}
                onChange={(e) => setMetricForm({ ...metricForm, diagnosis: e.target.value })}
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowMetricForm(false)}
                className="px-3.5 py-2 rounded-xl text-xs text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingMetric}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                {savingMetric ? 'Salvando...' : 'Salvar métrica'}
              </button>
            </div>
          </form>
        </LaceCard>
      )}

      {/* TAB 1: METAS & KPIS */}
      {activeTab === 'goals' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setPillarFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                pillarFilter === 'all'
                  ? 'bg-[#263D1A] text-[#FAF6EC]'
                  : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
              }`}
            >
              Todas ({goals.length})
            </button>
            {(Object.entries(PILLAR_META) as [GoalPillar, { label: string }][]).map(([k, v]) => {
              const count = goals.filter((g) => g.pillar === k).length;
              if (count === 0) return null;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setPillarFilter(k)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    pillarFilter === k
                      ? 'bg-[#263D1A] text-[#FAF6EC]'
                      : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
                  }`}
                >
                  {v.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="space-y-3.5">
            {filteredGoals.map((goal) => {
              const pMeta = PILLAR_META[goal.pillar] || PILLAR_META.comercial;
              const sMeta = GOAL_STATUS_META[goal.status] || GOAL_STATUS_META.em_andamento;
              return (
                <LaceCard key={goal.id} compact className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${pMeta.badge}`}>
                        {pMeta.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#F3ECDC] border border-[#DDD4BE] text-[10.5px] font-typewriter text-[#4E5A45]">
                        {goal.horizon}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${sMeta.style}`}>
                        {sMeta.label}
                      </span>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditGoal(goal)}
                          className="p-1.5 rounded-lg text-[#4A6D38] hover:bg-[#ECE5D4] cursor-pointer"
                          title="Editar meta"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteGoal(goal.id)}
                          className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          title="Remover meta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <h3 className="font-editorial text-xl text-[#1E2817] leading-snug">
                    {goal.title}
                  </h3>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-[#F7F3E9] border border-[#E2DAC7] px-3.5 py-2.5">
                      <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#6A765F] font-bold">
                        Onde estamos hoje
                      </p>
                      <p className="text-xs sm:text-[13px] text-[#222B1C] font-medium mt-0.5">
                        {goal.current_value}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#EEF4DC] border border-[#C5D69E] px-3.5 py-2.5">
                      <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#35531F] font-bold">
                        Meta combinada
                      </p>
                      <p className="text-xs sm:text-[13px] text-[#1D3014] font-semibold mt-0.5">
                        {goal.target_value}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-[#55614A]">
                      <span>Responsáveis: <strong className="text-[#1E2817]">{goal.owner_label}</strong></span>
                      <span className="font-mono font-bold text-[#263D1A]">{goal.progress_pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E5DEC9] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          goal.status === 'atencao'
                            ? 'bg-[#9E1F24]'
                            : goal.status === 'no_alvo' || goal.status === 'concluido'
                              ? 'bg-[#263D1A]'
                              : 'bg-[#7E9A46]'
                        }`}
                        style={{ width: `${goal.progress_pct}%` }}
                      />
                    </div>
                  </div>

                  {goal.notes && (
                    <p className="text-xs text-[#43503A] leading-relaxed pt-1 border-t border-dashed border-[#E2DAC7]">
                      {goal.notes}
                    </p>
                  )}
                </LaceCard>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: DESEMPENHO DOS VÍDEOS (PRINTS DA JAQUE + ATUALIZAÇÕES) */}
      {activeTab === 'videos' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#1F3115]/90 border border-[#617D47]/60 px-4 py-3 text-xs text-[#E4EAD0] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-white">Base de dados:</strong> lote de 8 Reels enviados pela Jaque em 26/11 (2 roteiros escritos pela Lorena e 6 vídeos autorais/decupados da viagem).
            </span>
            <div className="flex gap-1.5">
              {(
                [
                  ['all', `Todos (${metrics.length})`],
                  ['lorena', 'Roteiro / Decupagem Lorena'],
                  ['diandra', 'Autorais da Diandra'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setAuthorFilter(k)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    authorFilter === k
                      ? 'bg-[#C5F04A] text-[#1A2C12]'
                      : 'bg-white/10 text-[#E4EAD0] hover:bg-white/20'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5">
            {filteredMetrics.map((m) => {
              const isLorenaScript = m.authored_by.toLowerCase().includes('lorena (roteiro)');
              const skipGood = m.skip_rate !== null && m.skip_rate < 50;
              return (
                <LaceCard key={m.id} compact className="p-4 sm:p-5 space-y-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {m.script_code && (
                        <span className="px-2 py-0.5 rounded bg-[#263D1A] text-[#FAF6EC] font-typewriter text-[10.5px] font-bold">
                          {m.script_code}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                          isLorenaScript
                            ? 'bg-[#F9E3E4] text-[#8B181D]'
                            : 'bg-[#E6EAD2] text-[#263D1A]'
                        }`}
                      >
                        {m.authored_by}
                      </span>
                      {m.editorial_line && (
                        <span className="px-2 py-0.5 rounded-full bg-[#F3ECDC] text-[#4E5A45] text-[10.5px] font-medium">
                          {m.editorial_line}
                        </span>
                      )}
                      {m.published_date && (
                        <span className="text-[11px] font-typewriter text-[#6A765F]">
                          {m.published_date} {m.duration_label ? `· ${m.duration_label}` : ''}
                        </span>
                      )}
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditMetric(m)}
                          className="p-1.5 rounded-lg text-[#4A6D38] hover:bg-[#ECE5D4] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteMetric(m.id)}
                          className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <h3 className="font-editorial text-xl text-[#1E2817] leading-snug">
                    {m.title}
                  </h3>

                  {/* Key Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    <div className="rounded-xl bg-[#F8F5EB] border border-[#E2DAC7] px-3 py-2">
                      <span className="text-[10px] font-typewriter uppercase text-[#6A765F] block">Views</span>
                      <span className="text-base font-bold text-[#1E2817]">{formatInt(m.views)}</span>
                      <span className="text-[10px] text-[#6A765F] block">{formatInt(m.viewers)} únicos</span>
                    </div>
                    <div className="rounded-xl bg-[#F8F5EB] border border-[#E2DAC7] px-3 py-2">
                      <span className="text-[10px] font-typewriter uppercase text-[#6A765F] block">Pulados 3s</span>
                      <span className={`text-base font-bold ${skipGood ? 'text-[#15803D]' : 'text-[#9E1F24]'}`}>
                        {formatPct(m.skip_rate)}
                      </span>
                      <span className="text-[10px] text-[#6A765F] block">
                        {skipGood ? 'Abaixo de 50%' : 'Acima da meta'}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#F8F5EB] border border-[#E2DAC7] px-3 py-2">
                      <span className="text-[10px] font-typewriter uppercase text-[#6A765F] block">Tempo médio</span>
                      <span className="text-base font-bold text-[#1E2817]">{m.avg_watch_seconds} s</span>
                      <span className="text-[10px] text-[#6A765F] block">
                        {m.feed_source_pct ? `Feed ${formatPct(m.feed_source_pct)}` : 'Instagram'}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#F8F5EB] border border-[#E2DAC7] px-3 py-2">
                      <span className="text-[10px] font-typewriter uppercase text-[#6A765F] block">Visitas / Bio</span>
                      <span className="text-base font-bold text-[#263D1A]">
                        {m.profile_visits !== null ? m.profile_visits : 'n/d'} · {m.bio_link_clicks !== null ? m.bio_link_clicks : 'n/d'}
                      </span>
                      <span className="text-[10px] text-[#6A765F] block">Perfil · Link Bio</span>
                    </div>
                    <div className="rounded-xl bg-[#F8F5EB] border border-[#E2DAC7] px-3 py-2">
                      <span className="text-[10px] font-typewriter uppercase text-[#6A765F] block">Seguidores</span>
                      <span className="text-base font-bold text-[#1E2817]">+{m.new_followers}</span>
                      <span className="text-[10px] text-[#6A765F] block">novos no post</span>
                    </div>
                  </div>

                  {/* Interactions strip */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#4F5B46] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-[#9E1F24]" />
                      <strong>{m.likes}</strong> curtidas
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5 text-[#4A6D38]" />
                      <strong>{m.comments}</strong> comentários
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Repeat2 className="w-3.5 h-3.5 text-[#4A6D38]" />
                      <strong>{m.reposts}</strong> reposts
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Share2 className="w-3.5 h-3.5 text-[#263D1A]" />
                      <strong>{m.shares}</strong> compartilh.
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Bookmark className="w-3.5 h-3.5 text-[#263D1A]" />
                      <strong>{m.saves}</strong> salvam.
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <UserPlus className="w-3.5 h-3.5 text-[#4A6D38]" />
                      <strong>+{m.new_followers}</strong> seg.
                    </span>
                  </div>

                  {m.diagnosis && (
                    <div className="rounded-xl bg-[#EEF3DF] border border-[#C7D4A6] px-3.5 py-2.5 text-xs text-[#1E2817] leading-relaxed">
                      <span className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#3D5B2B] block mb-0.5">
                        Leitura & ajuste para os próximos roteiros
                      </span>
                      {m.diagnosis}
                    </div>
                  )}
                </LaceCard>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: VISÃO COMERCIAL & CASA VORUS */}
      {activeTab === 'strategy' && (
        <div className="space-y-5">
          {/* 3 Data-Backed Findings for Silvestro / Braz / Diandra */}
          <LaceCard compact className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#9E1F24]" />
              <div>
                <p className="font-typewriter text-[10.5px] uppercase tracking-wider text-[#9E1F24] font-bold">
                  Diagnóstico provado em dados (lote de 26/11)
                </p>
                <h2 className="font-editorial text-2xl text-[#1E2817] leading-tight">
                  Os 3 achados que guiam Dezembro e Q1 2027
                </h2>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-3.5">
              <div className="rounded-xl bg-[#FAF6EC] border border-[#DDD4BE] p-4 space-y-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#263D1A]">
                  <Sparkles className="w-3.5 h-3.5 text-[#7E9A46]" />
                  1. Roteiro puxa compartilhamento
                </span>
                <p className="text-xs text-[#3A4632] leading-relaxed">
                  <strong>R07 (Spotify, escrito pela Lorena)</strong> foi o único vídeo a ficar verde nos 3 sinais de distribuição (Compartilhamento 0,6%, Salvamento 0,8% e Repost 0,1%) com 9.009 views em menos de 15h.
                </p>
              </div>

              <div className="rounded-xl bg-[#FAF6EC] border border-[#DDD4BE] p-4 space-y-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9E1F24]">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  2. Gargalo está nos 3 primeiros segundos
                </span>
                <p className="text-xs text-[#3A4632] leading-relaxed">
                  A média de pulados está em <strong>{formatPct(summary.avgSkip)}</strong> e, em 6 de 8 vídeos, mais de 85% do alcance fica preso no Feed. Baixar pulados para <strong>&lt; 45%</strong> e cortar a duração para 60s a 90s destrava Aba Reels e Explorar.
                </p>
              </div>

              <div className="rounded-xl bg-[#FAF6EC] border border-[#DDD4BE] p-4 space-y-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#263D1A]">
                  <Target className="w-3.5 h-3.5 text-[#4A6D38]" />
                  3. Dor de negócio converte na bio
                </span>
                <p className="text-xs text-[#3A4632] leading-relaxed">
                  <strong>R16 (Stories todo dia)</strong> liderou em visitas ao perfil (110), cliques na bio (5), retenção (15s) e salvamentos (58). Falar da dor de clientes qualificados gera intenção imediata para o Gênesis.
                </p>
              </div>
            </div>
          </LaceCard>

          {/* Offer Ladder VIDI */}
          <LaceCard compact className="p-5 sm:p-6 space-y-4">
            <div>
              <p className="font-typewriter text-[10.5px] uppercase tracking-wider text-[#4A6D38] font-bold">
                Arquitetura comercial · Grupo VIDI
              </p>
              <h2 className="font-editorial text-2xl text-[#1E2817] leading-tight">
                Como cada frente de conteúdo alimenta a escada de ofertas
              </h2>
            </div>

            <div className="space-y-2.5">
              {VIDI_OFFER_LADDER.map((offer, idx) => (
                <div
                  key={offer.name}
                  className="rounded-xl bg-white/90 border border-[#DDD4BE] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#263D1A] text-[#C5F04A] text-[10px] font-bold inline-flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <strong className="text-sm text-[#1E2817]">{offer.name}</strong>
                      <span className="px-2 py-0.5 rounded-md bg-[#F9E3E4] text-[#8B181D] font-mono text-[11px] font-bold">
                        {offer.ticket}
                      </span>
                    </div>
                    <p className="text-xs text-[#4F5B46] pl-7">{offer.role}</p>
                  </div>
                  <div className="sm:text-right pl-7 sm:pl-0">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-[#EEF4DC] text-[#263D1A] text-[11px] font-semibold">
                      {offer.contentRole}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </LaceCard>

          {/* Casa Vorus 5 Evidences of Success */}
          <LaceCard compact className="p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#4A6D38]" />
              <div>
                <p className="font-typewriter text-[10.5px] uppercase tracking-wider text-[#4A6D38] font-bold">
                  Contrato de Sucesso · Casa Vorus
                </p>
                <h2 className="font-editorial text-2xl text-[#1E2817] leading-tight">
                  As 5 evidências que medem o reposicionamento
                </h2>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {CASA_VORUS_EVIDENCES.map((ev, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2.5 rounded-xl bg-[#F7F3E9] border border-[#DDD4BE] p-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#4A6D38] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#222B1C] leading-relaxed">{ev}</p>
                </div>
              ))}
            </div>
          </LaceCard>
        </div>
      )}
    </div>
  );
};
