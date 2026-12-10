import React, { useMemo, useState } from 'react';
import {
  Check,
  Plus,
  Trash2,
  Calendar,
  Clock,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  MessageCircle,
  ArrowRight,
  X,
  Lock,
} from 'lucide-react';
import type {
  ChecklistItem,
  ChecklistPriority,
  Client,
  ScriptItem,
} from '../types';
import { supabase } from '../lib/supabase';
import { StitchedPatchCard } from './StationeryUI';

interface ChecklistSectionProps {
  client: Client;
  isAdmin: boolean;
  items: ChecklistItem[];
  scripts: ScriptItem[];
  onRefresh: () => void;
}

const SOURCE_GROUPS = [
  'Grupo VIDI',
  'Grupo AMP',
  'Contrato Semanal',
  'Reunião 27/11',
];

const DELIVERABLE_TYPES = [
  'Anúncio',
  'Reels',
  'Carrossel',
  'YouTube',
  'Operação',
  'Geral',
];

const PRIORITY_META: Record<
  ChecklistPriority,
  { label: string; badgeClass: string; order: number }
> = {
  urgente: {
    label: 'Agora',
    badgeClass: 'bg-[#9E1F24] text-[#FAF6EC]',
    order: 0,
  },
  alta: {
    label: 'Esta semana',
    badgeClass: 'bg-[#F3E298] text-[#4A3B00]',
    order: 1,
  },
  normal: {
    label: 'Programado',
    badgeClass: 'bg-[#E6EAD2] text-[#263D1A]',
    order: 2,
  },
};

