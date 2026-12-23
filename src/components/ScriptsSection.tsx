import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  ExternalLink,
  FileText,
  Pencil,
  Trash2,
  X,
  Check,
  LayoutGrid,
  Megaphone,
  Video,
  CheckCircle2,
  Clapperboard,
  Calendar,
  Scissors,
  Send,
  ChevronDown,
  ChevronUp,
  Mic,
  Footprints,
} from 'lucide-react';
import type { Client, ScriptItem, ScriptStatus } from '../types';
import { supabase } from '../lib/supabase';
import {
  stripCheckedMetaFromNotes,
  mergeVisibleNotesWithChecked,
} from '../lib/lineComments';
import {
  extractScriptSchedule,
  extractScriptFormatBadge,
  upsertScheduleInBody,
  stripScheduleLineFromBody,
  type ScriptProductionSchedule,
  type ScriptFormatBadge,
} from '../lib/scriptSchedule';
import { LaceCard } from './StationeryUI';
import { FormattedScriptDoc } from './FormattedScriptDoc';
import { ANA_DRIVE_FOLDER_URL } from './RecordingGuideSection';
import { TinderMonsteraBadge } from './BrandMarks';
import {
  TinderReviewDeck,
  type TinderCardData,
  type TinderDecision,
} from './TinderReviewDeck';
import { CollapsibleNoteBox } from './CollapsibleNoteBox';

export type ScriptsViewTab = 'tinder' | 'record' | 'list';

