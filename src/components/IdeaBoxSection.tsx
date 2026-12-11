import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  Film,
  Lightbulb,
  Link2,
  Loader2,
  Send,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import type {
  Client,
  IdeaBoxItem,
  IdeaBoxProfile,
  IdeaBoxStatus,
} from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';
import { AudioNoteRecorder } from './AudioNoteRecorder';

interface IdeaBoxSectionProps {
  client: Client;
  isAdmin: boolean;
  currentAuthorName: string;
  items: IdeaBoxItem[];
  onRefresh: () => void;
}

const PROFILE_OPTIONS: {
  value: IdeaBoxProfile;
  label: string;
  pillClass: string;
  dotStyle?: React.CSSProperties;
}[] = [
  {
    value: 'indefinido',
    label: 'Definir depois',
    pillClass: 'bg-[#F3EFE4] text-[#4E5A45] border-[#D8CEB9]',
  },
  {
    value: 'segueadi',
    label: '@segueadi',
    pillClass: 'bg-[#FBEAEA] text-[#8B181D] border-[#E7B5B7]',
    dotStyle: { backgroundColor: '#9E1F24' },
  },
  {
    value: 'daily',
    label: '@segueadi.daily',
    pillClass: 'bg-[#FEF5D4] text-[#7A5200] border-[#E6C766]',
    dotStyle: { backgroundColor: '#E0A300' },
  },
  {
    value: 'collab',
    label: 'Collab (2 perfis)',
    pillClass: 'bg-gradient-to-r from-[#FBEAEA] to-[#FEF5D4] text-[#6B2D11] border-[#DFB584]',
    dotStyle: { background: 'linear-gradient(135deg, #9E1F24 50%, #E0A300 50%)' },
  },
  {
    value: 'youtube',
    label: 'YouTube',
    pillClass: 'bg-[#E7EED8] text-[#263D1A] border-[#BDCCA0]',
    dotStyle: { backgroundColor: '#263D1A' },
  },
];

const STATUS_META: Record<IdeaBoxStatus, { label: string; className: string }> = {
  nova: {
    label: 'Nova',
    className: 'bg-[#FEF3C7] text-[#92400E] border-[#F0D57A]',
  },
  analisando: {
    label: 'Em análise',
    className: 'bg-[#EEF3FA] text-[#2B4F81] border-[#C4D6EE]',
  },
  virou_pauta: {
    label: 'Virou pauta',
    className: 'bg-[#DCFCE7] text-[#15803D] border-[#B4E8C5]',
  },
  arquivada: {
    label: 'Arquivada',
    className: 'bg-[#F1EFE9] text-[#6B7263] border-[#D8D3C6]',
  },
};

const MAX_MEDIA_BYTES = 50 * 1024 * 1024;

