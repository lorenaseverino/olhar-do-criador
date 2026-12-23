import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { Check, Cloud, Loader2, MessageSquare, Pencil, Plus, X } from 'lucide-react';

interface CollapsibleNoteBoxProps {
  id?: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  onSave: () => Promise<boolean>;
  placeholder?: string;
  addLabel?: string;
  saveLabel?: string;
  emptyHint?: string;
  error?: string;
  externalSaved?: boolean;
  rows?: number;
  maxRows?: number;
  tone?: 'subtle' | 'deck';
  stopPointerPropagation?: boolean;
}

/**
 * Caixa de notas colapsável: fica recolhida exibindo o texto salvo (ou um botão compacto
 * para adicionar nota) e abre o editor apenas durante a edição. Ao salvar, mostra transição
 * clara ("Salvando..." -> "Salvo!") e recolhe automaticamente em seguida.
 */
export function CollapsibleNoteBox({
  id,
  label,
  value,
  onChange,
  onSave,
  placeholder = 'Escreva sua nota aqui...',
  addLabel = 'Adicionar nota',
  saveLabel = 'Salvar texto',
  emptyHint,
  error,
  externalSaved = false,
  rows = 3,
  maxRows = 6,
  tone = 'subtle',
  stopPointerPropagation = false,
}: CollapsibleNoteBoxProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [localDraft, setLocalDraft] = useState(value);
  const [savePhase, setSavePhase] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [justSavedBadge, setJustSavedBadge] = useState(false);
  const [localError, setLocalError] = useState('');

  const snapshotRef = useRef(value);
  const latestValueRef = useRef(value);
  latestValueRef.current = isEditing ? localDraft : value;

  useEffect(() => {
    if (!isEditing) {
      setLocalDraft(value);
    }
  }, [value, isEditing]);

  const isMountedRef = useRef(true);
  const collapseTimerRef = useRef<number | null>(null);
  const badgeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (collapseTimerRef.current) window.clearTimeout(collapseTimerRef.current);
      if (badgeTimerRef.current) window.clearTimeout(badgeTimerRef.current);
    };
  }, []);

  const activeText = isEditing ? localDraft : value;
  const hasText = value.trim().length > 0;
  const computedRows = Math.min(
    maxRows,
    Math.max(rows, Math.ceil((activeText.length || 40) / 56))
  );
  const displayError = error || localError;
  const showCloudBadge = justSavedBadge || externalSaved;

  const openEditor = () => {
    if (collapseTimerRef.current) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    snapshotRef.current = value;
    setLocalDraft(value);
    setLocalError('');
    setSavePhase('idle');
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (collapseTimerRef.current) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    setLocalDraft(snapshotRef.current);
    onChange(snapshotRef.current);
    setLocalError('');
    setSavePhase('idle');
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (savePhase === 'saving') return;
    setLocalError('');
    setSavePhase('saving');
    try {
      const ok = await onSave();
      if (!isMountedRef.current) return;
      if (!ok) {
        setSavePhase('idle');
        if (!error) {
          setLocalError('Não foi possível salvar agora. Tente novamente.');
        }
        return;
      }
      snapshotRef.current = latestValueRef.current;
      setSavePhase('saved');
      setJustSavedBadge(true);
      if (badgeTimerRef.current) window.clearTimeout(badgeTimerRef.current);
      badgeTimerRef.current = window.setTimeout(() => {
        if (isMountedRef.current) setJustSavedBadge(false);
      }, 4000);

      collapseTimerRef.current = window.setTimeout(() => {
        if (!isMountedRef.current) return;
        setIsEditing(false);
        setSavePhase('idle');
      }, 750);
    } catch {
      if (!isMountedRef.current) return;
      setSavePhase('idle');
      setLocalError('Não foi possível salvar agora. Tente novamente.');
    }
  };

  const pointerHandlers = stopPointerPropagation
    ? { onPointerDown: (e: PointerEvent) => e.stopPropagation() }
    : {};

  if (!isEditing) {
    if (!hasText) {
      return (
        <div className="space-y-1.5" {...pointerHandlers}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={openEditor}
              className={
                tone === 'deck'
                  ? 'w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#FAF8F1] hover:bg-[#F3EFE2] border border-dashed border-[#D4CBB6] hover:border-[#8CA362] text-left transition-colors cursor-pointer group'
                  : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F7F4EA] hover:bg-[#EEE8D7] border border-[#E2DAC4] hover:border-[#B6C596] text-[11.5px] font-semibold text-[#425335] transition-colors cursor-pointer'
              }
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Plus className="w-3.5 h-3.5 text-[#5D7A43] shrink-0" />
                <span className="truncate">{addLabel}</span>
              </span>
              {tone === 'deck' && emptyHint && (
                <span className="text-[11px] text-[#6B7664] font-normal shrink-0">
                  {emptyHint}
                </span>
              )}
            </button>
          </div>
          {showCloudBadge && (
            <span className="text-[10.5px] text-[#16A34A] inline-flex items-center gap-1 font-semibold">
              <Cloud className="w-3 h-3" />
              Salvo na nuvem
            </span>
          )}
        </div>
      );
    }

    return (
      <div
        className={
          tone === 'deck'
            ? 'rounded-xl bg-[#FAF8F1] border border-[#DED5BF] p-3 space-y-1.5'
            : 'rounded-xl bg-[#FAF8F1] border border-[#E5DEC9] px-3 py-2.5 space-y-1.5'
        }
        {...pointerHandlers}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-semibold text-[#55614A] inline-flex items-center gap-1.5">
            <MessageSquare className="w-3 h-3 text-[#799349] shrink-0" />
            {label}
          </span>
          <div className="flex items-center gap-2">
            {showCloudBadge && (
              <span className="text-[10.5px] text-[#16A34A] inline-flex items-center gap-1 font-semibold">
                <Cloud className="w-3 h-3" />
                Salvo na nuvem
              </span>
            )}
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white hover:bg-[#EEF2E5] border border-[#D9D0BA] text-[11px] font-semibold text-[#2E3C23] transition-colors cursor-pointer"
            >
              <Pencil className="w-3 h-3 text-[#4A6D38]" />
              Editar
            </button>
          </div>
        </div>
        <p className="text-xs sm:text-[13px] text-[#1E2817] whitespace-pre-wrap leading-relaxed">
          {value}
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        tone === 'deck'
          ? 'rounded-xl bg-[#FAF8F1] border border-[#8CA362] p-3 space-y-2 shadow-xs'
          : 'rounded-xl bg-[#FAF8F1] border border-[#8CA362] p-2.5 space-y-2 shadow-xs'
      }
      {...pointerHandlers}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <label
          htmlFor={id}
          className="text-[11px] font-semibold text-[#2E3C23] inline-flex items-center gap-1.5"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[#4A6D38] shrink-0" />
          {label}
        </label>
        {savePhase === 'saved' && (
          <span className="text-[10.5px] text-[#16A34A] inline-flex items-center gap-1 font-semibold">
            <Cloud className="w-3 h-3" />
            Salvo na nuvem
          </span>
        )}
      </div>

      {displayError && (
        <p className="text-[11px] text-[#9E1F24] bg-[#FDECEC] border border-[#F2C3C5] rounded-lg px-2.5 py-1.5">
          {displayError}
        </p>
      )}

      <textarea
        id={id}
        autoFocus
        rows={computedRows}
        value={localDraft}
        disabled={savePhase === 'saving'}
        onChange={(e) => {
          const next = e.target.value;
          setLocalDraft(next);
          onChange(next);
        }}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            e.preventDefault();
            void handleSave();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            handleCancel();
          }
        }}
        placeholder={placeholder}
        className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#D4CBB6] text-xs sm:text-sm text-[#1E2817] focus:outline-none focus:border-[#4A6D38] disabled:opacity-60"
      />

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={savePhase === 'saving'}
          onClick={handleCancel}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#F1ECE0] border border-[#D8CFBA] text-xs font-medium text-[#525E47] disabled:opacity-50 transition-colors cursor-pointer"
        >
          <X className="w-3 h-3" />
          Cancelar
        </button>
        <button
          type="button"
          disabled={savePhase === 'saving'}
          onClick={() => void handleSave()}
          className={
            savePhase === 'saved'
              ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold transition-colors cursor-pointer'
              : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#263D1A] hover:bg-[#1D3014] disabled:opacity-65 text-[#FAF6EC] text-xs font-semibold transition-colors cursor-pointer'
          }
        >
          {savePhase === 'saving' ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin text-[#C5F04A]" />
              Salvando...
            </>
          ) : savePhase === 'saved' ? (
            <>
              <Check className="w-3.5 h-3.5 text-white" />
              Salvo!
            </>
          ) : (
            <>
              <Check className="w-3 h-3 text-[#C5F04A]" />
              {saveLabel}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
