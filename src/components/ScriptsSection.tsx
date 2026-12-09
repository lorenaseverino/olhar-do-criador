import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  ExternalLink,
  FileText,
  Pencil,
  Trash2,
  X,
  Check,
  Cloud,
  MessageSquare,
  Flame,
  LayoutGrid,
  Megaphone,
} from 'lucide-react';
import type { Client, ScriptItem, ScriptStatus } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';
import { FormattedScriptDoc } from './FormattedScriptDoc';
import {
  TinderReviewDeck,
  type TinderCardData,
  type TinderDecision,
} from './TinderReviewDeck';

interface ScriptsSectionProps {
  client: Client;
  isAdmin: boolean;
  scripts: ScriptItem[];
  onRefresh: () => void;
  mode?: 'scripts' | 'ads';
}

const STATUS_META: Record<ScriptStatus, { label: string; badge: string }> = {
  ideia: { label: 'Ideia', badge: 'bg-[#E6EAD2] text-[#39532A]' },
  em_producao: { label: 'Em produção', badge: 'bg-amber-100 text-amber-900' },
  aprovacao: { label: 'Para aprovação', badge: 'bg-[#F3E298] text-[#4A3B00]' },
  aprovado: { label: 'Aprovado', badge: 'bg-[#C8DF8A] text-[#1D3014]' },
  ajustar: { label: 'Pedir ajuste', badge: 'bg-orange-100 text-orange-900' },
  reprovado: { label: 'Reprovado', badge: 'bg-[#F9E3E4] text-[#8B181D]' },
  gravado: { label: 'Gravado', badge: 'bg-sky-100 text-sky-900' },
  postado: { label: 'Postado', badge: 'bg-[#263D1A] text-[#FAF6EC]' },
};

const ANA_CATEGORIES = [
  'Furar Bolha (FCN)',
  'Olhar Rara & Cara',
  'Storytelling & A Cúpula',
  'Presente de Natal',
  'Carrossel',
  'Stories',
  'Outro',
];

const DIANDRA_CATEGORIES = [
  'Segredinhos Sujos',
  'Reels · Decifra',
  'Reels · Lo-Fi',
  'Carrossel',
  'YouTube',
  'Outro',
];

const NATALIA_CATEGORIES = [
  'Antropologia da Beleza',
  '4 Telas / Tela Verde',
  'Luxo Acessível & Consultório',
  'Quebra de Objeção & Ética',
  'Storytelling & Bastidores',
  'Carrossel',
  'Outro',
];

const ADS_CATEGORIES = ['Anúncio'];

