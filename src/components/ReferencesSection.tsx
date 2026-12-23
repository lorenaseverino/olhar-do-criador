import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Bookmark,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  Check,
} from 'lucide-react';
import type { Client, ReferenceItem } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';
import {
  getReferenceLinkLabel,
  mergeReferenceNotesWithMedia,
  parseReferenceMeta,
  resolvePublicAssetUrl,
  stripReferenceMediaTags,
} from '../lib/referenceMedia';

interface ReferencesSectionProps {
  client: Client;
  isAdmin: boolean;
  references: ReferenceItem[];
  onRefresh: () => void;
}

const REF_CATEGORIES = [
  'Dicas de gravação',
  'Filmagem & Edição',
  'Storytelling',
  'Perfil',
  'Vídeo',
  'Formato',
  'Estética',
  'Hook',
  'Edição',
  'Concorrência',
  'Outro',
];

function estimateReferenceWeight(item: ReferenceItem): number {
  const meta = parseReferenceMeta(item.notes || '');
  const baseWeight = meta.videoPath ? 460 : 120;
  const textLen =
    (meta.filmingNote?.length || 0) +
    (meta.editingNote?.length || 0) +
    (meta.bodyNotes?.length || 0) +
    (item.title?.length || 0);
  return baseWeight + textLen;
}

function getCreatorHref(handle: string, fallbackUrl: string): string {
  const clean = handle.trim().split(/\s+/)[0]?.replace(/^@/, '') || '';
  if (!clean) return '';
  if (fallbackUrl.toLowerCase().includes('tiktok.com')) {
    return `https://www.tiktok.com/@${clean}`;
  }
  return `https://www.instagram.com/${clean}/`;
}

