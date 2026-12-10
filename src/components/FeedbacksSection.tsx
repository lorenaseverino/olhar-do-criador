import React, { useEffect, useState } from 'react';
import {
  MessageSquareHeart,
  Plus,
  Check,
  CheckCircle2,
  Circle,
  Trash2,
  Send,
  Volume2,
} from 'lucide-react';
import type { Client, FeedbackItem } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';
import { AudioNoteRecorder } from './AudioNoteRecorder';

interface FeedbacksSectionProps {
  client: Client;
  isAdmin: boolean;
  feedbacks: FeedbackItem[];
  onRefresh: () => void;
}

const TOPICS = [
  'Copy & Roteiros',
  'Design & Carrosséis',
  'Tom & Posicionamento',
  'Fluxo & Operação',
  'Outro',
];

export const FeedbacksSection: React.FC<FeedbacksSectionProps> = ({
  client,
  isAdmin,
  feedbacks,
  onRefresh,
}) => {
  const [filterTopic, setFilterTopic] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'aberto' | 'aplicado'>('all');

  const [authorName, setAuthorName] = useState(isAdmin ? 'Lorena (anotação)' : client.name);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [content, setContent] = useState('');
  const [audioPaths, setAudioPaths] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const loadAudioUrls = async () => {
      const paths = feedbacks
        .map((f) => f.audio_path)
        .filter((p) => p && !audioUrls[p]);
      if (paths.length === 0) return;

      const entries: [string, string][] = [];
      for (const p of paths) {
        const { data } = await supabase.storage
          .from('client-uploads')
          .createSignedUrl(p, 3600);
        if (data?.signedUrl) entries.push([p, data.signedUrl]);
      }
      if (active && entries.length > 0) {
        setAudioUrls((prev) => {
          const next = { ...prev };
          for (const [k, v] of entries) next[k] = v;
          return next;
        });
      }
    };
    void loadAudioUrls();
    return () => {
      active = false;
    };
  }, [feedbacks, audioUrls]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && audioPaths.length === 0) return;
    setSaving(true);

    const { error } = await supabase.from('feedback_items').insert({
      client_id: client.id,
      author_name: authorName.trim() || client.name,
      topic,
      content: content.trim(),
      audio_path: audioPaths[0] || '',
      status: 'aberto',
      sort_order: 0,
    });

    setSaving(false);
    if (!error) {
      setContent('');
      setAudioPaths([]);
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
      onRefresh();
    }
  };

  const toggleStatus = async (item: FeedbackItem) => {
    const next = item.status === 'aplicado' ? 'aberto' : 'aplicado';
    await supabase.from('feedback_items').update({ status: next }).eq('id', item.id);
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Remover este feedback?')) return;
    await supabase.from('feedback_items').delete().eq('id', id);
    onRefresh();
  };

  const filtered = feedbacks.filter((f) => {
    const okTopic = filterTopic === 'all' || f.topic === filterTopic;
    const okStatus = filterStatus === 'all' || f.status === filterStatus;
    return okTopic && okStatus;
  });

  const openCount = feedbacks.filter((f) => f.status === 'aberto').length;
  const appliedCount = feedbacks.filter((f) => f.status === 'aplicado').length;

  return (
    <div className="space-y-6 max-w-[820px] mx-auto">
      <LaceCard compact className="px-5 py-4 space-y-2">
        <span className="font-hand text-xl text-[#9E1F24] leading-none">
          Melhoria contínua sem ruído
        </span>
        <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
          Feedbacks
        </h1>
        <p className="text-xs sm:text-sm text-[#4F5B46] leading-relaxed">
          Aqui ficam reunidos todos os ajustes de rota, preferências e combinados que surgiram nas nossas reuniões, além de um espaço aberto para você mandar qualquer novo feedback por texto ou áudio sempre que lembrar.
        </p>
      </LaceCard>

      {/* Open submission box for Diandra / Braz / Lorena */}
      <LaceCard accent="clip" className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-[#F9E3E4]">
            <MessageSquareHeart className="w-4 h-4 text-[#9E1F24]" />
          </span>
          <div>
            <h2 className="font-editorial text-xl text-[#1E2817] leading-tight">
              Deixar um novo feedback
            </h2>
            <p className="text-xs text-[#55614A]">
              Pode escrever bem direto ou gravar um áudio rápido. Fica salvo na nuvem na hora.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#55614A] mb-1">
                Quem está mandando
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder={
                  client.slug === 'diandra-santos'
                    ? 'Ex: Diandra, Braz, Jaque...'
                    : client.slug === 'natalia-palmero'
                      ? 'Ex: Natália, filmmaker, Lorena...'
                      : client.slug === 'andreine-busnello'
                        ? 'Ex: Andreine, Lorena, Matheus...'
                        : 'Seu nome'
                }
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#55614A] mb-1">
                Tema do ajuste
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs sm:text-sm"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#55614A] mb-1">
              O que você quer ajustar, reforçar ou mudar?
            </label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escreva do seu jeito, sem filtro..."
              className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-xs sm:text-sm focus:outline-none focus:border-[#4A6D38]"
            />
          </div>

          <AudioNoteRecorder
            clientId={client.id}
            audioPaths={audioPaths}
            onAudioPathsChange={(paths) => setAudioPaths(paths.slice(-1))}
            label="Ou grave / suba um áudio direto aqui"
            compact
          />

          <div className="flex items-center justify-between gap-3 pt-1">
            {savedBanner ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                <Check className="w-4 h-4" />
                Feedback salvo!
              </span>
            ) : (
              <span className="text-[11px] text-[#6A765F]">
                Cada ponto aqui vira checklist prático de revisão.
              </span>
            )}

            <button
              type="submit"
              disabled={saving || (!content.trim() && audioPaths.length === 0)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1B2D12] disabled:opacity-50 text-[#FAF6EC] text-xs font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 text-[#C5F04A]" />
              {saving ? 'Salvando...' : 'Enviar feedback'}
            </button>
          </div>
        </form>
      </LaceCard>

      {/* Filters */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilterTopic('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
              filterTopic === 'all'
                ? 'bg-[#263D1A] text-[#FAF6EC]'
                : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
            }`}
          >
            Todos ({feedbacks.length})
          </button>
          {TOPICS.map((t) => {
            const count = feedbacks.filter((f) => f.topic === t).length;
            if (count === 0) return null;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setFilterTopic(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                  filterTopic === t
                    ? 'bg-[#263D1A] text-[#FAF6EC]'
                    : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
                }`}
              >
                {t} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', `Todos (${feedbacks.length})`],
              ['aberto', `Em atenção (${openCount})`],
              ['aplicado', `Já aplicado (${appliedCount})`],
            ] as const
          ).map(([st, lbl]) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                filterStatus === st
                  ? 'bg-[#1F3115] text-[#C5F04A]'
                  : 'bg-white/75 border border-[#D5CBB5] text-[#4E5A45]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Feedback cards */}
      {filtered.length === 0 ? (
        <LaceCard compact className="p-8 text-center space-y-2">
          <Plus className="w-6 h-6 text-[#799349] mx-auto" />
          <p className="text-sm text-[#4F5B46]">Nenhum feedback neste filtro ainda.</p>
        </LaceCard>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((item) => {
            const isApplied = item.status === 'aplicado';
            return (
              <LaceCard
                key={item.id}
                compact
                className={`p-4 sm:p-5 space-y-3 transition-opacity ${
                  isApplied ? 'opacity-80' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E6EAD2] text-[#263D1A] text-[11px] font-semibold">
                      {item.topic}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#F5EFE0] border border-[#DFD5BE] text-[#55614A] text-[11px] font-medium">
                      {item.author_name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                        isApplied
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}
                    >
                      {isApplied ? 'Aplicado' : 'Em atenção'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void toggleStatus(item)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
                        isApplied
                          ? 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]'
                          : 'bg-white hover:bg-[#EEF4DC] text-[#354E1C] border-[#D4CBB6]'
                      }`}
                    >
                      {isApplied ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Circle className="w-3.5 h-3.5" />
                      )}
                      {isApplied ? 'Aplicado' : 'Marcar como aplicado'}
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        title="Remover feedback"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {item.content && (
                  <p className="text-xs sm:text-sm text-[#222B1C] leading-relaxed whitespace-pre-line">
                    {item.content}
                  </p>
                )}

                {item.audio_path && (
                  <div className="flex items-center gap-2 rounded-xl bg-[#F8F5EB] border border-[#E2DAC7] px-3 py-2">
                    <Volume2 className="w-4 h-4 text-[#9E1F24] shrink-0" />
                    {audioUrls[item.audio_path] ? (
                      <audio
                        controls
                        preload="metadata"
                        src={audioUrls[item.audio_path]}
                        className="h-8 flex-1 min-w-0"
                      />
                    ) : (
                      <span className="text-xs text-[#6A765F]">Carregando áudio...</span>
                    )}
                  </div>
                )}
              </LaceCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
