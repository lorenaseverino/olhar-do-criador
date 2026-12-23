export interface ParsedReactionWithAudio {
  audioPaths: string[];
  textNote: string;
}

const AUDIO_TAG_REGEX = /^\[AUDIO:([^\]]+)\]$/;

export function parseReactionWithAudio(
  raw?: string | null,
  preserveWhitespace = false
): ParsedReactionWithAudio {
  const audioPaths: string[] = [];
  const textLines: string[] = [];

  if (!raw) {
    return { audioPaths, textNote: '' };
  }
  if (!preserveWhitespace && !raw.trim()) {
    return { audioPaths, textNote: '' };
  }

  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    const match = trimmed.match(AUDIO_TAG_REGEX);
    if (match && match[1]) {
      audioPaths.push(match[1].trim());
    } else if (preserveWhitespace) {
      textLines.push(line);
    } else if (trimmed) {
      textLines.push(trimmed);
    }
  }

  if (preserveWhitespace) {
    // Strip only the single blank separator line inserted right after [AUDIO:...] tags
    if (audioPaths.length > 0 && textLines.length > 0 && textLines[0] === '') {
      textLines.shift();
    }
    return {
      audioPaths,
      textNote: textLines.join('\n'),
    };
  }

  return {
    audioPaths,
    textNote: textLines.join('\n').trim(),
  };
}

export function serializeReactionWithAudio(
  audioPaths: string[],
  textNote: string,
  preserveWhitespace = false
): string {
  const lines: string[] = [];
  for (const path of audioPaths) {
    const cleaned = path.trim();
    if (cleaned) lines.push(`[AUDIO:${cleaned}]`);
  }
  const finalText = preserveWhitespace ? textNote : textNote.trim();
  if (finalText.length > 0) {
    if (lines.length > 0) lines.push('');
    lines.push(finalText);
  }
  return lines.join('\n');
}
