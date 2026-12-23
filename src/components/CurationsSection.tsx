import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  Check,
  Sparkles,
  MessageSquare,
  LayoutGrid,
  Calendar,
  BookOpen,
  Star,
  ChevronDown,
  ChevronUp,
  Compass,
} from 'lucide-react';
import type { Client, CurationItem, CurationStatus } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';
import { TinderMonsteraBadge } from './BrandMarks';
import { AudioNoteRecorder } from './AudioNoteRecorder';
import { RadarMatrixBlock } from './RadarMatrixBlock';
import {
  parseReactionWithAudio,
  serializeReactionWithAudio,
} from '../lib/audioNotes';
import {
  buildStructuredCurationTag,
  parseCurationMeta,
  type RadarLane,
} from '../lib/curationMeta';
import {
  TinderReviewDeck,
  type TinderCardData,
  type TinderDecision,
} from './TinderReviewDeck';
import { CollapsibleNoteBox } from './CollapsibleNoteBox';

interface CurationsSectionProps {
  client: Client;
  isAdmin: boolean;
  isCollaborator?: boolean;
  curations: CurationItem[];
  onRefresh: () => void;
}

const CURATION_STATUS: Record<CurationStatus, { label: string; style: string }> = {
  pesquisa: { label: 'Em pesquisa', style: 'bg-[#E6EAD2] text-[#39532A]' },
  proposta: { label: 'Para avaliar', style: 'bg-[#F3E298] text-[#4A3B00]' },
  aprovada: { label: 'Aprovada', style: 'bg-[#C8DF8A] text-[#1D3014]' },
  virou_roteiro: { label: 'Virou roteiro', style: 'bg-[#263D1A] text-[#FAF6EC]' },
  arquivada: { label: 'Arquivada', style: 'bg-stone-200 text-stone-700' },
};

const ANA_CURATION_LABELS = [
  'Grava',
  'Entrega da Lorena',
  'Linha editorial',
  'Cidade âncora',
  'CTA comercial',
  'Para quem fala',
  'O que tem por trás',
  'Postagem ideal',
  'De onde veio',
  'Título em português',
  'Print 1 (grifar em amarelo)',
  'Print 2 (grifar em amarelo)',
  'Print 3 (grifar em amarelo)',
  'Imagens embaixo (Pinterest)',
];

function renderCurationSummary(summary: string): React.ReactNode {
  const lines = summary.split('\n').filter((l) => l.trim().length > 0);
  const hasStructuredLabels = lines.some((l) =>
    ANA_CURATION_LABELS.some((lbl) => l.trim().toLowerCase().startsWith(`${lbl.toLowerCase()}:`))
  );

  if (!hasStructuredLabels) {
    return (
      <p className="text-[13px] text-[#35402E] leading-relaxed whitespace-pre-wrap">{summary}</p>
    );
  }

  return (
    <div className="space-y-1.5 text-[12.5px] text-[#35402E] leading-relaxed">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        const colonIdx = trimmed.indexOf(':');
        if (colonIdx > 0 && colonIdx <= 48) {
          const prefix = trimmed.slice(0, colonIdx);
          const rest = trimmed.slice(colonIdx + 1).trim();
          const isYellowPrint = prefix.toLowerCase().includes('grifar em amarelo');
          return (
            <p
              key={idx}
              className={
                isYellowPrint
                  ? 'rounded-r-lg bg-[#FEF08A]/75 border-l-4 border-[#D97706] px-2.5 py-1.5 text-[#1E2817]'
                  : undefined
              }
            >
              <strong className="font-semibold text-[#1E2817]">{prefix}:</strong> {rest}
            </p>
          );
        }
        return <p key={idx}>{trimmed}</p>;
      })}
    </div>
  );
}