export const ScriptsSection: React.FC<ScriptsSectionProps> = ({
  client,
  isAdmin,
  scripts,
  onRefresh,
  mode = 'scripts',
}) => {
  const isDiandra = client.slug === 'diandra-santos';
  const isNatalia = client.slug === 'natalia-palmero';
  const isAdsMode = mode === 'ads';

  const categoriesList = isAdsMode
    ? ADS_CATEGORIES
    : isDiandra
      ? DIANDRA_CATEGORIES
      : isNatalia
        ? NATALIA_CATEGORIES
        : ANA_CATEGORIES;

  const pendingItems = useMemo(
    () => scripts.filter((s) => s.status === 'aprovacao'),
    [scripts]
  );

  const [viewMode, setViewMode] = useState<'tinder' | 'list'>(
    isDiandra ? 'tinder' : 'list'
  );
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | ScriptStatus>('all');
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setViewMode(isDiandra ? 'tinder' : 'list');
    setFilterCat('all');
    setFilterStatus('all');
  }, [client.id, mode, isDiandra]);

  const [form, setForm] = useState({
    code: '',
    title: '',
    category: categoriesList[0],
    body_text: '',
    docs_url: '',
    design_url: '',
    status: 'aprovacao' as ScriptStatus,
  });

  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [noteSaved, setNoteSaved] = useState<Record<number, boolean>>({});

  const openNew = () => {
    setEditingId(null);
    setForm({
      code: isAdsMode
        ? `AD${scripts.length + 1}`
        : `R${String(scripts.length + 1).padStart(2, '0')}`,
      title: '',
      category: categoriesList[0],
      body_text: '',
      docs_url: '',
      design_url: '',
      status: 'aprovacao',
    });
    setShowForm(true);
  };

  const openEdit = (item: ScriptItem) => {
    setEditingId(item.id);
    setForm({
      code: item.code,
      title: item.title,
      category: item.category,
      body_text: item.body_text,
      docs_url: item.docs_url,
      design_url: item.design_url ?? '',
      status: item.status,
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);

    if (editingId) {
      await supabase
        .from('scripts')
        .update({
          code: form.code.trim(),
          title: form.title.trim(),
          category: isAdsMode ? 'Anúncio' : form.category,
          body_text: form.body_text,
          docs_url: form.docs_url.trim(),
          design_url: form.design_url.trim(),
          status: form.status,
        })
        .eq('id', editingId);
    } else {
      await supabase.from('scripts').insert({
        client_id: client.id,
        code: form.code.trim(),
        title: form.title.trim(),
        category: isAdsMode ? 'Anúncio' : form.category,
        body_text: form.body_text,
        docs_url: form.docs_url.trim(),
        design_url: form.design_url.trim(),
        status: form.status,
        sort_order: scripts.length + 1,
      });
    }

    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(isAdsMode ? 'Excluir este anúncio?' : 'Excluir este roteiro?')) return;
    await supabase.from('scripts').delete().eq('id', id);
    onRefresh();
  };

  const handleSaveClientNote = async (item: ScriptItem) => {
    const text = noteDrafts[item.id] ?? item.client_notes;
    const { error } = await supabase
      .from('scripts')
      .update({ client_notes: text })
      .eq('id', item.id);
    if (!error) {
      setNoteSaved((p) => ({ ...p, [item.id]: true }));
      setTimeout(() => setNoteSaved((p) => ({ ...p, [item.id]: false })), 2500);
      onRefresh();
    }
  };

  const handleSaveNoteDirect = async (id: number, note: string): Promise<boolean> => {
    const { error } = await supabase
      .from('scripts')
      .update({ client_notes: note })
      .eq('id', id);
    if (error) return false;
    setNoteDrafts((p) => ({ ...p, [id]: note }));
    setNoteSaved((p) => ({ ...p, [id]: true }));
    setTimeout(() => setNoteSaved((p) => ({ ...p, [id]: false })), 2000);
    onRefresh();
    return true;
  };

  const handleQuickDecision = async (
    id: number,
    decision: TinderDecision,
    note?: string
  ): Promise<boolean> => {
    setActionError(null);
    const nextStatus: ScriptStatus =
      decision === 'approve' ? 'aprovado' : decision === 'adjust' ? 'ajustar' : 'reprovado';

    const payload: Partial<ScriptItem> = { status: nextStatus };
    if (note !== undefined) {
      payload.client_notes = note;
    }

    const { error } = await supabase.from('scripts').update(payload).eq('id', id);
    if (error) {
      setActionError('Não foi possível salvar a decisão agora. Tente novamente.');
      return false;
    }
    onRefresh();
    return true;
  };

  const handleUndoDecision = async (card: TinderCardData): Promise<boolean> => {
    const { error } = await supabase
      .from('scripts')
      .update({ status: 'aprovacao' })
      .eq('id', card.id);
    if (error) return false;
    onRefresh();
    return true;
  };

  const tinderCards: TinderCardData[] = useMemo(
    () =>
      pendingItems.map((s) => ({
        id: s.id,
        code: s.code,
        title: s.title,
        badge: s.category,
        subBadge: STATUS_META[s.status]?.label,
        body: s.body_text,
        externalUrl: s.docs_url,
        externalLabel: 'Abrir aba no Google Docs',
        secondaryUrl: s.design_url || undefined,
        secondaryLabel: 'Abrir Design',
        existingNote: s.client_notes,
        currentStatus: s.status,
      })),
    [pendingItems]
  );

  const filtered = scripts.filter((s) => {
    const okCat = filterCat === 'all' || s.category === filterCat;
    const okStatus = filterStatus === 'all' || s.status === filterStatus;
    return okCat && okStatus;
  });

  const stats = useMemo(
    () => ({
      pending: scripts.filter((s) => s.status === 'aprovacao').length,
      approved: scripts.filter((s) => s.status === 'aprovado').length,
      adjust: scripts.filter((s) => s.status === 'ajustar').length,
      rejected: scripts.filter((s) => s.status === 'reprovado').length,
    }),
    [scripts]
  );

  return (
    <div className="space-y-6 max-w-[860px] mx-auto">
      <LaceCard compact className="px-5 py-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-hand text-xl text-[#4A6D38] leading-none">
              {isAdsMode ? 'Tráfego pago & hooks de conversão' : 'Copy bruta, hooks & decupagem'}
            </span>
            <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
              {isAdsMode ? 'Anúncios' : 'Roteiros'}
            </h1>
            <p className="text-xs text-[#55614A] mt-0.5">
              {isAdsMode
                ? `Espaço exclusivo de anúncios de ${client.project_name} para aprovar rápido ou abrir no Google Docs.`
                : `Reels, Carrosséis e YouTube de ${client.project_name} com aprovação rápida e link direto do Docs.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Toggle: Tinder vs List */}
            {scripts.length > 0 && (
              <div className="inline-flex rounded-xl bg-[#ECE6D5] p-1 border border-[#D4CBB6]">
                <button
                  type="button"
                  onClick={() => setViewMode('tinder')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    viewMode === 'tinder'
                      ? 'bg-[#9E1F24] text-[#FAF6EC] shadow-xs'
                      : 'text-[#3F4A36] hover:text-[#1E2817]'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  Modo Tinder
                  {stats.pending > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        viewMode === 'tinder'
                          ? 'bg-white/20 text-white'
                          : 'bg-[#9E1F24] text-white'
                      }`}
                    >
                      {stats.pending}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                      : 'text-[#3F4A36] hover:text-[#1E2817]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Lista ({scripts.length})
                </button>
              </div>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={openNew}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#C5F04A]" />
                {isAdsMode ? 'Novo anúncio' : 'Novo roteiro'}
              </button>
            )}
          </div>
        </div>

        {/* Direct Ads Doc shortcuts for Diandra */}
        {isAdsMode && isDiandra && (
          <div className="pt-2.5 border-t border-dashed border-[#D8CEB9] flex flex-wrap items-center gap-2">
            <a
              href="https://docs.google.com/document/d/1b6OIO8Of_0vSYxZpy_zovJEZkaz2cXIb68nabYaXrdc/edit"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold"
            >
              <Megaphone className="w-3.5 h-3.5 text-[#C5F04A]" />
              Abrir Google Doc completo de Anúncios
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://docs.google.com/document/d/1-hHfRrR58JemL9cQhuk-U1GNK-I98tv_VJ2gK0VTeWs/edit?tab=t.0"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECEFD9] hover:bg-[#DEE5C2] text-[#263D1A] text-xs font-semibold"
            >
              Referência de parágrafos (Ads 9/11)
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </LaceCard>

      {actionError && (
        <div className="rounded-xl bg-[#FCE7E8] border border-[#D47A7E] px-4 py-2.5 text-xs text-[#8B181D] font-medium">
          {actionError}
        </div>
      )}

      {isAdmin && showForm && (
        <LaceCard accent="clip" className="p-5 sm:p-6">
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#263D1A]">
                {editingId
                  ? isAdsMode
                    ? 'Editar anúncio'
                    : 'Editar roteiro'
                  : isAdsMode
                    ? 'Novo anúncio'
                    : 'Novo roteiro'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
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
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder={isAdsMode ? 'AD1' : 'R01'}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm font-mono"
                />
              </div>
              <div className="sm:col-span-9">
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Título simples e direto"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">
                  Categoria / Formato
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                >
                  {categoriesList.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ScriptStatus })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                >
                  {Object.entries(STATUS_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">
                  Link direto da aba no Google Docs
                </label>
                <input
                  type="url"
                  value={form.docs_url}
                  onChange={(e) => setForm({ ...form, docs_url: e.target.value })}
                  placeholder="https://docs.google.com/document/d/..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">
                  Link do Design pronto (Figma / Canva / Drive)
                </label>
                <input
                  type="url"
                  value={form.design_url}
                  onChange={(e) => setForm({ ...form, design_url: e.target.value })}
                  placeholder="https://www.figma.com/... ou Drive dos slides"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">
                Texto / Hooks / Instruções
              </label>
              <textarea
                rows={6}
                value={form.body_text}
                onChange={(e) => setForm({ ...form, body_text: e.target.value })}
                placeholder="Cole o roteiro, os hooks ou as instruções de gravação..."
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-sm leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-3.5 py-2 rounded-xl text-xs text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                {saving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </LaceCard>
      )}

      {/* TINDER MODE */}
      {viewMode === 'tinder' && scripts.length > 0 ? (
        <TinderReviewDeck
          items={tinderCards}
          emptyTitle={isAdsMode ? 'Todos os anúncios revisados!' : 'Todos os roteiros revisados!'}
          emptySubtitle="Você já decidiu sobre todos os itens pendentes desta fila. Tudo ficou salvo na nuvem para a Lorena."
          approveLabel="Aprovar"
          adjustLabel="Ajustar"
          rejectLabel="Reprovar"
          showAdjustButton
          enableLineComments
          onDecide={(card, decision, note) => handleQuickDecision(card.id, decision, note)}
          onSaveNote={(card, note) => handleSaveNoteDirect(card.id, note)}
          onUndo={handleUndoDecision}
          onSwitchToList={() => setViewMode('list')}
        />
      ) : (
        <>
          {/* Filter bar in List mode */}
          {scripts.length > 0 && (
            <div className="space-y-2">
              {!isAdsMode && (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilterCat('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer shadow-xs ${
                      filterCat === 'all'
                        ? 'bg-[#263D1A] text-[#FAF6EC]'
                        : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
                    }`}
                  >
                    Todos ({scripts.length})
                  </button>
                  {Array.from(new Set(scripts.map((s) => s.category))).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilterCat(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer shadow-xs ${
                        filterCat === cat
                          ? 'bg-[#263D1A] text-[#FAF6EC]'
                          : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', `Todos os status (${scripts.length})`],
                    ['aprovacao', `Para aprovação (${stats.pending})`],
                    ['aprovado', `Aprovados (${stats.approved})`],
                    ['ajustar', `Para ajustar (${stats.adjust})`],
                    ['reprovado', `Reprovados (${stats.rejected})`],
                  ] as const
                ).map(([stKey, label]) => (
                  <button
                    key={stKey}
                    type="button"
                    onClick={() => setFilterStatus(stKey)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                      filterStatus === stKey
                        ? 'bg-[#1F3115] text-[#C5F04A]'
                        : 'bg-white/75 border border-[#D5CBB5] text-[#4E5A45]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {filtered.length === 0 ? (
            <LaceCard compact className="p-10 text-center space-y-2.5 max-w-lg mx-auto">
              <div className="w-11 h-11 rounded-2xl bg-[#E6EAD2] flex items-center justify-center mx-auto">
                {isAdsMode ? (
                  <Megaphone className="w-5 h-5 text-[#4A6D38]" />
                ) : (
                  <FileText className="w-5 h-5 text-[#4A6D38]" />
                )}
              </div>
              <h3 className="font-editorial text-2xl text-[#263D1A]">
                {scripts.length === 0
                  ? isAdsMode
                    ? 'Os anúncios vão aparecer aqui'
                    : 'Os roteiros vão aparecer aqui'
                  : 'Nenhum item com esse filtro'}
              </h3>
              <p className="text-xs text-[#55614A] leading-relaxed">
                {scripts.length === 0
                  ? 'Cada roteiro entra aqui com título, texto completo, aprovação rápida e link direto do Google Docs.'
                  : 'Limpe os filtros acima para ver todos os itens.'}
              </p>
              {isAdmin && scripts.length === 0 && (
                <button
                  type="button"
                  onClick={openNew}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C5F04A]" />
                  {isAdsMode ? 'Criar primeiro anúncio' : 'Criar primeiro roteiro'}
                </button>
              )}
            </LaceCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              {filtered.map((item, idx) => {
                const st = STATUS_META[item.status] || STATUS_META.em_producao;
                const currentNote = noteDrafts[item.id] ?? item.client_notes ?? '';
                const isOddLast = filtered.length % 2 === 1 && idx === filtered.length - 1;

                return (
                  <LaceCard
                    key={item.id}
                    compact
                    className={`p-4 sm:p-5 flex flex-col justify-between gap-4 ${
                      isOddLast ? 'md:col-span-2 md:w-[calc(50%-0.625rem)] md:mx-auto w-full' : ''
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.code && (
                            <span className="px-2 py-0.5 rounded bg-[#263D1A] text-[#FAF6EC] font-typewriter text-[11px] font-bold">
                              {item.code}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${st.badge}`}
                          >
                            {st.label}
                          </span>
                        </div>

                        {isAdmin && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="p-1.5 rounded-lg text-[#4A6D38] hover:bg-[#ECE5D4] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div>
                        <p className="font-typewriter text-[10.5px] text-[#69745E] uppercase">
                          {item.category}
                        </p>
                        <h3 className="font-editorial text-xl text-[#1E2817] leading-snug mt-0.5">
                          {item.title}
                        </h3>
                      </div>

                      {item.body_text && (
                        <div className="p-3.5 rounded-xl bg-white/95 border border-[#DED5C2] max-h-72 overflow-y-auto">
                          <FormattedScriptDoc
                            bodyText={item.body_text}
                            clientNotes={currentNote}
                            enableLineComments
                            compact
                            onNotesChange={(next) =>
                              setNoteDrafts((p) => ({ ...p, [item.id]: next }))
                            }
                            onSaveNotes={(next) => {
                              void handleSaveNoteDirect(item.id, next);
                            }}
                          />
                        </div>
                      )}

                      {/* Quick Approve / Adjust / Reject buttons directly on list cards */}
                      <div className="grid grid-cols-3 gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleQuickDecision(item.id, 'approve')}
                          className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
                            item.status === 'aprovado'
                              ? 'bg-[#263D1A] text-[#C5F04A] border-[#263D1A]'
                              : 'bg-[#EEF4DC] hover:bg-[#DFEBBF] text-[#1D3014] border-[#C5D69E]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          Aprovar
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleQuickDecision(item.id, 'adjust')}
                          className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
                            item.status === 'ajustar'
                              ? 'bg-amber-600 text-white border-amber-600'
                              : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200'
                          }`}
                        >
                          <Pencil className="w-3 h-3" />
                          Ajustar
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleQuickDecision(item.id, 'reject')}
                          className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
                            item.status === 'reprovado'
                              ? 'bg-[#9E1F24] text-white border-[#9E1F24]'
                              : 'bg-[#FCE7E8] hover:bg-[#F7D3D5] text-[#8B181D] border-[#E6B3B6]'
                          }`}
                        >
                          <X className="w-3.5 h-3.5" />
                          Reprovar
                        </button>
                      </div>

                      {(item.docs_url || item.design_url) && (
                        <div className="flex flex-wrap gap-2">
                          {item.docs_url && (
                            <a
                              href={item.docs_url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold transition-colors"
                            >
                              Abrir no Docs
                              <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
                            </a>
                          )}
                          {item.design_url && (
                            <a
                              href={item.design_url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9E1F24] hover:bg-[#82171B] text-[#FAF6EC] text-xs font-semibold transition-colors"
                            >
                              Abrir Design
                              <ExternalLink className="w-3.5 h-3.5 text-[#F8D08B]" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Client Notes */}
                    <div className="pt-3 border-t border-dashed border-[#D8CEB9]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[11px] font-semibold text-[#55614A] inline-flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-[#799349]" />
                          Comentários de {client.name}
                        </label>
                        {noteSaved[item.id] && (
                          <span className="text-[10.5px] text-[#4A6D38] inline-flex items-center gap-1 font-typewriter">
                            <Cloud className="w-3 h-3" />
                            Salvo
                          </span>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <textarea
                          rows={2}
                          value={currentNote}
                          onChange={(e) =>
                            setNoteDrafts((p) => ({ ...p, [item.id]: e.target.value }))
                          }
                          onBlur={() => {
                            if (
                              noteDrafts[item.id] !== undefined &&
                              noteDrafts[item.id] !== item.client_notes
                            ) {
                              void handleSaveClientNote(item);
                            }
                          }}
                          placeholder="Comentários por linha aparecem aqui automaticamente, ou escreva uma observação geral..."
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#D4CBB6] text-xs text-[#1E2817] focus:outline-none focus:border-[#4A6D38]"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => void handleSaveClientNote(item)}
                            className="px-3 py-1 rounded-lg bg-[#E6EAD2] hover:bg-[#D8DFBC] text-[#263D1A] text-[11px] font-semibold cursor-pointer"
                          >
                            Salvar observação
                          </button>
                        </div>
                      </div>
                    </div>
                  </LaceCard>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
