import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cloud,
  CloudUpload,
  CloudOff,
  Mic,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Paperclip,
  ExternalLink,
  Trash2,
  Plus,
  Download,
  Copy,
  Check,
  Pencil,
  X,
  Save,
  Filter,
} from 'lucide-react';
import type {
  AttachmentItem,
  Client,
  KickoffAnswer,
  KickoffQuestion,
} from '../types';
import { supabase } from '../lib/supabase';
import { RichPrompt } from './RichPrompt';
import { LaceCard } from './StationeryUI';
import asteriscoSvg from '../assets/brand/asterisco.svg';

interface KickoffSectionProps {
  client: Client;
  userId: string;
  isAdmin: boolean;
  questions: KickoffQuestion[];
  answersMap: Record<number, KickoffAnswer>;
  onAnswerUpdated: (questionId: number, answer: KickoffAnswer) => void;
  onQuestionsChanged: () => void;
}

type SaveState = 'idle' | 'dirty' | 'saving' | 'saved' | 'error';

interface QuestionSaveStatus {
  state: SaveState;
  savedAt?: string;
  errorMsg?: string;
}

const formatTime = (iso?: string) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

export const KickoffSection: React.FC<KickoffSectionProps> = ({
  client,
  userId,
  isAdmin,
  questions,
  answersMap,
  onAnswerUpdated,
  onQuestionsChanged,
}) => {
  const [showIntro, setShowIntro] = useState(true);
  const [selectedPart, setSelectedPart] = useState<string>('all');
  const [onlyUnanswered, setOnlyUnanswered] = useState(false);

  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [attachments, setAttachments] = useState<Record<number, AttachmentItem[]>>({});
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<Record<number, QuestionSaveStatus>>({});
  const [uploadingQ, setUploadingQ] = useState<number | null>(null);
  const [copiedMd, setCopiedMd] = useState(false);

  const [addingQuestion, setAddingQuestion] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);
  const defaultSectionTitle =
    client.slug === 'diandra-santos'
      ? 'Parte 4 | Produtos & Bastidores'
      : client.slug === 'natalia-palmero'
        ? 'Parte 4 | Estética, olhar e gravações'
        : client.slug === 'andreine-busnello'
          ? 'Gaveta 3 | Desenho da 2ª temporada (março a setembro/2027)'
          : 'Parte 4 | Conteúdo das Índias';

  const [qForm, setQForm] = useState({
    section_key: 'parte-4',
    section_title: defaultSectionTitle,
    prompt_markdown: '',
    helper_text: '',
    allows_attachments: false,
  });

  const timersRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  const inFlightRef = useRef<Set<number>>(new Set());
  const latestTextRef = useRef<Record<number, string>>({});
  const latestAttachmentsRef = useRef<Record<number, AttachmentItem[]>>({});

  useEffect(() => {
    const nextDrafts: Record<number, string> = {};
    const nextAtt: Record<number, AttachmentItem[]> = {};
    const nextStatuses: Record<number, QuestionSaveStatus> = {};
    const toRecover: { qId: number; text: string }[] = [];

    for (const q of questions) {
      const serverAns = answersMap[q.id];
      const serverText = serverAns?.answer_text ?? '';
      const lsKey = `olhar-draft:${client.id}:${q.id}`;
      let lsBackup: string | null = null;
      try {
        lsBackup = localStorage.getItem(lsKey);
      } catch {
        lsBackup = null;
      }

      if (lsBackup !== null && lsBackup !== serverText && lsBackup.trim().length > 0) {
        nextDrafts[q.id] = lsBackup;
        nextStatuses[q.id] = { state: 'dirty' };
        toRecover.push({ qId: q.id, text: lsBackup });
      } else {
        nextDrafts[q.id] = serverText;
        nextStatuses[q.id] = serverAns?.updated_at
          ? { state: 'saved', savedAt: serverAns.updated_at }
          : { state: 'idle' };
      }
      nextAtt[q.id] = Array.isArray(serverAns?.attachment_urls)
        ? serverAns.attachment_urls
        : [];
    }

    setDrafts(nextDrafts);
    setAttachments(nextAtt);
    setStatuses(nextStatuses);
    latestTextRef.current = { ...nextDrafts };
    latestAttachmentsRef.current = { ...nextAtt };

    toRecover.forEach(({ qId, text }) => {
      void persistAnswer(qId, text, nextAtt[qId] ?? []);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client.id, questions.length]);

  useEffect(() => {
    const paths: string[] = [];
    Object.values(attachments).forEach((list) => {
      list.forEach((item) => {
        if (item.path && !signedUrls[item.path]) {
          paths.push(item.path);
        }
      });
    });
    if (paths.length === 0) return;

    const loadSigned = async () => {
      const entries: Record<string, string> = {};
      for (const p of paths) {
        const { data } = await supabase.storage
          .from('client-uploads')
          .createSignedUrl(p, 3600);
        if (data?.signedUrl) {
          entries[p] = data.signedUrl;
        }
      }
      if (Object.keys(entries).length > 0) {
        setSignedUrls((prev) => ({ ...prev, ...entries }));
      }
    };
    void loadSigned();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attachments]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      const hasPending = Object.values(statuses).some(
        (s) => s.state === 'dirty' || s.state === 'saving' || s.state === 'error'
      );
      if (hasPending) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [statuses]);

  useEffect(() => {
    const onOnline = () => {
      Object.entries(statuses).forEach(([qIdStr, st]) => {
        if (st.state === 'error' || st.state === 'dirty') {
          const qId = Number(qIdStr);
          void persistAnswer(
            qId,
            latestTextRef.current[qId] ?? '',
            latestAttachmentsRef.current[qId] ?? []
          );
        }
      });
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statuses, client.id]);

  const persistAnswer = async (
    questionId: number,
    text: string,
    attList: AttachmentItem[]
  ) => {
    inFlightRef.current.add(questionId);
    setStatuses((prev) => ({
      ...prev,
      [questionId]: { ...prev[questionId], state: 'saving' },
    }));

    const { data, error } = await supabase
      .from('kickoff_answers')
      .upsert(
        {
          client_id: client.id,
          question_id: questionId,
          answer_text: text,
          attachment_urls: attList,
          updated_by: userId,
        },
        { onConflict: 'client_id,question_id' }
      )
      .select()
      .single();

    inFlightRef.current.delete(questionId);

    if (error) {
      setStatuses((prev) => ({
        ...prev,
        [questionId]: {
          state: 'error',
          errorMsg: 'Sem conexão, salvo no navegador e tentando sincronizar.',
        },
      }));
      return;
    }

    try {
      localStorage.removeItem(`olhar-draft:${client.id}:${questionId}`);
    } catch {
      // ignore
    }

    const saved = data as KickoffAnswer;
    onAnswerUpdated(questionId, saved);
    setStatuses((prev) => ({
      ...prev,
      [questionId]: {
        state: 'saved',
        savedAt: saved.updated_at || new Date().toISOString(),
      },
    }));
  };

  const handleTextChange = (questionId: number, value: string) => {
    setDrafts((prev) => ({ ...prev, [questionId]: value }));
    latestTextRef.current[questionId] = value;

    try {
      localStorage.setItem(`olhar-draft:${client.id}:${questionId}`, value);
    } catch {
      // ignore
    }

    setStatuses((prev) => ({
      ...prev,
      [questionId]: { ...prev[questionId], state: 'dirty' },
    }));

    if (timersRef.current[questionId]) {
      clearTimeout(timersRef.current[questionId]);
    }
    timersRef.current[questionId] = setTimeout(() => {
      void persistAnswer(
        questionId,
        latestTextRef.current[questionId] ?? '',
        latestAttachmentsRef.current[questionId] ?? []
      );
    }, 750);
  };

  const handleBlurFlush = (questionId: number) => {
    if (timersRef.current[questionId]) {
      clearTimeout(timersRef.current[questionId]);
      delete timersRef.current[questionId];
    }
    if (statuses[questionId]?.state === 'dirty' || statuses[questionId]?.state === 'error') {
      void persistAnswer(
        questionId,
        latestTextRef.current[questionId] ?? '',
        latestAttachmentsRef.current[questionId] ?? []
      );
    }
  };

  const handleFileUpload = async (questionId: number, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingQ(questionId);
    const current = [...(latestAttachmentsRef.current[questionId] ?? [])];

    for (const file of Array.from(files)) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `${client.id}/q${questionId}/${Date.now()}_${safeName}`;
      const { error } = await supabase.storage
        .from('client-uploads')
        .upload(storagePath, file, { upsert: true });

      if (!error) {
        current.push({
          name: file.name,
          path: storagePath,
          uploaded_at: new Date().toISOString(),
        });
      }
    }

    setAttachments((prev) => ({ ...prev, [questionId]: current }));
    latestAttachmentsRef.current[questionId] = current;
    await persistAnswer(questionId, latestTextRef.current[questionId] ?? '', current);
    setUploadingQ(null);
  };

  const handleRemoveAttachment = async (questionId: number, idx: number) => {
    const current = [...(latestAttachmentsRef.current[questionId] ?? [])];
    const [removed] = current.splice(idx, 1);
    if (removed?.path) {
      await supabase.storage.from('client-uploads').remove([removed.path]);
    }
    setAttachments((prev) => ({ ...prev, [questionId]: current }));
    latestAttachmentsRef.current[questionId] = current;
    await persistAnswer(questionId, latestTextRef.current[questionId] ?? '', current);
  };

  const sections = useMemo(() => {
    const map = new Map<string, { key: string; title: string; items: KickoffQuestion[] }>();
    for (const q of questions) {
      if (!map.has(q.section_key)) {
        map.set(q.section_key, { key: q.section_key, title: q.section_title, items: [] });
      }
      map.get(q.section_key)!.items.push(q);
    }
    return Array.from(map.values());
  }, [questions]);

  const answeredCount = useMemo(() => {
    return questions.filter((q) => (drafts[q.id] ?? '').trim().length > 0).length;
  }, [questions, drafts]);

  const anySaving = Object.values(statuses).some(
    (s) => s.state === 'saving' || s.state === 'dirty'
  );
  const anyError = Object.values(statuses).some((s) => s.state === 'error');

  const buildMarkdownExport = () => {
    const lines: string[] = [
      `# [Kickoff] ${client.name} | ${client.project_name}`,
      '',
      `Exportado do Olhar do Criador em ${new Date().toLocaleString('pt-BR')}`,
      '',
    ];
    for (const sec of sections) {
      lines.push(`## ${sec.title}`, '');
      for (const q of sec.items) {
        const ans = (drafts[q.id] ?? '').trim();
        lines.push(`### ${q.question_order}. ${q.prompt_markdown}`, '');
        lines.push(ans || '*(Ainda não respondida)*', '');
        const atts = attachments[q.id] ?? [];
        if (atts.length > 0) {
          lines.push(`Anexos: ${atts.map((a) => a.name).join(', ')}`, '');
        }
      }
    }
    return lines.join('\n');
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(buildMarkdownExport());
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2500);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([buildMarkdownExport()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kickoff-${client.slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveAdminQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qForm.prompt_markdown.trim()) return;

    if (editingQuestionId) {
      await supabase
        .from('kickoff_questions')
        .update({
          section_key: qForm.section_key,
          section_title: qForm.section_title,
          prompt_markdown: qForm.prompt_markdown.trim(),
          helper_text: qForm.helper_text.trim(),
          allows_attachments: qForm.allows_attachments,
        })
        .eq('id', editingQuestionId);
    } else {
      const nextOrder =
        questions.length > 0 ? Math.max(...questions.map((q) => q.question_order)) + 1 : 1;
      await supabase.from('kickoff_questions').insert({
        client_id: client.id,
        section_key: qForm.section_key,
        section_title: qForm.section_title,
        question_order: nextOrder,
        prompt_markdown: qForm.prompt_markdown.trim(),
        helper_text: qForm.helper_text.trim(),
        allows_attachments: qForm.allows_attachments,
      });
    }

    setAddingQuestion(false);
    setEditingQuestionId(null);
    setQForm({
      section_key: 'parte-4',
      section_title: defaultSectionTitle,
      prompt_markdown: '',
      helper_text: '',
      allows_attachments: false,
    });
    onQuestionsChanged();
  };

  const handleDeleteQuestion = async (qId: number) => {
    if (!window.confirm('Remover esta pergunta e sua resposta?')) return;
    await supabase.from('kickoff_questions').delete().eq('id', qId);
    onQuestionsChanged();
  };

  const intro = client.kickoff_intro_json || {};
  const visibleSections = sections
    .filter((s) => selectedPart === 'all' || s.key === selectedPart)
    .map((s) => ({
      ...s,
      items: onlyUnanswered
        ? s.items.filter((q) => (drafts[q.id] ?? '').trim().length === 0)
        : s.items,
    }))
    .filter((s) => s.items.length > 0);

  return (
    <div className="space-y-6 max-w-[740px] mx-auto">
      {/* Compact Stationery Header */}
      <div>
        <LaceCard compact className="px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h1 className="font-editorial text-2xl text-[#263D1A] leading-tight">
              Kickoff · {client.name}
            </h1>
            <p className="font-typewriter text-[11px] text-[#55614A]">
              {answeredCount} de {questions.length} perguntas respondidas
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                anyError
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : anySaving
                    ? 'bg-[#E5EBD1] border-[#A4B05B] text-[#263D1A]'
                    : 'bg-[#263D1A] border-[#263D1A] text-[#FAF6EC]'
              }`}
            >
              {anyError ? (
                <>
                  <CloudOff className="w-3 h-3" />
                  Backup local
                </>
              ) : anySaving ? (
                <>
                  <CloudUpload className="w-3 h-3 animate-pulse" />
                  Salvando...
                </>
              ) : (
                <>
                  <Cloud className="w-3 h-3 text-[#C5F04A]" />
                  Salvo na nuvem
                </>
              )}
            </div>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ECE5D4] hover:bg-[#E1D8C3] text-[11px] font-medium text-[#263D1A] cursor-pointer"
                >
                  {copiedMd ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedMd ? 'Copiado' : 'Copiar'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ECE5D4] hover:bg-[#E1D8C3] text-[11px] font-medium text-[#263D1A] cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  .md
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingQuestionId(null);
                    setQForm({
                      section_key: 'parte-4',
                      section_title: defaultSectionTitle,
                      prompt_markdown: '',
                      helper_text: '',
                      allows_attachments: false,
                    });
                    setAddingQuestion(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#263D1A] text-[#FAF6EC] text-[11px] font-medium cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-[#C5F04A]" />
                  Pergunta
                </button>
              </>
            )}
          </div>
        </LaceCard>
      </div>

      {/* Editorial Intro & Wispr Flow Lace Sheet with Binder Clip */}
      <LaceCard accent="clip" className="p-4 sm:p-6">
        <button
          type="button"
          onClick={() => setShowIntro((v) => !v)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <img src={asteriscoSvg} alt="" className="w-4 h-4" />
            <span className="font-editorial text-xl font-medium text-[#263D1A]">
              Antes de começar, objetivos e como responder
            </span>
          </div>
          {showIntro ? (
            <ChevronUp className="w-4 h-4 text-[#4A6D38]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#4A6D38]" />
          )}
        </button>

        {showIntro && (
          <div className="mt-5 pt-4 border-t border-dashed border-[#D5CBB5] space-y-5">
            {intro.objectives && intro.objectives.length > 0 && (
              <div>
                <h2 className="font-editorial italic text-lg text-[#263D1A] mb-2">Objetivos</h2>
                <ul className="space-y-1.5">
                  {intro.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[13.5px] text-[#313B2B]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#799349] mt-2 shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl bg-[#263D1A] text-[#FAF6EC] p-4 sm:p-5 space-y-2.5 border border-[#4A6D38]">
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-lg bg-[#C5F04A]/15 text-[#C5F04A] shrink-0">
                  <Mic className="w-4 h-4" />
                </div>
                <div className="text-[13px] leading-relaxed">
                  <strong className="text-[#C5F04A]">O que eu recomendo: </strong>
                  {intro.wispr_tip ||
                    'usar o Wispr Flow para transcrever o que você responder. Aperta o microfone, documenta a resposta que vier. Os "né", os "tipo assim", as repetições, tudo dentro!'}{' '}
                  <a
                    href="https://wisprflow.ai"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 underline text-[#C5F04A] font-medium ml-1"
                  >
                    Wispr Flow
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-white/15 text-[11px] font-poppins font-semibold tracking-wide text-[#F3DA4D]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {intro.no_ai_warning ||
                    'NÃO USAR IAS PARA GERAR A RESPOSTA, APENAS PARA A TRANSCRIÇÃO DA SUA RESPOSTA.'}
                </span>
              </div>
            </div>

            {intro.intro_paragraphs && intro.intro_paragraphs.length > 0 && (
              <div className="space-y-2.5 text-[13.5px] text-[#3A4534] leading-relaxed">
                {intro.intro_paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </LaceCard>

      {/* Admin Add / Edit Question Form */}
      {isAdmin && (addingQuestion || editingQuestionId !== null) && (
        <LaceCard compact className="p-5">
          <form onSubmit={handleSaveAdminQuestion} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl text-[#263D1A]">
                {editingQuestionId ? 'Editar pergunta' : 'Nova pergunta do kickoff'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setAddingQuestion(false);
                  setEditingQuestionId(null);
                }}
                className="p-1 text-[#505B49] hover:text-[#141A10] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#505B49] mb-1">Chave da seção</label>
                <input
                  type="text"
                  required
                  value={qForm.section_key}
                  onChange={(e) => setQForm({ ...qForm, section_key: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#505B49] mb-1">Título da seção</label>
                <input
                  type="text"
                  required
                  value={qForm.section_title}
                  onChange={(e) => setQForm({ ...qForm, section_title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#505B49] mb-1">
                Pergunta (pode usar **negrito** e *itálico*)
              </label>
              <textarea
                rows={3}
                required
                value={qForm.prompt_markdown}
                onChange={(e) => setQForm({ ...qForm, prompt_markdown: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[#3A4534] cursor-pointer">
                <input
                  type="checkbox"
                  checked={qForm.allows_attachments}
                  onChange={(e) => setQForm({ ...qForm, allows_attachments: e.target.checked })}
                  className="accent-[#263D1A]"
                />
                Permitir upload de fotos/arquivos
              </label>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                Salvar pergunta
              </button>
            </div>
          </form>
        </LaceCard>
      )}

      {/* Compact Section Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedPart('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer shadow-xs ${
              selectedPart === 'all'
                ? 'bg-[#263D1A] text-[#FAF6EC] font-semibold'
                : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531] hover:bg-[#FAF6EC]'
            }`}
          >
            Todas ({questions.length})
          </button>
          {sections.map((sec) => {
            const doneInSec = sec.items.filter(
              (q) => (drafts[q.id] ?? '').trim().length > 0
            ).length;
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => setSelectedPart(sec.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer shadow-xs ${
                  selectedPart === sec.key
                    ? 'bg-[#263D1A] text-[#FAF6EC] font-semibold'
                    : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531] hover:bg-[#FAF6EC]'
                }`}
              >
                {sec.title.split('|')[0].trim()} ({doneInSec}/{sec.items.length})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setOnlyUnanswered((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer shadow-xs ${
            onlyUnanswered
              ? 'bg-[#263D1A] border-[#263D1A] text-[#FAF6EC]'
              : 'bg-[#FAF6EC]/90 border-[#D5CBB5] text-[#394531]'
          }`}
        >
          <Filter className="w-3 h-3" />
          {onlyUnanswered ? 'Só pendentes' : 'Filtrar pendentes'}
        </button>
      </div>

      {/* Lace-Framed Question Cards */}
      {visibleSections.length === 0 ? (
        <LaceCard compact className="p-8 text-center">
          <p className="font-editorial text-2xl text-[#263D1A]">
            Todas as perguntas deste filtro já foram respondidas!
          </p>
          <button
            type="button"
            onClick={() => {
              setOnlyUnanswered(false);
              setSelectedPart('all');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
          >
            Ver todas as perguntas
          </button>
        </LaceCard>
      ) : (
        <div className="space-y-8">
          {visibleSections.map((sec) => (
            <section key={sec.key} className="space-y-4">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#263D1A]/90 text-[#FAF6EC] shadow-xs">
                <img src={asteriscoSvg} alt="" className="w-3.5 h-3.5 brightness-0 invert opacity-90" />
                <h2 className="font-editorial italic text-lg">{sec.title}</h2>
              </div>

              <div className="space-y-5">
                {sec.items.map((q) => {
                  const val = drafts[q.id] ?? '';
                  const st = statuses[q.id] ?? { state: 'idle' };
                  const qAtts = attachments[q.id] ?? [];
                  const isAnswered = val.trim().length > 0;

                  return (
                    <LaceCard key={q.id} compact className="p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-2.5 mb-3">
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-typewriter font-bold shrink-0 mt-0.5 ${
                              isAnswered
                                ? 'bg-[#263D1A] text-[#FAF6EC]'
                                : 'bg-[#E6EAD2] text-[#4A6D38]'
                            }`}
                          >
                            {String(q.question_order).padStart(2, '0')}
                          </span>
                          <div>
                            <p className="text-[14.5px] leading-relaxed text-[#1E2817]">
                              <RichPrompt text={q.prompt_markdown} />
                            </p>
                            {q.helper_text && (
                              <p className="text-xs text-[#6B7664] mt-1">{q.helper_text}</p>
                            )}
                          </div>
                        </div>

                        {isAdmin && (
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingQuestionId(q.id);
                                setQForm({
                                  section_key: q.section_key,
                                  section_title: q.section_title,
                                  prompt_markdown: q.prompt_markdown,
                                  helper_text: q.helper_text,
                                  allows_attachments: q.allows_attachments,
                                });
                              }}
                              className="p-1.5 rounded-lg text-[#6B7664] hover:text-[#263D1A] hover:bg-[#ECE5D4] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteQuestion(q.id)}
                              className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <textarea
                        rows={Math.max(4, Math.min(12, val.split('\n').length + 2))}
                        value={val}
                        onChange={(e) => handleTextChange(q.id, e.target.value)}
                        onBlur={() => handleBlurFlush(q.id)}
                        placeholder="Aperte o microfone do Wispr Flow ou escreva livremente aqui, salva automaticamente na nuvem..."
                        className="w-full p-3.5 rounded-xl bg-white/85 border border-[#D8CEB9] text-sm leading-relaxed text-[#1E2817] placeholder:text-[#969E8C] focus:outline-none focus:bg-white focus:border-[#4A6D38] focus:ring-2 focus:ring-[#4A6D38]/15 transition-all resize-y"
                      />

                      {q.allows_attachments && (
                        <div className="mt-3 pt-3 border-t border-dashed border-[#DED5C2]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[#55614A] flex items-center gap-1.5">
                              <Paperclip className="w-3.5 h-3.5 text-[#4A6D38]" />
                              Fotos / arquivos ({qAtts.length})
                            </span>
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6EAD2] hover:bg-[#D8DFBC] text-xs font-medium text-[#263D1A] cursor-pointer transition-colors">
                              <Paperclip className="w-3.5 h-3.5" />
                              {uploadingQ === q.id ? 'Enviando...' : 'Anexar foto ou PDF'}
                              <input
                                type="file"
                                multiple
                                accept="image/*,.pdf"
                                className="hidden"
                                disabled={uploadingQ === q.id}
                                onChange={(e) => void handleFileUpload(q.id, e.target.files)}
                              />
                            </label>
                          </div>

                          {qAtts.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {qAtts.map((att, idx) => {
                                const href = att.path ? signedUrls[att.path] : att.url;
                                return (
                                  <div
                                    key={idx}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#D5CBB5] text-xs text-[#263D1A]"
                                  >
                                    {href ? (
                                      <a
                                        href={href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="hover:underline inline-flex items-center gap-1 max-w-[180px] truncate"
                                      >
                                        {att.name}
                                        <ExternalLink className="w-3 h-3 shrink-0" />
                                      </a>
                                    ) : (
                                      <span className="max-w-[180px] truncate">{att.name}</span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => void handleRemoveAttachment(q.id, idx)}
                                      className="text-[#7A8473] hover:text-red-700 cursor-pointer"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="mt-2 flex items-center justify-between text-[11px] font-typewriter">
                        <span className="text-[#7D8774]">
                          {val.trim().length > 0
                            ? `${val.trim().split(/\s+/).length} palavras`
                            : 'Aguardando resposta'}
                        </span>

                        <div>
                          {st.state === 'saving' && (
                            <span className="inline-flex items-center gap-1 text-[#4A6D38]">
                              <CloudUpload className="w-3.5 h-3.5 animate-pulse" />
                              Salvando...
                            </span>
                          )}
                          {st.state === 'dirty' && (
                            <button
                              type="button"
                              onClick={() => handleBlurFlush(q.id)}
                              className="inline-flex items-center gap-1 text-[#4A6D38] hover:underline cursor-pointer"
                            >
                              <Save className="w-3 h-3" />
                              Salvar agora
                            </button>
                          )}
                          {st.state === 'saved' && (
                            <span className="inline-flex items-center gap-1 text-[#4A6D38]">
                              <Cloud className="w-3.5 h-3.5" />
                              Salvo{st.savedAt ? ` · ${formatTime(st.savedAt)}` : ''}
                            </span>
                          )}
                          {st.state === 'error' && (
                            <button
                              type="button"
                              onClick={() => handleBlurFlush(q.id)}
                              className="inline-flex items-center gap-1 text-amber-800 hover:underline cursor-pointer"
                            >
                              <CloudOff className="w-3.5 h-3.5" />
                              Tentar novamente
                            </button>
                          )}
                        </div>
                      </div>
                    </LaceCard>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {(anySaving || anyError) && (
        <div
          className={`fixed bottom-4 right-4 z-30 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium shadow-lg border ${
            anyError
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : 'bg-[#263D1A] border-[#4A6D38] text-[#FAF6EC]'
          }`}
        >
          {anyError ? (
            <>
              <CloudOff className="w-3.5 h-3.5" />
              Salvo localmente, tentando sincronizar...
            </>
          ) : (
            <>
              <CloudUpload className="w-3.5 h-3.5 animate-pulse text-[#C5F04A]" />
              Salvando na nuvem...
            </>
          )}
        </div>
      )}
    </div>
  );
};
