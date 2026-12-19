import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronUp, MessageSquarePlus, Save } from 'lucide-react';

export interface CollapsibleNoteBoxProps {
  id?: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  onSave: () => unknown;
  placeholder?: string;
  addLabel?: string;
  saveLabel?: string;
  rows?: number;
  maxRows?: number;
  externalSaved?: boolean;
}

export const CollapsibleNoteBox: React.FC<CollapsibleNoteBoxProps> = ({
  id,
  label,
  value,
  onChange,
  onSave,
  placeholder = 'Escreva sua observação...',
  addLabel = 'Adicionar observação',
  saveLabel = 'Salvar observação',
  rows = 2,
  maxRows = 6,
  externalSaved = false,
}) => {
  const hasContent = value.trim().length > 0;
  const [open, setOpen] = useState(hasContent);

  useEffect(() => {
    if (hasContent) setOpen(true);
  }, [hasContent]);

  const computedRows = Math.min(
    maxRows,
    Math.max(rows, value.split('\n').length)
  );

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C665A] hover:text-[#1D3528] transition-colors cursor-pointer"
      >
        <MessageSquarePlus className="w-3.5 h-3.5" />
        {addLabel}
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[11px] font-bold uppercase tracking-wider text-[#5C665A]"
        >
          {label}
        </label>
        {!hasContent && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A8378] hover:text-[#1D3528] cursor-pointer"
          >
            Recolher
            <ChevronUp className="w-3 h-3" />
          </button>
        )}
        {hasContent && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A8378] hover:text-[#1D3528] cursor-pointer"
            aria-label="Alternar observações"
          >
            <ChevronDown className="w-3 h-3" />
          </button>
        )}
      </div>

      <textarea
        id={id}
        rows={computedRows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#D8CEB9] bg-[#FAF6EC]/70 px-3 py-2 text-xs text-[#1D3528] placeholder:text-[#8E968B] focus:outline-none focus:border-[#1D3528]"
      />

      <div className="flex items-center justify-end gap-2">
        {externalSaved && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
            <Check className="w-3.5 h-3.5" />
            Salvo
          </span>
        )}
        <button
          type="button"
          onClick={() => void onSave()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D3528] hover:bg-[#14261C] px-3 py-1.5 text-[11px] font-semibold text-[#FAF6EC] transition-colors cursor-pointer"
        >
          <Save className="w-3 h-3" />
          {saveLabel}
        </button>
      </div>
    </div>
  );
};
