import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Check,
  Pencil,
  RotateCcw,
  ExternalLink,
  SkipForward,
  Sparkles,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Cloud,
  Calendar,
} from 'lucide-react';
import { LaceCard } from './StationeryUI';
import { FormattedScriptDoc } from './FormattedScriptDoc';
import { AudioNoteRecorder } from './AudioNoteRecorder';
import { RadarMatrixBlock } from './RadarMatrixBlock';
import {
  countLineComments,
  parseClientNotes,
  serializeClientNotes,
} from '../lib/lineComments';
import {
  parseReactionWithAudio,
  serializeReactionWithAudio,
} from '../lib/audioNotes';

export interface TinderCardData {
  id: number;
  code?: string;
  title: string;
  badge: string;
  subBadge?: string;
  dateBadge?: string;
  originBadge?: string;
  originTone?: 'media' | 'instagram';
  body: string;
  extraLabel?: string;
  extraText?: string;
  extraAccent?: 'red' | 'green' | 'amber';
  externalUrl?: string;
  externalLabel?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  existingNote?: string;
  currentStatus: string;
}

export type TinderDecision = 'approve' | 'adjust' | 'reject';

interface TinderReviewDeckProps {
  items: TinderCardData[];
  clientId?: number;
  emptyTitle?: string;
  emptySubtitle?: string;
  approveLabel?: string;
  adjustLabel?: string;
  rejectLabel?: string;
  showAdjustButton?: boolean;
  enableLineComments?: boolean;
  enableAudioNote?: boolean;
  enableQuickTextNote?: boolean;
  quickTextPlaceholder?: string;
  extraAfterBody?: boolean;
  onDecide: (item: TinderCardData, decision: TinderDecision, note: string) => Promise<boolean>;
  onSaveNote?: (item: TinderCardData, note: string) => Promise<boolean>;
  onUndo?: (item: TinderCardData) => Promise<boolean>;
  onSwitchToList?: () => void;
}