interface ScriptsSectionProps {
  client: Client;
  isAdmin: boolean;
  scripts: ScriptItem[];
  onRefresh: () => void;
  mode?: 'scripts' | 'carousels' | 'youtube' | 'ads' | 'approve_queue' | 'record_queue' | 'segredinhos';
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

const ANA_PRODUCTION_SCHEDULE = [
  { code: 'R01', title: 'Piloto: abertura do Caminho das Índias', record: '15 e 16/12 (gravado)', edit: '16 e 17/12', post: '17/12', note: 'Leva 1 · posta hoje' },
  { code: 'R02', title: 'Catar: deserto sem imposto e Copa vs. Brasil', record: '17/12 (Doha)', edit: '17 e 18/12', post: '18/12', note: 'Dia Nacional do Catar · grava hoje' },
  { code: 'R03', title: 'Valentino: modéstia ostensiva e Sheikha Moza', record: '17/12 (Doha)', edit: '18 e 19/12', post: '20/12', note: 'Leva 1 · grava hoje' },
  { code: 'R04', title: 'O Sári e a Gangue do Sári Rosa', record: '22/12 (Nova Délhi)', edit: '22 e 23/12', post: '23/12', note: 'Leva 2 · gravar 22/12' },
  { code: 'R05', title: 'Natal: São Tomé e o Natal na Índia', record: '24/12 (Udaipur)', edit: '24 e 25/12 (prioridade!)', post: '25/12', note: 'Timing crítico Natal' },
  { code: 'R06', title: 'Rolls-Royce', record: '24 a 26/12 (Udaipur)', edit: '26 e 27/12', post: '27/12', note: 'Leva 2' },
  { code: 'R07', title: 'Calça Chanel', record: '26 a 28/12 (Jodhpur)', edit: '28 e 29/12', post: '29/12', note: 'Leva 3 (entrega 23/12)' },
  { code: 'R08', title: 'Cidade Rosa (Jaipur)', record: '28 a 30/12 (Jaipur)', edit: '29 e 30/12', post: '30/12', note: 'Leva 3' },
  { code: 'R09', title: 'Taj Mahal', record: '30 e 31/12 (Agra)', edit: '30 e 31/12', post: '31/12', note: 'Leva 4 (entrega 27/12)' },
  { code: 'R10', title: 'Índia que Hollywood e o feed escondem', record: '31/12 (Agra)', edit: '31/12 e 01/01', post: '01/01', note: '1º post de 2027' },
  { code: 'R11', title: 'Bangla Sahib: 35 mil refeições por dia', record: '01 a 03/01 (Nova Délhi)', edit: '02 a 04/01', post: '03 ou 04/01', note: 'Grand finale' },
];

const FormatBadgePill: React.FC<{ badge: ScriptFormatBadge }> = ({ badge }) => {
  const tone =
    badge.kind === 'narrated'
      ? 'bg-[#EEF0FA] text-[#353E6B] border-[#CED4EE]'
      : badge.kind === 'walking'
        ? 'bg-[#FBF0E4] text-[#8A4612] border-[#E8CAA8]'
        : 'bg-[#EEF4DC] text-[#263D1A] border-[#C5D69E]';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold ${tone}`}
    >
      {badge.kind === 'narrated' ? (
        <Mic className="w-3 h-3 shrink-0" />
      ) : badge.kind === 'walking' ? (
        <Footprints className="w-3 h-3 shrink-0" />
      ) : (
        <Video className="w-3 h-3 shrink-0" />
      )}
      {badge.label}
    </span>
  );
};

const ProductionScheduleStrip: React.FC<{
  schedule: ScriptProductionSchedule;
  isAna?: boolean;
}> = ({ schedule, isAna = true }) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
    <div className="rounded-xl bg-[#F4F7E8] border border-[#D4DFB4] px-3 py-2 flex items-start gap-2">
      <Video className="w-3.5 h-3.5 text-[#3D5B2B] shrink-0 mt-0.5" />
      <div className="min-w-0">
        <span className="font-typewriter text-[9.5px] uppercase tracking-wider font-bold text-[#4A6D38] block">
          {isAna ? 'Ana grava' : 'Gravação'}
        </span>
        <span className="text-xs font-semibold text-[#1E2817] leading-snug block">
          {schedule.recordDate || 'A definir'}
        </span>
      </div>
    </div>
    <div className="rounded-xl bg-[#FDF7E6] border border-[#E8D5A0] px-3 py-2 flex items-start gap-2">
      <Scissors className="w-3.5 h-3.5 text-[#8A5A0A] shrink-0 mt-0.5" />
      <div className="min-w-0">
        <span className="font-typewriter text-[9.5px] uppercase tracking-wider font-bold text-[#8A5A0A] block">
          {isAna ? 'Alê edita' : 'Edição'}
        </span>
        <span className="text-xs font-semibold text-[#3D2804] leading-snug block">
          {schedule.editDate || 'A definir'}
        </span>
      </div>
    </div>
    <div className="rounded-xl bg-[#EEF3EC] border border-[#C3D3BE] px-3 py-2 flex items-start gap-2">
      <Send className="w-3.5 h-3.5 text-[#263D1A] shrink-0 mt-0.5" />
      <div className="min-w-0">
        <span className="font-typewriter text-[9.5px] uppercase tracking-wider font-bold text-[#263D1A] block">
          {isAna ? 'Mabê posta' : 'Postagem'}
        </span>
        <span className="text-xs font-semibold text-[#1E2817] leading-snug block">
          {schedule.postDate || 'A definir'}
        </span>
      </div>
    </div>
  </div>
);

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
const SEGREDINHOS_CATEGORIES = ['Segredinhos Sujos'];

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
  const isApproveQueueMode = mode === 'approve_queue';
  const isRecordQueueMode = mode === 'record_queue';
  const isSegredinhosMode = mode === 'segredinhos';
  const isSingleCategoryMode = isAdsMode || isCarouselsMode || isYoutubeMode || isSegredinhosMode;
  const authorLabel = currentAuthorName || (isAdmin ? 'Lorena Severino' : client.name);

  const categoriesList = isAdsMode
    ? ADS_CATEGORIES
    : isCarouselsMode
      ? CAROUSEL_CATEGORIES
      : isYoutubeMode
        ? YOUTUBE_CATEGORIES
        : isSegredinhosMode
          ? SEGREDINHOS_CATEGORIES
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
    if (toRecordItems.length > 0) return 'record';
    return 'list';
  };

  const resolveSegredinhosSmartTab = (): ScriptsViewTab => {
    if (pendingItems.length > 0) return 'tinder';
    if (toRecordItems.length > 0) return 'record';
    return 'list';
  };

  const resolvedInitialTab =
    isAna && initialTab === 'tinder' ? resolveAnaSmartTab() : initialTab;

  const defaultTab: ScriptsViewTab =
    resolvedInitialTab ??
    (isRecordQueueMode
      ? 'record'
      : isApproveQueueMode
        ? 'tinder'
        : isSegredinhosMode
          ? resolveSegredinhosSmartTab()
          : isDiandra
            ? 'tinder'
            : isAna
              ? resolveAnaSmartTab()
              : 'list');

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
  const [showProductionCalendar, setShowProductionCalendar] = useState(false);
  const [expandedBodyIds, setExpandedBodyIds] = useState<Record<number, boolean>>({});

  useEffect(() => {
    autoPickedAnaRef.current = false;
    setViewMode(
      resolvedInitialTab ??
      (isRecordQueueMode
        ? 'record'
        : isApproveQueueMode
          ? 'tinder'
          : isSegredinhosMode
            ? resolveSegredinhosSmartTab()
            : isDiandra
              ? 'tinder'
              : isAna
                ? resolveAnaSmartTab()
                : 'list')
    );
    setFilterCat('all');
    setFilterStatus('all');
    setRecordCatFilter('all');
  }, [client.id, mode, isDiandra, isAna, isApproveQueueMode, isRecordQueueMode, isSegredinhosMode, resolvedInitialTab]);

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
    recordDate: '',
    editDate: '',
    postDate: '',
  });

  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [noteSaved, setNoteSaved] = useState<Record<number, boolean>>({});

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
      status: isAna ? 'aprovado' : 'aprovacao',
      recordDate: '',
      editDate: '',
      postDate: '',
    });
    setShowForm(true);
  };

  const openEdit = (item: ScriptItem) => {
    const parsedSchedule = extractScriptSchedule(item.body_text);
    setEditingId(item.id);
    setForm({
      code: item.code,
      title: item.title,
      category: item.category,
      body_text: stripScheduleLineFromBody(item.body_text),
      docs_url: item.docs_url,
      design_url: item.design_url ?? '',
      status: item.status,
      recordDate: parsedSchedule?.recordDate ?? '',
      editDate: parsedSchedule?.editDate ?? '',
      postDate: parsedSchedule?.postDate ?? '',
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
          : isSegredinhosMode
            ? 'Segredinhos Sujos'
            : form.category;

    const resolvedBodyText = upsertScheduleInBody(form.body_text, {
      recordDate: form.recordDate,
      editDate: form.editDate,
      postDate: form.postDate,
    });

    if (editingId) {
      await supabase
        .from('scripts')
        .update({
          code: form.code.trim(),
          title: form.title.trim(),
          category: resolvedCategory,
          body_text: resolvedBodyText,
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
        body_text: resolvedBodyText,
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

  const handleSaveClientNote = async (item: ScriptItem): Promise<boolean> => {
    const text = noteDrafts[item.id] ?? item.client_notes;
    const { error } = await supabase
      .from('scripts')
      .update({ client_notes: text })
      .eq('id', item.id);
    if (error) {
      return false;
    }
    setNoteSaved((p) => ({ ...p, [item.id]: true }));
    setTimeout(() => setNoteSaved((p) => ({ ...p, [item.id]: false })), 2500);
    onRefresh();
    return true;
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
      pendingItems.map((s) => {
        const formatBadge = extractScriptFormatBadge(s.body_text);
        const schedule = extractScriptSchedule(s.body_text);
        return {
          id: s.id,
          code: s.code,
          title: s.title,
          badge: s.category,
          subBadge: formatBadge ? formatBadge.label : getStatusLabel(s.status),
          dateBadge: schedule?.recordDate ? `Grava: ${schedule.recordDate}` : undefined,
          body: s.body_text,
          externalUrl: s.docs_url,
          externalLabel: 'Abrir aba no Google Docs',
          secondaryUrl: s.design_url || undefined,
          secondaryLabel: 'Abrir Design',
          existingNote: s.client_notes,
          currentStatus: s.status,
        };
      }),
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
      inProduction: scripts.filter((s) => s.status === 'em_producao').length,
      idea: scripts.filter((s) => s.status === 'ideia').length,
      approved: scripts.filter((s) => s.status === 'aprovado').length,
      recorded: scripts.filter((s) => s.status === 'gravado').length,
      posted: scripts.filter((s) => s.status === 'postado').length,
      adjust: scripts.filter((s) => s.status === 'ajustar').length,
      rejected: scripts.filter((s) => s.status === 'reprovado').length,
    }),
    [scripts]
  );

  const jumpToStatus = (st: ScriptStatus) => {
    if (st === 'aprovacao' && !isAna) {
      setViewMode('tinder');
      setFilterStatus('all');
      return;
    }
    if (st === 'aprovado') {
      setViewMode('record');
      setFilterStatus('all');
      return;
    }
    setViewMode('list');
    setFilterStatus(st);
  };

  const diandraDocShortcut = isDiandra
    ? mode === 'scripts' || isSegredinhosMode
      ? {
        href: 'https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit',
        label: 'Google Doc de Reels',
      }
      : isCarouselsMode
        ? {
          href: 'https://docs.google.com/document/d/1pYGIG4DnDdfJ1BKxgwbCK6FReuoZ017NsfpxHZxJTrw/edit',
          label: 'Google Doc de Carrosséis',
        }
        : isYoutubeMode
          ? {
            href: 'https://docs.google.com/document/d/1LlmFJG4adA_ou4uAd6h3kpAQ64iP_mGHj2KIHYr6KB4/edit',
            label: 'Google Doc de YouTube',
          }
          : isAdsMode
            ? {
              href: 'https://docs.google.com/document/d/1b6OIO8Of_0vSYxZpy_zovJEZkaz2cXIb68nabYaXrdc/edit',
              label: 'Google Doc de Anúncios',
            }
            : null
    : null;

  const hasExtraHeaderStatuses =
    stats.inProduction > 0 ||
    stats.recorded > 0 ||
    stats.posted > 0 ||
    stats.adjust > 0 ||
    stats.rejected > 0;

  return (
    <div className="space-y-5 max-w-[860px] mx-auto">
      <LaceCard compact className="px-5 py-3.5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex-1 min-w-[240px]">
            <span className="font-hand text-xl text-[#4A6D38] leading-none">
              {isSegredinhosMode
                ? 'Foco de hoje · só Segredinhos Sujos'
                : isApproveQueueMode
                  ? 'Fila unificada de aprovação'
                  : isRecordQueueMode
                    ? 'Fila pronta de câmera'
                    : isAdsMode
                      ? 'Tráfego pago & hooks de conversão'
                      : isCarouselsMode
                        ? 'Narrativa visual & salvamentos'
                        : isYoutubeMode
                          ? 'Vídeos longos & profundidade'
                          : 'Aprovação rápida, fila de câmera e arquivo'}
            </span>
            <h1 className="font-editorial text-2xl sm:text-3xl text-[#1E2817] leading-tight">
              {isSegredinhosMode
                ? 'Segredinhos Sujos'
                : isApproveQueueMode
                  ? 'Para aprovar'
                  : isRecordQueueMode
                    ? 'Para gravar'
                    : isAdsMode
                      ? 'Anúncios'
                      : isCarouselsMode
                        ? 'Carrosséis'
                        : isYoutubeMode
                          ? 'YouTube'
                          : isDiandra
                            ? 'Reels'
                            : 'Roteiros'}
            </h1>
            <p className="text-xs text-[#55614A] mt-0.5 leading-relaxed">
              {isSegredinhosMode
                ? 'Os Segredinhos Sujos ativos separados em um só lugar: aprove no Tinder, grave os liberados ou veja a lista completa.'
                : isApproveQueueMode
                  ? 'Reels, Carrosséis e YouTube esperando sua aprovação no Modo Tinder, tudo em um só lugar.'
                  : isRecordQueueMode
                    ? 'Todos os roteiros já aprovados por você e prontos para gravar. Assim que gravar, clique em Já gravei.'
                    : isAdsMode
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

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {diandraDocShortcut && (
              <a
                href={diandraDocShortcut.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF3DF] hover:bg-[#E1EBC9] border border-[#C6D59F] text-[#263D1A] text-xs font-semibold transition-colors"
              >
                {isAdsMode && <Megaphone className="w-3.5 h-3.5 text-[#4A6D38]" />}
                {diandraDocShortcut.label}
                <ExternalLink className="w-3 h-3 text-[#4A6D38]" />
              </a>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={openNew}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#C5F04A]" />
                {isAdsMode
                  ? 'Novo anúncio'
                  : isCarouselsMode
                    ? 'Novo carrossel'
                    : isYoutubeMode
                      ? 'Novo YouTube'
                      : isSegredinhosMode
                        ? 'Novo Segredinho'
                        : isDiandra
                          ? 'Novo Reel'
                          : 'Novo roteiro'}
              </button>
            )}
          </div>
        </div>

        {/* Clear Workflow Tabs: (Tinder for non-Ana) | Para Gravar / Aprovados | Todos */}
        {scripts.length > 0 && !isApproveQueueMode && !isRecordQueueMode && (
          <div className="pt-2.5 border-t border-dashed border-[#D8CEB9] flex flex-wrap items-center justify-between gap-2.5">
            <div
              className={`w-full sm:w-auto grid ${isAna ? 'grid-cols-2' : 'grid-cols-3'
                } sm:inline-flex rounded-xl bg-[#ECE6D5] p-1 border border-[#D4CBB6] gap-1`}
            >
              {!isAna && (
                <button
                  type="button"
                  onClick={() => setViewMode('tinder')}
                  className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${viewMode === 'tinder'
                    ? 'bg-[#9E1F24] text-[#FAF6EC] shadow-xs'
                    : 'text-[#3F4A36] hover:text-[#1E2817]'
                    }`}
                >
                  <TinderMonsteraBadge className="w-4 h-4" />
                  <span className="truncate">Tinder</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${viewMode === 'tinder'
                      ? 'bg-white/20 text-white'
                      : stats.pending > 0
                        ? 'bg-[#9E1F24] text-white'
                        : 'bg-[#D8D1BE] text-[#4E5A45]'
                      }`}
                  >
                    {stats.pending}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setViewMode('record')}
                className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${viewMode === 'record'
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
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${viewMode === 'record'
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
                onClick={() => {
                  setViewMode('list');
                  setFilterStatus('all');
                }}
                className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${viewMode === 'list' && filterStatus === 'all'
                  ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                  : 'text-[#3F4A36] hover:text-[#1E2817]'
                  }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Todos ({scripts.length})</span>
              </button>
            </div>

            {/* Extra status shortcuts only when there are statuses beyond Para aprovar / Para gravar */}
            {hasExtraHeaderStatuses && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#5C6851] mr-0.5">
                  Status:
                </span>
                {(
                  [
                    ['aprovacao', 'Para aprovar', stats.pending],
                    ['em_producao', 'Em produção', stats.inProduction],
                    ['aprovado', isCarouselsMode ? 'Aprovados' : 'Para gravar', stats.approved],
                    ['gravado', isCarouselsMode ? 'Finalizados' : 'Gravados', stats.recorded],
                    ['postado', 'Postados', stats.posted],
                    ['ajustar', 'Para ajustar', stats.adjust],
                    ['reprovado', 'Reprovados', stats.rejected],
                  ] as [ScriptStatus, string, number][]
                )
                  .filter(([, , cnt]) => cnt > 0)
                  .map(([stKey, label, cnt]) => {
                    const isActive =
                      (stKey === 'aprovacao' && viewMode === 'tinder') ||
                      (stKey === 'aprovado' && viewMode === 'record') ||
                      (viewMode === 'list' && filterStatus === stKey);
                    return (
                      <button
                        key={stKey}
                        type="button"
                        onClick={() => jumpToStatus(stKey)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${isActive
                          ? 'bg-[#263D1A] text-[#C5F04A] border-[#263D1A] shadow-2xs'
                          : `${STATUS_META[stKey].badge} border-black/10 hover:opacity-85`
                          }`}
                      >
                        <span>{label}</span>
                        <span className="font-bold">({cnt})</span>
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        )}
      </LaceCard>

      {/* Collapsible Production Schedule Overview (Ana + Editor + Social Media) for Ana Eliza */}
      {isAna && !isSingleCategoryMode && (
        <LaceCard compact className="p-4 sm:p-5 space-y-3">
          <button
            type="button"
            onClick={() => setShowProductionCalendar((v) => !v)}
            className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-xl bg-[#E6EAD2] text-[#263D1A] shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
                  Fluxo de produção · 11 episódios
                </p>
                <h2 className="font-editorial text-lg sm:text-xl text-[#1E2817] leading-snug">
                  Cronograma: Ana grava · Alê edita · Mabê posta
                </h2>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-[11px] font-semibold shrink-0">
              {showProductionCalendar ? (
                <>
                  Recolher
                  <ChevronUp className="w-3.5 h-3.5 text-[#C5F04A]" />
                </>
              ) : (
                <>
                  Ver calendário
                  <ChevronDown className="w-3.5 h-3.5 text-[#C5F04A]" />
                </>
              )}
            </span>
          </button>

          {showProductionCalendar && (
            <div className="pt-3 border-t border-dashed border-[#D8CEB9] space-y-2.5">
              <p className="text-[11.5px] text-[#4E5A45] leading-relaxed">
                <strong>Cadência combinada:</strong> 1 Reel da série a cada 1 ou 2 dias (postado em 24h a 48h após gravação pra casar com os Stories), alternando com 1 talking-head reciclado a cada 2 dias e os carrosséis da social media.
              </p>
              <div className="overflow-x-auto rounded-xl border border-[#DFD7C4] bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F4F1E6] border-b border-[#DFD7C4] text-[10px] font-typewriter uppercase tracking-wider text-[#4A6D38]">
                      <th className="py-2 px-3">Ep</th>
                      <th className="py-2 px-3">Ana grava</th>
                      <th className="py-2 px-3">Alê edita</th>
                      <th className="py-2 px-3">Mabê posta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE6D6]">
                    {ANA_PRODUCTION_SCHEDULE.map((row) => (
                      <tr key={row.code} className="hover:bg-[#FAF8F1]">
                        <td className="py-2 px-3">
                          <span className="inline-block px-1.5 py-0.5 rounded bg-[#263D1A] text-[#FAF6EC] font-typewriter text-[10px] font-bold mr-1.5">
                            {row.code}
                          </span>
                          <span className="font-semibold text-[#1E2817]">{row.title}</span>
                          {row.note && (
                            <span className="block text-[10.5px] text-[#6A765F] mt-0.5">
                              {row.note}
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-[#2E3C24] font-medium whitespace-nowrap">
                          {row.record}
                        </td>
                        <td className="py-2 px-3 text-[#7A4B11] font-medium whitespace-nowrap">
                          {row.edit}
                        </td>
                        <td className="py-2 px-3 text-[#263D1A] font-semibold whitespace-nowrap">
                          {row.post}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </LaceCard>
      )}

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

            <div className="grid sm:grid-cols-3 gap-3 rounded-xl bg-[#F7F4EA] border border-[#DFD7C4] p-3">
              <div>
                <label className="block text-xs font-semibold text-[#3D5B2B] mb-1">
                  {isAna ? 'Ana grava' : 'Gravação'}
                </label>
                <input
                  type="text"
                  value={form.recordDate}
                  onChange={(e) => setForm({ ...form, recordDate: e.target.value })}
                  placeholder="Ex: 15 e 16/12 (casa e aeroporto)"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8A5A0A] mb-1">
                  {isAna ? 'Alê edita' : 'Edição'}
                </label>
                <input
                  type="text"
                  value={form.editDate}
                  onChange={(e) => setForm({ ...form, editDate: e.target.value })}
                  placeholder="Ex: 15 e 16/12"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#263D1A] mb-1">
                  {isAna ? 'Mabê posta' : 'Postagem'}
                </label>
                <input
                  type="text"
                  value={form.postDate}
                  onChange={(e) => setForm({ ...form, postDate: e.target.value })}
                  placeholder="Ex: 16/12"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                />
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
            isSegredinhosMode
              ? 'Todos os Segredinhos Sujos revisados!'
              : isApproveQueueMode
                ? 'Tudo aprovado por aqui!'
                : isAdsMode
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
          {(!isRecordQueueMode || isAna) && (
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
              {isAna && (
                <a
                  href={ANA_DRIVE_FOLDER_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C5F04A] hover:bg-[#b8e23f] text-[#1D3014] text-[11px] font-bold shrink-0 transition-colors"
                >
                  Abrir pasta do Drive (subir vídeos)
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}

          {toRecordItems.length > 1 && !isSingleCategoryMode && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setRecordCatFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${recordCatFilter === 'all'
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
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${recordCatFilter === cat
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
                      <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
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
                          {(() => {
                            const fmt = extractScriptFormatBadge(item.body_text);
                            return fmt ? <FormatBadgePill badge={fmt} /> : null;
                          })()}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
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

                      {(() => {
                        const schedule = extractScriptSchedule(item.body_text);
                        return schedule ? (
                          <ProductionScheduleStrip schedule={schedule} isAna={isAna} />
                        ) : null;
                      })()}

                      {cue && (
                        <div className="rounded-xl bg-[#EEF4DC] border border-[#C5D69E] px-4 py-2.5 text-xs text-[#1D3014] leading-relaxed">
                          <span className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#3D5B2B] block mb-0.5">
                            Direção de cena & gravação
                          </span>
                          {cue}
                        </div>
                      )}

                      {item.body_text && (() => {
                        const isLongBody = item.body_text.length > 3800 && !item.body_text.includes('| --- | --- | --- |');
                        const isExpanded = Boolean(expandedBodyIds[item.id]);
                        return (
                          <div className="space-y-2">
                            <div
                              className={`p-4 sm:p-6 rounded-2xl bg-white border border-[#DED5C2] shadow-xs ${isLongBody && !isExpanded ? 'max-h-[620px] overflow-y-auto' : ''
                                }`}
                            >
                              <FormattedScriptDoc
                                bodyText={item.body_text}
                                clientNotes={currentNote}
                                enableLineComments
                                canEditBody={isAdmin}
                                hideFirstFormatLine={Boolean(cue)}
                                hideScheduleLine={Boolean(extractScriptSchedule(item.body_text))}
                                onSaveBodyText={(nextBody) => handleSaveBodyText(item.id, nextBody)}
                                onNotesChange={(next) =>
                                  setNoteDrafts((p) => ({ ...p, [item.id]: next }))
                                }
                                onSaveNotes={(next) => {
                                  void handleSaveNoteDirect(item.id, next);
                                }}
                              />
                            </div>
                            {isLongBody && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedBodyIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#263D1A] hover:underline cursor-pointer"
                              >
                                {isExpanded ? (
                                  <>
                                    <ChevronUp className="w-3.5 h-3.5" />
                                    Recolher roteiro longo
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="w-3.5 h-3.5" />
                                    Ver roteiro completo sem cortes
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        );
                      })()}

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
                ['em_producao', `Em produção (${stats.inProduction})`, stats.inProduction],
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
            const showStatusBar = statusEntries.length > 1 && !hasExtraHeaderStatuses;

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
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer shadow-xs ${filterCat === 'all'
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
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer shadow-xs ${filterCat === cat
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
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${filterStatus === 'all'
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
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${filterStatus === stKey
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
            <div className="space-y-5">
              {filtered.map((item) => {
                const st = STATUS_META[item.status] || STATUS_META.em_producao;
                const currentNote = noteDrafts[item.id] ?? item.client_notes ?? '';
                const hasDecupagemTable = item.body_text.includes('| --- | --- | --- |');
                const isLongBody = item.body_text.length > 3800 && !hasDecupagemTable;
                const isExpanded = Boolean(expandedBodyIds[item.id]);
                const isHighlighted = focusScriptId === item.id;

                return (
                  <LaceCard
                    key={item.id}
                    compact
                    className={`p-5 sm:p-6 flex flex-col justify-between gap-4 ${isHighlighted ? 'ring-2 ring-[#9E1F24]' : ''
                      }`}
                  >
                    <div id={`script-card-${item.id}`} className="space-y-3">
                      <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
                          {item.code && (
                            <span className="px-2.5 py-0.5 rounded bg-[#263D1A] text-[#FAF6EC] font-typewriter text-xs font-bold">
                              {item.code}
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${st.badge}`}
                          >
                            {getStatusLabel(item.status)}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFEAD9] text-[#4E5A45] text-[11px] font-semibold">
                            {item.category}
                          </span>
                          {(() => {
                            const fmt = extractScriptFormatBadge(item.body_text);
                            return fmt ? <FormatBadgePill badge={fmt} /> : null;
                          })()}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.status === 'aprovado' && (
                            <button
                              type="button"
                              disabled={recordingBusyId === item.id}
                              onClick={() => void handleMarkRecorded(item)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold cursor-pointer shadow-xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {recordingBusyId === item.id
                                ? 'Salvando...'
                                : isCarouselsMode
                                  ? 'Já finalizei'
                                  : 'Já gravei'}
                            </button>
                          )}
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEdit(item)}
                                title="Editar card"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EFEAD9] hover:bg-[#E2DBCA] text-[#263D1A] text-xs font-semibold cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Editar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(item.id)}
                                title="Excluir"
                                className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <h3 className="font-editorial text-2xl sm:text-[26px] text-[#1E2817] leading-snug">
                        {item.title}
                      </h3>

                      {(() => {
                        const schedule = extractScriptSchedule(item.body_text);
                        return schedule ? (
                          <ProductionScheduleStrip schedule={schedule} isAna={isAna} />
                        ) : null;
                      })()}

                      {item.body_text && (
                        <div className="space-y-2">
                          <div
                            className={`p-4 sm:p-6 rounded-2xl bg-white border border-[#DED5C2] shadow-xs ${isLongBody && !isExpanded ? 'max-h-[600px] overflow-y-auto' : ''
                              }`}
                          >
                            <FormattedScriptDoc
                              bodyText={item.body_text}
                              clientNotes={currentNote}
                              enableLineComments
                              canEditBody={isAdmin}
                              hideScheduleLine={Boolean(extractScriptSchedule(item.body_text))}
                              onSaveBodyText={(nextBody) => handleSaveBodyText(item.id, nextBody)}
                              onNotesChange={(next) =>
                                setNoteDrafts((p) => ({ ...p, [item.id]: next }))
                              }
                              onSaveNotes={(next) => {
                                void handleSaveNoteDirect(item.id, next);
                              }}
                            />
                          </div>
                          {isLongBody && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedBodyIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                              }
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#263D1A] hover:underline cursor-pointer"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="w-3.5 h-3.5" />
                                  Recolher roteiro longo
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="w-3.5 h-3.5" />
                                  Ver roteiro completo sem cortes
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Action bar + Docs / Design links */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.docs_url && (
                            <a
                              href={item.docs_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold transition-colors"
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
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9E1F24] hover:bg-[#82171B] text-[#FAF6EC] text-xs font-semibold transition-colors"
                            >
                              Abrir Design
                              <ExternalLink className="w-3.5 h-3.5 text-[#F8D08B]" />
                            </a>
                          )}
                        </div>

                        {item.status !== 'postado' && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleQuickDecision(item.id, 'approve')}
                              className={`inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${item.status === 'aprovado'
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
                              className={`inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${item.status === 'ajustar'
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
                              className={`inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${item.status === 'reprovado'
                                ? 'bg-[#9E1F24] text-white border-[#9E1F24]'
                                : 'bg-[#FCE7E8] hover:bg-[#F7D3D5] text-[#8B181D] border-[#E6B3B6]'
                                }`}
                            >
                              <X className="w-3.5 h-3.5" />
                              Reprovar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Client Notes */}
                    <div className="pt-3 border-t border-dashed border-[#D8CEB9]">
                      <CollapsibleNoteBox
                        id={`script-note-${item.id}`}
                        label={isAna ? 'Notas · Ana Eliza e Camila' : `Comentários de ${client.name}`}
                        value={stripCheckedMetaFromNotes(currentNote, true)}
                        onChange={(next) =>
                          setNoteDrafts((p) => ({
                            ...p,
                            [item.id]: mergeVisibleNotesWithChecked(
                              next,
                              p[item.id] ?? item.client_notes ?? '',
                              true
                            ),
                          }))
                        }
                        onSave={() => handleSaveClientNote(item)}
                        placeholder="Comentários por linha aparecem aqui automaticamente, ou escreva uma observação geral..."
                        addLabel="Adicionar observação"
                        saveLabel="Salvar observação"
                        rows={2}
                        maxRows={6}
                        externalSaved={Boolean(noteSaved[item.id])}
                      />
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
