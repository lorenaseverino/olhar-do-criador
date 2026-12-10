import React, { useMemo, useState } from 'react';
import {
  MessageSquarePlus,
  MessageSquare,
  Check,
  X,
  Trash2,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import {
  parseClientNotes,
  serializeClientNotes,
  type LineCommentEntry,
} from '../lib/lineComments';

interface DocBlock {
  kind: 'section' | 'alert' | 'meta' | 'line';
  lineKey?: string;
  label?: string;
  text: string;
}

const SECTION_HEADINGS = new Set([
  'instruções especialista',
  'instrucoes especialista',
  'instruções editor',
  'instrucoes editor',
  'hooks do anúncio',
  'hooks do anuncio',
  'corpo do anúncio',
  'corpo do anuncio',
  'roteiro',
  'legenda',
  'versão reels',
  'versao reels',
  'espaço para percepções pessoais',
  'espaco para percepcoes pessoais',
]);

function stripMarkdownSyntaxForSnippet(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
    .replace(/\\([\[\]#_*])/g, '$1')
    .replace(/[*#`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function unescapeDocText(raw: string): string {
  return raw
    .replace(/\\\[/g, '[')
    .replace(/\\\]/g, ']')
    .replace(/\\#/g, '#')
    .replace(/\\_/g, '_')
    .replace(/\\\*/g, '•');
}

function formatLinkLabel(label: string, url: string): string {
  const cleanLabel = label.replace(/\*{1,3}/g, '').replace(/\\_/g, '_').trim();
  if (!cleanLabel || /^https?:\/\//i.test(cleanLabel)) {
    try {
      const u = new URL(url);
      const host = u.hostname.replace(/^www\./, '');
      if (host.includes('instagram.com')) return 'Ver referência no Instagram';
      if (host.includes('tiktok.com')) return 'Ver vídeo no TikTok';
      if (host.includes('youtube.com') || host.includes('youtu.be')) return 'Ver vídeo no YouTube';
      if (host.includes('drive.google.com')) return 'Abrir pasta no Drive';
      if (host.includes('facebook.com')) return 'Ver referência no Meta Ads';
      return `Abrir link (${host})`;
    } catch {
      return 'Abrir referência';
    }
  }
  return cleanLabel;
}

/**
 * Renders Google Docs inline markdown (**bold**, *italic*, ***bold italic***, [label](url))
 * as clean formatted React nodes with ZERO visible raw asterisks.
 */
function renderInlineDocText(raw: string): React.ReactNode {
  const text = unescapeDocText(raw);
  const nodes: React.ReactNode[] = [];
  const tokenRegex =
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*\*([^*]+)\*\*\*|\*\*([^*]+)\*\*|\*([^*\n]+)\*|(https?:\/\/[^\s)]+)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const plain = text.slice(lastIndex, match.index).replace(/\*/g, '');
      if (plain) nodes.push(<React.Fragment key={keyIdx++}>{plain}</React.Fragment>);
    }

    if (match[1] !== undefined && match[2] !== undefined) {
      const url = match[2];
      const label = formatLinkLabel(match[1], url);
      nodes.push(
        <a
          key={keyIdx++}
          href={url}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-0.5 text-[#355A24] underline decoration-[#9BAE68] underline-offset-2 hover:text-[#1D3014] font-medium break-words"
        >
          {label}
          <ExternalLink className="w-3 h-3 inline shrink-0" />
        </a>
      );
    } else if (match[3] !== undefined) {
      nodes.push(
        <strong key={keyIdx++} className="font-semibold italic text-[#1E2817]">
          {match[3]}
        </strong>
      );
    } else if (match[4] !== undefined) {
      nodes.push(
        <strong key={keyIdx++} className="font-semibold text-[#1E2817]">
          {match[4]}
        </strong>
      );
    } else if (match[5] !== undefined) {
      nodes.push(
        <em key={keyIdx++} className="italic text-[#4A5A40]">
          {match[5]}
        </em>
      );
    } else if (match[6] !== undefined) {
      const url = match[6];
      nodes.push(
        <a
          key={keyIdx++}
          href={url}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-0.5 text-[#355A24] underline decoration-[#9BAE68] underline-offset-2 hover:text-[#1D3014] font-medium"
        >
          {formatLinkLabel('', url)}
          <ExternalLink className="w-3 h-3 inline shrink-0" />
        </a>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    const tail = text.slice(lastIndex).replace(/\*/g, '');
    if (tail) nodes.push(<React.Fragment key={keyIdx++}>{tail}</React.Fragment>);
  }

  return nodes;
}

/**
 * Splits dense single-cell Google Doc table scripts into readable beat/paragraph lines
 * so Diandra can read comfortably and comment on each specific line.
 */
function splitDenseTableParagraph(cellText: string): string[] {
  const cleaned = cellText.trim();
  if (!cleaned) return [];

  // Split on double spaces (Google Docs table paragraph breaks) or before inline cut cues / hooks
  let parts = cleaned
    .split(/\s{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  // If still a single very long monologue (> 260 chars), split cleanly into readable 1-2 sentence lines
  const refined: string[] = [];
  for (const part of parts) {
    if (part.length > 260 && !part.includes('http')) {
      const sentences = part.match(/[^.!?…]+[.!?…]+["”)]*(?:\s+|$)|[^.!?…]+$/g);
      if (sentences && sentences.length > 2) {
        let buf = '';
        for (const s of sentences) {
          const piece = s.trim();
          if (!piece) continue;
          if ((buf + ' ' + piece).trim().length > 190 && buf) {
            refined.push(buf.trim());
            buf = piece;
          } else {
            buf = buf ? `${buf} ${piece}` : piece;
          }
        }
        if (buf.trim()) refined.push(buf.trim());
        continue;
      }
    }
    refined.push(part);
  }

  return refined;
}

function stripGoogleDocFootnotes(rawText: string): string {
  const lines = rawText.replace(/\r\n/g, '\n').replace(/\u000b/g, '\n').split('\n');
  const out: string[] = [];
  let inFootnoteBlock = false;

  for (const line of lines) {
    if (/^\[\^c\d+\]:/.test(line.trim())) {
      inFootnoteBlock = true;
      continue;
    }
    if (inFootnoteBlock) {
      if (line.startsWith('    ') || line.startsWith('\t') || !line.trim()) {
        continue;
      }
      inFootnoteBlock = false;
    }
    out.push(line.replace(/\[\^c\d+\]/g, ''));
  }

  return out.join('\n');
}

function parseScriptToBlocks(rawText: string): DocBlock[] {
  const normalized = stripGoogleDocFootnotes(rawText);

  const rawLines = normalized.split('\n');
  const blocks: DocBlock[] = [];
  let lineCounter = 0;

  for (const rawLine of rawLines) {
    let line = rawLine.trim();
    if (!line) continue;

    // Skip markdown table divider rows and horizontal rules
    if (/^\|?[\s\-:|]+\|?$/.test(line) || /^-{3,}$/.test(line)) continue;

    const isTableRow = line.startsWith('|') && line.endsWith('|');
    if (isTableRow) {
      line = line.slice(1, -1).trim();
      if (!line) continue;
    }

    // Remove leading markdown heading markers (#, ##, ###)
    const isHeading = /^#{1,3}\s+/.test(line);
    const withoutHashes = line.replace(/^#{1,3}\s+/, '').trim();
    const plain = stripMarkdownSyntaxForSnippet(withoutHashes);
    const plainLower = plain.toLowerCase();

    if (!plain) continue;

    // Attention notes added by Lorena
    if (plain.startsWith('ATENÇÃO')) {
      blocks.push({ kind: 'alert', text: withoutHashes });
      continue;
    }

    // Hide redundant top Doc headers already shown in the card title
    // Note: stripMarkdownSyntaxForSnippet removes '#' characters, so "[R5 - #1] + Lorena"
    // becomes "[R5 - 1] + Lorena". Match with or without '#'.
    if (
      (isHeading &&
        (/^(Reels|Carrossel|Anúncio)\s*\d*/i.test(plain) ||
          /^\[R[x\d]+\s*(?:-\s*#?\d+)?\]/i.test(plain) ||
          /^\[\s*\]\s*\+\s*lorena/i.test(plain) ||
          /^postado\s+sem$/i.test(plain))) ||
      /^\[R[x\d]+\s*(?:-\s*#?\d+)?\]\s*\+\s*lorena/i.test(plain) ||
      /^\[\s*\]\s*\+\s*lorena/i.test(plain) ||
      /^R[x\d]+\s*-\s*#?\d+\s*\+\s*lorena/i.test(plain)
    ) {
      continue;
    }

    if (/^(Y\d+|C\d+|R\d+)$/i.test(plain)) {
      continue;
    }

    // Section headers (Roteiro, Legenda, Instruções Especialista, Instruções Editor, Hooks, Corpo...)
    if (SECTION_HEADINGS.has(plainLower)) {
      blocks.push({ kind: 'section', text: plain });
      continue;
    }

    // Slide headers (Slide 1, Slide 2...) or Título / Thumb lines
    if (/^(Slide\s+\d+|Título:|Sugestão\s*\d*:|Thumb:)/i.test(plain)) {
      if (/^Slide\s+\d+/i.test(plain) && plain.length <= 120) {
        blocks.push({ kind: 'section', text: plain });
        continue;
      }
    }

    // Inline "Roteiro" prefix inside a table cell (e.g. "**Roteiro** ***Após a frase...***")
    let contentLine = withoutHashes;
    if (/^\*\*Roteiro\*\*\s+/i.test(contentLine)) {
      contentLine = contentLine.replace(/^\*\*Roteiro\*\*\s+/i, '').trim();
    }

    // Metadata key: value lines (Linhas Editoriais, Justificativa, Formato, Objetivo, Instruções...)
    const metaMatch = contentLine.match(
      /^\*{1,3}(Linhas?\s+Editoria(?:is|l)[^:*]*|Justificativa|Formato|Objetivo|Instruções\s+de\s+gravação|Instruções\s+de\s+edição|Referência|Inspiração|Nota)\s*:?\*{1,3}\s*:?\s*(.+)$/i
    );
    if (metaMatch) {
      lineCounter += 1;
      blocks.push({
        kind: 'line',
        lineKey: `L${lineCounter}`,
        label: metaMatch[1].replace(/\*/g, '').trim(),
        text: metaMatch[2].trim(),
      });
      continue;
    }

    // Expand dense table cells into clean individual commentable lines
    const subLines = isTableRow ? splitDenseTableParagraph(contentLine) : [contentLine];
    for (const sub of subLines) {
      const subPlain = stripMarkdownSyntaxForSnippet(sub);
      if (!subPlain) continue;
      lineCounter += 1;
      blocks.push({
        kind: 'line',
        lineKey: `L${lineCounter}`,
        text: sub,
      });
    }
  }

  return blocks;
}

interface FormattedScriptDocProps {
  bodyText: string;
  clientNotes?: string;
  enableLineComments?: boolean;
  onNotesChange?: (nextNotes: string) => void;
  onSaveNotes?: (nextNotes: string) => Promise<void> | void;
  compact?: boolean;
}

export const FormattedScriptDoc: React.FC<FormattedScriptDocProps> = ({
  bodyText,
  clientNotes = '',
  enableLineComments = true,
  onNotesChange,
  onSaveNotes,
  compact = false,
}) => {
  const blocks = useMemo(() => parseScriptToBlocks(bodyText), [bodyText]);
  const parsed = useMemo(() => parseClientNotes(clientNotes), [clientNotes]);

  const [activeLineKey, setActiveLineKey] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const [savingLine, setSavingLine] = useState<string | null>(null);

  const openLineComment = (lineKey: string) => {
    const existing = parsed.lineComments[lineKey];
    setActiveLineKey(lineKey);
    setDraftText(existing?.comment ?? '');
  };

  const commitLineComment = async (lineKey: string, rawLineText: string) => {
    const nextMap: Record<string, LineCommentEntry> = { ...parsed.lineComments };
    const trimmed = draftText.trim();

    if (trimmed) {
      nextMap[lineKey] = {
        lineKey,
        snippet: stripMarkdownSyntaxForSnippet(rawLineText).slice(0, 60),
        comment: trimmed,
      };
    } else {
      delete nextMap[lineKey];
    }

    const serialized = serializeClientNotes(nextMap, parsed.generalNote);
    onNotesChange?.(serialized);
    setActiveLineKey(null);
    setDraftText('');

    if (onSaveNotes) {
      setSavingLine(lineKey);
      await onSaveNotes(serialized);
      setSavingLine(null);
    }
  };

  const deleteLineComment = async (lineKey: string) => {
    const nextMap: Record<string, LineCommentEntry> = { ...parsed.lineComments };
    delete nextMap[lineKey];
    const serialized = serializeClientNotes(nextMap, parsed.generalNote);
    onNotesChange?.(serialized);
    if (activeLineKey === lineKey) {
      setActiveLineKey(null);
      setDraftText('');
    }
    if (onSaveNotes) {
      setSavingLine(lineKey);
      await onSaveNotes(serialized);
      setSavingLine(null);
    }
  };

  return (
    <div
      className={`space-y-1.5 ${compact ? 'text-[12.5px]' : 'text-[13.5px] sm:text-[14px]'}`}
      onPointerDown={(e) => {
        if (enableLineComments) e.stopPropagation();
      }}
    >
      {blocks.map((block, idx) => {
        if (block.kind === 'meta') {
          return (
            <div
              key={idx}
              className="text-[11px] font-typewriter uppercase tracking-wider text-[#6A765F] pb-1 border-b border-dashed border-[#E4DCC8]"
            >
              {block.text}
            </div>
          );
        }

        if (block.kind === 'alert') {
          return (
            <div
              key={idx}
              className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-950 my-2"
            >
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{renderInlineDocText(block.text)}</span>
            </div>
          );
        }

        if (block.kind === 'section') {
          return (
            <div
              key={idx}
              className="pt-3 first:pt-0 pb-1 flex items-center gap-2"
            >
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E9EED8] text-[#263D1A] font-typewriter text-[10.5px] font-bold uppercase tracking-wider">
                {block.text}
              </span>
              <span className="flex-1 h-px bg-[#E6DFCE]" />
            </div>
          );
        }

        const lineKey = block.lineKey!;
        const existingComment = parsed.lineComments[lineKey];
        const isEditing = activeLineKey === lineKey;
        const isSavingThis = savingLine === lineKey;

        return (
          <div
            key={lineKey}
            className={`group rounded-xl transition-colors ${
              existingComment || isEditing
                ? 'bg-[#FFFDF3] border border-[#E6D189] px-3 py-2'
                : enableLineComments
                  ? 'hover:bg-[#F5F2E8] px-2.5 py-1.5 border border-transparent'
                  : 'px-1 py-1'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex-1 min-w-0 leading-relaxed text-[#222B1C] ${
                  enableLineComments ? 'cursor-pointer' : ''
                }`}
                onClick={() => {
                  if (enableLineComments && !isEditing) openLineComment(lineKey);
                }}
              >
                {block.label && (
                  <span className="font-semibold text-[#3B5728] mr-1.5">
                    {block.label}:
                  </span>
                )}
                {renderInlineDocText(block.text)}
              </div>

              {enableLineComments && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isEditing) {
                      setActiveLineKey(null);
                    } else {
                      openLineComment(lineKey);
                    }
                  }}
                  title={existingComment ? 'Editar comentário nesta linha' : 'Comentar nesta linha'}
                  className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-semibold transition-all cursor-pointer ${
                    existingComment
                      ? 'bg-[#F7E39E] text-[#5C4200]'
                      : isEditing
                        ? 'bg-[#263D1A] text-white'
                        : 'text-[#6A765F] bg-[#EFEADD]/70 sm:bg-transparent sm:opacity-35 sm:group-hover:opacity-100 hover:bg-[#E7EBD5] hover:text-[#263D1A]'
                  }`}
                >
                  {existingComment ? (
                    <>
                      <MessageSquare className="w-3 h-3" />
                      <span>Editar</span>
                    </>
                  ) : (
                    <>
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Comentar</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Saved inline comment bubble directly underneath this line */}
            {existingComment && !isEditing && (
              <div className="mt-2 pt-2 border-t border-dashed border-[#E6D49A] flex items-start justify-between gap-2">
                <p className="text-xs text-[#594100] leading-snug">
                  <strong className="font-semibold">Comentário:</strong>{' '}
                  {existingComment.comment}
                  {isSavingThis && (
                    <span className="ml-2 text-[10px] text-[#7D6620]">(salvando...)</span>
                  )}
                </p>
                {enableLineComments && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void deleteLineComment(lineKey);
                    }}
                    title="Apagar comentário"
                    className="p-1 rounded text-[#8B6F23] hover:text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* Inline editor directly underneath this exact line */}
            {isEditing && (
              <div
                className="mt-2 pt-2 border-t border-dashed border-[#DFC77B] space-y-2"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void commitLineComment(lineKey, block.text);
                      } else if (e.key === 'Escape') {
                        setActiveLineKey(null);
                      }
                    }}
                    placeholder="Escreva seu comentário para esta linha..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-[#C9B97E] text-xs text-[#1E2817] focus:outline-none focus:border-[#4A6D38]"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => void commitLineComment(lineKey, block.text)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#263D1A] hover:bg-[#1B2D12] text-[#FAF6EC] text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                    Salvar
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLineKey(null)}
                    className="p-1.5 rounded-lg text-[#6A765F] hover:bg-black/5 cursor-pointer shrink-0"
                    aria-label="Fechar"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
