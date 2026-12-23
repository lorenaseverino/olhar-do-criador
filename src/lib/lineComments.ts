export interface LineCommentEntry {
  lineKey: string;
  snippet: string;
  comment: string;
}

export interface ParsedClientNotes {
  lineComments: Record<string, LineCommentEntry>;
  generalNote: string;
  checkedBeats: string[];
}

const LINE_COMMENT_REGEX = /^\[(L\d+)\s*·\s*"([^"]*)"\]\s*(.+)$/;
const CHECKED_BEATS_REGEX = /^\[CHECKED:([A-Za-z0-9_, -]*)\]$/;

/**
 * Parses scripts.client_notes into structured per-line comments, checked decupagem beats,
 * plus any general note. Keeps 100% compatibility with plain-text notes written before.
 */
export function parseClientNotes(raw?: string | null): ParsedClientNotes {
  const lineComments: Record<string, LineCommentEntry> = {};
  const generalLines: string[] = [];
  const checkedSet = new Set<string>();

  if (!raw || !raw.trim()) {
    return { lineComments, generalNote: '', checkedBeats: [] };
  }

  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const checkedMatch = trimmed.match(CHECKED_BEATS_REGEX);
    if (checkedMatch) {
      for (const token of checkedMatch[1].split(',')) {
        const clean = token.trim();
        if (clean) checkedSet.add(clean);
      }
      continue;
    }

    const match = trimmed.match(LINE_COMMENT_REGEX);
    if (match) {
      const [, lineKey, snippet, comment] = match;
      lineComments[lineKey] = {
        lineKey,
        snippet: snippet.trim(),
        comment: comment.trim(),
      };
    } else {
      generalLines.push(trimmed);
    }
  }

  return {
    lineComments,
    generalNote: generalLines.join('\n').trim(),
    checkedBeats: Array.from(checkedSet),
  };
}

/**
 * Serializes per-line comments + optional general note + checked decupagem beats back
 * into clean text stored directly in scripts.client_notes.
 */
export function serializeClientNotes(
  lineComments: Record<string, LineCommentEntry>,
  generalNote: string,
  checkedBeats: string[] = []
): string {
  const entries = Object.values(lineComments)
    .filter((entry) => entry.comment.trim().length > 0)
    .sort((a, b) => {
      const numA = parseInt(a.lineKey.replace(/\D/g, ''), 10) || 0;
      const numB = parseInt(b.lineKey.replace(/\D/g, ''), 10) || 0;
      return numA - numB;
    });

  const lines: string[] = [];
  for (const entry of entries) {
    const cleanSnippet = entry.snippet
      .replace(/[\r\n"]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 60);
    const cleanComment = entry.comment.replace(/\r?\n/g, ' ').trim();
    lines.push(`[${entry.lineKey} · "${cleanSnippet}"] ${cleanComment}`);
  }

  const trimmedGeneral = generalNote.trim();
  if (trimmedGeneral) {
    if (lines.length > 0) lines.push('');
    lines.push(trimmedGeneral);
  }

  const uniqueChecked = Array.from(new Set(checkedBeats.map((b) => b.trim()).filter(Boolean)));
  if (uniqueChecked.length > 0) {
    if (lines.length > 0) lines.push('');
    lines.push(`[CHECKED:${uniqueChecked.join(',')}]`);
  }

  return lines.join('\n');
}

export function stripCheckedMetaFromNotes(
  raw?: string | null,
  preserveWhitespace = false
): string {
  if (!raw) return '';
  const filtered = raw
    .split('\n')
    .filter((line) => !CHECKED_BEATS_REGEX.test(line.trim()));

  if (preserveWhitespace) {
    // Only strip trailing blank separator lines that preceded a removed [CHECKED:...] line
    const hadChecked = raw.split('\n').some((line) => CHECKED_BEATS_REGEX.test(line.trim()));
    if (hadChecked && filtered.length > 0 && filtered[filtered.length - 1] === '') {
      filtered.pop();
    }
    return filtered.join('\n');
  }

  return filtered.join('\n').trim();
}

export function mergeVisibleNotesWithChecked(
  visibleText: string,
  originalRaw?: string | null,
  preserveWhitespace = false
): string {
  const { checkedBeats } = parseClientNotes(originalRaw);
  const cleanVisible = stripCheckedMetaFromNotes(visibleText, preserveWhitespace);
  if (checkedBeats.length === 0) return cleanVisible;
  return cleanVisible
    ? `${cleanVisible}\n\n[CHECKED:${checkedBeats.join(',')}]`
    : `[CHECKED:${checkedBeats.join(',')}]`;
}

export function countLineComments(raw?: string | null): number {
  return Object.keys(parseClientNotes(raw).lineComments).length;
}
