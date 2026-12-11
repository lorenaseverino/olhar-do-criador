import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Upload, Trash2, Loader2, Volume2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AudioNoteRecorderProps {
  clientId: number;
  audioPaths: string[];
  onAudioPathsChange: (nextPaths: string[]) => Promise<boolean | void> | boolean | void;
  label?: string;
  compact?: boolean;
}

function normalizeAudioMime(ext: string, rawType?: string): string {
  const cleanExt = ext.toLowerCase();
  if (cleanExt === 'm4a') return 'audio/mp4';
  if (cleanExt === 'mp3') return 'audio/mpeg';
  if (cleanExt === 'ogg') return 'audio/ogg';
  if (cleanExt === 'wav') return 'audio/wav';
  if (cleanExt === 'aac') return 'audio/aac';
  if (cleanExt === 'webm') return 'audio/webm';
  if (rawType && rawType.startsWith('audio/')) return rawType.split(';')[0];
  return 'audio/mp4';
}

export const AudioNoteRecorder: React.FC<AudioNoteRecorderProps> = ({
  clientId,
  audioPaths,
  onAudioPathsChange,
  label = 'Mandar um áudio com sua visão',
  compact = false,
}) => {
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const signedUrlsRef = useRef<Record<string, string>>({});

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const audioPathsKey = audioPaths.join('|');

  useEffect(() => {
    let active = true;
    const paths = audioPathsKey ? audioPathsKey.split('|').filter(Boolean) : [];
    const resolveUrls = async () => {
      const missing = paths.filter((p) => p && !signedUrlsRef.current[p]);
      if (missing.length === 0) return;

      const entries: [string, string][] = [];
      for (const path of missing) {
        const { data, error } = await supabase.storage
          .from('client-uploads')
          .createSignedUrl(path, 3600);
        if (error) {
          console.error('Signed URL error:', error);
        } else if (data?.signedUrl) {
          entries.push([path, data.signedUrl]);
        }
      }
      if (active && entries.length > 0) {
        for (const [k, v] of entries) {
          signedUrlsRef.current[k] = v;
        }
        setSignedUrls((prev) => {
          const next = { ...prev };
          for (const [k, v] of entries) next[k] = v;
          return next;
        });
      }
    };
    void resolveUrls();
    return () => {
      active = false;
    };
  }, [audioPathsKey]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const uploadAudioBlob = async (blob: Blob, ext: string, mimeType: string) => {
    setUploading(true);
    setErrorMsg(null);
    try {
      const path = `${clientId}/audio/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage
        .from('client-uploads')
        .upload(path, blob, { contentType: mimeType, upsert: false });

      if (error) {
        setErrorMsg('Não foi possível salvar o áudio agora. Tente novamente.');
        setUploading(false);
        return;
      }

      const { data: signed } = await supabase.storage
        .from('client-uploads')
        .createSignedUrl(path, 3600);
      if (signed?.signedUrl) {
        signedUrlsRef.current[path] = signed.signedUrl;
        setSignedUrls((prev) => ({ ...prev, [path]: signed.signedUrl }));
      }

      const result = await onAudioPathsChange([...audioPaths, path]);
      if (result === false) {
        setErrorMsg('O arquivo subiu, mas não foi possível vincular ao card. Tente novamente.');
        return;
      }
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    } catch {
      setErrorMsg('Erro ao enviar o áudio. Verifique sua conexão.');
    } finally {
      setUploading(false);
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorMsg('Seu navegador não permite gravar áudio direto. Use o botão "Subir áudio".');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : 'audio/webm';

      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { mimeType: preferredMime });
      } catch {
        recorder = new MediaRecorder(stream);
      }
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        const baseMime = preferredMime.split(';')[0];
        const ext = baseMime.includes('mp4') ? 'm4a' : 'webm';
        const blob = new Blob(chunksRef.current, { type: baseMime });
        if (blob.size > 500) {
          void uploadAudioBlob(blob, ext, baseMime);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setElapsedSec(0);
      timerRef.current = setInterval(() => {
        setElapsedSec((s) => s + 1);
      }, 1000);
    } catch {
      setErrorMsg('Libere o microfone no navegador para gravar, ou suba um arquivo de áudio.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || 'm4a';
    const mime = normalizeAudioMime(ext, file.type);
    await uploadAudioBlob(file, ext, mime);
    e.target.value = '';
  };

  const handleDeleteAudio = async (path: string) => {
    const next = audioPaths.filter((p) => p !== path);
    const result = await onAudioPathsChange(next);
    if (result === false) {
      setErrorMsg('Não foi possível remover o áudio agora. Tente novamente.');
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      className={`rounded-xl bg-[#F8F5EB] border border-[#DED5BF] ${compact ? 'p-3' : 'p-3.5'} space-y-2.5`}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11.5px] font-semibold text-[#2E3C23] inline-flex items-center gap-1.5">
          <Volume2 className="w-3.5 h-3.5 text-[#4A6D38]" />
          {label}
        </span>

        <div className="flex items-center gap-1.5">
          {recording ? (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-semibold cursor-pointer animate-pulse"
            >
              <Square className="w-3 h-3 fill-white" />
              Parar ({formatTimer(elapsedSec)})
            </button>
          ) : (
            <button
              type="button"
              disabled={uploading}
              onClick={() => void startRecording()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#9E1F24] hover:bg-[#82171B] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Mic className="w-3.5 h-3.5" />
              )}
              {uploading ? 'Enviando...' : 'Gravar áudio'}
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.m4a,.mp3,.ogg,.wav,.webm"
            onChange={(e) => void handleFilePicked(e)}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading || recording}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EFECE1] border border-[#D4CBB6] text-[#3A4632] text-xs font-medium disabled:opacity-50 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Subir áudio
          </button>
        </div>
      </div>

      {savedToast && (
        <p className="text-[11px] font-semibold text-[#16A34A] bg-[#EEF7E6] border border-[#C6E0B4] rounded-lg px-2.5 py-1.5">
          Áudio salvo na nuvem com sucesso.
        </p>
      )}

      {errorMsg && (
        <p className="text-[11px] text-[#9E1F24] bg-[#FDECEC] border border-[#F2C3C5] rounded-lg px-2.5 py-1.5">
          {errorMsg}
        </p>
      )}

      {audioPaths.length > 0 && (
        <div className="space-y-2 pt-1">
          {audioPaths.map((path, idx) => (
            <div
              key={path}
              className="flex items-center gap-2 bg-white rounded-lg border border-[#E2DAC7] px-2.5 py-1.5"
            >
              <span className="text-[10.5px] font-typewriter font-bold text-[#4A6D38] shrink-0">
                Áudio {idx + 1}
              </span>
              {signedUrls[path] ? (
                <audio
                  controls
                  preload="metadata"
                  src={signedUrls[path]}
                  className="h-8 flex-1 min-w-0"
                />
              ) : (
                <span className="text-[11px] text-[#6A765F] flex-1">Carregando player...</span>
              )}
              <button
                type="button"
                onClick={() => void handleDeleteAudio(path)}
                title="Remover áudio"
                className="p-1 rounded text-[#7A8470] hover:text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
