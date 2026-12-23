import React, { useEffect, useState } from 'react';
import {
  Clapperboard,
  ExternalLink,
  Smartphone,
  Video,
  Mic,
  Sparkles,
  HelpCircle,
  Film,
  CheckCircle2,
  BatteryCharging,
  CheckSquare,
  Square,
  FolderUp,
} from 'lucide-react';
import type { Client } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';

interface RecordingGuideSectionProps {
  client: Client;
}

const BLACKMAGIC_APP_STORE_URL = 'https://apps.apple.com/br/app/blackmagic-camera/id6449589761';
export const ANA_DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/folders/1jWSMOYPWXYSAs2CW-D-rnCGZph150VGz';

interface BrollCategory {
  id: string;
  title: string;
  items: { id: string; text: string }[];
}

const BROLL_CATEGORIES: BrollCategory[] = [
  {
    id: 'aviao',
    title: '1. Avião & Aeroporto',
    items: [
      { id: 'av1', text: 'Janela do avião (nuvens, pôr do sol ou pouso)' },
      { id: 'av2', text: 'Passaporte e café na mesinha / sala VIP (close de cima)' },
      { id: 'av3', text: 'Andando de costas puxando a mala no corredor do aeroporto' },
      { id: 'av4', text: 'Olhando pro painel de voos (plano aberto)' },
      { id: 'av5', text: 'Close colocando óculos escuros ou passando skincare no espelho' },
      { id: 'av6', text: 'Por cima do ombro escrevendo ou lendo na poltrona do avião' },
    ],
  },
  {
    id: 'doha',
    title: '2. Doha · Qabila Westbay & Cidade (16 a 20/12)',
    items: [
      { id: 'dh1', text: 'Entrada de hotel 5 estrelas (Qabila Westbay) e lobby envidraçado' },
      { id: 'dh2', text: 'Trabalhando num café em Doha (celular ou notebook + café bonito)' },
      { id: 'dh3', text: 'Olhando a cidade do alto (janela do quarto ou rooftop pro skyline)' },
      { id: 'dh4', text: 'Andando de costas na marina de The Pearl ou na Doha Corniche' },
      { id: 'dh5', text: 'Enquadramento por entre arcos no Museu de Arte Islâmica ou Katara' },
      { id: 'dh6', text: 'Close de joias, xícara de café, relógio e bolsa sobre a mesa' },
    ],
  },
  {
    id: 'hoteis-india',
    title: '3. Hotéis-Palácio na Índia (lebua · Ajit Bhawan · Alsisar Haveli · Taj View · Le Meridien)',
    items: [
      { id: 'ht1', text: 'Entrada de hotel 5 estrelas e portão monumental abrindo pro pátio' },
      { id: 'ht2', text: 'Andando de costas em corredor de hotel ou escadaria (Alsisar Haveli!)' },
      { id: 'ht3', text: 'Terraço do palácio no fim de tarde (plano bem aberto)' },
      { id: 'ht4', text: 'Lendo um livro na varanda, pátio ou piscina (lebua / Ajit Bhawan)' },
      { id: 'ht5', text: 'Chá ou café da manhã na bandeja (close de cima + mãos servindo)' },
      { id: 'ht6', text: 'Câmera de baixo pra cima em arcos, tetos pintados e fachadas' },
    ],
  },
  {
    id: 'ruas-india',
    title: '4. Ruas, Monumentos & Contraste Real',
    items: [
      { id: 'ru1', text: 'Close de joias, bordados, sedas e pedras sendo tocados com a mão' },
      { id: 'ru2', text: 'Olhando a cidade do alto (Forte Amber, Cidade Azul ou vista pro Taj)' },
      { id: 'ru3', text: 'Você parada serena enquanto o caos passa rápido em volta' },
      { id: 'ru4', text: 'Detalhes em movimento: tuk-tuk, trânsito (bibibiii!), especiarias e elefante' },
      { id: 'ru5', text: 'Bastidores espontâneos com seus pais, Angelina e Karan (risadas e brinde)' },
    ],
  },
];