function formatDatePt(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const IdeaBoxSection: React.FC<IdeaBoxSectionProps> = ({
  client,
  isAdmin,
  currentAuthorName,
  items,
  onRefresh,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | IdeaBoxStatus>('all');
  const [targetProfile, setTargetProfile] = useState<IdeaBoxProfile>('indefinido');
  const [title, setTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [mediaPath, setMediaPath] = useState('');
  const [mediaMime, setMediaMime] = useState('');
  const [mediaName, setMediaName] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [audioPaths, setAudioPaths] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    const loadSigned = async () => {
      const needed: string[] = [];
      for (const item of items) {
        if (item.media_path && !signedUrls[item.media_path]) needed.push(item.media_path);
        if (item.audio_path && !signedUrls[item.audio_path]) needed.push(item.audio_path);
      }
      if (needed.length === 0) return;

      const entries: [string, string][] = [];
      for (const p of needed) {
        const { data } = await supabase.storage
          .from('client-uploads')
          .createSignedUrl(p, 3600);
        if (data?.signedUrl) entries.push([p, data.signedUrl]);
      }
      if (active && entries.length > 0) {
        setSignedUrls((prev) => {
          const next = { ...prev };
          for (const [k, v] of entries) next[k] = v;
          return next;
        });
      }
    };
    void loadSigned();
    return () => {
      active = false;
    };
  }, [items, signedUrls]);

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (file.size > MAX_MEDIA_BYTES) {
      setUploadError('O arquivo passou de 50 MB. Se o vídeo for longo, cole o link do Drive ou do Instagram acima.');
      e.target.value = '';
      return;
    }

    setUploadingMedia(true);
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${client.id}/ideas/${Date.now()}-${cleanName}`;

    const { error } = await supabase.storage
      .from('client-uploads')
      .upload(storagePath, file, {
        contentType: file.type || 'application/octet-stream',
        upsert: false,
      });

    setUploadingMedia(false);
    e.target.value = '';

    if (error) {
      setUploadError('Não foi possível subir este arquivo agora. Tente outro formato (MP4, MOV, PNG ou JPG) ou cole o link.');
      return;
    }

    setMediaPath(storagePath);
    setMediaMime(file.type || '');
    setMediaName(file.name);
  };

  const canSubmit =
    Boolean(title.trim()) ||
    Boolean(notes.trim()) ||
    Boolean(linkUrl.trim()) ||
    Boolean(mediaPath) ||
    audioPaths.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || uploadingMedia) return;
    setSaving(true);

    const computedTitle =
      title.trim() ||
      (notes.trim() ? notes.trim().slice(0, 72) : '') ||
      (mediaName ? `Vídeo / mídia: ${mediaName}` : '') ||
      (linkUrl.trim() ? 'Referência enviada por link' : 'Nova ideia em áudio');

    const { error } = await supabase.from('idea_box_items').insert({
      client_id: client.id,
      author_name: currentAuthorName || client.name,
      target_profile: targetProfile,
      title: computedTitle,
      notes: notes.trim(),
      link_url: linkUrl.trim(),
      media_path: mediaPath,
      media_mime: mediaMime,
      audio_path: audioPaths[0] || '',
      status: 'nova',
      lorena_notes: '',
    });

    if (!error) {
      // Minimalist alert in Notificações so Lorena sees new ideas right away
      await supabase.from('notifications').insert({
        client_id: client.id,
        script_id: null,
        script_code: 'IDEIA',
        script_title: computedTitle,
        source: 'olhar_do_criador',
        event_type: 'comentario',
        author_name: currentAuthorName || client.name,
        quote_text: linkUrl.trim() || mediaName || '',
        message: `Nova entrada na Caixa de Ideias: ${computedTitle}`,
        docs_url: linkUrl.trim(),
        docs_tab_id: '',
        synced_to_docs: false,
        is_read: false,
      });

      setTitle('');
      setLinkUrl('');
      setNotes('');
      setMediaPath('');
      setMediaMime('');
      setMediaName('');
      setAudioPaths([]);
      setTargetProfile('indefinido');
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3500);
      onRefresh();
    }

    setSaving(false);
  };

  const handleStatusChange = async (item: IdeaBoxItem, nextStatus: IdeaBoxStatus) => {
    setBusyId(item.id);
    await supabase
      .from('idea_box_items')
      .update({ status: nextStatus })
      .eq('id', item.id);
    setBusyId(null);
    onRefresh();
  };

  const handleSaveLorenaNote = async (item: IdeaBoxItem) => {
    setBusyId(item.id);
    await supabase
      .from('idea_box_items')
      .update({ lorena_notes: noteDraft.trim() })
      .eq('id', item.id);
    setBusyId(null);
    setEditingNoteId(null);
    onRefresh();
  };

  const handleDelete = async (item: IdeaBoxItem) => {
    if (!window.confirm('Remover esta ideia da Caixa de Ideias?')) return;
    setBusyId(item.id);
    await supabase.from('idea_box_items').delete().eq('id', item.id);
    setBusyId(null);
    onRefresh();
  };

  const counts = useMemo(() => {
    return {
      all: items.length,
      nova: items.filter((i) => i.status === 'nova').length,
      analisando: items.filter((i) => i.status === 'analisando').length,
      virou_pauta: items.filter((i) => i.status === 'virou_pauta').length,
      arquivada: items.filter((i) => i.status === 'arquivada').length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    if (filterStatus === 'all') return items;
    return items.filter((i) => i.status === filterStatus);
  }, [items, filterStatus]);

  return (
    <div className="space-y-6 max-w-[840px] mx-auto">
      <LaceCard compact className="px-5 py-4 space-y-2">
        <span className="font-hand text-xl text-[#D99B00] leading-none">
          Despejo criativo sem perder nada no WhatsApp
        </span>
        <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
          Caixa de ideias
        </h1>
        <p className="text-xs sm:text-sm text-[#4F5B46] leading-relaxed">
          Espaço livre para jogar vídeos, links do Instagram/TikTok/Substack, prints, áudios ou pensamentos soltos do dia a dia. Depois a Lorena organiza e transforma em pauta.
        </p>
      </LaceCard>

      {/* Open submission box */}
      <LaceCard accent="clip" className="p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-[#FEF5D4] border border-[#E8CC70]">
            <Lightbulb className="w-4 h-4 text-[#9A6B00]" />
          </span>
          <div>
            <h2 className="font-editorial text-xl text-[#1E2817] leading-tight">
              Jogar uma ideia ou vídeo aqui
            </h2>
            <p className="text-xs text-[#55614A]">
              Vale link, vídeo gravado no celular (até 50 MB), print, áudio rápido ou texto solto.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Optional profile selector */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold text-[#55614A]">
              Para qual perfil? (opcional)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PROFILE_OPTIONS.map((opt) => {
                const active = targetProfile === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTargetProfile(opt.value)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#263D1A] text-[#FAF6EC] border-[#263D1A]'
                        : `${opt.pillClass} opacity-85 hover:opacity-100`
                    }`}
                  >
                    {opt.dotStyle && !active && (
                      <span className="w-2 h-2 rounded-full shrink-0" style={opt.dotStyle} />
                    )}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#55614A] mb-1">
                Assunto ou título rápido (opcional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Vídeo sobre professores humanos vs IA"
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs sm:text-sm focus:outline-none focus:border-[#4A6D38]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#55614A] mb-1">
                Link de vídeo, post ou artigo (opcional)
              </label>
              <div className="relative">
                <Link2 className="w-3.5 h-3.5 text-[#7A846F] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://instagram.com/... ou Substack"
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs sm:text-sm focus:outline-none focus:border-[#4A6D38]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#55614A] mb-1">
              O que você pensou ou quer guardar?
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Escreva do seu jeito: por que esse vídeo chamou atenção, qual opinião você teria sobre isso..."
              className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-xs sm:text-sm focus:outline-none focus:border-[#4A6D38]"
            />
          </div>

          {/* Direct Video / Image Upload */}
          <div className="rounded-xl bg-[#FAF6EC]/85 border border-dashed border-[#CFC4AA] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#3C4A32] font-semibold">
                <Film className="w-4 h-4 text-[#4A6D38]" />
                <span>Subir vídeo ou print direto do celular / computador</span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm,image/*"
                onChange={(e) => void handleMediaUpload(e)}
                className="hidden"
              />

              <button
                type="button"
                disabled={uploadingMedia}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFEAD9] border border-[#D4CBB6] text-[#263D1A] text-[11.5px] font-semibold cursor-pointer disabled:opacity-60"
              >
                {uploadingMedia ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                {uploadingMedia ? 'Subindo arquivo...' : mediaPath ? 'Trocar arquivo' : 'Escolher vídeo ou imagem'}
              </button>
            </div>

            {mediaPath && (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-[#E9F2E4] border border-[#BBD6AC] px-3 py-1.5 text-xs text-[#263D1A]">
                <span className="truncate font-medium">Arquivo anexado: {mediaName}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMediaPath('');
                    setMediaMime('');
                    setMediaName('');
                  }}
                  className="p-0.5 rounded hover:bg-black/5 cursor-pointer"
                  aria-label="Remover arquivo"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {uploadError && (
              <p className="text-[11px] text-[#9E1F24]">{uploadError}</p>
            )}
          </div>

          <AudioNoteRecorder
            clientId={client.id}
            audioPaths={audioPaths}
            onAudioPathsChange={(paths) => setAudioPaths(paths.slice(-1))}
            label="Ou grave / suba um áudio rápido falando a ideia"
            compact
          />

          <div className="flex items-center justify-between gap-3 pt-1">
            {savedBanner ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                <Check className="w-4 h-4" />
                Salvo na Caixa de Ideias!
              </span>
            ) : (
              <span className="text-[11px] text-[#6A765F]">
                Fica salvo na nuvem e avisa a Lorena automaticamente.
              </span>
            )}

            <button
              type="submit"
              disabled={saving || uploadingMedia || !canSubmit}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1B2D12] disabled:opacity-50 text-[#FAF6EC] text-xs font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 text-[#C5F04A]" />
              {saving ? 'Salvando...' : 'Guardar ideia'}
            </button>
          </div>
        </form>
      </LaceCard>

      {/* Filters */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['all', `Todas (${counts.all})`],
            ['nova', `Novas (${counts.nova})`],
            ['analisando', `Em análise (${counts.analisando})`],
            ['virou_pauta', `Virou pauta (${counts.virou_pauta})`],
            ['arquivada', `Arquivadas (${counts.arquivada})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilterStatus(key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              filterStatus === key
                ? 'bg-[#263D1A] text-[#FAF6EC]'
                : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531] hover:bg-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Idea List */}
      {filtered.length === 0 ? (
        <LaceCard compact className="p-8 text-center space-y-2">
          <Lightbulb className="w-6 h-6 text-[#D99B00] mx-auto" />
          <p className="text-sm text-[#4F5B46]">
            {items.length === 0
              ? 'Nenhuma ideia guardada ainda. Assim que surgir um vídeo ou pensamento solto, é só jogar aqui em cima.'
              : 'Nenhuma ideia neste filtro.'}
          </p>
        </LaceCard>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((item) => {
            const prof =
              PROFILE_OPTIONS.find((p) => p.value === item.target_profile) || PROFILE_OPTIONS[0];
            const stMeta = STATUS_META[item.status] || STATUS_META.nova;
            const mediaUrl = item.media_path ? signedUrls[item.media_path] : '';
            const isVideo =
              item.media_mime.startsWith('video/') ||
              /\.(mp4|mov|webm|m4v)$/i.test(item.media_path);

            return (
              <LaceCard key={item.id} compact className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10.5px] font-bold ${prof.pillClass}`}
                    >
                      {prof.dotStyle && (
                        <span className="w-1.5 h-1.5 rounded-full" style={prof.dotStyle} />
                      )}
                      {prof.label}
                    </span>

                    <span className="px-2 py-0.5 rounded-md bg-[#F5EFE0] border border-[#DFD5BE] text-[#55614A] text-[10.5px] font-medium">
                      {item.author_name || client.name}
                    </span>

                    {isAdmin ? (
                      <select
                        disabled={busyId === item.id}
                        value={item.status}
                        onChange={(e) =>
                          void handleStatusChange(item, e.target.value as IdeaBoxStatus)
                        }
                        className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold cursor-pointer ${stMeta.className}`}
                      >
                        {Object.entries(STATUS_META).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold ${stMeta.className}`}
                      >
                        {stMeta.label}
                      </span>
                    )}

                    <span className="text-[10.5px] text-[#7D8773]">
                      {formatDatePt(item.created_at)}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void handleDelete(item)}
                    className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                    title="Remover ideia"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {item.title && (
                  <h3 className="font-editorial text-lg text-[#1E2817] leading-snug">
                    {item.title}
                  </h3>
                )}

                {item.notes && (
                  <p className="text-xs sm:text-sm text-[#222B1C] leading-relaxed whitespace-pre-line">
                    {item.notes}
                  </p>
                )}

                {item.link_url && (
                  <div>
                    <a
                      href={item.link_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold"
                    >
                      Abrir vídeo / link
                      <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
                    </a>
                  </div>
                )}

                {item.media_path && (
                  <div className="rounded-xl overflow-hidden bg-[#182114] border border-[#D4CBB6]">
                    {mediaUrl ? (
                      isVideo ? (
                        <video
                          controls
                          playsInline
                          preload="metadata"
                          src={mediaUrl}
                          className="w-full max-h-[420px] bg-black"
                        />
                      ) : (
                        <img
                          src={mediaUrl}
                          alt={item.title || 'Anexo da ideia'}
                          className="w-full max-h-[420px] object-contain bg-[#FAF6EC]"
                        />
                      )
                    ) : (
                      <div className="p-4 text-xs text-[#C9D4BD]">Carregando arquivo...</div>
                    )}
                  </div>
                )}

                {item.audio_path && (
                  <div className="flex items-center gap-2 rounded-xl bg-[#F8F5EB] border border-[#E2DAC7] px-3 py-2">
                    <Volume2 className="w-4 h-4 text-[#9E1F24] shrink-0" />
                    {signedUrls[item.audio_path] ? (
                      <audio
                        controls
                        preload="metadata"
                        src={signedUrls[item.audio_path]}
                        className="h-8 flex-1 min-w-0"
                      />
                    ) : (
                      <span className="text-xs text-[#6A765F]">Carregando áudio...</span>
                    )}
                  </div>
                )}

                {/* Lorena's editorial triage note */}
                {isAdmin ? (
                  editingNoteId === item.id ? (
                    <div className="pt-2 border-t border-dashed border-[#E2DAC7] space-y-2">
                      <textarea
                        rows={2}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Nota da Lorena: como vamos transformar em formato ou em qual semana entra..."
                        className="w-full p-2.5 rounded-xl bg-white border border-[#D4CBB6] text-xs"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingNoteId(null)}
                          className="px-2.5 py-1 rounded-lg text-[11px] text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleSaveLorenaNote(item)}
                          className="px-3 py-1 rounded-lg bg-[#263D1A] text-[#FAF6EC] text-[11px] font-semibold cursor-pointer"
                        >
                          Salvar nota
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-dashed border-[#E2DAC7] flex items-start justify-between gap-2">
                      <p className="text-[11.5px] text-[#4A6D38]">
                        {item.lorena_notes
                          ? `Nota da Lorena: ${item.lorena_notes}`
                          : 'Sem anotação editorial ainda.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(item.id);
                          setNoteDraft(item.lorena_notes || '');
                        }}
                        className="text-[11px] font-semibold text-[#263D1A] hover:underline shrink-0 cursor-pointer"
                      >
                        {item.lorena_notes ? 'Editar nota' : '+ Adicionar nota'}
                      </button>
                    </div>
                  )
                ) : (
                  item.lorena_notes && (
                    <div className="pt-2 border-t border-dashed border-[#E2DAC7]">
                      <p className="text-xs text-[#263D1A] bg-[#EFF4E2] rounded-lg px-3 py-2">
                        <strong>Lorena:</strong> {item.lorena_notes}
                      </p>
                    </div>
                  )
                )}
              </LaceCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
