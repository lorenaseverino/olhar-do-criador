import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageSquarePlus,
  MessageSquare,
  Check,
  X,
  Trash2,
  ExternalLink,
  AlertCircle,
  Video,
  Scissors,
  CheckSquare,
  Square,
  Pencil,
  Loader2,
  ChevronDown,
  ChevronUp,
  FileText,
  Copy,
} from 'lucide-react';
import {
  parseClientNotes,
  serializeClientNotes,
  type LineCommentEntry,
} from '../lib/lineComments';
import {
  formatScheduleLine,
  parseScheduleValue,
  type ScriptProductionSchedule,
} from '../lib/scriptSchedule';

interface DocBlock {
  kind: 'section' | 'alert' | 'meta' | 'line' | 'beat';
  lineKey?: string;
  beatNumber?: number;
  rawLineIndex?: number;
  label?: string;
  text: string;
  anaCue?: string;
  editorCue?: string;
}

const BRIEFING_HEADINGS = new Set([
  'teste',
  'objetivo',
  'linha editorial / quadro',
  'linha editorial',
  'direção criativa',
  'direcao criativa',
  'direção visual',
  'direcao visual',
  'instruções especialista',
  'instrucoes especialista',
  'instruções editor',
  'instrucoes editor',
  'justificativa',
  'formato',
  'referência',
  'referencia',
]);