const TOTAL_BROLLS = BROLL_CATEGORIES.reduce((acc, cat) => acc + cat.items.length, 0);

export const RecordingGuideSection: React.FC<RecordingGuideSectionProps> = ({ client }) => {
  const storageKey = `olhar-brolls-${client.id}`;
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore localStorage errors
    }
    return [];
  });
  const [savingBroll, setSavingBroll] = useState(false);

  useEffect(() => {
    let active = true;
    const loadFromCloud = async () => {
      const { data, error } = await supabase
        .from('broll_checklist_state')
        .select('checked_ids')
        .eq('client_id', client.id)
        .maybeSingle();

      if (!active || error) return;
      if (data && Array.isArray(data.checked_ids)) {
        setCheckedIds(data.checked_ids);
        try {
          localStorage.setItem(storageKey, JSON.stringify(data.checked_ids));
        } catch {
          // ignore
        }
      }
    };
    void loadFromCloud();
    return () => {
      active = false;
    };
  }, [client.id, storageKey]);

  const toggleBroll = async (itemId: string) => {
    const next = checkedIds.includes(itemId)
      ? checkedIds.filter((id) => id !== itemId)
      : [...checkedIds, itemId];

    setCheckedIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }

    setSavingBroll(true);
    await supabase
      .from('broll_checklist_state')
      .upsert({ client_id: client.id, checked_ids: next }, { onConflict: 'client_id' });
    setSavingBroll(false);
  };

  const checkedSet = new Set(checkedIds);
  const doneCount = checkedIds.length;

  return (
    <div className="space-y-5 max-w-[860px] mx-auto">
      {/* Header */}
      <LaceCard compact className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-hand text-xl text-[#4A6D38] leading-none">
            Guia prático de campo · {client.project_name}
          </span>
          <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
            Dicas de gravação
          </h1>
          <p className="text-xs text-[#55614A] mt-0.5">
            Tudo o que combinamos na reunião pra você gravar tranquila, bonita e sem estresse em Doha e na Índia.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={ANA_DRIVE_FOLDER_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EEF4DC] hover:bg-[#DFEBBF] border border-[#C5D69E] text-[#1D3014] text-xs font-bold shadow-2xs transition-colors"
          >
            <FolderUp className="w-4 h-4 text-[#263D1A]" />
            Subir vídeos no Drive
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={BLACKMAGIC_APP_STORE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold shadow-xs transition-colors"
          >
            <Clapperboard className="w-4 h-4 text-[#C5F04A]" />
            Baixar Blackmagic Camera (grátis)
            <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
          </a>
        </div>
      </LaceCard>

      {/* 1. App obrigatório gratuito: Blackmagic Camera */}
      <LaceCard accent="clip" className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#263D1A] text-[#C5F04A] shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
                Passo 1 · Baixar antes do voo
              </p>
              <h2 className="font-editorial text-2xl text-[#1E2817] leading-snug">
                App gratuito: Blackmagic Camera (iPhone)
              </h2>
            </div>
          </div>

          <a
            href={BLACKMAGIC_APP_STORE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF4DC] hover:bg-[#DFEBBF] border border-[#C5D69E] text-[#1D3014] text-xs font-bold transition-colors"
          >
            Abrir na App Store
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <p className="text-[13.5px] text-[#2F3B27] leading-relaxed">
          Em vez de gravar direto na câmera normal do celular, use o <strong>Blackmagic Camera</strong> (ele é 100% gratuito!). Ele grava com qualidade de câmera profissional mesmo e entrega um arquivo muito melhor pro Alê conseguir fazer ajustes finos de cor na edição. Em vídeos como o do <strong>filtro amarelo de Hollywood no Taj Mahal</strong>, isso faz toda a diferença!
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-[#F7F4EA] border border-[#DFD7C4] p-3">
            <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38] mb-1">
              Formato de tela
            </p>
            <p className="text-xs text-[#1E2817] leading-relaxed">
              Sempre na <strong>vertical (9:16)</strong> e de preferência na câmera traseira (quando seus pais estiverem filmando).
            </p>
          </div>
          <div className="rounded-xl bg-[#F7F4EA] border border-[#DFD7C4] p-3">
            <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38] mb-1">
              Qualidade rápida
            </p>
            <p className="text-xs text-[#1E2817] leading-relaxed">
              <strong>4K 30fps</strong> pros vídeos falados (e 60fps só se quiser algum B-roll bem fluido em câmera lenta).
            </p>
          </div>
          <div className="rounded-xl bg-[#F7F4EA] border border-[#DFD7C4] p-3">
            <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38] mb-1">
              Hábito de 2 segundos
            </p>
            <p className="text-xs text-[#1E2817] leading-relaxed">
              Passa rapidinho a blusa na lente antes de apertar rec (mão com skincare ou protetor solar embaça tudo!).
            </p>
          </div>
        </div>
      </LaceCard>

      {/* 2. Regras de ouro de campo */}
      <LaceCard compact className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#E6EAD2] text-[#263D1A]">
            <BatteryCharging className="w-4 h-4" />
          </div>
          <div>
            <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
              Logística sem estresse
            </p>
            <h2 className="font-editorial text-2xl text-[#1E2817] leading-snug">
              Kit de campo e mindset pra gravar em público
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[13px] text-[#2F3B27] leading-relaxed">
          <div className="rounded-xl bg-[#FCFBF7] border border-[#E5DEC9] p-3.5 space-y-1.5">
            <p className="font-semibold text-[#1E2817]">Nada de tripé: peça pros seus pais</p>
            <p className="text-xs leading-relaxed">
              Tripé na rua estressa demais: às vezes você acha que tá gravando e não tá, além de ficar preocupada com alguém passar e pegar. Na mão dos seus pais fica mais prático, mais rápido e muito mais natural!
            </p>
          </div>

          <div className="rounded-xl bg-[#FCFBF7] border border-[#E5DEC9] p-3.5 space-y-1.5">
            <p className="font-semibold text-[#1E2817]">Segundo celular + power bank</p>
            <p className="text-xs leading-relaxed">
              Como você vai passar horas fora do hotel, guarda sempre o seu power bank novo na bolsa e usa o iPhone dos seus pais como segundo celular pra acompanhar o roteiro e a colinha sem travar.
            </p>
          </div>

          <div className="rounded-xl bg-[#263D1A] text-[#FAF6EC] p-3.5 space-y-1.5">
            <p className="font-semibold text-[#C5F04A]">Gravar em público sem vergonha</p>
            <p className="text-xs leading-relaxed text-[#E7EEDB]">
              Eu também sou tímida no dia a dia, mas na hora do rec liga o alter ego e pensa que são mais cifrões na sua conta! Dura poucos segundos na rua e fica pra eternidade no seu feed. Apareceu um elefante atrás ou um indiano do lado? Aproveita!
            </p>
          </div>
        </div>
      </LaceCard>

      {/* 3. Opções de gravação (os 4 jeitos que combinamos) */}
      <LaceCard compact className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#E6EAD2] text-[#263D1A]">
            <Video className="w-4 h-4" />
          </div>
          <div>
            <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
              Escolha o que funcionar melhor na hora
            </p>
            <h2 className="font-editorial text-2xl text-[#1E2817] leading-snug">
              4 opções de gravação (narrado e falado)
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="rounded-xl bg-[#EEF0FA]/70 border border-[#CED4EE] p-4 space-y-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#353E6B] border border-[#CED4EE] font-typewriter text-[10px] font-bold uppercase">
              <Mic className="w-3 h-3" />
              Opção 1 · Narrado (voice over)
            </span>
            <h3 className="font-semibold text-sm text-[#1E2817]">
              Zero fala decorada na rua (ex.: R01 Piloto)
            </h3>
            <p className="text-xs text-[#35402E] leading-relaxed">
              Você só grava takes curtinhos de 5 segundos agindo e fazendo as expressões da lista. Depois, num cantinho silencioso da sala VIP ou do quarto sem eco, grava a narração inteira no aplicativo <strong>Gravador do iPhone</strong> (com microfone se tiver na mala).
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F7E8] border border-[#C9DBA4] p-4 space-y-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#263D1A] text-[#C5F04A] font-typewriter text-[10px] font-bold uppercase">
              <CheckCircle2 className="w-3 h-3" />
              Opção 2 · Melhor pros falados (com seu pai)
            </span>
            <h3 className="font-semibold text-sm text-[#1E2817]">
              Frase a frase até cada vírgula ou ponto
            </h3>
            <p className="text-xs text-[#35402E] leading-relaxed">
              Deixa seu pai já briefado sobre o clima do vídeo, abre o roteiro no <strong>Bloco de Notas</strong> no celular dele e a cada <strong>vírgula ou ponto final</strong> ele lê na entonação certa e você repete olhando pra lente. Zera a carga cognitiva e deixa você focar 100% na interpretação (é exatamente como o Matheus faz comigo!).
            </p>
          </div>

          <div className="rounded-xl bg-[#FCFBF7] border border-[#E5DEC9] p-4 space-y-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EFEAD9] text-[#4E5A45] font-typewriter text-[10px] font-bold uppercase">
              Opção 3 · Plano B no tumulto
            </span>
            <h3 className="font-semibold text-sm text-[#1E2817]">
              Hook intacto + Desenvolvimento do seu jeito
            </h3>
            <p className="text-xs text-[#35402E] leading-relaxed">
              Se estiver muito movimentado ou cansativo pra ler frase por frase, grava o <strong>Hook exatamente como foi escrito</strong> e mantém as <strong>palavras-chave</strong> da virada, mas explica o miolo (Desenvolvimento) com as suas próprias palavras. Você domina o assunto e fica super autêntico!
            </p>
          </div>

          <div className="rounded-xl bg-[#FFFDF3] border border-[#E8D5A0] p-4 space-y-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FBF1D6] text-[#7A4B11] font-typewriter text-[10px] font-bold uppercase">
              Opção 4 · AirPod / fone (alerta)
            </span>
            <h3 className="font-semibold text-sm text-[#1E2817]">
              Ouvir o áudio gravado no ouvido
            </h3>
            <p className="text-xs text-[#35402E] leading-relaxed">
              Existe também a saída de gravar o roteiro em áudio antes e ir repetindo com um AirPod no ouvido. O único ponto de atenção que vimos na call é que, como seu cabelo é mais curtinho, o fone branco pode aparecer no vídeo. Só vale usar se não te incomodar!
            </p>
          </div>
        </div>
      </LaceCard>

      {/* 4. Manual de B-rolls extras com CHECKLIST interativo + pasta do Drive */}
      <LaceCard compact className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E6EAD2] text-[#263D1A]">
              <Film className="w-4 h-4" />
            </div>
            <div>
              <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
                Banco de cenas pro ano todo (2027)
              </p>
              <h2 className="font-editorial text-2xl text-[#1E2817] leading-snug">
                Manual de B-rolls extras por local
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-typewriter text-[11px] font-bold ${
                doneCount === TOTAL_BROLLS
                  ? 'bg-[#263D1A] text-[#C5F04A]'
                  : 'bg-[#E9EED8] text-[#263D1A]'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              {doneCount}/{TOTAL_BROLLS} gravados
              {savingBroll && <span className="text-[10px] opacity-75 ml-1">salvando...</span>}
            </span>
            <a
              href={ANA_DRIVE_FOLDER_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold transition-colors"
            >
              <FolderUp className="w-3.5 h-3.5 text-[#C5F04A]" />
              Subir nesta pasta do Drive
              <ExternalLink className="w-3 h-3 text-[#C5F04A]" />
            </a>
          </div>
        </div>

        <p className="text-xs text-[#4E5A45] leading-relaxed">
          Além dos takes de cada roteiro, vai gravando esses clipes curtinhos (5 a 7 segundos cada), marcando a caixinha conforme gravar e subindo tudo direto na{' '}
          <a
            href={ANA_DRIVE_FOLDER_URL}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[#263D1A] underline decoration-[#8AA35A] underline-offset-2 hover:text-[#1D3014]"
          >
            pasta oficial do Google Drive
          </a>
          . São cenas coringa que vamos reaproveitar em vídeos futuros o ano inteiro!
        </p>

        {/* Truques simples de diretor de cinema pros pais */}
        <div className="rounded-xl bg-[#263D1A] text-[#FAF6EC] p-4 space-y-2.5">
          <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#C5F04A]">
            4 truques de diretor de cinema (versão simples pros seus pais)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#E7EEDB] leading-relaxed">
            <div>
              <strong className="text-white block">1. Regra dos 3 tamanhos (Aberto · Médio · Close)</strong>
              Em cada lugar lindo, faz 1 cena bem aberta (você pequena no meio do cenário gigante), 1 média (da cintura pra cima andando ou sentada) e 1 close bem de perto (mão, joia, café ou olhar).
            </div>
            <div>
              <strong className="text-white block">2. Filmar através de algo (moldura natural)</strong>
              Enquadrar você passando por um arco, janela, porta entreaberta ou por cima do ombro dá profundidade imediata de filme sem nenhum equipamento.
            </div>
            <div>
              <strong className="text-white block">3. Variar a altura do celular</strong>
              Um pouquinho de baixo pra cima deixa palácios e você ainda mais imponentes; de cima pra baixo fica lindo em café e mesa posta; ponto de vista (POV) funciona demais segurando passaporte ou livro.
            </div>
            <div>
              <strong className="text-white block">4. Segurar 5 a 7 segundos + som ambiente</strong>
              Segura o celular paradinho (ou anda bem devagar) sem mexer no zoom. Se o lugar tiver um som gostoso (chá servindo, buzina, água), deixa gravar 5 segundos sem falar por cima pro Alê usar na edição!
            </div>
          </div>
        </div>

        {/* Checklist clicável por local, começando pelo avião */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#2F3B27]">
          {BROLL_CATEGORIES.map((cat) => {
            const catDone = cat.items.filter((i) => checkedSet.has(i.id)).length;
            return (
              <div
                key={cat.id}
                className="rounded-xl bg-[#F7F4EA] border border-[#DFD7C4] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 pb-1 border-b border-dashed border-[#D8D0BC]">
                  <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
                    {cat.title}
                  </p>
                  <span className="font-typewriter text-[10px] font-bold text-[#4A6D38] shrink-0">
                    {catDone}/{cat.items.length}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {cat.items.map((item) => {
                    const isChecked = checkedSet.has(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => void toggleBroll(item.id)}
                        className={`w-full text-left flex items-start gap-2 rounded-lg px-2 py-1.5 transition-colors cursor-pointer ${
                          isChecked
                            ? 'bg-[#EEF5DF] border border-[#C9DBA4]'
                            : 'bg-white/80 hover:bg-white border border-transparent hover:border-[#D8D0BC]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 shrink-0 ${
                            isChecked ? 'text-[#263D1A]' : 'text-[#8B987C]'
                          }`}
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 fill-[#C8DF8A]" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </span>
                        <span className="leading-snug min-w-0">
                          <span
                            className={`font-typewriter text-[9px] uppercase tracking-wider font-bold block ${
                              isChecked ? 'text-[#263D1A]' : 'text-[#6E8646]'
                            }`}
                          >
                            {isChecked ? 'Gravado' : 'Gravar'}
                          </span>
                          <span
                            className={
                              isChecked
                                ? 'line-through text-[#68785B]'
                                : 'text-[#222B1C]'
                            }
                          >
                            {item.text}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </LaceCard>

      {/* 5. Dúvidas rápidas de campo (FAQ) */}
      <LaceCard compact className="p-5 sm:p-6 space-y-3.5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#E6EAD2] text-[#263D1A]">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <p className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#4A6D38]">
              Respostas rápidas pra não travar
            </p>
            <h2 className="font-editorial text-2xl text-[#1E2817] leading-snug">
              Dúvidas comuns durante a viagem
            </h2>
          </div>
        </div>

        <div className="space-y-2.5 text-xs text-[#2F3B27] leading-relaxed">
          <div className="rounded-xl bg-[#FCFBF7] border border-[#E5DEC9] p-3.5">
            <p className="font-semibold text-[#1E2817] mb-1">
              E se não der tempo de gravar algum take da lista?
            </p>
            <p>
              Pula sem peso na consciência! Sobe o que você conseguiu gravar no Drive que eu adapto a decupagem no mesmo dia e o Alê cobre o resto com B-roll, foto histórica ou motion.
            </p>
          </div>

          <div className="rounded-xl bg-[#FCFBF7] border border-[#E5DEC9] p-3.5">
            <p className="font-semibold text-[#1E2817] mb-1">
              Como funciona a gravação dos 3 Hooks (Reels de Teste)?
            </p>
            <p>
              Você grava o corpo do vídeo <strong>uma única vez</strong> e só grava as 3 aberturas curtinhas no início (4 a 6 segundos cada). O Alê monta as 3 versões pro Reels de Teste pra descobrirmos qual gancho puxa mais audiência antes de jogar o vencedor pro feed.
            </p>
          </div>

          <div className="rounded-xl bg-[#FCFBF7] border border-[#E5DEC9] p-3.5">
            <p className="font-semibold text-[#1E2817] mb-1">
              Preciso de microfone de lapela? E se tiver muito vento ou buzina?
            </p>
            <p>
              Se tiver um microfone de lapela pequeno na mala, vale super a pena usar nos vídeos falados e no voice over. Se estiver sem microfone, segura o celular perto do rosto e evita ficar contra o vento; no voice over, grava num quarto com cortina ou cama (que absorve eco!).
            </p>
          </div>

          <div className="rounded-xl bg-[#FCFBF7] border border-[#E5DEC9] p-3.5">
            <p className="font-semibold text-[#1E2817] mb-1">
              E se eu gravar o primeiro e odiar ou ficar desconfortável?
            </p>
            <p>
              Me chama no grupo na hora! Eu vou estar acompanhando tudo de perto o mês inteiro; se precisar reescrever algo urgente ou deixar mais simples, a gente ajusta no ato. É trabalho sério, mas é pra você curtir a viagem também!
            </p>
          </div>

          <div className="rounded-xl bg-[#FCFBF7] border border-[#E5DEC9] p-3.5">
            <p className="font-semibold text-[#1E2817] mb-1">
              Como funciona o diário da viagem pra Lorena?
            </p>
            <p>
              Uma vez ou outra por dia, manda um áudio curtinho ou umas linhas no WhatsApp contando o que mais chamou sua atenção, o que te irritou ou o que te surpreendeu de verdade. Eu uso essas percepções reais pra calibrar as próximas levas (e se acontecer algo muito bom, a gente cria até um roteiro extra!).
            </p>
          </div>

          <div className="rounded-xl bg-[#EEF4DC] border border-[#C5D69E] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 flex-1 min-w-[220px]">
              <Sparkles className="w-4 h-4 text-[#263D1A] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1D3014] mb-0.5">
                  Sua única missão depois de gravar
                </p>
                <p className="text-[#263D1A]">
                  Subiu os takes e fotos na pasta oficial do Google Drive (separando por episódio + pasta <strong>B-rolls gerais</strong> + fotos da família em <strong>Acervo Família</strong>), pode fechar o celular e aproveitar a viagem: eu, o Alê e a Mabê cuidamos do resto!
                </p>
              </div>
            </div>
            <a
              href={ANA_DRIVE_FOLDER_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold shrink-0 transition-colors"
            >
              <FolderUp className="w-3.5 h-3.5 text-[#C5F04A]" />
              Abrir pasta no Drive
              <ExternalLink className="w-3 h-3 text-[#C5F04A]" />
            </a>
          </div>
        </div>
      </LaceCard>
    </div>
  );
};
