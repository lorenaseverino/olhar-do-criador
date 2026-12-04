export interface LineCommentEntry {
  lineKey: string;
  snippet: string;
  comment: string;
}

export interface ParsedClientNotes {
  lineComments: Record<string, LineCommentEntry>;
  generalNote: string;
}

const LINE_COMMENT_REGEX = /^\[(L\d+)\s*·\s*"([^"]*)"\]\s*(.+)$/;

/**
 * Parses scripts.client_notes into structured per-line comments plus any general note.
 * Keeps 100% compatibility with plain-text notes written before or from List view.
 */
export function parseClientNotes(raw?: string | null): ParsedClientNotes {
  const lineComments: Record<string, LineCommentEntry> = {};
  const generalLines: string[] = [];

  if (!raw || !raw.trim()) {
    return { lineComments, generalNote: '' };
  }

  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;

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
  };
}

/**
 * Serializes per-line comments + optional general note back into clean human-readable
 * text stored directly in scripts.client_notes.
 */
export function serializeClientNotes(
  lineComments: Record<string, LineCommentEntry>,
  generalNote: string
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

  return lines.join('\n');
}

export function countLineComments(raw?: string | null): number {
  return Object.keys(parseClientNotes(raw).lineComments).length;
}