export const ChecklistSection: React.FC<ChecklistSectionProps> = ({
  client,
  isAdmin,
  items,
  scripts,
  onRefresh,
}) => {
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [exitingIds, setExitingIds] = useState<number[]>([]);
  const [showCompleted, setShowCompleted] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    details: '',
    source_group: 'Grupo VIDI',
    requested_by: 'Diandra',
    deliverable_type: 'Reels',
    due_label: '05/12',
    week_label: 'Semana de 04/12',
    priority: 'alta' as ChecklistPriority,
  });

  const openItems = useMemo(() => {
    return items
      .filter((i) => !i.is_done)
      .sort((a, b) => {
        const pa = PRIORITY_META[a.priority]?.order ?? 2;
        const pb = PRIORITY_META[b.priority]?.order ?? 2;
        if (pa !== pb) return pa - pb;
        return a.sort_order - b.sort_order || a.id - b.id;
      });
  }, [items]);

  const completedItems = useMemo(
    () => items.filter((i) => i.is_done),
    [items]
  );

  const filteredOpen = useMemo(() => {
    if (groupFilter === 'all') return openItems;
    if (groupFilter === 'semana') {
      return openItems.filter(
        (i) =>
          i.week_label.toLowerCase().includes('04/12') ||
          i.priority === 'urgente' ||
          i.priority === 'alta'
      );
    }
    return openItems.filter((i) => i.source_group === groupFilter);
  }, [openItems, groupFilter]);

  const nextAction = openItems[0] ?? null;

  // Weekly scorecard grounded in Diandra / VIDI cadence (Week of Dec 4, 2026)
  const weeklyScorecard = useMemo(() => {
    const adsReady = scripts.filter((s) => s.category === 'Anúncio').length;
    const adsOpenTasks = openItems.filter((i) => i.deliverable_type === 'Anúncio').length;

    const reelsReady = scripts.filter(
      (s) => s.category === 'Reels' || s.category === 'Segredinhos Sujos'
    ).length;
    const reelsOpenTasks = openItems.filter((i) => i.deliverable_type === 'Reels').length;

    const carouselsReady = scripts.filter((s) => s.category === 'Carrossel').length;
    const carouselsOpenTasks = openItems.filter(
      (i) => i.deliverable_type === 'Carrossel'
    ).length;

    const ytReady = scripts.filter((s) => s.category === 'YouTube').length;
    const ytOpenTasks = openItems.filter((i) => i.deliverable_type === 'YouTube').length;

    return [
      {
        label: 'Anúncios (Braz / PDA)',
        target: '1 remessa / semana',
        statusText:
          adsOpenTasks > 0
            ? `${adsOpenTasks} pedido(s) em aberto`
            : `${adsReady} prontos no QG`,
        accent: '#9E1F24',
        openCount: adsOpenTasks,
      },
      {
        label: 'Reels (80% Segredinhos)',
        target: '3 a 4 por semana',
        statusText:
          reelsOpenTasks > 0
            ? `${reelsOpenTasks} pedido(s) na fila`
            : `${reelsReady} prontos no QG`,
        accent: '#26461D',
        openCount: reelsOpenTasks,
      },
      {
        label: 'Carrosséis',
        target: '1 por semana',
        statusText:
          carouselsOpenTasks > 0
            ? `${carouselsOpenTasks} ajuste(s) aberto(s)`
            : `${carouselsReady} no QG`,
        accent: '#6F8E3E',
        openCount: carouselsOpenTasks,
      },
      {
        label: 'YouTube (15 a 20 min)',
        target: '4 por mês (1 / sem)',
        statusText:
          ytOpenTasks > 0
            ? `${ytOpenTasks} pendente(s)`
            : `${ytReady} no QG`,
        accent: '#4A6D38',
        openCount: ytOpenTasks,
      },
    ];
  }, [scripts, openItems]);

  const handleToggleDone = async (item: ChecklistItem, nextDone: boolean) => {
    if (nextDone) {
      setExitingIds((prev) => [...prev, item.id]);
      await new Promise((r) => setTimeout(r, 230));
    }

    await supabase
      .from('checklist_items')
      .update({
        is_done: nextDone,
        completed_at: nextDone ? new Date().toISOString() : null,
      })
      .eq('id', item.id);

    setExitingIds((prev) => prev.filter((id) => id !== item.id));
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Apagar este item do checklist?')) return;
    await supabase.from('checklist_items').delete().eq('id', id);
    onRefresh();
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    await supabase.from('checklist_items').insert({
      client_id: client.id,
      title: form.title.trim(),
      details: form.details.trim(),
      source_group: form.source_group,
      requested_by: form.requested_by.trim(),
      deliverable_type: form.deliverable_type,
      due_label: form.due_label.trim(),
      week_label: form.week_label.trim(),
      priority: form.priority,
      is_done: false,
      sort_order: items.length + 1,
    });
    setSaving(false);
    setForm({
      title: '',
      details: '',
      source_group: 'Grupo VIDI',
      requested_by: 'Diandra',
      deliverable_type: 'Reels',
      due_label: '',
      week_label: 'Semana de 04/12',
      priority: 'alta',
    });
    setShowAddForm(false);
    onRefresh();
  };

  return (
    <div className="space-y-6 max-w-[860px] mx-auto">
      {/* Main Photographed Embroidered Square Patch (NOT lace!) */}
      <StitchedPatchCard className="p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-[#CBBFA4] pb-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-hand text-xl text-[#4A6D38] leading-none">
                Semana atual · Dezembro de 2026
              </span>
              {isAdmin && client.slug === 'diandra-santos' && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#263D1A] text-[#C5F04A]">
                  <Lock className="w-3 h-3" />
                  Só você vê (oculto para Diandra e Silvestro)
                </span>
              )}
            </div>
            <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight mt-0.5">
              Entregas da semana
            </h1>
            <p className="text-xs text-[#505B47] mt-1 max-w-xl leading-relaxed">
              Pedidos do Grupo VIDI (Diandra e Braz), do Grupo AMP e entregas combinadas da semana, com prazo claro. Ao marcar um item, ele sai da fila.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAddForm((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#C5F04A]" />
              Novo pedido
            </button>
          )}
        </div>

        {/* Highlight: What is the VERY NEXT thing to do right now */}
        {nextAction && (
          <div className="rounded-xl bg-[#263D1A] text-[#FAF6EC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 font-typewriter text-[10px] uppercase tracking-widest text-[#C5F04A] font-bold">
                  <Sparkles className="w-3 h-3" />
                  Próxima coisa para fazer agora
                </span>
                {nextAction.due_label && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#9E1F24] text-white text-[10.5px] font-bold">
                    <Clock className="w-3 h-3" />
                    Prazo: {nextAction.due_label}
                  </span>
                )}
              </div>
              <p className="font-editorial text-lg sm:text-xl leading-snug text-white">
                {nextAction.title}
              </p>
              {nextAction.details && (
                <p className="text-xs text-[#D5DFC4] leading-relaxed">
                  {nextAction.details}
                </p>
              )}
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => void handleToggleDone(nextAction, true)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C5F04A] hover:bg-[#b7e23c] text-[#1A2C12] text-xs font-bold cursor-pointer shrink-0"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                Marcar como feito
              </button>
            )}
          </div>
        )}

        {/* Weekly Deliverable Quotas Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {weeklyScorecard.map((card) => (
            <div
              key={card.label}
              className="rounded-xl bg-white/80 border border-[#D8CEB9] p-3 space-y-1"
              style={{ borderTopWidth: '3px', borderTopColor: card.accent }}
            >
              <p className="text-[11px] font-bold text-[#1E2817] leading-snug">
                {card.label}
              </p>
              <p className="font-typewriter text-[10.5px] text-[#5C6752]">
                Meta: {card.target}
              </p>
              <p
                className="text-xs font-semibold pt-0.5"
                style={{ color: card.openCount > 0 ? '#9E1F24' : '#355A24' }}
              >
                {card.statusText}
              </p>
            </div>
          ))}
        </div>

        {/* Admin Add Form */}
        {isAdmin && showAddForm && (
          <form
            onSubmit={handleAdd}
            className="rounded-xl bg-white/95 border border-[#CBBFA4] p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#263D1A]">
                Adicionar pedido do WhatsApp ou entrega semanal
              </p>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="p-1 text-[#55614A] hover:bg-[#ECE5D4] rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="O que precisa entregar ou ajustar *"
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#FBF8F1] border border-[#D4CBB6] text-xs text-[#1E2817]"
              />
              <textarea
                rows={2}
                value={form.details}
                onChange={(e) => setForm({ ...form, details: e.target.value })}
                placeholder="Detalhes, contexto ou link mencionado no grupo..."
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#FBF8F1] border border-[#D4CBB6] text-xs text-[#1E2817]"
              />
              <select
                value={form.source_group}
                onChange={(e) => setForm({ ...form, source_group: e.target.value })}
                className="px-3 py-2 rounded-lg bg-[#FBF8F1] border border-[#D4CBB6] text-xs"
              >
                {SOURCE_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <select
                value={form.deliverable_type}
                onChange={(e) => setForm({ ...form, deliverable_type: e.target.value })}
                className="px-3 py-2 rounded-lg bg-[#FBF8F1] border border-[#D4CBB6] text-xs"
              >
                {DELIVERABLE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={form.requested_by}
                onChange={(e) => setForm({ ...form, requested_by: e.target.value })}
                placeholder="Quem pediu (ex: Diandra, Braz, Jaque)"
                className="px-3 py-2 rounded-lg bg-[#FBF8F1] border border-[#D4CBB6] text-xs"
              />
              <input
                type="text"
                value={form.due_label}
                onChange={(e) => setForm({ ...form, due_label: e.target.value })}
                placeholder="Prazo combinado (ex: 06/12 ou Sexta)"
                className="px-3 py-2 rounded-lg bg-[#FBF8F1] border border-[#D4CBB6] text-xs"
              />
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as ChecklistPriority })
                }
                className="px-3 py-2 rounded-lg bg-[#FBF8F1] border border-[#D4CBB6] text-xs"
              >
                <option value="urgente">Prioridade: Agora</option>
                <option value="alta">Prioridade: Esta semana</option>
                <option value="normal">Prioridade: Programado</option>
              </select>
              <input
                type="text"
                value={form.week_label}
                onChange={(e) => setForm({ ...form, week_label: e.target.value })}
                placeholder="Semana (ex: Semana de 04/12)"
                className="px-3 py-2 rounded-lg bg-[#FBF8F1] border border-[#D4CBB6] text-xs"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                {saving ? 'Salvando...' : 'Colocar no checklist'}
              </button>
            </div>
          </form>
        )}

        {/* Source Group Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: `Todos em aberto (${openItems.length})` },
            { id: 'semana', label: 'Semana de 04/12' },
            { id: 'Grupo VIDI', label: 'Grupo VIDI' },
            { id: 'Grupo AMP', label: 'Grupo AMP' },
            { id: 'Contrato Semanal', label: 'Contrato Semanal' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setGroupFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                groupFilter === tab.id
                  ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                  : 'bg-white/80 border border-[#D5CBB5] text-[#394531] hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Checklist Items (Checking an item smoothly removes it from the list!) */}
        {filteredOpen.length === 0 ? (
          <div className="rounded-xl bg-white/75 border border-dashed border-[#CBBFA4] p-7 text-center space-y-1.5">
            <p className="font-editorial text-xl text-[#263D1A]">
              Tudo zerado por aqui!
            </p>
            <p className="text-xs text-[#55614A]">
              Nenhum pedido pendente neste filtro.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredOpen.map((item) => {
              const isExiting = exitingIds.includes(item.id);
              const prio = PRIORITY_META[item.priority] || PRIORITY_META.normal;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl bg-white/90 border border-[#DCD2BC] p-3.5 flex items-start gap-3 transition-all duration-200 ${
                    isExiting ? 'opacity-0 -translate-x-3 scale-[0.98]' : 'opacity-100'
                  }`}
                >
                  <button
                    type="button"
                    disabled={!isAdmin}
                    onClick={() => void handleToggleDone(item, true)}
                    title={isAdmin ? 'Marcar como concluído (sai da lista)' : 'Apenas Lorena marca como feito'}
                    className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isExiting
                        ? 'bg-[#22C55E] border-[#22C55E] text-white'
                        : isAdmin
                          ? 'border-[#799349] hover:bg-[#EEF4DC] cursor-pointer'
                          : 'border-[#C9C1AD] cursor-default'
                    }`}
                  >
                    {isExiting && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${prio.badgeClass}`}
                      >
                        {prio.label}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F1ECE0] text-[#3F4A36] text-[10px] font-semibold">
                        <MessageCircle className="w-2.5 h-2.5 text-[#4A6D38]" />
                        {item.source_group}
                        {item.requested_by ? ` · ${item.requested_by}` : ''}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#E6EAD2] text-[#263D1A] text-[10px] font-semibold">
                        {item.deliverable_type}
                      </span>
                      {item.due_label && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF2D6] border border-[#E4C97A] text-[#5C4600] text-[10px] font-bold">
                          <Calendar className="w-2.5 h-2.5" />
                          Prazo: {item.due_label}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-semibold text-[#1E2817] leading-snug">
                      {item.title}
                    </p>
                    {item.details && (
                      <p className="text-xs text-[#4F5B46] leading-relaxed whitespace-pre-line">
                        {item.details}
                      </p>
                    )}
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => void handleDelete(item.id)}
                      className="p-1.5 rounded-lg text-[#8A9481] hover:text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                      title="Remover"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Collapsible Completed History */}
        {completedItems.length > 0 && (
          <div className="pt-2 border-t border-dashed border-[#CBBFA4]">
            <button
              type="button"
              onClick={() => setShowCompleted((p) => !p)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#55614A] hover:text-[#1E2817] cursor-pointer"
            >
              {showCompleted ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
              Concluídas e saídas da fila ({completedItems.length})
            </button>

            {showCompleted && (
              <div className="mt-2.5 space-y-1.5">
                {completedItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg bg-white/55 border border-[#E2D9C4] px-3 py-2 flex items-center justify-between gap-2 text-xs text-[#6C7762]"
                  >
                    <span className="line-through truncate">
                      {item.title} ({item.source_group})
                    </span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => void handleToggleDone(item, false)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A6D38] hover:underline cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Voltar para fila
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </StitchedPatchCard>
    </div>
  );
};

/** Compact embroidered square-patch checklist corner embedded right on Diandra's Home */
export const HomeChecklistCorner: React.FC<{
  items: ChecklistItem[];
  isAdmin: boolean;
  onRefresh: () => void;
  onOpenFullChecklist: () => void;
}> = ({ items, isAdmin, onRefresh, onOpenFullChecklist }) => {
  const [exitingIds, setExitingIds] = useState<number[]>([]);

  const openItems = useMemo(
    () =>
      items
        .filter((i) => !i.is_done)
        .sort((a, b) => {
          const pa = PRIORITY_META[a.priority]?.order ?? 2;
          const pb = PRIORITY_META[b.priority]?.order ?? 2;
          if (pa !== pb) return pa - pb;
          return a.sort_order - b.sort_order || a.id - b.id;
        }),
    [items]
  );

  const handleCheck = async (item: ChecklistItem) => {
    if (!isAdmin) return;
    setExitingIds((p) => [...p, item.id]);
    await new Promise((r) => setTimeout(r, 230));
    await supabase
      .from('checklist_items')
      .update({ is_done: true, completed_at: new Date().toISOString() })
      .eq('id', item.id);
    setExitingIds((p) => p.filter((id) => id !== item.id));
    onRefresh();
  };

  return (
    <StitchedPatchCard className="p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#CBBFA4] pb-2.5">
        <div>
          <span className="font-hand text-lg text-[#4A6D38] leading-none">
            Semana de 04/12
          </span>
          <h2 className="font-editorial text-2xl text-[#1E2817] leading-tight">
            Entregas da semana
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenFullChecklist}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
        >
          Ver plano da semana ({openItems.length})
          <ArrowRight className="w-3.5 h-3.5 text-[#C5F04A]" />
        </button>
      </div>

      {openItems.length === 0 ? (
        <p className="text-xs text-[#55614A] py-2">
          Tudo em dia! Nenhum pedido em aberto no momento.
        </p>
      ) : (
        <div className="space-y-2">
          {openItems.slice(0, 5).map((item) => {
            const isExiting = exitingIds.includes(item.id);
            const prio = PRIORITY_META[item.priority] || PRIORITY_META.normal;
            return (
              <div
                key={item.id}
                className={`rounded-lg bg-white border border-[#D4C9B1] px-3.5 py-2.5 flex items-start gap-2.5 shadow-2xs transition-all duration-200 ${
                  isExiting ? 'opacity-0 -translate-x-2' : 'opacity-100'
                }`}
              >
                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => void handleCheck(item)}
                  title={isAdmin ? 'Marcar como feito (sai da lista)' : undefined}
                  className={`mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isExiting
                      ? 'bg-[#22C55E] border-[#22C55E] text-white'
                      : isAdmin
                        ? 'border-[#799349] hover:bg-[#EEF4DC] cursor-pointer'
                        : 'border-[#C9C1AD] cursor-default'
                  }`}
                >
                  {isExiting && <Check className="w-3 h-3 stroke-[3]" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                    <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold ${prio.badgeClass}`}>
                      {prio.label}
                    </span>
                    <span className="text-[10px] font-semibold text-[#55614A]">
                      {item.source_group}
                    </span>
                    {item.due_label && (
                      <span className="text-[10px] font-bold text-[#6E5300] bg-[#FAF2D6] px-1.5 py-0.5 rounded">
                        Prazo: {item.due_label}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-[#1E2817] leading-snug">
                    {item.title}
                  </p>
                </div>
              </div>
            );
          })}
          {openItems.length > 5 && (
            <button
              type="button"
              onClick={onOpenFullChecklist}
              className="text-xs font-semibold text-[#355A24] hover:underline cursor-pointer pt-1"
            >
              + Ver mais {openItems.length - 5} itens no checklist completo
            </button>
          )}
        </div>
      )}
    </StitchedPatchCard>
  );
};
