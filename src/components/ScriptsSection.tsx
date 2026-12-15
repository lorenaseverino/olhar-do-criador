import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  LayoutGrid,
  Megaphone,
  Video,
  CheckCircle2,
  Clapperboard,
} from 'lucide-react';
import type { Client, NotificationEventType, ScriptItem, ScriptStatus } from '../types';
import { supabase } from '../lib/supabase';
import {
  parseClientNotes,
  stripCheckedMetaFromNotes,
  mergeVisibleNotesWithChecked,
} from '../lib/lineComments';
import { LaceCard } from './StationeryUI';
import { FormattedScriptDoc } from './FormattedScriptDoc';
import { TinderMonsteraBadge } from './BrandMarks';
import {
  TinderReviewDeck,
  type TinderCardData,
  type TinderDecision,
} from './TinderReviewDeck';

export type ScriptsViewTab = 'tinder' | 'record' | 'list';

interface ScriptsSectionProps {
  client: Client;
  isAdmin: boolean;
  scripts: ScriptItem[];
  onRefresh: () => void;
  mode?: 'scripts' | 'carousels' | 'youtube' | 'ads';
  initialTab?: ScriptsViewTab;
  focusScriptId?: number | null;
  currentAuthorName?: string;
}

const STATUS_META: Record<ScriptStatus, { label: string; badge: string }> = {
  ideia: { label: 'Pausado / Ideia', badge: 'bg-[#E6EAD2] text-[#39532A]' },
  em_producao: { label: 'Em produção', badge: 'bg-amber-100 text-amber-900' },
  aprovacao: { label: 'Para aprovar', badge: 'bg-[#F3E298] text-[#4A3B00]' },
  aprovado: { label: 'Para gravar', badge: 'bg-[#C8DF8A] text-[#1D3014]' },
  ajustar: { label: 'Pedir ajuste', badge: 'bg-orange-100 text-orange-900' },
  reprovado: { label: 'Reprovado', badge: 'bg-[#F9E3E4] text-[#8B181D]' },
  gravado: { label: 'Gravado', badge: 'bg-sky-100 text-sky-900' },
  postado: { label: 'Postado', badge: 'bg-[#263D1A] text-[#FAF6EC]' },
};