const SECTION_HEADINGS = new Set([
  ...Array.from(BRIEFING_HEADINGS),
  'hooks do anúncio',
  'hooks do anuncio',
  'hooks para teste a/b',
  'hooks extras para teste a/b',
  'hooks alternativos para teste a/b',
  'hooks para teste',
  'hooks (teste a/b)',
  'corpo do anúncio',
  'corpo do anuncio',
  'roteiro',
  'roteiro e decupagem',
  'decupagem',
  'legenda',
  'manual rápido de gravação',
  'manual rapido de gravacao',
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

function cleanLineForCopy(raw: string): string {
  return unescapeDocText(raw)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1')
    .replace(/\*\*\*([^*]+)\*\*\*/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

const SCRIPT_START_HEADINGS = new Set([
  'roteiro',
  'roteiro e decupagem',
  'decupagem',
  'versão reels',
  'versao reels',
]);

const SCRIPT_STOP_HEADINGS = new Set([
  'legenda',
  'manual rápido de gravação',
  'manual rapido de gravacao',
]);

function extractCopyableScriptText(allBlocks: DocBlock[], mainBlocks: DocBlock[]): string {
  const hasExplicitScriptSection = allBlocks.some(
    (b) => b.kind === 'section' && SCRIPT_START_HEADINGS.has(b.text.toLowerCase())
  );

  const collected: string[] = [];
  if (hasExplicitScriptSection) {
    let capturing = false;
    for (const block of allBlocks) {
      if (block.kind === 'section') {
        const low = block.text.toLowerCase();
        if (SCRIPT_START_HEADINGS.has(low)) {
          capturing = true;
          continue;
        }
        if (capturing && SCRIPT_STOP_HEADINGS.has(low)) {
          break;
        }
        continue;
      }
      if (!capturing) continue;
      if (block.kind === 'line' || block.kind === 'beat') {
        const clean = cleanLineForCopy(block.text);
        if (clean) {
          collected.push(block.label ? `${block.label}: ${clean}` : clean);
        }
      }
    }
  } else {
    for (const block of mainBlocks) {
      if (block.kind === 'section') {
        if (SCRIPT_STOP_HEADINGS.has(block.text.toLowerCase())) break;
        continue;
      }
      if (block.kind === 'line' || block.kind === 'beat') {
        const clean = cleanLineForCopy(block.text);
        if (clean) {
          collected.push(block.label ? `${block.label}: ${clean}` : clean);
        }
      }
    }
  }

  return collected.join('\n\n').trim();
}

function extractCopyableCaptionText(allBlocks: DocBlock[]): string {
  const collected: string[] = [];
  let capturing = false;
  for (const block of allBlocks) {
    if (block.kind === 'section') {
      const low = block.text.toLowerCase();
      if (low === 'legenda') {
        capturing = true;
        continue;
      }
      if (capturing) break;
      continue;
    }
    if (!capturing) continue;
    if (block.kind === 'line' || block.kind === 'beat') {
      const clean = cleanLineForCopy(block.text);
      if (clean) {
        collected.push(block.label ? `${block.label}: ${clean}` : clean);
      }
    }
  }
  return collected.join('\n\n').trim();
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for Safari / iOS clipboard restrictions
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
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
  let beatCounter = 0;

  for (let rawIdx = 0; rawIdx < rawLines.length; rawIdx++) {
    const rawLine = rawLines[rawIdx];
    let line = rawLine.trim();
    if (!line) continue;

    // Skip markdown table divider rows and horizontal rules
    if (/^\|?[\s\-:|]+\|?$/.test(line) || /^-{3,}$/.test(line)) continue;

    const isTableRow = line.startsWith('|') && line.endsWith('|');
    if (isTableRow) {
      const cells = line
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());

      if (cells.length >= 3) {
        const c0Plain = stripMarkdownSyntaxForSnippet(cells[0]).toLowerCase();
        const c1Plain = stripMarkdownSyntaxForSnippet(cells[1]).toLowerCase();
        const c2Plain = stripMarkdownSyntaxForSnippet(cells[2]).toLowerCase();
        // Skip header rows like | Roteiro | O que gravar (Ana) | O que fazer na edição (Editor) |
        const isHeaderRow =
          (c0Plain.includes('roteiro') || c0Plain.includes('fala') || c0Plain.includes('hook')) &&
          (c1Plain.includes('ana') || c1Plain.includes('gravar') || c1Plain.includes('especialista')) &&
          (c2Plain.includes('editor') || c2Plain.includes('edição') || c2Plain.includes('edicao'));
        if (isHeaderRow) continue;

        if (cells[0]) {
          lineCounter += 1;
          beatCounter += 1;
          blocks.push({
            kind: 'beat',
            lineKey: `L${lineCounter}`,
            beatNumber: beatCounter,
            rawLineIndex: rawIdx,
            text: cells[0],
            anaCue: cells[1] || '',
            editorCue: cells[2] || '',
          });
          continue;
        }
      }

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
          /^postado\s+sem$/i.test(plain))) ||
      /^\[R[x\d]+\s*(?:-\s*#?\d+)?\]/i.test(plain) ||
      /^\[[CY]\d+\s*(?:-\s*#?\d+)?\]/i.test(plain) ||
      /^\[\s*\]\s*\+\s*\w+/i.test(plain) ||
      /^R[x\d]+\s*-\s*#?\d+\s*\+/i.test(plain)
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
      /^\*{1,3}(Cronograma|Linhas?\s+Editoria(?:is|l)[^:*]*|Justificativa|Formato|Objetivo|Instruções\s+de\s+gravação|Instruções\s+de\s+edição|Referência|Inspiração|Nota)\s*:?\*{1,3}\s*:?\s*(.+)$/i
    );
    if (metaMatch) {
      lineCounter += 1;
      blocks.push({
        kind: 'line',
        lineKey: `L${lineCounter}`,
        rawLineIndex: rawIdx,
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
        rawLineIndex: !isTableRow && subLines.length === 1 ? rawIdx : undefined,
        text: sub,
      });
    }
  }

  return blocks;
}

function sanitizeTableCell(val: string): string {
  return val.replace(/\r?\n/g, ' ').replace(/\|/g, '/').trim();
}

interface FormattedScriptDocProps {
  bodyText: string;
  clientNotes?: string;
  enableLineComments?: boolean;
  onNotesChange?: (nextNotes: string) => void;
  onSaveNotes?: (nextNotes: string) => Promise<void> | void;
  canEditBody?: boolean;
  onSaveBodyText?: (nextBodyText: string) => Promise<boolean> | boolean;
  hideFirstFormatLine?: boolean;
  hideScheduleLine?: boolean;
  compact?: boolean;
}

export const FormattedScriptDoc: React.FC<FormattedScriptDocProps> = ({
  bodyText,
  clientNotes = '',
  enableLineComments = true,
  onNotesChange,
  onSaveNotes,
  canEditBody = false,
  onSaveBodyText,
  hideFirstFormatLine = false,
  hideScheduleLine = false,
  compact = false,
}) => {
  const blocks = useMemo(() => parseScriptToBlocks(bodyText), [bodyText]);
  const parsed = useMemo(() => parseClientNotes(clientNotes), [clientNotes]);

  const beatBlocks = useMemo(() => blocks.filter((b) => b.kind === 'beat'), [blocks]);
  const hasBeats = beatBlocks.length > 0;

  const [decupagemRole, setDecupagemRole] = useState<'ana' | 'editor'>('ana');
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [activeLineKey, setActiveLineKey] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const [savingLine, setSavingLine] = useState<string | null>(null);
  const [savingBeatKey, setSavingBeatKey] = useState<string | null>(null);

  const [isEditingBody, setIsEditingBody] = useState(false);
  const [beatDrafts, setBeatDrafts] = useState<Record<number, [string, string, string]>>({});
  const [lineDrafts, setLineDrafts] = useState<Record<number, string>>({});
  const [bodySavePhase, setBodySavePhase] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [bodySavedFlash, setBodySavedFlash] = useState(false);
  const [bodyError, setBodyError] = useState('');
  const [copiedTarget, setCopiedTarget] = useState<'script' | 'caption' | null>(null);
  const savingBody = bodySavePhase === 'saving';
  const mountedRef = useRef(true);
  const bodyCollapseTimerRef = useRef<number | null>(null);
  const bodyFlashTimerRef = useRef<number | null>(null);
  const copyFlashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (bodyCollapseTimerRef.current) window.clearTimeout(bodyCollapseTimerRef.current);
      if (bodyFlashTimerRef.current) window.clearTimeout(bodyFlashTimerRef.current);
      if (copyFlashTimerRef.current) window.clearTimeout(copyFlashTimerRef.current);
    };
  }, []);

  const startBodyEdit = () => {
    if (bodyCollapseTimerRef.current) {
      window.clearTimeout(bodyCollapseTimerRef.current);
      bodyCollapseTimerRef.current = null;
    }
    const nextBeats: Record<number, [string, string, string]> = {};
    const nextLines: Record<number, string> = {};
    for (const b of blocks) {
      if (b.rawLineIndex === undefined) continue;
      if (b.kind === 'beat') {
        nextBeats[b.rawLineIndex] = [b.text, b.anaCue ?? '', b.editorCue ?? ''];
      } else if (b.kind === 'line') {
        nextLines[b.rawLineIndex] = b.text;
      }
    }
    setBeatDrafts(nextBeats);
    setLineDrafts(nextLines);
    setActiveLineKey(null);
    setBodySavePhase('idle');
    setBodyError('');
    setIsEditingBody(true);
  };

  const cancelBodyEdit = () => {
    if (bodyCollapseTimerRef.current) {
      window.clearTimeout(bodyCollapseTimerRef.current);
      bodyCollapseTimerRef.current = null;
    }
    setBodySavePhase('idle');
    setBodyError('');
    setIsEditingBody(false);
    setBeatDrafts({});
    setLineDrafts({});
  };

  const saveBodyEdit = async () => {
    if (!onSaveBodyText || bodySavePhase === 'saving') return;
    setBodyError('');
    setBodySavePhase('saving');
    const normalized = stripGoogleDocFootnotes(bodyText);
    const origLines = normalized.split('\n');
    const labelByRawIdx = new Map<number, string>();
    for (const b of blocks) {
      if (b.kind === 'line' && b.rawLineIndex !== undefined && b.label) {
        labelByRawIdx.set(b.rawLineIndex, b.label);
      }
    }

    const rebuilt = origLines.map((line, idx) => {
      if (beatDrafts[idx]) {
        const [c0, c1, c2] = beatDrafts[idx];
        return `| ${sanitizeTableCell(c0)} | ${sanitizeTableCell(c1)} | ${sanitizeTableCell(c2)} |`;
      }
      if (lineDrafts[idx] !== undefined) {
        const cleanVal = lineDrafts[idx].replace(/\r?\n/g, ' ').trim();
        const label = labelByRawIdx.get(idx);
        if (label) {
          if (label.toLowerCase() === 'cronograma') {
            return formatScheduleLine(parseScheduleValue(cleanVal));
          }
          return `**${label}:** ${cleanVal}`;
        }
        return cleanVal;
      }
      return line;
    });

    try {
      const ok = await onSaveBodyText(rebuilt.join('\n'));
      if (!mountedRef.current) return;
      if (ok === false) {
        setBodySavePhase('idle');
        setBodyError('Não foi possível salvar os textos agora. Tente novamente.');
        return;
      }
      setBodySavePhase('saved');
      setBodySavedFlash(true);
      if (bodyFlashTimerRef.current) window.clearTimeout(bodyFlashTimerRef.current);
      bodyFlashTimerRef.current = window.setTimeout(() => {
        if (mountedRef.current) setBodySavedFlash(false);
      }, 2800);
      bodyCollapseTimerRef.current = window.setTimeout(() => {
        if (!mountedRef.current) return;
        setIsEditingBody(false);
        setBodySavePhase('idle');
      }, 750);
    } catch {
      if (!mountedRef.current) return;
      setBodySavePhase('idle');
      setBodyError('Não foi possível salvar os textos agora. Tente novamente.');
    }
  };

  const checkedSet = useMemo(() => new Set(parsed.checkedBeats), [parsed.checkedBeats]);

  const rolePrefix = decupagemRole === 'ana' ? 'A' : 'E';
  const activeRoleBeats = useMemo(
    () =>
      beatBlocks.filter((b) => {
        const cue = decupagemRole === 'ana' ? b.anaCue : b.editorCue;
        return Boolean(cue && cue.trim());
      }),
    [beatBlocks, decupagemRole]
  );
  const completedCount = useMemo(
    () =>
      activeRoleBeats.filter((b) => checkedSet.has(`${rolePrefix}${b.beatNumber}`)).length,
    [activeRoleBeats, checkedSet, rolePrefix]
  );

  const toggleBeatCheck = async (beatNumber: number) => {
    const token = `${rolePrefix}${beatNumber}`;
    const nextSet = new Set(parsed.checkedBeats);
    if (nextSet.has(token)) {
      nextSet.delete(token);
    } else {
      nextSet.add(token);
    }
    const serialized = serializeClientNotes(
      parsed.lineComments,
      parsed.generalNote,
      Array.from(nextSet)
    );
    onNotesChange?.(serialized);
    if (onSaveNotes) {
      setSavingBeatKey(token);
      await onSaveNotes(serialized);
      setSavingBeatKey(null);
    }
  };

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

    const serialized = serializeClientNotes(nextMap, parsed.generalNote, parsed.checkedBeats);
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
    const serialized = serializeClientNotes(nextMap, parsed.generalNote, parsed.checkedBeats);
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

  const { briefingEntries, mainBlocks, briefingCommentCount } = useMemo(() => {
    const entries: { title: string; items: DocBlock[] }[] = [];
    const rest: DocBlock[] = [];
    let inMain = false;
    let currentEntry: { title: string; items: DocBlock[] } | null = null;

    for (const block of blocks) {
      if (!inMain) {
        if (block.kind === 'section') {
          const low = block.text.toLowerCase();
          if (BRIEFING_HEADINGS.has(low)) {
            currentEntry = { title: block.text, items: [] };
            entries.push(currentEntry);
            continue;
          }
          inMain = true;
          rest.push(block);
          continue;
        }
        if (block.kind === 'beat' || block.kind === 'alert') {
          inMain = true;
          rest.push(block);
          continue;
        }
        if (currentEntry) {
          currentEntry.items.push(block);
          continue;
        }
        if (block.kind === 'line' && block.label) {
          const lblLow = block.label.toLowerCase();
          if (
            lblLow.includes('linha') ||
            lblLow === 'justificativa' ||
            lblLow === 'formato' ||
            lblLow === 'objetivo' ||
            lblLow.includes('instruç') ||
            lblLow.includes('referência') ||
            lblLow.includes('inspiração')
          ) {
            entries.push({ title: block.label, items: [{ ...block, label: undefined }] });
            continue;
          }
        }
        inMain = true;
        rest.push(block);
      } else {
        rest.push(block);
      }
    }

    const nonEmptyEntries = entries.filter((e) => e.items.length > 0);
    if (nonEmptyEntries.length === 0 || rest.length === 0) {
      return {
        briefingEntries: [] as { title: string; items: DocBlock[] }[],
        mainBlocks: blocks,
        briefingCommentCount: 0,
      };
    }

    let commentCnt = 0;
    for (const e of nonEmptyEntries) {
      for (const it of e.items) {
        if (it.lineKey && parsed.lineComments[it.lineKey]) commentCnt += 1;
      }
    }

    return {
      briefingEntries: nonEmptyEntries,
      mainBlocks: rest,
      briefingCommentCount: commentCnt,
    };
  }, [blocks, parsed.lineComments]);

  const blocksToRender = isEditingBody ? blocks : mainBlocks;
  const copyableScriptText = useMemo(
    () => extractCopyableScriptText(blocks, mainBlocks),
    [blocks, mainBlocks]
  );
  const copyableCaptionText = useMemo(
    () => extractCopyableCaptionText(blocks),
    [blocks]
  );

  const handleCopy = async (target: 'script' | 'caption') => {
    const text = target === 'script' ? copyableScriptText : copyableCaptionText;
    const ok = await copyTextToClipboard(text);
    if (!ok || !mountedRef.current) return;
    setCopiedTarget(target);
    if (copyFlashTimerRef.current) window.clearTimeout(copyFlashTimerRef.current);
    copyFlashTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setCopiedTarget(null);
    }, 2400);
  };

  return (
    <div
      className={`space-y-2 ${compact ? 'text-[13.5px]' : 'text-[14.5px] sm:text-[15px]'}`}
      onPointerDown={(e) => {
        if (enableLineComments) e.stopPropagation();
      }}
    >
      {(hasBeats || (canEditBody && onSaveBodyText) || Boolean(copyableScriptText)) && (
        <div
          className={`select-none px-3.5 py-2 mb-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${isEditingBody
            ? 'bg-[#FFF9E6] border-[#DFC77B]'
            : 'bg-[#F7F4EA] border-[#E4DEC9]'
            }`}
        >
          {hasBeats ? (
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#E9E4D4] border border-[#D8D0BC]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDecupagemRole('ana');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11.5px] font-semibold transition-all cursor-pointer ${decupagemRole === 'ana'
                  ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                  : 'text-[#4B5842] hover:text-[#1E2817]'
                  }`}
              >
                <Video
                  className={`w-3.5 h-3.5 ${decupagemRole === 'ana' ? 'text-[#C5F04A]' : 'text-[#5A6B4F]'
                    }`}
                />
                Visão Ana · Gravação
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDecupagemRole('editor');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11.5px] font-semibold transition-all cursor-pointer ${decupagemRole === 'editor'
                  ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                  : 'text-[#4B5842] hover:text-[#1E2817]'
                  }`}
              >
                <Scissors
                  className={`w-3.5 h-3.5 ${decupagemRole === 'editor' ? 'text-[#C5F04A]' : 'text-[#5A6B4F]'
                    }`}
                />
                Visão Editor · Edição
              </button>
            </div>
          ) : (
            <span className="text-[11px] font-typewriter uppercase tracking-wider text-[#5A6B4F] font-bold">
              {isEditingBody ? 'Editando roteiro' : 'Roteiro'}
            </span>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            {hasBeats && !isEditingBody && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-typewriter text-[10.5px] font-bold ${activeRoleBeats.length > 0 && completedCount === activeRoleBeats.length
                  ? 'bg-[#263D1A] text-[#C5F04A]'
                  : 'bg-[#E9EED8] text-[#263D1A]'
                  }`}
              >
                <CheckSquare className="w-3 h-3" />
                {completedCount}/{activeRoleBeats.length}{' '}
                {decupagemRole === 'ana' ? 'gravados' : 'editados'}
              </span>
            )}
            {savingBeatKey && (
              <span className="text-[10px] font-typewriter text-[#6A765F]">salvando...</span>
            )}
            {bodySavedFlash && !isEditingBody && (
              <span className="text-[11px] font-semibold text-[#263D1A] bg-[#C8DF8A] px-2.5 py-0.5 rounded-full">
                Alterações salvas!
              </span>
            )}

            {!isEditingBody && Boolean(copyableScriptText) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void handleCopy('script');
                }}
                title="Copiar roteiro completo com espaçamento pronto para gravação"
                className={
                  copiedTarget === 'script'
                    ? 'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#263D1A] text-[#C5F04A] text-[11.5px] font-semibold transition-colors cursor-pointer shadow-xs'
                    : 'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-[#C9D2B5] hover:bg-[#EEF4DC] text-[#263D1A] text-[11.5px] font-semibold transition-colors cursor-pointer shadow-2xs'
                }
              >
                {copiedTarget === 'script' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Roteiro copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copiar roteiro
                  </>
                )}
              </button>
            )}

            {canEditBody && onSaveBodyText && (
              isEditingBody ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={savingBody}
                    onClick={(e) => {
                      e.stopPropagation();
                      void saveBodyEdit();
                    }}
                    className={
                      bodySavePhase === 'saved'
                        ? 'inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#16A34A] text-white text-[11.5px] font-semibold transition-colors cursor-pointer shadow-xs'
                        : 'inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#263D1A] hover:bg-[#1B2D12] disabled:opacity-60 text-[#FAF6EC] text-[11.5px] font-semibold transition-colors cursor-pointer shadow-xs'
                    }
                  >
                    {savingBody ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C5F04A]" />
                        Salvando...
                      </>
                    ) : bodySavePhase === 'saved' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-white" />
                        Salvo!
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                        Salvar textos
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={savingBody}
                    onClick={(e) => {
                      e.stopPropagation();
                      cancelBodyEdit();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#D4CBB6] hover:bg-[#EFEAD9] text-[#4E5A45] text-[11.5px] font-semibold cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startBodyEdit();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#C9D2B5] hover:bg-[#EEF4DC] text-[#263D1A] text-[11.5px] font-semibold cursor-pointer shadow-2xs"
                >
                  <Pencil className="w-3 h-3" />
                  Editar textos
                </button>
              )
            )}
          </div>
        </div>
      )}

      {isEditingBody && bodyError && (
        <div className="rounded-xl bg-[#FDECEC] border border-[#F2C3C5] px-3 py-2 text-[11.5px] text-[#9E1F24] mb-2">
          {bodyError}
        </div>
      )}

      {isEditingBody && (
        <div className="rounded-xl bg-[#FFFDF3] border border-[#E6D189] px-3 py-2 text-[11.5px] text-[#5C4200] mb-2">
          <strong>Modo edição (só você vê isso):</strong> clique em qualquer fala ou instrução abaixo pra alterar o texto. Use o botão <strong>Visão Ana / Visão Editor</strong> lá em cima pra editar cada coluna separadamente e clique em <strong>Salvar textos</strong> quando terminar.
        </div>
      )}

      {!isEditingBody && briefingEntries.length > 0 && (
        <div className="mb-3 rounded-xl border border-[#DCE4CA] bg-[#F7F9F1] overflow-hidden">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setBriefingOpen((prev) => !prev);
            }}
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#EFF4E4] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <FileText className="w-3.5 h-3.5 text-[#4A6D38] shrink-0" />
              <span className="font-typewriter text-[10.5px] font-bold uppercase tracking-wider text-[#263D1A]">
                Briefing e direção
              </span>
              <span className="text-[11px] text-[#5D6B51] truncate">
                {briefingEntries.map((e) => e.title).join(' · ')}
              </span>
              {briefingCommentCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-semibold shrink-0">
                  {briefingCommentCount} {briefingCommentCount === 1 ? 'comentário' : 'comentários'}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#355A24] shrink-0">
              {briefingOpen ? (
                <>
                  Ocultar
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Ver briefing
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </span>
          </button>

          {briefingOpen && (
            <div className="px-3.5 pb-3.5 pt-2 border-t border-dashed border-[#D3DEC0] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {briefingEntries.map((entry, eIdx) => {
                const isWide =
                  entry.title.toLowerCase().includes('editor') ||
                  entry.title.toLowerCase().includes('direção') ||
                  entry.title.toLowerCase().includes('direcao') ||
                  entry.items.reduce((acc, it) => acc + it.text.length, 0) > 160;
                return (
                  <div
                    key={`${entry.title}-${eIdx}`}
                    className={`rounded-lg bg-white/90 border border-[#E2E8D4] px-3 py-2 space-y-1 ${isWide ? 'sm:col-span-2' : ''
                      }`}
                  >
                    <span className="block font-typewriter text-[9.5px] font-bold uppercase tracking-wider text-[#4A6D38]">
                      {entry.title}
                    </span>
                    <div className="space-y-1 text-[12.5px] text-[#2B3723] leading-relaxed">
                      {entry.items.map((it, iIdx) => {
                        const lk = it.lineKey;
                        const existing = lk ? parsed.lineComments[lk] : undefined;
                        return (
                          <div key={lk || iIdx} className="space-y-1">
                            <p>{renderInlineDocText(it.text)}</p>
                            {existing && (
                              <p className="text-[11px] text-[#594100] bg-[#FFFDF3] border border-[#E6D189] rounded px-2 py-1">
                                <strong>Comentário:</strong> {existing.comment}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {blocksToRender.map((block, idx) => {
        if (block.kind === 'beat') {
          const lineKey = block.lineKey!;
          const beatNum = block.beatNumber!;
          const checkToken = `${rolePrefix}${beatNum}`;
          const isChecked = checkedSet.has(checkToken);
          const activeCue = decupagemRole === 'ana' ? block.anaCue : block.editorCue;
          const existingComment = parsed.lineComments[lineKey];
          const isEditing = activeLineKey === lineKey;
          const isSavingThis = savingLine === lineKey;

          if (isEditingBody && block.rawLineIndex !== undefined && beatDrafts[block.rawLineIndex]) {
            const rawIdx = block.rawLineIndex;
            const [draftSpeech, draftAna, draftEditor] = beatDrafts[rawIdx];
            const activeRoleColIdx: 1 | 2 = decupagemRole === 'ana' ? 1 : 2;
            const activeRoleDraft = decupagemRole === 'ana' ? draftAna : draftEditor;

            return (
              <div
                key={lineKey}
                className="rounded-xl border border-[#DFC77B] bg-[#FFFDF5] px-3 py-2.5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 items-start">
                  <div className="sm:col-span-6 min-w-0">
                    <label className="font-typewriter text-[9.5px] uppercase tracking-wider font-bold text-[#6E8646] block mb-1">
                      Fala / Roteiro
                    </label>
                    <textarea
                      rows={Math.max(2, Math.ceil(draftSpeech.length / 55))}
                      value={draftSpeech}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBeatDrafts((prev) => ({
                          ...prev,
                          [rawIdx]: [val, prev[rawIdx]?.[1] ?? draftAna, prev[rawIdx]?.[2] ?? draftEditor],
                        }));
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#D4CBB6] text-[13px] text-[#1E2817] leading-relaxed focus:outline-none focus:border-[#263D1A]"
                    />
                  </div>
                  <div className="sm:col-span-6 min-w-0 sm:border-l sm:border-dashed sm:border-[#DED6C3] sm:pl-3">
                    <label className="font-typewriter text-[9.5px] uppercase tracking-wider font-bold text-[#6E8646] block mb-1">
                      {decupagemRole === 'ana' ? 'O que gravar (Ana)' : 'O que fazer na edição (Editor)'}
                    </label>
                    <textarea
                      rows={Math.max(2, Math.ceil((activeRoleDraft.length || 30) / 55))}
                      value={activeRoleDraft}
                      placeholder={
                        decupagemRole === 'ana'
                          ? 'Deixe em branco se a Ana não precisar gravar nada nesta fala...'
                          : 'Instrução pro editor nesta fala...'
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        setBeatDrafts((prev) => {
                          const cur = prev[rawIdx] ?? [draftSpeech, draftAna, draftEditor];
                          const updated: [string, string, string] = [...cur] as [string, string, string];
                          updated[activeRoleColIdx] = val;
                          return { ...prev, [rawIdx]: updated };
                        });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#D4CBB6] text-[12.5px] text-[#39492F] leading-relaxed focus:outline-none focus:border-[#263D1A]"
                    />
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div
              key={lineKey}
              className={`group rounded-xl border transition-colors ${existingComment || isEditing
                ? 'bg-[#FFFDF3] border-[#E6D189]'
                : isChecked
                  ? 'bg-[#F3F8E9] border-[#C9DBA4]'
                  : 'bg-[#FCFBF7] border-[#E6DFCE] hover:border-[#C9D2B5]'
                } px-3 py-2.5`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 items-start">
                {/* Left column: exact script speech */}
                <div className="sm:col-span-6 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex-1 min-w-0 leading-relaxed text-[#1E2817] ${enableLineComments ? 'cursor-pointer' : ''
                        }`}
                      onClick={() => {
                        if (enableLineComments && !isEditing) openLineComment(lineKey);
                      }}
                    >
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
                        title={
                          existingComment ? 'Editar comentário nesta fala' : 'Comentar nesta fala'
                        }
                        className={`select-none shrink-0 inline-flex items-center gap-1 px-1.5 py-1 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${existingComment
                          ? 'bg-[#F7E39E] text-[#5C4200]'
                          : isEditing
                            ? 'bg-[#263D1A] text-white'
                            : 'text-[#6A765F] sm:opacity-35 sm:group-hover:opacity-100 hover:bg-[#E7EBD5] hover:text-[#263D1A]'
                          }`}
                      >
                        {existingComment ? (
                          <MessageSquare className="w-3 h-3" />
                        ) : (
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Right column: clickable checkbox + active role cue */}
                <div className="sm:col-span-6 min-w-0 sm:border-l sm:border-dashed sm:border-[#DED6C3] sm:pl-3">
                  {activeCue ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void toggleBeatCheck(beatNum);
                      }}
                      className="w-full text-left flex items-start gap-2 group/chk cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 shrink-0 transition-colors ${isChecked
                          ? 'text-[#263D1A]'
                          : 'text-[#8B987C] group-hover/chk:text-[#263D1A]'
                          }`}
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 fill-[#C8DF8A]" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </span>
                      <span className="text-[12.5px] leading-relaxed">
                        <span
                          className={`font-typewriter text-[9.5px] uppercase tracking-wider font-bold block mb-0.5 ${isChecked ? 'text-[#263D1A]' : 'text-[#6E8646]'
                            }`}
                        >
                          {decupagemRole === 'ana'
                            ? isChecked
                              ? 'Gravado'
                              : 'Gravar'
                            : isChecked
                              ? 'Editado'
                              : 'Edição'}
                        </span>
                        <span
                          className={`transition-all ${isChecked
                            ? 'line-through text-[#68785B]'
                            : 'text-[#39492F]'
                            }`}
                        >
                          {renderInlineDocText(activeCue)}
                        </span>
                      </span>
                    </button>
                  ) : (
                    <span className="text-[11.5px] italic text-[#8A947F]">
                      Sem ação extra nesta fala.
                    </span>
                  )}
                </div>
              </div>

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
                      placeholder="Escreva seu comentário para esta fala..."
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
        }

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
          const isCaptionSection = block.text.toLowerCase() === 'legenda';
          return (
            <div
              key={idx}
              className="select-none pt-3 first:pt-0 pb-1 flex items-center gap-2"
            >
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E9EED8] text-[#263D1A] font-typewriter text-[10.5px] font-bold uppercase tracking-wider">
                {block.text}
              </span>
              <span className="flex-1 h-px bg-[#E6DFCE]" />
              {!isEditingBody && isCaptionSection && Boolean(copyableCaptionText) && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleCopy('caption');
                  }}
                  className={
                    copiedTarget === 'caption'
                      ? 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#263D1A] text-[#C5F04A] text-[10.5px] font-semibold transition-colors cursor-pointer'
                      : 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white border border-[#D4CBB6] hover:bg-[#EEF4DC] text-[#3B5728] text-[10.5px] font-semibold transition-colors cursor-pointer'
                  }
                >
                  {copiedTarget === 'caption' ? (
                    <>
                      <Check className="w-3 h-3" />
                      Legenda copiada!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copiar legenda
                    </>
                  )}
                </button>
              )}
            </div>
          );
        }

        const lineKey = block.lineKey!;
        const existingComment = parsed.lineComments[lineKey];
        const isEditing = activeLineKey === lineKey;
        const isSavingThis = savingLine === lineKey;
        const isYellowPrintLine =
          !existingComment &&
          !isEditing &&
          block.text.toLowerCase().includes('grifar em amarelo');

        if (
          !isEditingBody &&
          hideFirstFormatLine &&
          block.label &&
          block.label.toLowerCase() === 'formato'
        ) {
          return null;
        }

        if (
          !isEditingBody &&
          hideScheduleLine &&
          block.label &&
          block.label.toLowerCase() === 'cronograma'
        ) {
          return null;
        }

        if (isEditingBody && block.rawLineIndex !== undefined && lineDrafts[block.rawLineIndex] !== undefined) {
          const rawIdx = block.rawLineIndex;
          const draftVal = lineDrafts[rawIdx];

          if (block.label && block.label.toLowerCase() === 'cronograma') {
            const sched: ScriptProductionSchedule = parseScheduleValue(draftVal);
            const updateSchedField = (field: keyof ScriptProductionSchedule, nextFieldVal: string) => {
              const merged: ScriptProductionSchedule = {
                ...sched,
                [field]: nextFieldVal.replace(/\|/g, '/'),
              };
              const rawSerialized = `Grava: ${merged.recordDate} | Edita: ${merged.editDate} | Posta: ${merged.postDate}`;
              setLineDrafts((prev) => ({ ...prev, [rawIdx]: rawSerialized }));
            };

            return (
              <div
                key={lineKey}
                className="rounded-xl border border-[#DFC77B] bg-[#FFFDF5] px-3 py-2.5"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="font-typewriter text-[9.5px] uppercase tracking-wider font-bold text-[#6E8646] block mb-2">
                  Cronograma de produção
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10.5px] font-semibold text-[#4E5A45] mb-1">
                      Ana grava
                    </label>
                    <input
                      type="text"
                      value={sched.recordDate}
                      onChange={(e) => updateSchedField('recordDate', e.target.value)}
                      placeholder="Ex: 15 e 16/12 (casa e aeroporto)"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#D4CBB6] text-xs text-[#1E2817] focus:outline-none focus:border-[#263D1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-semibold text-[#4E5A45] mb-1">
                      Alê edita
                    </label>
                    <input
                      type="text"
                      value={sched.editDate}
                      onChange={(e) => updateSchedField('editDate', e.target.value)}
                      placeholder="Ex: 15 e 16/12"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#D4CBB6] text-xs text-[#1E2817] focus:outline-none focus:border-[#263D1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-semibold text-[#4E5A45] mb-1">
                      Mabê posta
                    </label>
                    <input
                      type="text"
                      value={sched.postDate}
                      onChange={(e) => updateSchedField('postDate', e.target.value)}
                      placeholder="Ex: 16/12"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#D4CBB6] text-xs text-[#1E2817] focus:outline-none focus:border-[#263D1A]"
                    />
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div
              key={lineKey}
              className="rounded-xl border border-[#DFC77B] bg-[#FFFDF5] px-3 py-2"
              onClick={(e) => e.stopPropagation()}
            >
              {block.label && (
                <label className="font-typewriter text-[9.5px] uppercase tracking-wider font-bold text-[#6E8646] block mb-1">
                  {block.label}
                </label>
              )}
              <textarea
                rows={Math.max(2, Math.ceil(draftVal.length / 85))}
                value={draftVal}
                onChange={(e) => {
                  const val = e.target.value;
                  setLineDrafts((prev) => ({ ...prev, [rawIdx]: val }));
                }}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#D4CBB6] text-[13px] text-[#1E2817] leading-relaxed focus:outline-none focus:border-[#263D1A]"
              />
            </div>
          );
        }

        return (
          <div
            key={lineKey}
            className={`group rounded-xl transition-colors ${existingComment || isEditing
              ? 'bg-[#FFFDF3] border border-[#E6D189] px-3 py-2'
              : isYellowPrintLine
                ? 'bg-[#FEF08A]/75 border border-[#EAB308]/45 border-l-4 border-l-[#D97706] px-3 py-2'
                : enableLineComments
                  ? 'hover:bg-[#F5F2E8] px-2.5 py-1.5 border border-transparent'
                  : 'px-1 py-1'
              }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex-1 min-w-0 leading-relaxed text-[#222B1C] ${enableLineComments ? 'cursor-pointer' : ''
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
                  className={`select-none shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-semibold transition-all cursor-pointer ${existingComment
                    ? 'bg-[#F7E39E] text-[#5C4200]'
                    : isEditing
                      ? 'bg-[#263D1A] text-white'
                      : 'text-[#6A765F] bg-[#EFEADD]/70 sm:bg-transparent sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 hover:bg-[#E7EBD5] hover:text-[#263D1A]'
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
              <div className="select-none mt-2 pt-2 border-t border-dashed border-[#E6D49A] flex items-start justify-between gap-2">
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
