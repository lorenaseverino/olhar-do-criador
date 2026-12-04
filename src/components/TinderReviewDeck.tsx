import React, { useMemo, useRef, useState } from 'react';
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
} from 'lucide-react';
import { LaceCard } from './StationeryUI';

export interface TinderCardData {
  id: number;
  code?: string;
  title: string;
  badge: string;
  subBadge?: string;
  body: string;
  extraLabel?: string;
  extraText?: string;
  externalUrl?: string;
  externalLabel?: string;
  existingNote?: string;
  currentStatus: string;
}

export type TinderDecision = 'approve' | 'adjust' | 'reject';

interface TinderReviewDeckProps {
  items: TinderCardData[];
  emptyTitle?: string;
  emptySubtitle?: string;
  approveLabel?: string;
  adjustLabel?: string;
  rejectLabel?: string;
  showAdjustButton?: boolean;
  onDecide: (item: TinderCardData, decision: TinderDecision, note: string) => Promise<boolean>;
  onUndo?: (item: TinderCardData) => Promise<boolean>;
  onSwitchToList?: () => void;
}

export const TinderReviewDeck: React.FC<TinderReviewDeckProps> = ({
  items,
  emptyTitle = 'Fila zerada!',
  emptySubtitle = 'Você já passou por todos os itens pendentes. Suas respostas foram salvas na nuvem para a Lorena.',
  approveLabel = 'Aprovar',
  adjustLabel = 'Pedir ajuste',
  rejectLabel = 'Não gostei',
  showAdjustButton = true,
  onDecide,
  onUndo,
  onSwitchToList,
}) => {
  const [skippedIds, setSkippedIds] = useState<number[]>([]);
  const [history, setHistory] = useState<
    { item: TinderCardData; decision: TinderDecision; note: string }[]
  >([]);
  const [noteOpen, setNoteOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<TinderDecision | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Drag / Swipe physics
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [flyOut, setFlyOut] = useState<'left' | 'right' | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; lockedAxis: 'x' | 'y' | null } | null>(null);

  const orderedQueue = useMemo(() => {
    const active = items.filter((i) => !skippedIds.includes(i.id));
    const skipped = items.filter((i) => skippedIds.includes(i.id));
    return [...active, ...skipped];
  }, [items, skippedIds]);

  const current = orderedQueue[0] ?? null;
  const nextCard = orderedQueue[1] ?? null;

  const triggerDecision = async (decision: TinderDecision, customNote?: string) => {
    if (!current || saving) return;

    if (decision === 'adjust' && customNote === undefined) {
      setNoteDraft(current.existingNote || '');
      setPendingAction('adjust');
      setNoteOpen(true);
      return;
    }

    setSaving(true);
    setFlyOut(decision === 'approve' ? 'right' : 'left');

    const finalNote = customNote !== undefined ? customNote : noteDraft || current.existingNote || '';
    const ok = await onDecide(current, decision, finalNote);

    setTimeout(() => {
      setFlyOut(null);
      setDragX(0);
      setNoteOpen(false);
      setPendingAction(null);
      setNoteDraft('');
      setExpanded(false);
      setSaving(false);
      if (ok) {
        setHistory((prev) => [{ item: current, decision, note: finalNote }, ...prev.slice(0, 19)]);
      }
    }, 220);
  };

  const handleUndo = async () => {
    const last = history[0];
    if (!last || !onUndo || saving) return;
    setSaving(true);
    const ok = await onUndo(last.item);
    if (ok) {
      setHistory((prev) => prev.slice(1));
      setSkippedIds((prev) => prev.filter((id) => id !== last.item.id));
    }
    setSaving(false);
  };

  const handleSkip = () => {
    if (!current || orderedQueue.length <= 1) return;
    setSkippedIds((prev) => [...prev.filter((id) => id !== current.id), current.id]);
    setNoteOpen(false);
    setPendingAction(null);
    setNoteDraft('');
    setExpanded(false);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (noteOpen || saving) return;
    const tag = (e.target as HTMLElement).tagName.toLowerCase();
    if (['button', 'a', 'textarea', 'input'].includes(tag)) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, lockedAxis: null };
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    if (!dragStartRef.current.lockedAxis) {
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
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
        <div className="w-12 h-12 rounded-2xl bg-[#E6EAD2] flex items-center justify-center mx-auto">
          <Sparkles className="w-6 h-6 text-[#263D1A]" />
        </div>
        <h2 className="font-editorial text-3xl text-[#1E2817]">{emptyTitle}</h2>
        <p className="text-sm text-[#4F5B46] max-w-md mx-auto leading-relaxed">
          {emptySubtitle}
        </p>

        {history.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <span className="px-3 py-1 rounded-full bg-[#C8DF8A] text-[#1D3014] text-xs font-semibold">
              {approvedCount} aprovados
            </span>
            {showAdjustButton && (
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
                {adjustCount} para ajustar
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-[#F9E3E4] text-[#8B181D] text-xs font-semibold">
              {rejectCount} reprovados
            </span>
          </div>
        )}

        {onSwitchToList && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onSwitchToList}
              className="px-4 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
            >
              Ver todos na lista completa
            </button>
          </div>
        )}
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
    <div className="space-y-4 max-w-[680px] mx-auto">
      {/* Progress bar */}
      <div className="flex items-center justify-between px-1 text-xs text-[#FAF6EC]">
        <span className="inline-flex items-center gap-2 font-medium bg-[#1F3115]/85 border border-[#617D47]/60 px-3 py-1 rounded-full">
          <span className="w-2 h-2 rounded-full bg-[#C5F04A]" />
          Restam {orderedQueue.length} {orderedQueue.length === 1 ? 'item' : 'itens'} para decidir
        </span>
        <span className="hidden sm:inline text-[11px] bg-[#1F3115]/75 px-3 py-1 rounded-full text-[#DCE4C4]">
          Arraste para a direita para aprovar ou esquerda para recusar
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
            transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
            opacity: flyOut ? 0 : 1,
            touchAction: 'pan-y',
          }}
          className="relative z-10 cursor-grab active:cursor-grabbing"
        >
          {/* Dynamic Tinder Stamp overlays */}
          {approveOpacity > 0.05 && (
            <div
              style={{ opacity: approveOpacity }}
              className="pointer-events-none absolute top-8 left-8 z-30 border-4 border-[#263D1A] bg-[#C8DF8A]/95 text-[#1D3014] px-4 py-1.5 rounded-xl font-typewriter font-bold text-lg uppercase tracking-widest -rotate-12 shadow-lg"
            >
              {approveLabel}
            </div>
          )}
          {rejectOpacity > 0.05 && (
            <div
              style={{ opacity: rejectOpacity }}
              className="pointer-events-none absolute top-8 right-8 z-30 border-4 border-[#9E1F24] bg-[#F9E3E4]/95 text-[#8B181D] px-4 py-1.5 rounded-xl font-typewriter font-bold text-lg uppercase tracking-widest rotate-12 shadow-lg"
            >
              {rejectLabel}
            </div>
          )}

          <LaceCard className="p-5 sm:p-6 space-y-4">
            {/* Header badges + Docs link */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#D5CBB5] pb-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {current.code && (
                  <span className="px-2 py-0.5 rounded-md bg-[#263D1A] text-[#FAF6EC] font-mono text-xs font-bold">
                    {current.code}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-[#E6EAD2] text-[#263D1A] text-[11px] font-semibold">
                  {current.badge}
                </span>
                {current.subBadge && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F5EFE0] border border-[#D9CFAF] text-[#55614A] text-[11px] font-medium">
                    {current.subBadge}
                  </span>
                )}
              </div>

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

            {/* Title */}
            <div>
              <h2 className="font-editorial text-2xl sm:text-[26px] font-medium text-[#1E2817] leading-snug">
                {current.title}
              </h2>
            </div>

            {/* Extra box (e.g., Thesis / Connection to Personal Brand for Radar items) */}
            {current.extraText && (
              <div className="rounded-xl bg-[#EEF3DF] border border-[#C7D4A6] px-4 py-3 space-y-1">
                {current.extraLabel && (
                  <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#3D5B2B]">
                    {current.extraLabel}
                  </p>
                )}
                <p className="text-xs sm:text-sm text-[#1E2817] leading-relaxed">
                  {current.extraText}
                </p>
              </div>
            )}

            {/* Main readable body */}
            {current.body && (
              <div className="space-y-2">
                <div
                  className={`rounded-xl bg-white/95 border border-[#DFD7C4] p-4 text-xs sm:text-sm text-[#263020] leading-relaxed whitespace-pre-line overflow-y-auto transition-all ${
                    expanded ? 'max-h-[540px]' : 'max-h-[260px]'
                  }`}
                >
                  {current.body}
                </div>
                {current.body.length > 480 && (
                  <button
                    type="button"
                    onClick={() => setExpanded((p) => !p)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A6D38] hover:text-[#263D1A] cursor-pointer"
                  >
                    {expanded ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        Recolher texto
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        Expandir texto inteiro
                      </>
                    )}
                  </button>
                )}
              </div>
            )}

            {/* Existing note preview */}
            {current.existingNote && !noteOpen && (
              <div className="rounded-xl bg-[#FAF4E1] border border-[#E5D39E] px-3.5 py-2.5 text-xs text-[#4A3B00]">
                <strong>Sua nota anterior:</strong> {current.existingNote}
              </div>
            )}

            {/* Inline comment / adjust box */}
            {noteOpen ? (
              <div className="rounded-xl bg-[#FBF6E6] border border-[#DFC77B] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#4A3B00] flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {pendingAction === 'adjust'
                      ? 'O que você quer ajustar nesse item?'
                      : pendingAction === 'reject'
                        ? 'Por que não curtiu? (opcional)'
                        : 'Algum comentário junto com a aprovação? (opcional)'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setNoteOpen(false);
                      setPendingAction(null);
                    }}
                    className="p-1 rounded hover:bg-black/5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 text-[#55614A]" />
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Escreva do seu jeito, bem direto..."
                  className="w-full p-2.5 rounded-xl bg-white border border-[#D4CBB6] text-xs sm:text-sm focus:outline-none focus:border-[#4A6D38]"
                  autoFocus
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNoteOpen(false);
                      setPendingAction(null);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs text-[#55614A] hover:bg-black/5 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      void triggerDecision(pendingAction ?? 'adjust', noteDraft.trim())
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                    {saving ? 'Salvando...' : 'Confirmar e ir para o próximo'}
                  </button>
                </div>
              </div>
            ) : (
              /* Quick toggle to add comment before swiping */
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setNoteDraft(current.existingNote || '');
                    setPendingAction('approve');
                    setNoteOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#55614A] hover:text-[#263D1A] cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Adicionar comentário antes de decidir
                </button>
                {orderedQueue.length > 1 && (
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#55614A] hover:text-[#263D1A] cursor-pointer"
                  >
                    Pular por enquanto
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Big Tactile Tinder Action Buttons */}
            <div className="pt-3 border-t border-dashed border-[#D5CBB5] flex items-center justify-center gap-3 sm:gap-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => void triggerDecision('reject')}
                className="flex-1 max-w-[170px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#FCE7E8] hover:bg-[#F7D4D6] border-2 border-[#C83E43]/40 text-[#8B181D] font-semibold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer shadow-xs"
              >
                <X className="w-5 h-5" />
                {rejectLabel}
              </button>

              {showAdjustButton && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void triggerDecision('adjust')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-[#FEF4D6] hover:bg-[#FAE9B4] border-2 border-[#D4A429]/45 text-[#664A00] font-semibold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer shadow-xs"
                >
                  <Pencil className="w-4 h-4" />
                  {adjustLabel}
                </button>
              )}

              <button
                type="button"
                disabled={saving}
                onClick={() => void triggerDecision('approve')}
                className="flex-1 max-w-[170px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#263D1A] hover:bg-[#1B2E12] border-2 border-[#4A6D38] text-[#FAF6EC] font-semibold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer shadow-sm"
              >
                <Check className="w-5 h-5 text-[#C5F04A]" />
                {approveLabel}
              </button>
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
            —{' '}
            {history[0].decision === 'approve'
              ? 'Aprovado'
              : history[0].decision === 'adjust'
                ? 'Pedido de ajuste salvo'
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