const ANA_CATEGORIES = [
  'Novela Familiar',
  'Furar Bolha & Repertório',
  'Lente Rara & Cara',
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
const CAROUSEL_CATEGORIES = ['Carrossel'];
const YOUTUBE_CATEGORIES = ['YouTube'];

function extractRecordingCue(bodyText: string): string {
  if (!bodyText) return '';
  const lines = bodyText.split('\n').map((l) => l.trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    const clean = lines[i].replace(/[*#|`]/g, '').trim();
    const low = clean.toLowerCase();
    if (
      low.startsWith('instruções de gravação:') ||
      low.startsWith('instrucoes de gravacao:') ||
      low.startsWith('formato:')
    ) {
      return clean;
    }
    if (low === 'instruções especialista' || low === 'instrucoes especialista') {
      for (let j = i + 1; j < Math.min(i + 4, lines.length); j++) {
        const nextClean = lines[j].replace(/[*#|`]/g, '').trim();
        if (nextClean && !/^[-:|]+$/.test(nextClean)) {
          return nextClean;
        }
      }
    }
  }
  return '';
}

export const ScriptsSection: React.FC<ScriptsSectionProps> = ({
  client,
  isAdmin,
  scripts,
  onRefresh,
  mode = 'scripts',
  initialTab,
  focusScriptId = null,
  currentAuthorName = '',
}) => {
  const isDiandra = client.slug === 'diandra-santos';
  const isNatalia = client.slug === 'natalia-palmero';
  const isAna = client.slug === 'ana-eliza';
  const isAdsMode = mode === 'ads';
  const isCarouselsMode = mode === 'carousels';
  const isYoutubeMode = mode === 'youtube';
  const isSingleCategoryMode = isAdsMode || isCarouselsMode || isYoutubeMode;
  const authorLabel = currentAuthorName || (isAdmin ? 'Lorena Severino' : client.name);

  const categoriesList = isAdsMode
    ? ADS_CATEGORIES
    : isCarouselsMode
      ? CAROUSEL_CATEGORIES
      : isYoutubeMode
        ? YOUTUBE_CATEGORIES
        : isDiandra
          ? DIANDRA_CATEGORIES
          : isNatalia
            ? NATALIA_CATEGORIES
            : ANA_CATEGORIES;

  const pendingItems = useMemo(
    () => scripts.filter((s) => s.status === 'aprovacao'),
    [scripts]
  );

  const toRecordItems = useMemo(
    () => scripts.filter((s) => s.status === 'aprovado'),
    [scripts]
  );

  const resolveAnaSmartTab = (): ScriptsViewTab => {
    if (pendingItems.length > 0) return 'tinder';
    if (toRecordItems.length > 0) return 'record';
    return 'list';
  };

  const defaultTab: ScriptsViewTab =
    initialTab ?? (isDiandra ? 'tinder' : isAna ? resolveAnaSmartTab() : 'list');

  const [viewMode, setViewMode] = useState<ScriptsViewTab>(defaultTab);
  const autoPickedAnaRef = useRef(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | ScriptStatus>('all');
  const [recordCatFilter, setRecordCatFilter] = useState('all');
  const [actionError, setActionError] = useState<string | null>(null);
  const [recordingBusyId, setRecordingBusyId] = useState<number | null>(null);

  useEffect(() => {
    autoPickedAnaRef.current = false;
    setViewMode(initialTab ?? (isDiandra ? 'tinder' : isAna ? resolveAnaSmartTab() : 'list'));
    setFilterCat('all');
    setFilterStatus('all');
    setRecordCatFilter('all');
  }, [client.id, mode, isDiandra, isAna, initialTab]);

  useEffect(() => {
    if (!isAna || initialTab || autoPickedAnaRef.current || scripts.length === 0) return;
    autoPickedAnaRef.current = true;
    setViewMode(resolveAnaSmartTab());
  }, [isAna, initialTab, scripts.length, pendingItems.length, toRecordItems.length]);

  useEffect(() => {
    if (!focusScriptId) return;
    const found = scripts.find((s) => s.id === focusScriptId);
    if (!found) return;
    if (found.status === 'aprovado') {
      setViewMode('record');
    } else {
      setViewMode('list');
      setFilterCat('all');
      setFilterStatus('all');
    }
    setTimeout(() => {
      const el = document.getElementById(`script-card-${focusScriptId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  }, [focusScriptId, scripts]);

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

  const logOlharNotification = async (
    item: ScriptItem,
    eventType: NotificationEventType,
    message: string,
    quotedText = ''
  ) => {
    if (!message.trim()) return;
    await supabase.from('notifications').insert({
      client_id: client.id,
      script_id: item.id,
      script_code: item.code || '',
      script_title: item.title || '',
      docs_url: item.docs_url || '',
      docs_tab_id: item.docs_tab_id || '',
      source: 'olhar_do_criador',
      event_type: eventType,
      author_name: authorLabel,
      quote_text: quotedText.slice(0, 240),
      message: message.trim(),
      synced_to_docs: false,
      is_read: false,
    });
  };

  const logDiffComments = async (item: ScriptItem, previousRaw: string, nextRaw: string) => {
    const prevParsed = parseClientNotes(previousRaw);
    const nextParsed = parseClientNotes(nextRaw);

    for (const [lineKey, entry] of Object.entries(nextParsed.lineComments)) {
      const oldEntry = prevParsed.lineComments[lineKey];
      if (!oldEntry || oldEntry.comment !== entry.comment) {
        await logOlharNotification(item, 'comentario', entry.comment, entry.snippet);
      }
    }

    if (
      nextParsed.generalNote.trim() &&
      nextParsed.generalNote.trim() !== prevParsed.generalNote.trim()
    ) {
      await logOlharNotification(item, 'comentario', nextParsed.generalNote.trim(), '');
    }
  };

  const openNew = () => {
    setEditingId(null);
    setForm({
      code: isAdsMode
        ? `R2-#${scripts.length + 1}`
        : isCarouselsMode
          ? `C${scripts.length + 1}`
          : isYoutubeMode
            ? `Y${scripts.length + 1}`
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
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
  };

  const handleSaveBodyText = async (id: number, nextBodyText: string): Promise<boolean> => {
    setActionError(null);
    const { error } = await supabase
      .from('scripts')
      .update({ body_text: nextBodyText })
      .eq('id', id);
    if (error) {
      setActionError('Não foi possível salvar a edição do roteiro agora. Tente novamente.');
      return false;
    }
    onRefresh();
    return true;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);

    const resolvedCategory = isAdsMode
      ? 'Anúncio'
      : isCarouselsMode
        ? 'Carrossel'
        : isYoutubeMode
          ? 'YouTube'
          : form.category;

    if (editingId) {
      await supabase
        .from('scripts')
        .update({
          code: form.code.trim(),
          title: form.title.trim(),
          category: resolvedCategory,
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
        category: resolvedCategory,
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
    const deletePrompt = isAdsMode
      ? 'Excluir este anúncio?'
      : isCarouselsMode
        ? 'Excluir este carrossel?'
        : isYoutubeMode
          ? 'Excluir este roteiro de YouTube?'
          : isDiandra
            ? 'Excluir este Reel?'
            : 'Excluir este roteiro?';
    if (!window.confirm(deletePrompt)) return;
    await supabase.from('scripts').delete().eq('id', id);
    onRefresh();
  };

  const handleSaveClientNote = async (item: ScriptItem) => {
    const text = noteDrafts[item.id] ?? item.client_notes;
    const prevText = item.client_notes ?? '';
    const { error } = await supabase
      .from('scripts')
      .update({ client_notes: text })
      .eq('id', item.id);
    if (!error) {
      await logDiffComments(item, prevText, text);
      setNoteSaved((p) => ({ ...p, [item.id]: true }));
      setTimeout(() => setNoteSaved((p) => ({ ...p, [item.id]: false })), 2500);
      onRefresh();
    }
  };

  const handleSaveNoteDirect = async (id: number, note: string): Promise<boolean> => {
    const item = scripts.find((s) => s.id === id);
    const prevText = item?.client_notes ?? '';
    const { error } = await supabase
      .from('scripts')
      .update({ client_notes: note })
      .eq('id', id);
    if (error) return false;
    if (item) {
      await logDiffComments(item, prevText, note);
    }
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
    const item = scripts.find((s) => s.id === id);
    const prevText = item?.client_notes ?? '';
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

    if (item) {
      if (note !== undefined && note !== prevText) {
        await logDiffComments(item, prevText, note);
      }
      const decisionEvent: NotificationEventType =
        decision === 'approve'
          ? 'aprovacao'
          : decision === 'adjust'
            ? 'ajuste'
            : 'reprovacao';
      const decisionLabel =
        decision === 'approve'
          ? isCarouselsMode
            ? 'Aprovado no Olhar do Criador e movido para Aprovados.'
            : 'Aprovado no Olhar do Criador e movido para a fila Gravar.'
          : decision === 'adjust'
            ? 'Pedido de ajuste enviado no Olhar do Criador.'
            : 'Reprovado no Olhar do Criador.';
      await logOlharNotification(item, decisionEvent, decisionLabel);
    }

    onRefresh();
    return true;
  };

  const handleMarkRecorded = async (item: ScriptItem) => {
    setActionError(null);
    setRecordingBusyId(item.id);
    const { error } = await supabase
      .from('scripts')
      .update({ status: 'gravado' })
      .eq('id', item.id);
    setRecordingBusyId(null);
    if (error) {
      setActionError('Não foi possível marcar como gravado agora. Tente novamente.');
      return;
    }
    await logOlharNotification(
      item,
      'gravado',
      isCarouselsMode
        ? 'Carrossel marcado como FINALIZADO no Olhar do Criador.'
        : 'Marcado como GRAVADO na fila de câmera do Olhar do Criador.'
    );
    onRefresh();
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

  const getStatusLabel = (status: ScriptStatus): string => {
    if (isCarouselsMode && status === 'aprovado') return 'Aprovado';
    if (isCarouselsMode && status === 'gravado') return 'Finalizado';
    return STATUS_META[status]?.label ?? status;
  };

  const tinderCards: TinderCardData[] = useMemo(
    () =>
      pendingItems.map((s) => ({
        id: s.id,
        code: s.code,
        title: s.title,
        badge: s.category,
        subBadge: getStatusLabel(s.status),
        body: s.body_text,
        externalUrl: s.docs_url,
        externalLabel: 'Abrir aba no Google Docs',
        secondaryUrl: s.design_url || undefined,
        secondaryLabel: 'Abrir Design',
        existingNote: s.client_notes,
        currentStatus: s.status,
      })),
    [pendingItems, isCarouselsMode]
  );

  const filteredRecord = useMemo(
    () =>
      toRecordItems.filter(
        (s) => recordCatFilter === 'all' || s.category === recordCatFilter
      ),
    [toRecordItems, recordCatFilter]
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
      recorded: scripts.filter((s) => s.status === 'gravado').length,
      posted: scripts.filter((s) => s.status === 'postado').length,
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
              {isAdsMode
                ? 'Tráfego pago & hooks de conversão'
                : isCarouselsMode
                  ? 'Narrativa visual & salvamentos'
                  : isYoutubeMode
                    ? 'Vídeos longos & profundidade'
                    : 'Aprovação rápida, fila de câmera e arquivo'}
            </span>
            <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
              {isAdsMode
                ? 'Anúncios'
                : isCarouselsMode
                  ? 'Carrosséis'
                  : isYoutubeMode
                    ? 'YouTube'
                    : isDiandra
                      ? 'Reels'
                      : 'Roteiros'}
            </h1>
            <p className="text-xs text-[#55614A] mt-0.5">
              {isAdsMode
                ? 'Anúncios (Remessas 1 e 2) no Modo Tinder, prontos para aprovar, comentar e gravar.'
                : isCarouselsMode
                  ? 'Carrosséis no Modo Tinder para aprovar, comentar por linha e acompanhar o status.'
                  : isYoutubeMode
                    ? 'Roteiros de YouTube no Modo Tinder para aprovar, comentar e levar para a gravação.'
                    : isDiandra
                      ? 'Reels no Modo Tinder para aprovar, acessar os já aprovados para gravar e consultar todo o histórico postado.'
                      : `Roteiros de ${client.project_name} com aprovação rápida e link direto do Docs.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={openNew}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#C5F04A]" />
                {isAdsMode
                  ? 'Novo anúncio'
                  : isCarouselsMode
                    ? 'Novo carrossel'
                    : isYoutubeMode
                      ? 'Novo YouTube'
                      : isDiandra
                        ? 'Novo Reel'
                        : 'Novo roteiro'}
              </button>
            )}
          </div>
        </div>

        {/* 3 Clear Workflow Tabs: Tinder | Para Gravar / Aprovados | Todos */}
        {scripts.length > 0 && (
          <div className="pt-2.5 border-t border-dashed border-[#D8CEB9]">
            <div className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex rounded-xl bg-[#ECE6D5] p-1 border border-[#D4CBB6] gap-1">
              <button
                type="button"
                onClick={() => setViewMode('tinder')}
                className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'tinder'
                    ? 'bg-[#9E1F24] text-[#FAF6EC] shadow-xs'
                    : 'text-[#3F4A36] hover:text-[#1E2817]'
                }`}
              >
                <TinderMonsteraBadge className="w-4 h-4" />
                <span className="truncate">Tinder</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    viewMode === 'tinder'
                      ? 'bg-white/20 text-white'
                      : stats.pending > 0
                        ? 'bg-[#9E1F24] text-white'
                        : 'bg-[#D8D1BE] text-[#4E5A45]'
                  }`}
                >
                  {stats.pending}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('record')}
                className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'record'
                    ? 'bg-[#263D1A] text-[#C5F04A] shadow-xs'
                    : 'text-[#3F4A36] hover:text-[#1E2817]'
                }`}
              >
                {isCarouselsMode ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Video className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="truncate">{isCarouselsMode ? 'Aprovados' : 'Gravar'}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    viewMode === 'record'
                      ? 'bg-[#C5F04A] text-[#1D3014]'
                      : stats.approved > 0
                        ? 'bg-[#263D1A] text-[#FAF6EC]'
                        : 'bg-[#D8D1BE] text-[#4E5A45]'
                  }`}
                >
                  {stats.approved}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                    : 'text-[#3F4A36] hover:text-[#1E2817]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Todos ({scripts.length})</span>
              </button>
            </div>
          </div>
        )}

        {/* Direct Doc shortcuts for Diandra */}
        {isDiandra && mode === 'scripts' && (
          <div className="pt-2.5 border-t border-dashed border-[#D8CEB9] flex flex-wrap items-center gap-2">
            <a
              href="https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold"
            >
              Abrir Google Doc completo de Reels
              <ExternalLink className="w-3 h-3 text-[#C5F04A]" />
            </a>
          </div>
        )}

        {isDiandra && isCarouselsMode && (
          <div className="pt-2.5 border-t border-dashed border-[#D8CEB9] flex flex-wrap items-center gap-2">
            <a
              href="https://docs.google.com/document/d/1pYGIG4DnDdfJ1BKxgwbCK6FReuoZ017NsfpxHZxJTrw/edit"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold"
            >
              Abrir Google Doc completo de Carrosséis
              <ExternalLink className="w-3 h-3 text-[#C5F04A]" />
            </a>
          </div>
        )}

        {isDiandra && isYoutubeMode && (
          <div className="pt-2.5 border-t border-dashed border-[#D8CEB9] flex flex-wrap items-center gap-2">
            <a
              href="https://docs.google.com/document/d/1LlmFJG4adA_ou4uAd6h3kpAQ64iP_mGHj2KIHYr6KB4/edit"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold"
            >
              Abrir Google Doc completo de YouTube
              <ExternalLink className="w-3 h-3 text-[#C5F04A]" />
            </a>
          </div>
        )}

        {/* Direct Ads Doc shortcut for Diandra */}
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
                    : isCarouselsMode
                      ? 'Editar carrossel'
                      : isYoutubeMode
                        ? 'Editar YouTube'
                        : isDiandra
                          ? 'Editar Reel'
                          : 'Editar roteiro'
                  : isAdsMode
                    ? 'Novo anúncio'
                    : isCarouselsMode
                      ? 'Novo carrossel'
                      : isYoutubeMode
                        ? 'Novo YouTube'
                        : isDiandra
                          ? 'Novo Reel'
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
                  placeholder={isAdsMode ? 'AD1' : 'R5-#1 · R20'}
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
                rows={14}
                value={form.body_text}
                onChange={(e) => setForm({ ...form, body_text: e.target.value })}
                placeholder="Cole o roteiro, os hooks ou as instruções de gravação..."
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-sm leading-relaxed font-mono"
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

      {/* TAB 1: PARA APROVAR (MODO TINDER) */}
      {viewMode === 'tinder' && scripts.length > 0 ? (
        <TinderReviewDeck
          key={`${client.id}-${mode}`}
          items={tinderCards}
          emptyTitle={
            isAdsMode
              ? 'Todos os anúncios revisados!'
              : isCarouselsMode
                ? 'Todos os carrosséis revisados!'
                : isYoutubeMode
                  ? 'Todos os roteiros de YouTube revisados!'
                  : isDiandra
                    ? 'Todos os Reels revisados!'
                    : 'Todos os roteiros revisados!'
          }
          emptySubtitle={
            stats.approved > 0
              ? isCarouselsMode
                ? `Você zerou a fila de aprovação. Agora há ${stats.approved} ${stats.approved === 1 ? 'carrossel liberado' : 'carrosséis liberados'} na aba Aprovados.`
                : `Você zerou a fila de aprovação. Agora há ${stats.approved} ${stats.approved === 1 ? 'item pronto' : 'itens prontos'} na aba Gravar.`
              : 'Você já decidiu sobre todos os itens pendentes desta fila. Tudo ficou salvo na nuvem para a Lorena.'
          }
          approveLabel="Aprovar"
          adjustLabel="Ajustar"
          rejectLabel="Reprovar"
          showAdjustButton
          enableLineComments
          onDecide={(card, decision, note) => handleQuickDecision(card.id, decision, note)}
          onSaveNote={(card, note) => handleSaveNoteDirect(card.id, note)}
          onUndo={handleUndoDecision}
          onSwitchToList={() => setViewMode(stats.approved > 0 ? 'record' : 'list')}
        />
      ) : viewMode === 'record' ? (
        /* TAB 2: PARA GRAVAR / APROVADOS */
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#1F3115]/90 border border-[#617D47]/60 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#E4EAD0]">
            <div className="flex items-center gap-2">
              <Clapperboard className="w-4 h-4 text-[#C5F04A] shrink-0" />
              {isCarouselsMode ? (
                <span>
                  <strong className="text-white">Aprovados para produção:</strong> carrosséis já aprovados e liberados para design e publicação. Quando finalizar, clique em <strong className="text-[#C5F04A]">Já finalizei</strong>.
                </span>
              ) : (
                <span>
                  <strong className="text-white">Fila de Câmera:</strong> tudo que está aqui já foi aprovado e está pronto para gravar. Assim que terminar um vídeo, clique em <strong className="text-[#C5F04A]">Já gravei</strong>.
                </span>
              )}
            </div>
          </div>

          {toRecordItems.length > 1 && !isSingleCategoryMode && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setRecordCatFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  recordCatFilter === 'all'
                    ? 'bg-[#263D1A] text-[#C5F04A]'
                    : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
                }`}
              >
                Todos para gravar ({toRecordItems.length})
              </button>
              {Array.from(new Set(toRecordItems.map((s) => s.category))).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setRecordCatFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    recordCatFilter === cat
                      ? 'bg-[#263D1A] text-[#C5F04A]'
                      : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {filteredRecord.length === 0 ? (
            <LaceCard compact className="p-10 text-center space-y-3 max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-[#E6EAD2] flex items-center justify-center mx-auto">
                <Video className="w-5 h-5 text-[#4A6D38]" />
              </div>
              <h3 className="font-editorial text-2xl text-[#1E2817]">
                {isCarouselsMode
                  ? 'Nenhum carrossel na fila de aprovados'
                  : isAdsMode
                    ? 'Nenhum anúncio aguardando gravação'
                    : isYoutubeMode
                      ? 'Nenhum YouTube aguardando gravação'
                      : isDiandra
                        ? 'Nenhum Reel aguardando gravação'
                        : 'Nenhum roteiro aguardando gravação'}
              </h3>
              <p className="text-xs text-[#55614A] leading-relaxed">
                {isCarouselsMode
                  ? 'Assim que você aprovar carrosséis no Modo Tinder, eles aparecem aqui prontos para produção e design.'
                  : 'Assim que você aprovar itens no Modo Tinder, eles aparecem automaticamente aqui prontos para ir para a câmera.'}
              </p>
              {stats.pending > 0 && (
                <button
                  type="button"
                  onClick={() => setViewMode('tinder')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#9E1F24] hover:bg-[#82171B] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
                >
                  <TinderMonsteraBadge className="w-4 h-4" />
                  Ir para o Modo Tinder ({stats.pending})
                </button>
              )}
            </LaceCard>
          ) : (
            <div className="space-y-5">
              {filteredRecord.map((item) => {
                const currentNote = noteDrafts[item.id] ?? item.client_notes ?? '';
                const cue = extractRecordingCue(item.body_text);
                return (
                  <LaceCard
                    key={item.id}
                    compact
                    className="p-5 sm:p-6 space-y-4 ring-1 ring-[#7E9A46]/35"
                  >
                    <div id={`script-card-${item.id}`} className="space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.code && (
                            <span className="px-2.5 py-0.5 rounded bg-[#263D1A] text-[#FAF6EC] font-typewriter text-xs font-bold">
                              {item.code}
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-full bg-[#C8DF8A] text-[#1D3014] text-[11px] font-bold">
                            {isCarouselsMode ? 'Aprovado' : 'Pronto para gravar'}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFEAD9] text-[#4E5A45] text-[11px] font-semibold">
                            {item.category}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              title="Editar título, status ou link do roteiro"
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#EFEAD9] hover:bg-[#E2DBCA] text-[#263D1A] text-xs font-semibold cursor-pointer transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Editar card
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={recordingBusyId === item.id}
                            onClick={() => void handleMarkRecorded(item)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            {recordingBusyId === item.id
                              ? 'Salvando...'
                              : isCarouselsMode
                                ? 'Já finalizei'
                                : 'Já gravei'}
                          </button>
                        </div>
                      </div>

                      <h2 className="font-editorial text-2xl sm:text-[26px] text-[#1E2817] leading-snug">
                        {item.title}
                      </h2>

                      {cue && (
                        <div className="rounded-xl bg-[#EEF4DC] border border-[#C5D69E] px-4 py-2.5 text-xs text-[#1D3014] leading-relaxed">
                          <span className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#3D5B2B] block mb-0.5">
                            Direção de cena & gravação
                          </span>
                          {cue}
                        </div>
                      )}

                      {item.body_text && (
                        <div
                          className={`p-4 sm:p-5 rounded-2xl bg-white border border-[#DED5C2] ${
                            item.body_text.includes('| --- | --- | --- |')
                              ? 'max-h-[760px]'
                              : 'max-h-[480px]'
                          } overflow-y-auto shadow-inner`}
                        >
                          <FormattedScriptDoc
                            bodyText={item.body_text}
                            clientNotes={currentNote}
                            enableLineComments
                            canEditBody={isAdmin}
                            hideFirstFormatLine={Boolean(cue)}
                            onSaveBodyText={(nextBody) => handleSaveBodyText(item.id, nextBody)}
                            onNotesChange={(next) =>
                              setNoteDrafts((p) => ({ ...p, [item.id]: next }))
                            }
                            onSaveNotes={(next) => {
                              void handleSaveNoteDirect(item.id, next);
                            }}
                          />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.docs_url && (
                            <a
                              href={item.docs_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold"
                            >
                              Abrir no Google Docs
                              <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
                            </a>
                          )}
                          {item.design_url && (
                            <a
                              href={item.design_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9E1F24] hover:bg-[#82171B] text-[#FAF6EC] text-xs font-semibold"
                            >
                              Abrir Design
                              <ExternalLink className="w-3.5 h-3.5 text-[#F8D08B]" />
                            </a>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleQuickDecision(item.id, 'adjust')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          {isCarouselsMode ? 'Pedir ajuste antes de finalizar' : 'Pedir ajuste antes de gravar'}
                        </button>
                      </div>
                    </div>
                  </LaceCard>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* TAB 3: TODOS (ARQUIVO COMPLETO + POSTADOS) */
        <>
          {scripts.length > 0 && (() => {
            const uniqueCategories = Array.from(
              new Set(scripts.map((s) => s.category).filter(Boolean))
            );
            const statusEntries = (
              [
                ['aprovacao', `Para aprovar (${stats.pending})`, stats.pending],
                [
                  'aprovado',
                  isCarouselsMode
                    ? `Aprovados (${stats.approved})`
                    : `Para gravar (${stats.approved})`,
                  stats.approved,
                ],
                [
                  'gravado',
                  isCarouselsMode
                    ? `Finalizados (${stats.recorded})`
                    : `Gravados (${stats.recorded})`,
                  stats.recorded,
                ],
                ['postado', `Postados (${stats.posted})`, stats.posted],
                ['ajustar', `Para ajustar (${stats.adjust})`, stats.adjust],
                ['reprovado', `Reprovados (${stats.rejected})`, stats.rejected],
              ] as const
            ).filter(([stKey, , count]) => count > 0 || filterStatus === stKey);

            const showCategoryBar = !isSingleCategoryMode && uniqueCategories.length > 1;
            const showStatusBar = statusEntries.length > 1;

            if (!showCategoryBar && !showStatusBar) return null;

            return (
              <div className="space-y-2">
                {showCategoryBar && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-[#FAF6EC]/80 text-[#55614A] font-typewriter text-[10px] uppercase tracking-wider font-bold">
                      Linha editorial
                    </span>
                    <button
                      type="button"
                      onClick={() => setFilterCat('all')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer shadow-xs ${
                        filterCat === 'all'
                          ? 'bg-[#263D1A] text-[#FAF6EC]'
                          : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
                      }`}
                    >
                      Todas
                    </button>
                    {uniqueCategories.map((cat) => (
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

                {showStatusBar && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-[#FAF6EC]/80 text-[#55614A] font-typewriter text-[10px] uppercase tracking-wider font-bold">
                      Status
                    </span>
                    <button
                      type="button"
                      onClick={() => setFilterStatus('all')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                        filterStatus === 'all'
                          ? 'bg-[#1F3115] text-[#C5F04A]'
                          : 'bg-white/75 border border-[#D5CBB5] text-[#4E5A45]'
                      }`}
                    >
                      Todos ({scripts.length})
                    </button>
                    {statusEntries.map(([stKey, label]) => (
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
                )}
              </div>
            );
          })()}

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
                const hasDecupagemTable = item.body_text.includes('| --- | --- | --- |');
                const isHighlighted = focusScriptId === item.id;

                return (
                  <LaceCard
                    key={item.id}
                    compact
                    className={`p-4 sm:p-5 flex flex-col justify-between gap-4 ${
                      hasDecupagemTable
                        ? 'md:col-span-2 w-full'
                        : isOddLast
                          ? 'md:col-span-2 md:w-[calc(50%-0.625rem)] md:mx-auto w-full'
                          : ''
                    } ${isHighlighted ? 'ring-2 ring-[#9E1F24]' : ''}`}
                  >
                    <div id={`script-card-${item.id}`} className="space-y-3">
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
                            {getStatusLabel(item.status)}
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
                        <div
                          className={`${
                            hasDecupagemTable ? 'p-4 sm:p-5 max-h-[600px]' : 'p-3.5 max-h-72'
                          } rounded-xl bg-white/95 border border-[#DED5C2] overflow-y-auto`}
                        >
                          <FormattedScriptDoc
                            bodyText={item.body_text}
                            clientNotes={currentNote}
                            enableLineComments
                            canEditBody={isAdmin}
                            onSaveBodyText={(nextBody) => handleSaveBodyText(item.id, nextBody)}
                            compact={!hasDecupagemTable}
                            onNotesChange={(next) =>
                              setNoteDrafts((p) => ({ ...p, [item.id]: next }))
                            }
                            onSaveNotes={(next) => {
                              void handleSaveNoteDirect(item.id, next);
                            }}
                          />
                        </div>
                      )}

                      {/* Quick action bar */}
                      {item.status !== 'postado' && (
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
                      )}

                      {item.status === 'aprovado' && (
                        <button
                          type="button"
                          disabled={recordingBusyId === item.id}
                          onClick={() => void handleMarkRecorded(item)}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {recordingBusyId === item.id
                            ? 'Salvando...'
                            : isCarouselsMode
                              ? 'Marcar carrossel como finalizado'
                              : isAdsMode
                                ? 'Já gravei este anúncio'
                                : 'Já gravei este vídeo'}
                        </button>
                      )}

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
                          {isAna ? 'Notas · Ana Eliza e Camila' : `Comentários de ${client.name}`}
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
                          value={stripCheckedMetaFromNotes(currentNote)}
                          onChange={(e) =>
                            setNoteDrafts((p) => ({
                              ...p,
                              [item.id]: mergeVisibleNotesWithChecked(
                                e.target.value,
                                p[item.id] ?? item.client_notes ?? ''
                              ),
                            }))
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