export const TinderReviewDeck: React.FC<TinderReviewDeckProps> = ({
  items,
  clientId,
  emptyTitle = 'Fila zerada!',
  emptySubtitle = 'Você já passou por todos os itens pendentes. Suas respostas foram salvas na nuvem para a Lorena.',
  approveLabel = 'Aprovar',
  adjustLabel = 'Ajustar',
  rejectLabel = 'Reprovar',
  showAdjustButton = true,
  enableLineComments = true,
  enableAudioNote = false,
  enableQuickTextNote = false,
  quickTextPlaceholder = 'Escreva aqui sua opinião, ajuste ou exemplo que veio na cabeça...',
  extraAfterBody = false,
  onDecide,
  onSaveNote,
  onUndo,
  onSwitchToList,
}) => {
  const [skippedIds, setSkippedIds] = useState<number[]>([]);
  const [decidedIds, setDecidedIds] = useState<number[]>([]);
  const [history, setHistory] = useState<
    { item: TinderCardData; decision: TinderDecision; note: string }[]
  >([]);
  const [liveNotesMap, setLiveNotesMap] = useState<Record<number, string>>({});
  const [justSavedNote, setJustSavedNote] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [quickTextDraft, setQuickTextDraft] = useState('');
  const [savingQuickText, setSavingQuickText] = useState(false);

  const [generalNoteOpen, setGeneralNoteOpen] = useState(false);
  const [generalNoteDraft, setGeneralNoteDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Drag / Swipe physics
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [flyOut, setFlyOut] = useState<'left' | 'right' | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; lockedAxis: 'x' | 'y' | null } | null>(null);

  const orderedQueue = useMemo(() => {
    const remaining = items.filter((i) => !decidedIds.includes(i.id));
    const active = remaining.filter((i) => !skippedIds.includes(i.id));
    const skipped = remaining.filter((i) => skippedIds.includes(i.id));
    return [...active, ...skipped];
  }, [items, skippedIds, decidedIds]);

  const current = orderedQueue[0] ?? null;
  const nextCard = orderedQueue[1] ?? null;

  const currentNotes = current
    ? (liveNotesMap[current.id] ?? current.existingNote ?? '')
    : '';
  const parsedAudio = useMemo(() => parseReactionWithAudio(currentNotes), [currentNotes]);
  const textOnlyNotes = parsedAudio.textNote;
  const lineCommentCount = useMemo(() => countLineComments(textOnlyNotes), [textOnlyNotes]);
  const parsedCurrentNotes = useMemo(() => parseClientNotes(textOnlyNotes), [textOnlyNotes]);

  useEffect(() => {
    setGeneralNoteOpen(false);
    setGeneralNoteDraft('');
    setExpanded(false);
    setSaveError(null);
    if (current) {
      const raw = liveNotesMap[current.id] ?? current.existingNote ?? '';
      const parsed = parseReactionWithAudio(raw);
      setQuickTextDraft(parsed.textNote);
    } else {
      setQuickTextDraft('');
    }
  }, [current?.id]);

  const handlePersistNotes = async (nextFullNotes: string): Promise<boolean> => {
    if (!current) return false;
    setSaveError(null);
    setLiveNotesMap((prev) => ({ ...prev, [current.id]: nextFullNotes }));
    if (onSaveNote) {
      const ok = await onSaveNote(current, nextFullNotes);
      if (ok) {
        setJustSavedNote(true);
        setTimeout(() => setJustSavedNote(false), 2500);
        return true;
      } else {
        setSaveError('Não foi possível salvar na nuvem agora. Tente clicar em Salvar novamente.');
        return false;
      }
    }
    return true;
  };

  const handlePersistTextNotes = async (nextTextNotes: string) => {
    setQuickTextDraft(nextTextNotes);
    const merged = serializeReactionWithAudio(parsedAudio.audioPaths, nextTextNotes);
    await handlePersistNotes(merged);
  };

  const handlePersistQuickText = async () => {
    if (!current || savingQuickText) return;
    setSavingQuickText(true);
    const merged = serializeReactionWithAudio(parsedAudio.audioPaths, quickTextDraft);
    await handlePersistNotes(merged);
    setSavingQuickText(false);
  };

  const handlePersistAudioPaths = async (nextAudioPaths: string[]): Promise<boolean> => {
    const latestText = enableQuickTextNote ? quickTextDraft : textOnlyNotes;
    const merged = serializeReactionWithAudio(nextAudioPaths, latestText);
    return handlePersistNotes(merged);
  };

  const triggerDecision = async (decision: TinderDecision, overrideNotes?: string) => {
    if (!current || saving) return;

    const effectiveNotes =
      overrideNotes !== undefined
        ? overrideNotes
        : enableQuickTextNote
          ? serializeReactionWithAudio(parsedAudio.audioPaths, quickTextDraft)
          : currentNotes;

    // If user taps the center "Ajustar" circle with ZERO line comments and no general note yet,
    // guide her to comment on a line or type a quick note instead of sending an empty adjust request!
    if (decision === 'adjust' && overrideNotes === undefined && !effectiveNotes.trim()) {
      setGeneralNoteDraft(parsedCurrentNotes.generalNote);
      setGeneralNoteOpen(true);
      return;
    }

    setSaving(true);
    setSaveError(null);
    setLiveNotesMap((prev) => ({ ...prev, [current.id]: effectiveNotes }));

    const ok = await onDecide(current, decision, effectiveNotes);

    if (!ok) {
      setSaving(false);
      setDragX(0);
      setSaveError('Não foi possível salvar sua resposta na nuvem. Verifique a conexão e tente de novo.');
      return;
    }

    setFlyOut(decision === 'approve' ? 'right' : 'left');

    setTimeout(() => {
      setDecidedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
      setFlyOut(null);
      setDragX(0);
      setGeneralNoteOpen(false);
      setGeneralNoteDraft('');
      setExpanded(false);
      setSaving(false);
      setHistory((prev) => [
        { item: current, decision, note: effectiveNotes },
        ...prev.slice(0, 19),
      ]);
    }, 220);
  };

  const handleConfirmAdjustWithGeneralNote = async () => {
    if (!current) return;
    const serialized = serializeClientNotes(
      parsedCurrentNotes.lineComments,
      generalNoteDraft.trim(),
      parsedCurrentNotes.checkedBeats
    );
    setLiveNotesMap((prev) => ({ ...prev, [current.id]: serialized }));
    await triggerDecision('adjust', serialized);
  };

  const handleUndo = async () => {
    const last = history[0];
    if (!last || !onUndo || saving) return;
    setSaving(true);
    const ok = await onUndo(last.item);
    if (ok) {
      setHistory((prev) => prev.slice(1));
      setDecidedIds((prev) => prev.filter((id) => id !== last.item.id));
      setSkippedIds((prev) => prev.filter((id) => id !== last.item.id));
    }
    setSaving(false);
  };

  const handleSkip = () => {
    if (!current || orderedQueue.length <= 1) return;
    setSkippedIds((prev) => [...prev.filter((id) => id !== current.id), current.id]);
    setGeneralNoteOpen(false);
    setGeneralNoteDraft('');
    setExpanded(false);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (generalNoteOpen || saving) return;
    const target = e.target as HTMLElement;
    const tag = target.tagName.toLowerCase();
    if (['button', 'a', 'textarea', 'input'].includes(tag)) return;
    if (target.closest('button, a, textarea, input')) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, lockedAxis: null };
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    if (!dragStartRef.current.lockedAxis) {
      if (Math.abs(dx) > 12 || Math.abs(dy) > 12) {
        dragStartRef.current.lockedAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
    }

    if (dragStartRef.current.lockedAxis === 'x') {
      setDragX(dx);
    }
  };

  const onPointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartRef.current = null;

    if (dragX > 110) {
      void triggerDecision('approve');
    } else if (dragX < -110) {
      void triggerDecision('reject');
    } else {
      setDragX(0);
    }
  };

  if (!current) {
    const approvedCount = history.filter((h) => h.decision === 'approve').length;
    const adjustCount = history.filter((h) => h.decision === 'adjust').length;
    const rejectCount = history.filter((h) => h.decision === 'reject').length;

    return (
      <LaceCard compact className="p-8 sm:p-10 text-center space-y-4 max-w-xl mx-auto">
        <div className="w-14 h-14 rounded-full bg-[#22C55E]/15 flex items-center justify-center mx-auto">
          <Sparkles className="w-7 h-7 text-[#16A34A]" />
        </div>
        <h2 className="font-editorial text-3xl text-[#1E2817]">{emptyTitle}</h2>
        <p className="text-sm text-[#4F5B46] max-w-md mx-auto leading-relaxed">
          {emptySubtitle}
        </p>

        {history.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <span className="px-3 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-semibold">
              {approvedCount} aprovados
            </span>
            {showAdjustButton && (
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
                {adjustCount} com ajustes
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-[#FEE2E2] text-[#B91C1C] text-xs font-semibold">
              {rejectCount} reprovados
            </span>
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
          {history.length > 0 && onUndo && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleUndo()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EFE9D8] hover:bg-[#E4DCC6] text-[#263D1A] text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Desfazer última decisão
            </button>
          )}
          {onSwitchToList && (
            <button
              type="button"
              onClick={onSwitchToList}
              className="px-4 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
            >
              Ver todos na lista completa
            </button>
          )}
        </div>
      </LaceCard>
    );
  }

  const swipeTranslate =
    flyOut === 'right' ? 480 : flyOut === 'left' ? -480 : dragX;
  const swipeRotate =
    flyOut === 'right' ? 14 : flyOut === 'left' ? -14 : dragX / 26;
  const approveOpacity = flyOut === 'right' ? 1 : Math.min(1, Math.max(0, (dragX - 30) / 90));
  const rejectOpacity = flyOut === 'left' ? 1 : Math.min(1, Math.max(0, (-dragX - 30) / 90));

  return (
    <div className="space-y-4 max-w-[720px] mx-auto">
      {/* Progress bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#FAF6EC]">
        <span className="inline-flex items-center gap-2 font-medium bg-[#1F3115]/85 border border-[#617D47]/60 px-3 py-1 rounded-full">
          <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
          Restam {orderedQueue.length} {orderedQueue.length === 1 ? 'item' : 'itens'} para decidir
        </span>
        <span className="hidden sm:inline text-[11px] bg-[#1F3115]/75 px-3 py-1 rounded-full text-[#DCE4C4]">
          Arraste o topo para a direita (aprovar) ou esquerda (reprovar)
        </span>
      </div>

      {/* Card Stack Container */}
      <div className="relative pt-1 pb-2">
        {/* Subtle next card peeking behind */}
        {nextCard && (
          <div
            aria-hidden="true"
            className="hidden sm:block absolute inset-x-4 top-4 bottom-0 rounded-2xl bg-[#F2ECD9]/75 border border-[#D4CBB6] scale-[0.97] translate-y-2 pointer-events-none"
          />
        )}

        {/* Active Swipeable Card */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            transform: `translateX(${swipeTranslate}px) rotate(${swipeRotate}deg)`,
            transition: isDragging
              ? 'none'
              : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
            opacity: flyOut ? 0 : 1,
            touchAction: 'pan-y',
          }}
          className="relative z-10"
        >
          {/* Classic Tinder Stamp Overlays */}
          {approveOpacity > 0.05 && (
            <div
              style={{ opacity: approveOpacity }}
              className="pointer-events-none absolute top-10 left-8 z-30 border-4 border-[#22C55E] bg-white/95 text-[#16A34A] px-5 py-1.5 rounded-xl font-bold text-xl uppercase tracking-widest -rotate-12 shadow-lg"
            >
              {approveLabel}
            </div>
          )}
          {rejectOpacity > 0.05 && (
            <div
              style={{ opacity: rejectOpacity }}
              className="pointer-events-none absolute top-10 right-8 z-30 border-4 border-[#E53935] bg-white/95 text-[#DC2626] px-5 py-1.5 rounded-xl font-bold text-xl uppercase tracking-widest rotate-12 shadow-lg"
            >
              {rejectLabel}
            </div>
          )}

          <LaceCard className="p-4 sm:p-6 space-y-4">
            {/* Draggable Card Header + Docs link */}
            <div className="cursor-grab active:cursor-grabbing space-y-2.5 border-b border-dashed border-[#D5CBB5] pb-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {current.code && (
                    <span className="px-2 py-0.5 rounded-md bg-[#263D1A] text-[#FAF6EC] font-mono text-xs font-bold">
                      {current.code}
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E6EAD2] text-[#263D1A] text-[11px] font-semibold">
                    {current.badge}
                  </span>
                  {current.originBadge && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        current.originTone === 'instagram'
                          ? 'bg-[#F9E3E4] text-[#8B181D] border border-[#E5B8BA]'
                          : 'bg-[#F2EFE4] text-[#3F4A36] border border-[#D8CEB9]'
                      }`}
                    >
                      {current.originBadge}
                    </span>
                  )}
                  {current.dateBadge && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF2D6] border border-[#E4C97A] text-[#5C4600] text-[11px] font-semibold">
                      <Calendar className="w-3 h-3" />
                      {current.dateBadge}
                    </span>
                  )}
                  {lineCommentCount > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#92400E] text-[11px] font-semibold">
                      <MessageSquare className="w-3 h-3" />
                      {lineCommentCount} {lineCommentCount === 1 ? 'linha comentada' : 'linhas comentadas'}
                    </span>
                  )}
                  {justSavedNote && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16A34A]">
                      <Cloud className="w-3.5 h-3.5" />
                      Salvo
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {current.secondaryUrl && (
                    <a
                      href={current.secondaryUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F9E3E4] hover:bg-[#F3CFD1] text-[#8B181D] text-xs font-semibold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {current.secondaryLabel || 'Abrir Design'}
                    </a>
                  )}
                  {current.externalUrl && (
                    <a
                      href={current.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECEFD9] hover:bg-[#DFE6C3] text-[#263D1A] text-xs font-semibold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {current.externalLabel || 'Abrir no Docs'}
                    </a>
                  )}
                </div>
              </div>

              <h2 className="font-editorial text-2xl sm:text-[26px] font-medium text-[#1E2817] leading-snug">
                {current.title}
              </h2>
            </div>

            {/* Extra box before body (default for non-Radar cards) */}
            {!extraAfterBody && current.extraText && (
              <RadarMatrixBlock
                thesis={current.extraText}
                accent={current.extraAccent || 'green'}
                fallbackLabel={current.extraLabel}
              />
            )}

            {/* Clean Doc-Style Readable Body with Per-Line Comments */}
            {current.body && (
              <div className="space-y-2">
                {enableLineComments && (
                  <div className="flex items-center justify-between gap-2 px-1">
                    <span className="text-[11px] text-[#5D6A53] inline-flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#7E9A46]" />
                      Clique em qualquer linha do texto para comentar direto nela
                    </span>
                    {current.body.length > 520 && (
                      <button
                        type="button"
                        onClick={() => setExpanded((p) => !p)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#355A24] hover:text-[#1D3014] cursor-pointer shrink-0"
                      >
                        {expanded ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            Recolher
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            Expandir tudo
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}

                <div
                  className={`rounded-2xl bg-white border border-[#DED6C3] p-4 sm:p-5 overflow-y-auto shadow-inner transition-all ${
                    expanded ? 'max-h-[70vh]' : 'max-h-[380px]'
                  }`}
                >
                  <FormattedScriptDoc
                    bodyText={current.body}
                    clientNotes={textOnlyNotes}
                    enableLineComments={enableLineComments}
                    onNotesChange={(nextText) => {
                      setQuickTextDraft(nextText);
                      setLiveNotesMap((prev) => ({
                        ...prev,
                        [current.id]: serializeReactionWithAudio(parsedAudio.audioPaths, nextText),
                      }));
                    }}
                    onSaveNotes={handlePersistTextNotes}
                  />
                </div>
              </div>
            )}

            {/* Extra box after body (structured Casa Vorus Matrix on Radar VIDI) */}
            {extraAfterBody && current.extraText && (
              <RadarMatrixBlock
                thesis={current.extraText}
                accent={current.extraAccent || 'green'}
                fallbackLabel={current.extraLabel}
              />
            )}

            {/* Audio Note Recorder directly on Tinder card (e.g. Radar VIDI) */}
            {enableAudioNote && clientId && (
              <AudioNoteRecorder
                clientId={clientId}
                audioPaths={parsedAudio.audioPaths}
                onAudioPathsChange={handlePersistAudioPaths}
                label="Mande um áudio com sua opinião sobre esse tema (ou suba do gravador)"
                compact
              />
            )}

            {/* Direct Written Opinion Box directly on Tinder card (Radar VIDI) */}
            {enableQuickTextNote && (
              <div
                className="rounded-xl bg-[#FAF8F1] border border-[#DED5BF] p-3 space-y-2"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`tinder-quick-note-${current.id}`}
                    className="text-[11.5px] font-semibold text-[#2E3C23] inline-flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#4A6D38]" />
                    Sua opinião por escrito
                  </label>
                  <span className="text-[11px] font-semibold text-[#16A34A] inline-flex items-center gap-1">
                    {justSavedNote ? (
                      <>
                        <Cloud className="w-3.5 h-3.5" />
                        Salvo na nuvem
                      </>
                    ) : (
                      <span className="text-[#6B7664] font-normal">Salva na nuvem ao sair ou clicar em Salvar</span>
                    )}
                  </span>
                </div>
                <textarea
                  id={`tinder-quick-note-${current.id}`}
                  rows={2}
                  value={quickTextDraft}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQuickTextDraft(val);
                    setLiveNotesMap((prev) => ({
                      ...prev,
                      [current.id]: serializeReactionWithAudio(parsedAudio.audioPaths, val),
                    }));
                  }}
                  onBlur={() => {
                    const currentSerialized = serializeReactionWithAudio(
                      parsedAudio.audioPaths,
                      quickTextDraft
                    );
                    if (currentSerialized !== (current.existingNote ?? '')) {
                      void handlePersistQuickText();
                    }
                  }}
                  placeholder={quickTextPlaceholder}
                  className="w-full p-2.5 rounded-xl bg-white border border-[#D4CBB6] text-xs sm:text-sm text-[#1E2817] focus:outline-none focus:border-[#4A6D38]"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={savingQuickText}
                    onClick={() => void handlePersistQuickText()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#263D1A] hover:bg-[#1D3014] disabled:opacity-50 text-[#FAF6EC] text-xs font-semibold cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                    {savingQuickText ? 'Salvando...' : 'Salvar texto'}
                  </button>
                </div>
              </div>
            )}

            {saveError && (
              <div className="rounded-xl bg-[#FDECEC] border border-[#E5B8BA] px-3.5 py-2.5 text-xs font-medium text-[#9E1F24]">
                {saveError}
              </div>
            )}

            {/* Existing general note preview (only when quick text box isn't already showing it) */}
            {!enableQuickTextNote && parsedCurrentNotes.generalNote && !generalNoteOpen && (
              <div className="rounded-xl bg-[#FAF4E1] border border-[#E5D39E] px-3.5 py-2.5 text-xs text-[#4A3B00]">
                <strong>Observação geral:</strong> {parsedCurrentNotes.generalNote}
              </div>
            )}

            {/* Optional General Note Box (opens only if user taps Adjust with 0 comments) */}
            {generalNoteOpen && (
              <div
                className="rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/45 p-3.5 space-y-2.5"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <label className="text-xs font-semibold text-[#78350F] flex items-center gap-1.5">
                      <Pencil className="w-3.5 h-3.5 text-[#D97706]" />
                      O que você quer ajustar neste roteiro?
                    </label>
                    <p className="text-[11px] text-[#92400E] mt-0.5">
                      Você também pode clicar em qualquer linha lá em cima para comentar no trecho exato.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGeneralNoteOpen(false)}
                    className="p-1 rounded hover:bg-black/5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 text-[#78350F]" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={generalNoteDraft}
                  onChange={(e) => setGeneralNoteDraft(e.target.value)}
                  placeholder="Ex: gostei da ideia, mas queria mudar o começo..."
                  className="w-full p-2.5 rounded-xl bg-white border border-[#E5C97B] text-xs sm:text-sm focus:outline-none focus:border-[#D97706]"
                  autoFocus
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setGeneralNoteOpen(false)}
                    className="px-3 py-1.5 rounded-lg text-xs text-[#78350F] hover:bg-black/5 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={saving || (!generalNoteDraft.trim() && lineCommentCount === 0)}
                    onClick={() => void handleConfirmAdjustWithGeneralNote()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {saving ? 'Salvando...' : 'Enviar pedido de ajuste'}
                  </button>
                </div>
              </div>
            )}

            {/* CLASSIC TINDER CIRCULAR ACTION BAR: BIG RED X + SMART CENTER + BIG GREEN CHECK */}
            <div className="pt-4 border-t border-dashed border-[#D5CBB5] flex items-center justify-center gap-2.5 sm:gap-7">
              {/* Small Undo Circle */}
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  disabled={saving || history.length === 0 || !onUndo}
                  onClick={() => void handleUndo()}
                  title="Desfazer última decisão"
                  aria-label="Desfazer última decisão"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white hover:bg-[#FAF5E4] border border-[#DDD4BF] text-[#B47B14] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center shadow-xs transition-transform active:scale-90 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <span className="text-[10px] font-medium text-[#6C7762]">Voltar</span>
              </div>

              {/* BIG SOLID RED CIRCLE WITH WHITE X */}
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void triggerDecision('reject')}
                  aria-label={rejectLabel}
                  className="w-14 h-14 sm:w-[70px] sm:h-[70px] rounded-full bg-[#E53935] hover:bg-[#CC2925] text-white flex items-center justify-center shadow-lg shadow-[#E53935]/35 ring-4 ring-[#E53935]/15 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <X className="w-7 h-7 sm:w-9 sm:h-9 stroke-[3]" />
                </button>
                <span className="text-[11px] font-bold text-[#B91C1C]">{rejectLabel}</span>
              </div>

              {/* SMART CENTER CIRCLE: Lights up when line comments exist, otherwise subtle optional adjust */}
              {showAdjustButton && (
                <div className="flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void triggerDecision('adjust')}
                    title={
                      lineCommentCount > 0
                        ? `Enviar para ajuste com seus ${lineCommentCount} comentários`
                        : 'Pedir ajuste (comente nas linhas acima ou clique aqui)'
                    }
                    aria-label={adjustLabel}
                    className={`relative w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer ${
                      lineCommentCount > 0
                        ? 'bg-[#F59E0B] hover:bg-[#D97706] text-white shadow-md shadow-[#F59E0B]/35 ring-4 ring-[#F59E0B]/20'
                        : 'bg-white hover:bg-[#FEF8E3] border-2 border-[#E5C16A] text-[#B47408] shadow-xs'
                    }`}
                  >
                    <Pencil className="w-4 h-4 sm:w-5 sm:h-5" />
                    {lineCommentCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#1E2817] text-[#FAF6EC] text-[10px] font-bold flex items-center justify-center shadow">
                        {lineCommentCount}
                      </span>
                    )}
                  </button>
                  <span className="text-[10.5px] font-semibold text-[#92400E]">
                    {lineCommentCount > 0 ? 'Mandar ajustes' : adjustLabel}
                  </span>
                </div>
              )}

              {/* BIG SOLID GREEN CIRCLE WITH WHITE CHECK (VEZINHO VERDE) */}
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void triggerDecision('approve')}
                  aria-label={approveLabel}
                  className="w-14 h-14 sm:w-[70px] sm:h-[70px] rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white flex items-center justify-center shadow-lg shadow-[#22C55E]/35 ring-4 ring-[#22C55E]/15 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Check className="w-7 h-7 sm:w-9 sm:h-9 stroke-[3]" />
                </button>
                <span className="text-[11px] font-bold text-[#15803D]">{approveLabel}</span>
              </div>

              {/* Small Skip Circle */}
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  disabled={saving || orderedQueue.length <= 1}
                  onClick={handleSkip}
                  title="Pular para ver depois"
                  aria-label="Pular para ver depois"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white hover:bg-[#F3EFE2] border border-[#DDD4BF] text-[#55614A] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center shadow-xs transition-transform active:scale-90 cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <span className="text-[10px] font-medium text-[#6C7762]">Depois</span>
              </div>
            </div>
          </LaceCard>
        </div>
      </div>

      {/* Recent decisions mini-strip */}
      {history.length > 0 && (
        <div className="rounded-2xl bg-[#1F3115]/85 border border-[#617D47]/50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#E4EAD0]">
          <span className="truncate">
            Última decisão:{' '}
            <strong className="text-white">
              {history[0].item.code ? `${history[0].item.code} · ` : ''}
              {history[0].item.title}
            </strong>{' '}
            ·{' '}
            {history[0].decision === 'approve'
              ? 'Aprovado'
              : history[0].decision === 'adjust'
                ? 'Enviado com ajustes'
                : 'Reprovado'}
          </span>
          <div className="flex items-center gap-3 shrink-0">
            {onUndo && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleUndo()}
                className="inline-flex items-center gap-1 text-[#F8D08B] hover:underline font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Desfazer
              </button>
            )}
            {onSwitchToList && (
              <button
                type="button"
                onClick={onSwitchToList}
                className="text-[#C5F04A] hover:underline font-semibold cursor-pointer"
              >
                Ver lista
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
