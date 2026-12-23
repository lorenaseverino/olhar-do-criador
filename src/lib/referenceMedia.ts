export interface ParsedReferenceMeta {
  videoPath: string;
  posterPath: string;
  creatorHandle: string;
  filmingNote: string;
  editingNote: string;
  bodyNotes: string;
}

const VIDEO_TAG_RE = /\[video:([^\]]+)\]/gi;
const POSTER_TAG_RE = /\[poster:([^\]]+)\]/gi;
const CREATOR_TAG_RE = /\[creator:([^\]]+)\]/gi;

export function resolvePublicAssetUrl(assetPath: string): string {
  const clean = assetPath.trim();
  if (!clean) return '';
  if (/^https?:\/\//i.test(clean)) return clean;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedRel = clean.startsWith('/') ? clean.slice(1) : clean;
  return `${normalizedBase}${normalizedRel}`;
}

export function stripReferenceMediaTags(rawNotes: string): string {
  return (rawNotes || '')
    .replace(VIDEO_TAG_RE, '')
    .replace(POSTER_TAG_RE, '')
    .replace(CREATOR_TAG_RE, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function mergeReferenceNotesWithMedia(
  visibleNotes: string,
  previousRawNotes: string,
  overrides?: { videoPath?: string; posterPath?: string; creatorHandle?: string }
): string {
  const prev = parseReferenceMeta(previousRawNotes);
  const videoPath = overrides?.videoPath ?? prev.videoPath;
  const posterPath = overrides?.posterPath ?? prev.posterPath;
  const creatorHandle = overrides?.creatorHandle ?? prev.creatorHandle;

  const tags: string[] = [];
  if (creatorHandle) tags.push(`[creator:${creatorHandle}]`);
  if (videoPath) tags.push(`[video:${videoPath}]`);
  if (posterPath) tags.push(`[poster:${posterPath}]`);

  const cleanVisible = visibleNotes.trim();
  if (tags.length === 0) return cleanVisible;
  if (!cleanVisible) return tags.join('\n');
  return `${cleanVisible}\n\n${tags.join('\n')}`;
}

export function parseReferenceMeta(rawNotes: string): ParsedReferenceMeta {
  const raw = rawNotes || '';
  const videoMatch = raw.match(/\[video:([^\]]+)\]/i);
  const posterMatch = raw.match(/\[poster:([^\]]+)\]/i);
  const creatorMatch = raw.match(/\[creator:([^\]]+)\]/i);

  const visible = stripReferenceMediaTags(raw);
  const lines = visible.split('\n');

  let filmingNote = '';
  let editingNote = '';
  const generalLines: string[] = [];
  let activeField: 'filming' | 'editing' | 'general' = 'general';

  for (const line of lines) {
    const trimmed = line.trim();
    const filmingMatch = trimmed.match(/^(?:Filmagem|Na filmagem|Captação)\s*:\s*(.*)$/i);
    const editingMatch = trimmed.match(/^(?:Edição|Na edição)\s*:\s*(.*)$/i);

    if (filmingMatch) {
      activeField = 'filming';
      filmingNote = filmingMatch[1].trim();
      continue;
    }
    if (editingMatch) {
      activeField = 'editing';
      editingNote = editingMatch[1].trim();
      continue;
    }

    if (activeField === 'filming' && trimmed) {
      filmingNote = filmingNote ? `${filmingNote}\n${trimmed}` : trimmed;
    } else if (activeField === 'editing' && trimmed) {
      editingNote = editingNote ? `${editingNote}\n${trimmed}` : trimmed;
    } else {
      generalLines.push(line);
    }
  }

  return {
    videoPath: videoMatch ? videoMatch[1].trim() : '',
    posterPath: posterMatch ? posterMatch[1].trim() : '',
    creatorHandle: creatorMatch ? creatorMatch[1].trim() : '',
    filmingNote: filmingNote.trim(),
    editingNote: editingNote.trim(),
    bodyNotes: generalLines.join('\n').trim(),
  };
}

export function getReferenceLinkLabel(url: string): string {
  const lower = (url || '').toLowerCase();
  if (lower.includes('instagram.com')) return 'Assistir no Instagram';
  if (lower.includes('tiktok.com')) return 'Assistir no TikTok';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'Assistir no YouTube';
  return 'Abrir referência';
}
