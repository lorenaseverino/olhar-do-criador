export interface ParsedReactionWithAudio {
  audioPaths: string[];
  textNote: string;
}

const AUDIO_TAG_REGEX = /^\[AUDIO:([^\]]+)\]$/;

export function parseReactionWithAudio(raw?: string | null): ParsedReactionWithAudio {
  const audioPaths: string[] = [];
  const textLines: string[] = [];

  if (!raw || !raw.trim()) {
    return { audioPaths, textNote: '' };
  }

  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const match = trimmed.match(AUDIO_TAG_REGEX);
    if (match && match[1]) {
      audioPaths.push(match[1].trim());
    } else {
      textLines.push(trimmed);
    }
  }

  return {
    audioPaths,
    textNote: textLines.join('\n').trim(),
  };
}

export function serializeReactionWithAudio(
  audioPaths: string[],
  textNote: string
): string {
  const lines: string[] = [];
  for (const path of audioPaths) {
    const cleaned = path.trim();
    if (cleaned) lines.push(`[AUDIO:${cleaned}]`);
  }
  const trimmedText = textNote.trim();
  if (trimmedText) {
    if (lines.length > 0) lines.push('');
    lines.push(trimmedText);
  }
  return lines.join('\n');
}