export const CurationsSection: React.FC<CurationsSectionProps> = ({
  client,
  isAdmin,
  isCollaborator = false,
  curations,
  onRefresh,
}) => {
  const isDiandra = client.slug === 'diandra-santos';
  const isNatalia = client.slug === 'natalia-palmero';
  const isAna = client.slug === 'ana-eliza';
  const isCarol = client.slug === 'carol-mez';

  const [activeLane, setActiveLane] = useState<RadarLane>('all');
  const [viewMode, setViewMode] = useState<'tinder' | 'list'>(
    isDiandra || isCarol ? 'tinder' : 'list'
  );
  const [filterTag, setFilterTag] = useState<string>('all');
  const [showStrategyBrief, setShowStrategyBrief] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [reactionDrafts, setReactionDrafts] = useState<Record<number, string>>({});
  const [reactionSaved, setReactionSaved] = useState<Record<number, boolean>>({});
  const [reactionErrors, setReactionErrors] = useState<Record<number, string>>({});

  useEffect(() => {
    setViewMode(isDiandra || isCarol ? 'tinder' : 'list');
    setActiveLane('all');
    setFilterTag('all');
  }, [client.id, isDiandra, isCarol]);

  const enrichedCurations = useMemo(
    () =>
      curations.map((item) => ({
        item,
        meta: parseCurationMeta(item.tag),
      })),
    [curations]
  );

  const diandraEntries = useMemo(
    () => enrichedCurations.filter((e) => e.meta.originGroup === 'diandra'),
    [enrichedCurations]
  );
  const curadoriaEntries = useMemo(
    () => enrichedCurations.filter((e) => e.meta.originGroup === 'curadoria'),
    [enrichedCurations]
  );

  const laneEntries = useMemo(() => {
    if (!isDiandra || activeLane === 'all') return enrichedCurations;
    if (activeLane === 'diandra') return diandraEntries;
    return curadoriaEntries;
  }, [isDiandra, activeLane, enrichedCurations, diandraEntries, curadoriaEntries]);

  const pendingProposals = useMemo(
    () => laneEntries.filter((e) => e.item.status === 'proposta'),
    [laneEntries]
  );

  const allPendingCount = useMemo(
    () => enrichedCurations.filter((e) => e.item.status === 'proposta').length,
    [enrichedCurations]
  );
  const diandraPendingCount = useMemo(
    () => diandraEntries.filter((e) => e.item.status === 'proposta').length,
    [diandraEntries]
  );
  const curadoriaPendingCount = useMemo(
    () => curadoriaEntries.filter((e) => e.item.status === 'proposta').length,
    [curadoriaEntries]
  );

  const [form, setForm] = useState({
    title: '',
    tag: isDiandra ? 'Substack no Escritório' : '',
    lane: 'curadoria' as RadarLane,
    profileLabel: '@segueadi.daily',
    cityLabel: 'Intenção',
    peakDate: '',
    sourceName: '',
    summary: '',
    thesis: '',
    source_url: '',
    status: 'proposta' as CurationStatus,
  });

  const openNew = () => {
    setEditingId(null);
    const defaultLane: RadarLane = activeLane === 'diandra' ? 'diandra' : 'curadoria';
    setForm({
      title: '',
      tag: isDiandra
        ? defaultLane === 'diandra'
          ? 'Diva na Cadeira · Nada é Óbvio'
          : 'Substack no Escritório'
        : '',
      lane: isDiandra ? defaultLane : 'curadoria',
      profileLabel: defaultLane === 'diandra' ? '@segueadi' : '@segueadi.daily',
      cityLabel: 'Intenção',
      peakDate: '',
      sourceName: '',
      summary: '',
      thesis: '',
      source_url: '',
      status: 'proposta',
    });
    setShowForm(true);
  };

  const openEdit = (item: CurationItem) => {
    const meta = parseCurationMeta(item.tag);
    setEditingId(item.id);
    setForm({
      title: item.title,
      tag: isDiandra ? meta.formatLabel : item.tag,
      lane: meta.originGroup,
      profileLabel: meta.profileLabel || (meta.originGroup === 'diandra' ? '@segueadi' : '@segueadi.daily'),
      cityLabel: meta.cityLabel || 'Intenção',
      peakDate: meta.peakDate || '',
      sourceName: meta.sourceName || '',
      summary: item.summary,
      thesis: item.thesis,
      source_url: item.source_url,
      status: item.status,
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);

    const finalTag = isDiandra
      ? buildStructuredCurationTag({
          lane: form.lane,
          lineLabel: form.tag,
          profileLabel: form.profileLabel,
          cityLabel: form.cityLabel,
          peakDate: form.peakDate,
          sourceName: form.sourceName,
        })
      : form.tag.trim();

    if (editingId) {
      await supabase
        .from('curations')
        .update({
          title: form.title.trim(),
          tag: finalTag,
          summary: form.summary,
          thesis: form.thesis,
          source_url: form.source_url.trim(),
          status: form.status,
        })
        .eq('id', editingId);
    } else {
      await supabase.from('curations').insert({
        client_id: client.id,
        title: form.title.trim(),
        tag: finalTag,
        summary: form.summary,
        thesis: form.thesis,
        source_url: form.source_url.trim(),
        status: form.status,
        sort_order: curations.length + 1,
      });
    }

    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Remover este item?')) return;
    await supabase.from('curations').delete().eq('id', id);
    onRefresh();
  };

  const handleSaveReaction = async (item: CurationItem) => {
    const val = reactionDrafts[item.id] ?? item.client_reaction ?? '';
    setReactionErrors((p) => ({ ...p, [item.id]: '' }));
    const { error } = await supabase
      .from('curations')
      .update({ client_reaction: val })
      .eq('id', item.id);
    if (error) {
      setReactionErrors((p) => ({
        ...p,
        [item.id]: 'Não foi possível salvar agora. Tente clicar em Salvar novamente.',
      }));
      return false;
    }
    setReactionSaved((p) => ({ ...p, [item.id]: true }));
    setTimeout(() => setReactionSaved((p) => ({ ...p, [item.id]: false })), 2500);
    onRefresh();
    return true;
  };

  const handleSaveReactionDirect = async (id: number, note: string): Promise<boolean> => {
    setReactionErrors((p) => ({ ...p, [id]: '' }));
    const { error } = await supabase
      .from('curations')
      .update({ client_reaction: note })
      .eq('id', id);
    if (error) {
      setReactionErrors((p) => ({
        ...p,
        [id]: 'Não foi possível salvar na nuvem. Tente novamente.',
      }));
      return false;
    }
    setReactionDrafts((p) => ({ ...p, [id]: note }));
    setReactionSaved((p) => ({ ...p, [id]: true }));
    setTimeout(() => setReactionSaved((p) => ({ ...p, [id]: false })), 2500);
    onRefresh();
    return true;
  };

  const handleDecideCuration = async (
    id: number,
    decision: TinderDecision,
    note?: string
  ): Promise<boolean> => {
    const nextStatus: CurationStatus = decision === 'approve' ? 'aprovada' : 'arquivada';
    const payload: Partial<CurationItem> = { status: nextStatus };
    const fallbackDraft = reactionDrafts[id];
    const resolvedNote = note !== undefined ? note : fallbackDraft;
    if (resolvedNote !== undefined) {
      payload.client_reaction = resolvedNote.trim();
    }
    setReactionErrors((p) => ({ ...p, [id]: '' }));
    const { error } = await supabase.from('curations').update(payload).eq('id', id);
    if (error) {
      setReactionErrors((p) => ({
        ...p,
        [id]: 'Não foi possível registrar sua decisão agora. Tente novamente.',
      }));
      return false;
    }
    onRefresh();
    return true;
  };

  const handleUndoCuration = async (card: TinderCardData): Promise<boolean> => {
    const { error } = await supabase
      .from('curations')
      .update({ status: 'proposta' })
      .eq('id', card.id);
    if (error) return false;
    onRefresh();
    return true;
  };

  const tinderCards: TinderCardData[] = useMemo(
    () =>
      pendingProposals.map(({ item, meta }) => ({
        id: item.id,
        title: item.title,
        badge: isDiandra
          ? meta.originGroup === 'diandra'
            ? `Sua ideia · ${meta.formatLabel}`
            : meta.formatLabel
          : meta.lineLabel || 'Marca pessoal',
        subBadge: CURATION_STATUS[item.status]?.label,
        dateBadge: meta.cityLabel
          ? `Cidade: ${meta.cityLabel}`
          : meta.peakDate
            ? `Pico: ${meta.peakDate}`
            : undefined,
        originBadge: meta.profileLabel || meta.sourceName || undefined,
        originTone:
          meta.originGroup === 'diandra' || meta.profileLabel === '@segueadi'
            ? 'instagram'
            : 'media',
        body: item.summary,
        extraLabel: isDiandra
          ? 'Filtros editoriais'
          : isCarol
            ? 'Olho da Lorena'
            : 'Ângulo & tese',
        extraText: item.thesis,
        extraAccent: meta.originGroup === 'diandra' ? 'red' : 'amber',
        externalUrl: item.source_url || undefined,
        externalLabel: isCarol ? 'Abrir artigo original no Substack' : 'Link de apoio: aqui!',
        existingNote: item.client_reaction,
        currentStatus: item.status,
      })),
    [pendingProposals, isDiandra, isCarol]
  );

  const getEntryFilterTag = (e: (typeof laneEntries)[number]) => {
    if (isDiandra) return e.meta.cityLabel || e.meta.formatLabel;
    if (isCarol) return e.item.tag.split('|')[0]?.trim() || e.item.tag;
    return e.item.tag;
  };

  const uniqueLineTags = useMemo(
    () =>
      Array.from(
        new Set(
          laneEntries
            .map((e) =>
              isDiandra
                ? e.meta.cityLabel || e.meta.formatLabel
                : isCarol
                  ? e.item.tag.split('|')[0]?.trim() || e.item.tag
                  : e.item.tag
            )
            .filter(Boolean)
        )
      ),
    [laneEntries, isDiandra, isCarol]
  );

  const [isDesktopGrid, setIsDesktopGrid] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktopGrid(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const filteredEntries = laneEntries.filter((e) => {
    if (filterTag === 'all') return true;
    return getEntryFilterTag(e) === filterTag;
  });

  const { leftColumnEntries, rightColumnEntries } = useMemo(() => {
    const left: typeof filteredEntries = [];
    const right: typeof filteredEntries = [];
    let leftWeight = 0;
    let rightWeight = 0;
    for (const entry of filteredEntries) {
      const { item } = entry;
      const hasNote = parseReactionWithAudio(item.client_reaction ?? '').textNote.trim().length > 0;
      const weight =
        260 +
        item.title.length * 1.4 +
        item.summary.length +
        (item.thesis ? item.thesis.length * 1.15 : 0) +
        (hasNote ? 110 + (item.client_reaction?.length ?? 0) * 0.9 : 20);
      if (leftWeight <= rightWeight) {
        left.push(entry);
        leftWeight += weight;
      } else {
        right.push(entry);
        rightWeight += weight;
      }
    }
    return { leftColumnEntries: left, rightColumnEntries: right };
  }, [filteredEntries]);

  const renderCurationCard = ({ item, meta }: (typeof filteredEntries)[number]) => {
    const st = CURATION_STATUS[item.status] || CURATION_STATUS.proposta;
    const currentReaction = reactionDrafts[item.id] ?? item.client_reaction ?? '';

    return (
      <LaceCard
        key={item.id}
        compact
        className="p-4 sm:p-5 flex flex-col gap-3.5"
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {isDiandra && meta.originGroup === 'diandra' && (
                <span className="px-2 py-0.5 rounded-full bg-[#9E1F24] text-[#FAF6EC] text-[10.5px] font-bold">
                  Sua ideia
                </span>
              )}
              {meta.formatLabel && (
                <span className="px-2 py-0.5 rounded bg-[#E6EAD2] text-[#263D1A] font-typewriter text-[10.5px] font-bold">
                  {meta.formatLabel}
                </span>
              )}
              {meta.profileLabel && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                    meta.profileLabel === '@segueadi'
                      ? 'bg-[#F9E3E4] text-[#8B181D]'
                      : 'bg-[#FBF1D6] text-[#7A4B11]'
                  }`}
                >
                  {meta.profileLabel}
                </span>
              )}
              {meta.peakDate && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF2D6] border border-[#E4C97A] text-[#5C4600] text-[10.5px] font-semibold">
                  <Calendar className="w-3 h-3" />
                  Pico: {meta.peakDate}
                </span>
              )}
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${st.style}`}
              >
                {st.label}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {isAdmin && (
                <>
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
                </>
              )}
            </div>
          </div>

          <h3 className="font-editorial text-xl text-[#1E2817] leading-snug">
            {item.title}
          </h3>

          {item.source_url && (
            <div>
              <a
                href={item.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#ECEFD9] hover:bg-[#DFE6C3] text-[#263D1A] text-xs font-semibold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {isCarol ? 'Abrir artigo original no Substack' : 'Link de apoio: aqui!'}
              </a>
            </div>
          )}

          {renderCurationSummary(item.summary)}

          {item.thesis && (
            <RadarMatrixBlock
              thesis={item.thesis}
              accent={meta.originGroup === 'diandra' ? 'red' : 'amber'}
              fallbackLabel={
                isDiandra
                  ? 'Filtros editoriais'
                  : isAna
                    ? 'Efeito AHA'
                    : isCarol
                      ? 'Olho da Lorena'
                      : 'Ângulo & tese'
              }
            />
          )}

          {/* Quick Tinder-style decision buttons right on the card */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                void handleDecideCuration(
                  item.id,
                  'approve',
                  reactionDrafts[item.id] ?? item.client_reaction ?? ''
                )
              }
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
                item.status === 'aprovada'
                  ? 'bg-[#263D1A] text-[#C5F04A] border-[#263D1A]'
                  : 'bg-[#EEF4DC] hover:bg-[#DFEBBF] text-[#1D3014] border-[#C5D69E]'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {item.status === 'aprovada'
                ? isAna
                  ? 'Aprovado na reunião'
                  : isCarol
                    ? 'Escolhido para gravar'
                    : 'Aprovada'
                : isCarol
                  ? 'Quero gravar esse'
                  : 'Quero falar disso'}
            </button>
            <button
              type="button"
              onClick={() =>
                void handleDecideCuration(
                  item.id,
                  'reject',
                  reactionDrafts[item.id] ?? item.client_reaction ?? ''
                )
              }
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
                item.status === 'arquivada'
                  ? 'bg-stone-700 text-white border-stone-700'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-300'
              }`}
            >
              <X className="w-3.5 h-3.5" />
              Arquivar
            </button>
          </div>
        </div>

        {/* Client audio & comment box */}
        <div className="pt-3 border-t border-dashed border-[#D8CEB9] space-y-2.5">
          {(isDiandra || isCarol) && !isCollaborator && (() => {
            const parsed = parseReactionWithAudio(currentReaction);
            return (
              <AudioNoteRecorder
                clientId={client.id}
                audioPaths={parsed.audioPaths}
                onAudioPathsChange={async (nextPaths) => {
                  const merged = serializeReactionWithAudio(nextPaths, parsed.textNote);
                  setReactionDrafts((p) => ({ ...p, [item.id]: merged }));
                  return handleSaveReactionDirect(item.id, merged);
                }}
                label={
                  isCarol
                    ? 'Manda seu áudio de até 2 minutos contando seu ponto (antes do REC)'
                    : 'Seu áudio sobre esse tema'
                }
                compact
              />
            );
          })()}
          {(() => {
            const parsed = parseReactionWithAudio(currentReaction, true);
            return (
              <CollapsibleNoteBox
                id={`curation-note-${item.id}`}
                label={
                  isAna
                    ? 'Notas · Ana Eliza e Camila'
                    : `Opinião de ${client.name} por escrito`
                }
                value={parsed.textNote}
                onChange={(next) => {
                  const merged = serializeReactionWithAudio(
                    parsed.audioPaths,
                    next,
                    true
                  );
                  setReactionDrafts((p) => ({ ...p, [item.id]: merged }));
                }}
                onSave={() => handleSaveReaction(item)}
                placeholder={
                  isDiandra
                    ? 'Escreva sua opinião, caso da VIDI ou ajuste que quer nesse tema...'
                    : isCarol
                      ? 'Se quiser deixar escrito em 1 frase o que pensou desse tema (sem jogar no ChatGPT)...'
                      : isNatalia
                        ? 'O que você achou? Algum caso ou olhar do consultório?'
                        : 'O que você achou? Deixe sua nota aqui...'
                }
                addLabel={
                  isAna
                    ? 'Adicionar nota'
                    : 'Escrever opinião'
                }
                saveLabel="Salvar texto"
                rows={isAna ? 3 : 2}
                maxRows={6}
                error={reactionErrors[item.id]}
                externalSaved={Boolean(reactionSaved[item.id])}
              />
            );
          })()}
        </div>
      </LaceCard>
    );
  };

  return (
    <div className="space-y-5 max-w-[860px] mx-auto">
      <LaceCard compact className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-hand text-xl text-[#4A6D38] leading-none">
            {isDiandra
              ? 'Novo posicionamento · 5 Filtros Editoriais e 5 Cidades'
              : isCarol
                ? 'Curadoria da Lorena · Formato Substack'
                : isNatalia
                  ? 'Antropologia da beleza & cultura'
                  : 'Garimpo histórico & cultural'}
          </span>
          <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
            {isDiandra
              ? 'Radar VIDI'
              : isCarol
                ? 'Artigos Substack'
                : 'Curadoria & pesquisa'}
          </h1>
          <p className="text-xs text-[#55614A] mt-0.5">
            {isDiandra
              ? 'Suas ideias de marca aparecem primeiro (Diva na Cadeira), seguidas da curadoria de Substack no Escritório e Mapa Mental. Você pode gravar áudio ou escrever sua opinião em cada pauta.'
              : isCarol
                ? '12 artigos abertos e já traduzidos pro português com as frases prontas pro editor grifar em amarelo. Vai passando os cards, escolhe os 4 primeiros e já manda seu áudio de até 2 minutos aqui dentro antes de gravar.'
                : `Histórias e teses garimpadas para ${client.project_name}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {laneEntries.length > 0 && (
            <div className="inline-flex rounded-xl bg-[#ECE6D5] p-1 border border-[#D4CBB6]">
              {(!isAna || pendingProposals.length > 0) && (
                <button
                  type="button"
                  onClick={() => setViewMode('tinder')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    viewMode === 'tinder'
                      ? 'bg-[#9E1F24] text-[#FAF6EC] shadow-xs'
                      : 'text-[#3F4A36] hover:text-[#1E2817]'
                  }`}
                >
                  <TinderMonsteraBadge className="w-4 h-4" />
                  Modo Tinder
                  {pendingProposals.length > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        viewMode === 'tinder'
                          ? 'bg-white/20 text-white'
                          : 'bg-[#9E1F24] text-white'
                      }`}
                    >
                      {pendingProposals.length}
                    </span>
                  )}
                </button>
              )}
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
                {isAna && pendingProposals.length === 0
                  ? `Aprovados (${laneEntries.length})`
                  : `Lista (${laneEntries.length})`}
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
              {isDiandra ? 'Novo caso' : 'Nova curadoria'}
            </button>
          )}
        </div>
      </LaceCard>

      {isCarol && (
        <LaceCard compact className="px-4 py-3 bg-[#FFFDF5]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#242F1C]">
              Dentro de cada artigo escolhido você já pode gravar seu áudio de até 2 minutos (antes de ligar a câmera) para eu te devolver o esqueleto.
            </p>
            <span className="px-3 py-1 rounded-full bg-[#263D1A] text-[#C5F04A] text-xs font-bold shrink-0">
              {Math.min(
                enrichedCurations.filter(
                  (e) => e.item.status === 'aprovada' || e.item.status === 'virou_roteiro'
                ).length,
                4
              )}{' '}
              de 4 escolhidos
            </span>
          </div>
        </LaceCard>
      )}

      {/* Ana Eliza Approved Strategy Summary (Reunião 15/12) */}
      {isAna && (
        <LaceCard compact className="p-4 sm:p-5 space-y-3">
          <button
            type="button"
            onClick={() => setShowStrategyBrief((v) => !v)}
            className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-xl bg-[#E6EAD2] text-[#263D1A] shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
                  Plano de Ação aprovado · Reunião 15/12
                </p>
                <h2 className="font-editorial text-lg sm:text-xl text-[#1E2817] leading-snug">
                  Estratégia Caminho das Índias: âncoras, inimigo, mecanismo e linhas editoriais
                </h2>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-[11px] font-semibold shrink-0">
              {showStrategyBrief ? (
                <>
                  Recolher
                  <ChevronUp className="w-3.5 h-3.5 text-[#C5F04A]" />
                </>
              ) : (
                <>
                  Ver estratégia
                  <ChevronDown className="w-3.5 h-3.5 text-[#C5F04A]" />
                </>
              )}
            </span>
          </button>

          {showStrategyBrief && (
            <div className="pt-3 border-t border-dashed border-[#D8CEB9] grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs text-[#2F3B27] leading-relaxed">
              <div className="rounded-xl bg-[#F7F4EA] border border-[#DFD7C4] p-3.5 space-y-1.5">
                <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
                  Contrato de sucesso
                </p>
                <p>
                  Expandir a percepção de especialista técnica de marketing rumo à cadeira de uma marca pessoal rara, culta e inimitável: reconhecida como uma mulher culta, curiosa e criteriosa, capaz de ler história, arquitetura, moda, economia e comportamento humano em qualquer lugar do mundo.
                </p>
                <p className="pt-1">
                  <strong className="text-[#1E2817]">Evidências de sucesso:</strong> qualidade dos comentários (debate e posicionamento), qualidade de quem chega no direct e responde stories, efeito novela e comentários espontâneos de mudança de perspectiva.
                </p>
              </div>

              <div className="rounded-xl bg-[#F7F4EA] border border-[#DFD7C4] p-3.5 space-y-1.5">
                <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
                  Inimigo, mecanismo & trinca
                </p>
                <p>
                  <strong className="text-[#1E2817]">Inimigo em comum:</strong> a Lente do Algoritmo (o hábito cultural de julgar culturas inteiras, mercados e profissionais por trechos, nunca uma pessoa nem o povo indiano).
                </p>
                <p>
                  <strong className="text-[#1E2817]">Mecanismo de combate:</strong> Olhar Raro & Cara (Choque/achado estranho → Escavação → Espelho/AHA → Aterrissagem).
                </p>
                <p>
                  <strong className="text-[#1E2817]">Trinca arquetípica:</strong> Investigadora/sábia + Esteta/soberana + Humor (autoironia inteligente).
                </p>
              </div>

              <div className="rounded-xl bg-[#F7F4EA] border border-[#DFD7C4] p-3.5 space-y-1">
                <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
                  As 5 cidades âncoras
                </p>
                <p><strong className="text-[#1E2817]">1. Valor percebido:</strong> excelência é rara e o que é raro deve ser caro.</p>
                <p><strong className="text-[#1E2817]">2. Tempo, maestria & toque humano:</strong> luxo real no que não pode ser acelerado nem imitado por IA.</p>
                <p><strong className="text-[#1E2817]">3. Hospitalidade intencional:</strong> servir em nível extremo cria respeito e dignidade.</p>
                <p><strong className="text-[#1E2817]">4. Causa raiz:</strong> investigar a história real por trás das aparências.</p>
                <p><strong className="text-[#1E2817]">5. Soberania & responsabilidade:</strong> autonomia e prosperidade vêm de legado, nunca de vitimismo.</p>
              </div>

              <div className="rounded-xl bg-[#263D1A] text-[#FAF6EC] p-3.5 space-y-1.5">
                <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#C5F04A]">
                  3 linhas editoriais & combinados pós-reunião
                </p>
                <p><strong className="text-[#C5F04A]">Furar Bolha & Repertório:</strong> curiosidade universal, contraste Brasil x mundo e alto compartilhamento.</p>
                <p><strong className="text-[#C5F04A]">Lente Rara & Cara:</strong> arquitetura, moda, artesania e hospitalidade conectadas ao olhar de especialistas.</p>
                <p><strong className="text-[#C5F04A]">Novela Familiar:</strong> Jornada do Herói e apego de temporada até o casamento.</p>
                <p className="pt-1 border-t border-white/15 text-[11.5px] text-[#DCE6C9]">
                  <strong>Fechado em call:</strong> sem CTA comercial forçado pra A Cúpula (posicionamento implícito), sempre usar "especialista" no fechamento, 3 hooks por vídeo pra Reels de Teste e gravação no Blackmagic Camera.
                </p>
              </div>
            </div>
          )}
        </LaceCard>
      )}

      {/* Diandra's Clean Radar VIDI Filters: All (default, Diandra first) | Diandra's Ideas | Lorena's Curation */}
      {isDiandra && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setActiveLane('all');
              setFilterTag('all');
            }}
            className={`text-left rounded-2xl p-3.5 border-2 transition-all cursor-pointer ${
              activeLane === 'all'
                ? 'bg-[#263D1A] border-[#C5F04A] text-[#FAF6EC] shadow-md'
                : 'bg-[#FAF6EC]/95 border-[#D5CBB5] text-[#1E2817] hover:border-[#799349]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold">
                <Sparkles
                  className={`w-4 h-4 ${
                    activeLane === 'all' ? 'text-[#C5F04A]' : 'text-[#4A6D38]'
                  }`}
                />
                Todas as pautas
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  activeLane === 'all'
                    ? 'bg-[#C5F04A] text-[#1D3014]'
                    : 'bg-[#E6EAD2] text-[#263D1A]'
                }`}
              >
                {allPendingCount > 0
                  ? `${allPendingCount} novas`
                  : `${enrichedCurations.length}`}
              </span>
            </div>
            <p
              className={`text-[11.5px] leading-relaxed ${
                activeLane === 'all' ? 'text-[#D6E0C5]' : 'text-[#55614A]'
              }`}
            >
              Fila completa começando pelas suas 5 ideias e seguindo para o Daily.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveLane('diandra');
              setFilterTag('all');
            }}
            className={`text-left rounded-2xl p-3.5 border-2 transition-all cursor-pointer ${
              activeLane === 'diandra'
                ? 'bg-[#9E1F24] border-[#F8D08B] text-[#FAF6EC] shadow-md'
                : 'bg-[#FAF6EC]/95 border-[#D5CBB5] text-[#1E2817] hover:border-[#9E1F24]/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold">
                <Star
                  className={`w-4 h-4 ${
                    activeLane === 'diandra' ? 'text-[#F8D08B]' : 'text-[#9E1F24]'
                  }`}
                />
                Suas ideias · Diva na Cadeira
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  activeLane === 'diandra'
                    ? 'bg-[#F8D08B] text-[#4E1114]'
                    : 'bg-[#F9E3E4] text-[#8B181D]'
                }`}
              >
                {diandraPendingCount > 0
                  ? `${diandraPendingCount} novas`
                  : `${diandraEntries.length}`}
              </span>
            </div>
            <p
              className={`text-[11.5px] leading-relaxed ${
                activeLane === 'diandra' ? 'text-[#F6DCDB]' : 'text-[#55614A]'
              }`}
            >
              Histórias de marca do seu banco para o @segueadi (Vermelho).
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveLane('curadoria');
              setFilterTag('all');
            }}
            className={`text-left rounded-2xl p-3.5 border-2 transition-all cursor-pointer ${
              activeLane === 'curadoria'
                ? 'bg-[#7A4B11] border-[#F6D58E] text-[#FAF6EC] shadow-md'
                : 'bg-[#FAF6EC]/95 border-[#D5CBB5] text-[#1E2817] hover:border-[#C2922B]/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold">
                <BookOpen
                  className={`w-4 h-4 ${
                    activeLane === 'curadoria' ? 'text-[#F6D58E]' : 'text-[#9A6316]'
                  }`}
                />
                Substack & Mapa Mental
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  activeLane === 'curadoria'
                    ? 'bg-[#F6D58E] text-[#452804]'
                    : 'bg-[#FBF1D6] text-[#7A4B11]'
                }`}
              >
                {curadoriaPendingCount > 0
                  ? `${curadoriaPendingCount} novas`
                  : `${curadoriaEntries.length}`}
              </span>
            </div>
            <p
              className={`text-[11.5px] leading-relaxed ${
                activeLane === 'curadoria' ? 'text-[#F6E8CA]' : 'text-[#55614A]'
              }`}
            >
              Pautas de Substack no Escritório e Mapa Mental para o @segueadi.daily.
            </p>
          </button>
        </div>
      )}

      {isAdmin && showForm && (
        <LaceCard accent="clip" className="p-5 sm:p-6">
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#263D1A]">
                {editingId
                  ? 'Editar pauta'
                  : isDiandra
                    ? 'Adicionar caso de marca pessoal'
                    : 'Adicionar achado de curadoria'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-lg text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isDiandra ? (
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#55614A] mb-1">
                    Origem da pauta
                  </label>
                  <select
                    value={form.lane}
                    onChange={(e) => {
                      const nextLane = e.target.value as RadarLane;
                      setForm({
                        ...form,
                        lane: nextLane,
                        profileLabel: nextLane === 'diandra' ? '@segueadi' : '@segueadi.daily',
                        tag:
                          nextLane === 'diandra'
                            ? 'Diva na Cadeira · Nada é Óbvio'
                            : 'Substack no Escritório',
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                  >
                    <option value="diandra">Sugestão da Diandra (entra primeiro)</option>
                    <option value="curadoria">Curadoria Lorena (@segueadi.daily)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#55614A] mb-1">
                    Formato
                  </label>
                  <input
                    type="text"
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                    placeholder="Ex: Diva na Cadeira · Nada é Óbvio"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#55614A] mb-1">
                    Perfil
                  </label>
                  <select
                    value={form.profileLabel}
                    onChange={(e) => setForm({ ...form, profileLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                  >
                    <option value="@segueadi">@segueadi (Vermelho)</option>
                    <option value="@segueadi.daily">@segueadi.daily (Amarelo)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#55614A] mb-1">
                    Cidade
                  </label>
                  <select
                    value={form.cityLabel}
                    onChange={(e) => setForm({ ...form, cityLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                  >
                    <option value="Intenção">Intenção</option>
                    <option value="Ponteiro">Ponteiro</option>
                    <option value="Constância">Constância</option>
                    <option value="Repertório">Repertório</option>
                    <option value="Liberdade">Liberdade</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#55614A] mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as CurationStatus })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                  >
                    {Object.entries(CURATION_STATUS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#55614A] mb-1">
                    Link de apoio (opcional, deixe vazio para Diva na Cadeira)
                  </label>
                  <input
                    type="url"
                    value={form.source_url}
                    onChange={(e) => setForm({ ...form, source_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                  />
                </div>
              </div>
            ) : (
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#55614A] mb-1">
                    {isNatalia ? 'Tema / Tag' : 'Lugar / Tag'}
                  </label>
                  <input
                    type="text"
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                    placeholder={isNatalia ? 'Antropologia · 4 telas' : 'Jaipur · 1876'}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#55614A] mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as CurationStatus })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                  >
                    {Object.entries(CURATION_STATUS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#55614A] mb-1">
                    Link fonte
                  </label>
                  <input
                    type="url"
                    value={form.source_url}
                    onChange={(e) => setForm({ ...form, source_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">
                Título simples (o que aconteceu de verdade) *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">
                O que aconteceu (texto simples)
              </label>
              <textarea
                rows={4}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">
                {isDiandra ? 'Conexão com marca pessoal / pergunta aberta' : 'Tese / Efeito Eureka'}
              </label>
              <textarea
                rows={3}
                value={form.thesis}
                onChange={(e) => setForm({ ...form, thesis: e.target.value })}
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-sm"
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

      {viewMode === 'tinder' && laneEntries.length > 0 ? (
        <TinderReviewDeck
          key={`${client.id}-${activeLane}`}
          items={tinderCards}
          clientId={client.id}
          emptyTitle={
            isCarol
              ? 'Você passou por todos os 12 artigos'
              : activeLane === 'diandra'
                ? 'Suas ideias revisadas'
                : activeLane === 'curadoria'
                  ? 'Curadoria do Daily revisada'
                  : 'Radar VIDI revisado'
          }
          emptySubtitle={
            isCarol
              ? 'Os artigos escolhidos e os áudios que você gravou já ficaram salvos aqui pra eu te devolver o esqueleto.'
              : 'Você já avaliou todas as pautas novas desta fila. Tudo o que você aprovou, escreveu ou gravou em áudio já foi salvo na nuvem para a Lorena.'
          }
          approveLabel={isCarol ? 'Quero esse' : 'Quero falar'}
          rejectLabel={isCarol ? 'Pular' : 'Descartar'}
          showAdjustButton={false}
          enableLineComments={false}
          enableAudioNote={(isDiandra || isCarol) && !isCollaborator}
          enableQuickTextNote={(isDiandra || isCarol) && !isCollaborator}
          quickTextPlaceholder={
            isCarol
              ? 'Se preferir deixar escrito em 1 frase o que veio na cabeça sobre esse artigo (sem ChatGPT)...'
              : 'Escreva aqui sua opinião, um caso da VIDI ou o ajuste que você quer fazer nesse tema...'
          }
          extraAfterBody={isDiandra || isCarol}
          onDecide={(card, decision, note) => handleDecideCuration(card.id, decision, note)}
          onSaveNote={(card, note) => handleSaveReactionDirect(card.id, note)}
          onUndo={handleUndoCuration}
          onSwitchToList={() => setViewMode('list')}
        />
      ) : laneEntries.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {[1, 2].map((slot) => (
            <LaceCard
              key={slot}
              compact
              className="p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#E6EAD2] text-[#263D1A] font-typewriter text-[10.5px] font-bold">
                    História {String(slot).padStart(2, '0')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#ECE7D8] text-[#5C6752]">
                    Em breve
                  </span>
                </div>

                <div className="h-8 rounded-lg border border-dashed border-[#D8CEB9] bg-[#F7F3E9]/70 flex items-center px-3">
                  <span className="text-xs text-[#8C9683]">Título da história</span>
                </div>

                <div className="min-h-[88px] rounded-xl border border-dashed border-[#D8CEB9] bg-[#F7F3E9]/55 p-3">
                  <span className="text-xs text-[#8C9683]">Pesquisa e história</span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#263D1A] text-[#FAF6EC]">
                  <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#C5F04A] mb-1.5 inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Ângulo & tese
                  </p>
                  <div className="min-h-[44px] rounded-lg border border-dashed border-white/20 bg-white/5 px-3 py-2 flex items-center">
                    <span className="text-xs text-[#C7D4B6]/70">Espaço reservado</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-dashed border-[#D8CEB9]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold text-[#55614A] inline-flex items-center gap-1">
                    <MessageSquare className="w-3 h-3 text-[#799349]" />
                    {isAna ? 'Notas · Ana Eliza e Camila' : `Nota de ${client.name}`}
                  </span>
                </div>
                <div className="px-2.5 py-2 rounded-lg bg-[#F7F3E9]/80 border border-dashed border-[#D4CBB6] text-xs text-[#9AA391]">
                  Espaço reservado para comentários
                </div>
              </div>
            </LaceCard>
          ))}
        </div>
      ) : (
        <>
          {uniqueLineTags.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(isAna || isCarol) && (
                <span className="px-2 py-0.5 rounded-md bg-[#FAF6EC]/80 text-[#55614A] font-typewriter text-[10px] uppercase tracking-wider font-bold">
                  {isCarol ? 'Cidade' : 'Linha editorial'}
                </span>
              )}
              <button
                type="button"
                onClick={() => setFilterTag('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer shadow-xs ${
                  filterTag === 'all'
                    ? 'bg-[#263D1A] text-[#FAF6EC]'
                    : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
                }`}
              >
                Todas ({laneEntries.length})
              </button>
              {uniqueLineTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setFilterTag(tag)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer shadow-xs ${
                    filterTag === tag
                      ? 'bg-[#263D1A] text-[#FAF6EC]'
                      : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {filteredEntries.length === 1 ? (
            <div className="max-w-lg mx-auto">
              {renderCurationCard(filteredEntries[0])}
            </div>
          ) : isDesktopGrid ? (
            <div className="grid grid-cols-2 gap-5 items-start">
              <div className="flex flex-col gap-5 min-w-0">
                {leftColumnEntries.map((entry) => renderCurationCard(entry))}
              </div>
              <div className="flex flex-col gap-5 min-w-0">
                {rightColumnEntries.map((entry) => renderCurationCard(entry))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {filteredEntries.map((entry) => renderCurationCard(entry))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