export const ReferencesSection: React.FC<ReferencesSectionProps> = ({
  client,
  isAdmin,
  references,
  onRefresh,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingRawNotes, setEditingRawNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [isDesktopTwoCol, setIsDesktopTwoCol] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : false
  );
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [form, setForm] = useState({
    title: '',
    category: 'Filmagem & Edição',
    url: '',
    notes: '',
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 640px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktopTwoCol(e.matches);
    setIsDesktopTwoCol(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const balancedColumns = useMemo(() => {
    const colA: ReferenceItem[] = [];
    const colB: ReferenceItem[] = [];
    let heightA = 0;
    let heightB = 0;

    for (const item of references) {
      const weight = estimateReferenceWeight(item);
      if (heightA <= heightB) {
        colA.push(item);
        heightA += weight;
      } else {
        colB.push(item);
        heightB += weight;
      }
    }

    return [colA, colB] as const;
  }, [references]);

  const handleVideoPlay = (currentVideo: HTMLVideoElement) => {
    const container = gridRef.current;
    if (!container) return;
    container.querySelectorAll('video').forEach((video) => {
      if (video !== currentVideo && !video.paused) {
        video.pause();
      }
    });
  };

  const openNew = () => {
    setEditingId(null);
    setEditingRawNotes('');
    setForm({ title: '', category: 'Filmagem & Edição', url: '', notes: '' });
    setShowForm(true);
  };

  const openEdit = (item: ReferenceItem) => {
    setEditingId(item.id);
    setEditingRawNotes(item.notes || '');
    setForm({
      title: item.title,
      category: item.category,
      url: item.url,
      notes: stripReferenceMediaTags(item.notes || ''),
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);

    const finalNotes = editingId
      ? mergeReferenceNotesWithMedia(form.notes, editingRawNotes)
      : form.notes.trim();

    if (editingId) {
      await supabase
        .from('references_items')
        .update({
          title: form.title.trim(),
          category: form.category,
          url: form.url.trim(),
          notes: finalNotes,
        })
        .eq('id', editingId);
    } else {
      await supabase.from('references_items').insert({
        client_id: client.id,
        title: form.title.trim(),
        category: form.category,
        url: form.url.trim(),
        notes: finalNotes,
        sort_order: references.length + 1,
      });
    }

    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    setEditingRawNotes('');
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Remover esta referência?')) return;
    await supabase.from('references_items').delete().eq('id', id);
    onRefresh();
  };

  return (
    <div className="space-y-6 max-w-[840px] mx-auto">
      <LaceCard compact className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-hand text-xl text-[#4A6D38] leading-none">
            Acervo visual & narrativo
          </span>
          <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
            Referências
          </h1>
          <p className="text-xs text-[#55614A] mt-0.5">
            Referências de filmagem e edição de {client.project_name} para consulta na gravação e na pós-produção.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5F04A]" />
            Nova referência
          </button>
        )}
      </LaceCard>

      {isAdmin && showForm && (
        <LaceCard accent="clip" className="p-5 sm:p-6">
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#263D1A]">
                {editingId ? 'Editar referência' : 'Adicionar referência'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-lg text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8">
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Categoria</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                >
                  {REF_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">Link</label>
              <input
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">
                Observações (opcional)
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-3.5 py-2 rounded-xl text-xs text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                {saving ? 'Salvando...' : 'Salvar referência'}
              </button>
            </div>
          </form>
        </LaceCard>
      )}

      {references.length === 0 ? (
        <LaceCard compact className="p-10 text-center space-y-2.5 max-w-lg mx-auto">
          <Bookmark className="w-6 h-6 text-[#4A6D38] mx-auto" />
          <h3 className="font-editorial text-2xl text-[#263D1A]">Nenhuma referência ainda</h3>
          <p className="text-xs text-[#55614A]">
            Reúna aqui links de Reels, vídeos e inspirações para o projeto.
          </p>
        </LaceCard>
      ) : (() => {
        const renderCard = (item: ReferenceItem) => {
          const meta = parseReferenceMeta(item.notes || '');
          const videoSrc = meta.videoPath ? resolvePublicAssetUrl(meta.videoPath) : '';
          const posterSrc = meta.posterPath ? resolvePublicAssetUrl(meta.posterPath) : '';
          const creatorHref = meta.creatorHandle ? getCreatorHref(meta.creatorHandle, item.url) : '';
          const linkLabel = getReferenceLinkLabel(item.url);

          return (
            <LaceCard key={item.id} compact className="p-4 sm:p-5 flex flex-col justify-between gap-3.5">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#E6EAD2] text-[#263D1A] font-typewriter text-[10.5px] font-bold">
                    {item.category}
                  </span>

                  {isAdmin && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="p-1.5 rounded-lg text-[#4A6D38] hover:bg-[#ECE5D4] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {videoSrc && (
                  <div className="rounded-xl overflow-hidden bg-[#161D12] border border-[#2C3A22]/20">
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      poster={posterSrc || undefined}
                      src={videoSrc}
                      onPlay={(e) => handleVideoPlay(e.currentTarget)}
                      className="w-full max-h-[380px] object-contain mx-auto block bg-[#161D12]"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <h3 className="font-editorial text-xl text-[#1E2817] leading-snug">
                    {item.title}
                  </h3>

                  {meta.creatorHandle && (
                    creatorHref ? (
                      <a
                        href={creatorHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#4A6D38] hover:text-[#263D1A] hover:underline"
                      >
                        {meta.creatorHandle}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="block text-sm font-medium text-[#4A6D38]">
                        {meta.creatorHandle}
                      </span>
                    )
                  )}
                </div>

                {meta.bodyNotes &&
                  (meta.bodyNotes.trim().startsWith('@') && !meta.bodyNotes.trim().includes(' ') ? (
                    <a
                      href={`https://www.instagram.com/${meta.bodyNotes.trim().slice(1)}/`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-medium text-[#4A6D38] hover:text-[#263D1A] hover:underline"
                    >
                      {meta.bodyNotes.trim()}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <p className="text-[13px] text-[#3F4B37] leading-relaxed whitespace-pre-wrap">
                      {meta.bodyNotes}
                    </p>
                  ))}
              </div>

              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold transition-colors"
                >
                  {linkLabel}
                  <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
                </a>
              )}
            </LaceCard>
          );
        };

        return (
          <div ref={gridRef} className="references-video-grid">
            {isDesktopTwoCol ? (
              <div className="grid sm:grid-cols-2 gap-5 items-start">
                <div className="space-y-5">{balancedColumns[0].map(renderCard)}</div>
                <div className="space-y-5">{balancedColumns[1].map(renderCard)}</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5">{references.map(renderCard)}</div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
