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
import { EditorialAsterisk } from './BrandMarks';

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

  // Local draft text per question for instant typing + resilient cloud sync
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [attachments, setAttachments] = useState<Record<number, AttachmentItem[]>>({});
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<Record<number, QuestionSaveStatus>>({});
  const [uploadingQ, setUploadingQ] = useState<number | null>(null);
  const [copiedMd, setCopiedMd] = useState(false);

  // Admin question management
  const [addingQuestion, setAddingQuestion] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);
  const [qForm, setQForm] = useState({
    section_key: 'parte-4',
    section_title: 'Parte 4 | Conteúdo das Índias',
    prompt_markdown: '',
    helper_text: '',
    allows_attachments: false,
  });

  const timersRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  const inFlightRef = useRef<Set<number>>(new Set());
  const latestTextRef = useRef<Record<number, string>>({});
  const latestAttachmentsRef = useRef<Record<number, AttachmentItem[]>>({});

  // Sync from server + recover any unsynced localStorage backup on client/questions change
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

    // Auto-flush recovered drafts to cloud
    toRecover.forEach(({ qId, text }) => {
      void persistAnswer(qId, text, nextAtt[qId] ?? []);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client.id, questions.length]);

  // Generate signed URLs for uploaded storage attachments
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

  // Warn user before leaving if a save is still in flight or pending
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

  // Retry any failed/dirty answers when internet returns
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
          errorMsg: 'Sem conexão — salvo no navegador, tentando sincronizar.',
        },
      }));
      return;
    }

    // Clear emergency local backup only after verified cloud write
    try {
      localStorage.removeItem(`olhar-draft:${client.id}:${questionId}`);
    } catch {
      // ignore storage errors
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

    // Immediate emergency local backup
    try {
      localStorage.setItem(`olhar-draft:${client.id}:${questionId}`, value);
    } catch {
      // ignore quota errors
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

  const handleFileUpload = async (
    questionId: number,
    files: FileList | null
  ) => {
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

  // Sections grouping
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
      `# [Kickoff] ${client.name} — ${client.project_name}`,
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
      section_title: 'Parte 4 | Conteúdo das Índias',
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
    <div className="space-y-6">
      {/* Top sticky progress & cloud status bar */}
      <div className="sticky top-0 z-20 -mx-4 px-4 sm:-mx-8 sm:px-8 py-3.5 bg-[#F4F3EE]/92 backdrop-blur-md border-b border-[#D4D9C8] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#141A10] leading-tight">
            Kickoff · {client.name}
          </h1>
          <p className="text-xs text-[#505B49] mt-0.5">
            {answeredCount} de {questions.length} perguntas respondidas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Cloud status pill */}
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
              anyError
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : anySaving
                  ? 'bg-[#EAECE2] border-[#A4B05B] text-[#263D1A]'
                  : 'bg-[#263D1A] border-[#263D1A] text-[#C5F04A]'
            }`}
          >
            {anyError ? (
              <>
                <CloudOff className="w-3.5 h-3.5" />
                Backup local ativo (aguardando rede)
              </>
            ) : anySaving ? (
              <>
                <CloudUpload className="w-3.5 h-3.5 animate-pulse" />
                Salvando na nuvem...
              </>
            ) : (
              <>
                <Cloud className="w-3.5 h-3.5" />
                Tudo salvo na nuvem
              </>
            )}
          </div>

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D4D9C8] hover:border-[#4A6D38] text-xs font-medium text-[#263D1A] cursor-pointer"
              >
                {copiedMd ? <Check className="w-3.5 h-3.5 text-[#4A6D38]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedMd ? 'Copiado!' : 'Copiar respostas'}
              </button>
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D4D9C8] hover:border-[#4A6D38] text-xs font-medium text-[#263D1A] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                .md
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingQuestionId(null);
                  setAddingQuestion(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#263D1A] text-white hover:bg-[#1A2C12] text-xs font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#C5F04A]" />
                Pergunta
              </button>
            </>
          )}
        </div>
      </div>

      {/* Editorial Intro & Wispr Flow Card */}
      <div className="rounded-3xl bg-white border border-[#D4D9C8] overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setShowIntro((v) => !v)}
          className="w-full px-6 py-4 bg-[#EAECE2]/65 flex items-center justify-between text-left cursor-pointer hover:bg-[#EAECE2] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <EditorialAsterisk className="w-4 h-4 text-[#4A6D38]" />
            <span className="font-editorial text-lg font-medium text-[#263D1A]">
              Antes de começar — objetivos e como responder
            </span>
          </div>
          {showIntro ? (
            <ChevronUp className="w-4 h-4 text-[#4A6D38]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#4A6D38]" />
          )}
        </button>

        {showIntro && (
          <div className="p-6 sm:p-8 space-y-6">
            {intro.objectives && intro.objectives.length > 0 && (
              <div>
                <h2 className="font-editorial italic text-xl text-[#263D1A] mb-3">Objetivos</h2>
                <ul className="space-y-2">
                  {intro.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#313B2B]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#799349] mt-2 shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Wispr Flow Callout Box */}
            <div className="rounded-2xl bg-[#263D1A] text-[#F4F3EE] p-5 sm:p-6 space-y-3 border border-[#4A6D38]">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-[#C5F04A]/15 text-[#C5F04A] shrink-0">
                  <Mic className="w-5 h-5" />
                </div>
                <div className="text-sm leading-relaxed">
                  <strong className="text-[#C5F04A]">O que eu recomendo: </strong>
                  {intro.wispr_tip ||
                    'Usar o Wispr Flow para transcrever o que você responder. Aperta o microfone, documenta a resposta que vier. Os "né", os "tipo assim", as repetições, tudo dentro!'}{' '}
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
              <div className="flex items-center gap-2 pt-2 border-t border-white/15 text-xs font-poppins font-semibold tracking-wide text-[#F3DA4D]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {intro.no_ai_warning ||
                    'NÃO USAR IAS PARA GERAR A RESPOSTA, APENAS PARA A TRANSCRIÇÃO DA SUA RESPOSTA.'}
                </span>
              </div>
            </div>

            {intro.intro_paragraphs && intro.intro_paragraphs.length > 0 && (
              <div className="space-y-3 text-sm text-[#3A4534] leading-relaxed">
                {intro.intro_paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Admin Add / Edit Question Form */}
      {isAdmin && (addingQuestion || editingQuestionId !== null) && (
        <form
          onSubmit={handleSaveAdminQuestion}
          className="rounded-2xl bg-white border-2 border-[#4A6D38] p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl text-[#263D1A]">
              {editingQuestionId ? 'Editar pergunta' : 'Nova pergunta do Kickoff'}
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
              <label className="block text-xs font-semibold text-[#505B49] mb-1">
                Chave da seção (ex: parte-4)
              </label>
              <input
                type="text"
                required
                value={qForm.section_key}
                onChange={(e) => setQForm({ ...qForm, section_key: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#D4D9C8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#505B49] mb-1">
                Título da seção
              </label>
              <input
                type="text"
                required
                value={qForm.section_title}
                onChange={(e) => setQForm({ ...qForm, section_title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#D4D9C8] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">
              Texto da pergunta (pode usar **negrito** e *itálico*)
            </label>
            <textarea
              rows={3}
              required
              value={qForm.prompt_markdown}
              onChange={(e) => setQForm({ ...qForm, prompt_markdown: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#D4D9C8] text-sm"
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
              Permitir upload de fotos/arquivos nessa pergunta
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#263D1A] text-white text-xs font-semibold hover:bg-[#1A2C12] cursor-pointer"
            >
              Salvar pergunta
            </button>
          </div>
        </form>
      )}

      {/* Section Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedPart('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              selectedPart === 'all'
                ? 'bg-[#263D1A] text-[#C5F04A] font-semibold'
                : 'bg-white border border-[#D4D9C8] text-[#505B49] hover:border-[#799349]'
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
                className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  selectedPart === sec.key
                    ? 'bg-[#263D1A] text-[#C5F04A] font-semibold'
                    : 'bg-white border border-[#D4D9C8] text-[#505B49] hover:border-[#799349]'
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
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
            onlyUnanswered
              ? 'bg-[#EAECE2] border-[#4A6D38] text-[#263D1A]'
              : 'bg-white border-[#D4D9C8] text-[#505B49] hover:border-[#799349]'
          }`}
        >
          <Filter className="w-3.5 h-3.5" />
          {onlyUnanswered ? 'Mostrando só pendentes' : 'Filtrar pendentes'}
        </button>
      </div>

      {/* Questions List */}
      {visibleSections.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#D4D9C8] p-10 text-center">
          <p className="font-editorial text-2xl text-[#263D1A]">
            Todas as perguntas deste filtro já foram respondidas!
          </p>
          <button
            type="button"
            onClick={() => {
              setOnlyUnanswered(false);
              setSelectedPart('all');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-[#263D1A] text-white text-xs font-semibold cursor-pointer"
          >
            Ver todas as perguntas
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {visibleSections.map((sec) => (
            <section key={sec.key} className="space-y-4">
              <div className="flex items-center gap-3 pb-2 border-b border-[#D4D9C8]">
                <EditorialAsterisk className="w-4 h-4 text-[#799349] shrink-0" />
                <h2 className="font-editorial italic text-2xl text-[#263D1A]">
                  {sec.title}
                </h2>
              </div>

              <div className="space-y-5">
                {sec.items.map((q) => {
                  const val = drafts[q.id] ?? '';
                  const st = statuses[q.id] ?? { state: 'idle' };
                  const qAtts = attachments[q.id] ?? [];
                  const isAnswered = val.trim().length > 0;

                  return (
                    <article
                      key={q.id}
                      className={`rounded-2xl bg-white border transition-all p-5 sm:p-6 shadow-xs ${
                        st.state === 'dirty' || st.state === 'saving'
                          ? 'border-[#799349] ring-2 ring-[#A4B05B]/20'
                          : isAnswered
                            ? 'border-[#C5D0B4]'
                            : 'border-[#D4D9C8]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-start gap-3">
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-poppins font-semibold shrink-0 mt-0.5 ${
                              isAnswered
                                ? 'bg-[#263D1A] text-[#C5F04A]'
                                : 'bg-[#EAECE2] text-[#4A6D38]'
                            }`}
                          >
                            {String(q.question_order).padStart(2, '0')}
                          </span>
                          <div>
                            <p className="text-[15px] leading-relaxed text-[#1E2619]">
                              <RichPrompt text={q.prompt_markdown} />
                            </p>
                            {q.helper_text && (
                              <p className="text-xs text-[#6B7664] mt-1">{q.helper_text}</p>
                            )}
                          </div>
                        </div>

                        {isAdmin && (
                          <div className="flex items-center gap-1 shrink-0">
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
                              className="p-1.5 rounded-lg text-[#6B7664] hover:text-[#263D1A] hover:bg-[#EAECE2] cursor-pointer"
                              title="Editar pergunta"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteQuestion(q.id)}
                              className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                              title="Excluir pergunta"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <textarea
                        rows={Math.max(4, Math.min(14, val.split('\n').length + 2))}
                        value={val}
                        onChange={(e) => handleTextChange(q.id, e.target.value)}
                        onBlur={() => handleBlurFlush(q.id)}
                        placeholder="Aperte o microfone do Wispr Flow ou escreva livremente aqui — salva automaticamente na nuvem..."
                        className="w-full p-4 rounded-xl bg-[#FAF9F5] border border-[#DCE1D2] text-sm leading-relaxed text-[#141A10] placeholder:text-[#96A08E] focus:outline-none focus:bg-white focus:border-[#4A6D38] focus:ring-2 focus:ring-[#4A6D38]/15 transition-all resize-y"
                      />

                      {/* Attachments block when enabled */}
                      {q.allows_attachments && (
                        <div className="mt-3 pt-3 border-t border-[#ECEFE5]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[#505B49] flex items-center gap-1.5">
                              <Paperclip className="w-3.5 h-3.5 text-[#4A6D38]" />
                              Fotos / arquivos anexados ({qAtts.length})
                            </span>
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAECE2] hover:bg-[#DDE2D2] text-xs font-medium text-[#263D1A] cursor-pointer transition-colors">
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
                            <div className="mt-2.5 flex flex-wrap gap-2">
                              {qAtts.map((att, idx) => {
                                const href = att.path ? signedUrls[att.path] : att.url;
                                return (
                                  <div
                                    key={idx}
                                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FAF9F5] border border-[#D4D9C8] text-xs text-[#263D1A]"
                                  >
                                    {href ? (
                                      <a
                                        href={href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="hover:underline inline-flex items-center gap-1 max-w-[200px] truncate"
                                      >
                                        {att.name}
                                        <ExternalLink className="w-3 h-3 shrink-0" />
                                      </a>
                                    ) : (
                                      <span className="max-w-[200px] truncate">{att.name}</span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => void handleRemoveAttachment(q.id, idx)}
                                      className="text-[#7A8473] hover:text-red-700 cursor-pointer"
                                      title="Remover anexo"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Per-question cloud status footer */}
                      <div className="mt-2.5 flex items-center justify-between text-[11px]">
                        <span className="text-[#86907E]">
                          {val.trim().length > 0
                            ? `${val.trim().split(/\s+/).length} palavras`
                            : 'Aguardando resposta'}
                        </span>

                        <div className="flex items-center gap-2.5">
                          {st.state === 'saving' && (
                            <span className="inline-flex items-center gap-1 text-[#4A6D38] font-medium">
                              <CloudUpload className="w-3.5 h-3.5 animate-pulse" />
                              Salvando na nuvem...
                            </span>
                          )}
                          {st.state === 'dirty' && (
                            <button
                              type="button"
                              onClick={() => handleBlurFlush(q.id)}
                              className="inline-flex items-center gap-1 text-[#4A6D38] hover:underline font-medium cursor-pointer"
                            >
                              <Save className="w-3 h-3" />
                              Salvar agora
                            </button>
                          )}
                          {st.state === 'saved' && (
                            <span className="inline-flex items-center gap-1 text-[#4A6D38] font-medium">
                              <Cloud className="w-3.5 h-3.5" />
                              Salvo na nuvem{st.savedAt ? ` às ${formatTime(st.savedAt)}` : ''}
                            </span>
                          )}
                          {st.state === 'error' && (
                            <button
                              type="button"
                              onClick={() => handleBlurFlush(q.id)}
                              className="inline-flex items-center gap-1 text-amber-800 hover:underline font-medium cursor-pointer"
                            >
                              <CloudOff className="w-3.5 h-3.5" />
                              {st.errorMsg || 'Tentar salvar novamente'}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
