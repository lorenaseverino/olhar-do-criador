export interface ScriptProductionSchedule {
  recordDate: string;
  editDate: string;
  postDate: string;
}

const SCHEDULE_LINE_REGEX = /^\s*\*{0,2}Cronograma\s*:?\*{0,2}\s*:?\s*(.+)$/i;

export function parseScheduleValue(rawValue: string): ScriptProductionSchedule {
  const result: ScriptProductionSchedule = {
    recordDate: '',
    editDate: '',
    postDate: '',
  };

  const segments = rawValue
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const seg of segments) {
    const low = seg.toLowerCase();
    if (low.startsWith('grava:') || low.startsWith('ana grava:')) {
      result.recordDate = seg.slice(seg.indexOf(':') + 1).trim();
    } else if (
      low.startsWith('edita:') ||
      low.startsWith('alê edita:') ||
      low.startsWith('ale edita:') ||
      low.startsWith('editor edita:') ||
      low.startsWith('edição:') ||
      low.startsWith('edicao:')
    ) {
      result.editDate = seg.slice(seg.indexOf(':') + 1).trim();
    } else if (
      low.startsWith('posta:') ||
      low.startsWith('mabê posta:') ||
      low.startsWith('mabe posta:') ||
      low.startsWith('postagem:') ||
      low.startsWith('social media posta:') ||
      low.startsWith('social media:')
    ) {
      result.postDate = seg.slice(seg.indexOf(':') + 1).trim();
    }
  }

  return result;
}

export function extractScriptSchedule(bodyText?: string | null): ScriptProductionSchedule | null {
  if (!bodyText) return null;
  for (const rawLine of bodyText.replace(/\r\n/g, '\n').split('\n')) {
    const match = rawLine.match(SCHEDULE_LINE_REGEX);
    if (match) {
      const parsed = parseScheduleValue(match[1]);
      if (parsed.recordDate || parsed.editDate || parsed.postDate) {
        return parsed;
      }
    }
  }
  return null;
}

export function formatScheduleLine(schedule: ScriptProductionSchedule): string {
  const parts: string[] = [];
  if (schedule.recordDate.trim()) parts.push(`Grava: ${schedule.recordDate.trim()}`);
  if (schedule.editDate.trim()) parts.push(`Edita: ${schedule.editDate.trim()}`);
  if (schedule.postDate.trim()) parts.push(`Posta: ${schedule.postDate.trim()}`);
  if (parts.length === 0) return '';
  return `**Cronograma:** ${parts.join(' | ')}`;
}

export function upsertScheduleInBody(
  bodyText: string,
  schedule: ScriptProductionSchedule
): string {
  const normalized = (bodyText || '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const formatted = formatScheduleLine(schedule);

  const existingIdx = lines.findIndex((l) => SCHEDULE_LINE_REGEX.test(l));
  if (existingIdx >= 0) {
    if (formatted) {
      lines[existingIdx] = formatted;
    } else {
      lines.splice(existingIdx, 1);
    }
    return lines.join('\n').replace(/^\n+/, '');
  }

  if (!formatted) return normalized;
  return normalized.trim() ? `${formatted}\n\n${normalized.trim()}` : formatted;
}

export function stripScheduleLineFromBody(bodyText: string): string {
  return (bodyText || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((l) => !SCHEDULE_LINE_REGEX.test(l))
    .join('\n')
    .replace(/^\n+/, '');
}

export interface ScriptFormatBadge {
  label: string;
  kind: 'narrated' | 'walking' | 'talking' | 'other';
}

const FORMAT_LINE_REGEX = /^\s*\*{0,2}Formato\s*:?\*{0,2}\s*:?\s*(.+)$/i;

export function extractScriptFormatBadge(bodyText?: string | null): ScriptFormatBadge | null {
  if (!bodyText) return null;
  for (const rawLine of bodyText.replace(/\r\n/g, '\n').split('\n')) {
    const match = rawLine.match(FORMAT_LINE_REGEX);
    if (!match) continue;
    const rawVal = match[1].replace(/[*`]/g, '').trim();
    const low = rawVal.toLowerCase();
    if (low.includes('falado e andando') || low.includes('andando')) {
      return { label: 'Formato: Falado e andando', kind: 'walking' };
    }
    if (low.includes('narrado') || low.includes('voice over') || low.includes('voice-over')) {
      return { label: 'Formato: Narrado', kind: 'narrated' };
    }
    if (low.includes('falado') || low.includes('talking')) {
      return { label: 'Formato: Falado', kind: 'talking' };
    }
    const short = rawVal.split(/[.(|]/)[0].trim().slice(0, 30);
    if (short) {
      return {
        label: `Formato: ${short.charAt(0).toUpperCase()}${short.slice(1)}`,
        kind: 'other',
      };
    }
  }
  return null;
}

