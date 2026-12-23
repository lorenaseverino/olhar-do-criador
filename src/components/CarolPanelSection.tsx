import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Cloud,
  Copy,
  ExternalLink,
  KeyRound,
  Pencil,
  X,
} from 'lucide-react';
import type { Client, CurationItem, NavSection } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';
import { useZampriStore } from './zampri/useZampriStore';

interface CarolPanelSectionProps {
  client: Client;
  isAdmin: boolean;
  curations: CurationItem[];
  onSelectSection: (section: NavSection) => void;
  onClientUpdated?: (updated: Client) => void;
}

interface CarolPanelState {
  unlockedTargets: string[];
}

const INITIAL_PANEL_STATE: CarolPanelState = {
  unlockedTargets: [],
};

const CAROL_TARGETS = [
  {
    id: 'alvo-1',
    text: 'Mulheres chegando na reunião comercial citando um vídeo específico do perfil da Carol ("eu me vi quando você falou que decide a compra antes do dinheiro cair"), gerando vendas diretas pelo Instagram próprio sem depender só da influencer parceira.',
  },
  {
    id: 'alvo-2',
    text: 'O público dos Reels migrar de 47,1% homens para 75%+ feminino e o tempo médio de retenção sair da faixa de 14s para 30s a 45s+, com aumento claro de compartilhamentos e salvamentos.',
  },
  {
    id: 'alvo-3',
    text: 'A Carol conseguir gravar 2 vídeos por semana partindo de um esqueleto de 1 ideia só, sem jogar o rascunho bruto para a IA reescrever nem regravar o mesmo roteiro do zero por falta de direção.',
  },
  {
    id: 'alvo-4',
    text: 'Quem cair no perfil da Carol ou da MEZ entender em 3 segundos o que ela faz sem confundir com canal de investimentos nem com corte de gastos de sobrevivência.',
  },
  {
    id: 'alvo-5',
    text: 'Os casos da consultoria (contados sem expor nomes) virarem o principal motor de identificação nos Stories e no Direct quinzenal.',
  },
] as const;

const CAROL_CITIES = [
  {
    name: 'Raiz',
    tone: 'bg-[#263D1A] text-[#FAF6EC]',
    text: 'coisa comprada não fabrica autoestima, mas combinado cumprido, sim.',
  },
  {
    name: 'Escolha',
    tone: 'bg-[#9E1F24] text-[#FAF6EC]',
    text: 'dinheiro é poder de escolher onde ficar, sem guerra contra os homens e sem abrir mão de viver bem.',
  },
  {
    name: 'Espelho',
    tone: 'bg-[#F8F3E6] text-[#1E2817] border border-[#D4CBB6]',
    text: 'ganhar mais não conserta padrões, porque seus números refletem seu comportamento.',
  },
] as const;

const SUBSTACK_REFERENCE_URL = 'https://www.instagram.com/p/DdUFr5RKs15/';

const CAROL_WHATSAPP_REFERENCES = [
  {
    handle: '@hannahwhatiswealth',
    url: 'https://www.instagram.com/reel/DV_X1_wDA1s/',
    note: 'trabalho x recompensa como consultora ex-moda, enquadramento próximo e fala firme.',
  },
  {
    handle: '@ashi.branding',
    url: 'https://www.instagram.com/reel/DeMzoqpNr-i/',
    note: '4 quadros na tela ao mesmo tempo conectando teoria ao cotidiano.',
  },
  {
    handle: '@rebecca.builds',
    url: 'https://www.instagram.com/reel/DePbyyYuJi8/',
    note: 'análise de matéria do Wall Street Journal sobre mulheres no topo do 1%.',
  },
  {
    handle: '@andyguos',
    url: 'https://www.instagram.com/reel/DdUZCWappgB/',
    note: 'sentado à mesa com print de manchete na base, direto no estilo editorial.',
  },
  {
    handle: '@karina.repko',
    url: 'https://www.instagram.com/reel/DgCwgiZDg9-/',
    note: 'leitura cultural sobre bem-estar como novo símbolo de status com recorte sobre fundo cheio.',
  },
  {
    handle: '@rafaelcenson',
    url: 'https://www.instagram.com/reel/Dejs4elRO6Z/',
    note: 'conversa de estúdio intimista traduzindo estudos sobre como mulheres e homens compram.',
  },
] as const;

export const CarolPanelSection: React.FC<CarolPanelSectionProps> = ({
  client,
  isAdmin,
  curations,
  onSelectSection,
  onClientUpdated,
}) => {
  const [panelState, setPanelState, { syncedCloud }] = useZampriStore<CarolPanelState>(
    client.id,
    'carol_panel_v1',
    INITIAL_PANEL_STATE
  );

  const [editingEmail, setEditingEmail] = useState(false);
  const [emailDraft, setEmailDraft] = useState(client.client_email);
  const [savingEmail, setSavingEmail] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  useEffect(() => {
    setEmailDraft(client.client_email);
    setEditingEmail(false);
  }, [client.id, client.client_email]);

  const approvedArticlesCount = useMemo(
    () =>
      curations.filter((c) => c.status === 'aprovada' || c.status === 'virou_roteiro').length,
    [curations]
  );

  const targetsDoneCount = panelState.unlockedTargets.length;

  const toggleTarget = (id: string) => {
    setPanelState((prev) => {
      const exists = prev.unlockedTargets.includes(id);
      return {
        ...prev,
        unlockedTargets: exists
          ? prev.unlockedTargets.filter((x) => x !== id)
          : [...prev.unlockedTargets, id],
      };
    });
  };

  const handleSaveEmail = async () => {
    const cleaned = emailDraft.trim().toLowerCase();
    if (!cleaned || cleaned === client.client_email) {
      setEditingEmail(false);
      return;
    }
    setSavingEmail(true);
    const { data, error } = await supabase
      .from('clients')
      .update({ client_email: cleaned })
      .eq('id', client.id)
      .select('*')
      .single();
    setSavingEmail(false);
    if (!error && data) {
      onClientUpdated?.(data as Client);
      setEditingEmail(false);
    }
  };

  const handleCopyInvite = () => {
    if (!client.invite_code) return;
    const url = `${window.location.origin}${window.location.pathname}?client=${client.slug}&invite=${client.invite_code}`;
    navigator.clipboard.writeText(
      `Acesso ao seu Painel de controle no Olhar do Criador:\nLink direto: ${url}\nE-mail de login: ${client.client_email}\nCódigo de convite: ${client.invite_code}`
    );
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-[880px] mx-auto pb-8">
      {/* Resumo inicial direto da Lorena */}
      <LaceCard accent="wax" className="p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <span className="font-hand text-2xl text-[#4A6D38] leading-none block">
              Olhar da Lorena · @caarolgomes
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#1E2817] leading-tight">
              Carol Gomes · MEZ
            </h1>
            <p className="text-xs sm:text-sm text-[#3E4935] leading-relaxed">
              Coloquei tudo o que a gente combinou numa página só, sem te encher de teoria nem lista interminável. É abrir, bater o olho antes de gravar e escolher seus artigos na aba do lado.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={() => onSelectSection('curations')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer transition-colors"
            >
              <span>{Math.min(approvedArticlesCount, 4)} de 4 artigos escolhidos</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5F04A]" />
            </button>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#5B6850]">
              <Cloud className="w-3 h-3 text-[#4A6D38]" />
              {syncedCloud ? 'Tudo salvo na nuvem' : 'Salvando local'}
            </span>
          </div>
        </div>
      </LaceCard>

      {/* Convite para a Carol (visível só para admin enquanto não ativado) */}
      {isAdmin && client.invite_code && !client.user_id && (
        <LaceCard compact className="px-4 py-3.5 bg-[#FFFDF5]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 min-w-0 max-w-full">
              <p className="inline-flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#263D1A]">
                <KeyRound className="w-3.5 h-3.5 text-[#799349]" />
                Convite pendente da Carol: <span className="font-mono">{client.invite_code}</span>
              </p>
              {editingEmail ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    id="carol-invite-email"
                    name="carol_invite_email"
                    type="email"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    placeholder="e-mail da Carol"
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#C5D1B0] text-xs text-[#1E2817] w-full sm:w-64 max-w-full"
                  />
                  <button
                    type="button"
                    disabled={savingEmail}
                    onClick={() => void handleSaveEmail()}
                    className="px-2.5 py-1 rounded-lg bg-[#263D1A] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    {savingEmail ? 'Salvando...' : 'Salvar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmailDraft(client.client_email);
                      setEditingEmail(false);
                    }}
                    className="p-1 text-[#55614A] hover:text-[#1E2817] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#55614A] flex flex-wrap items-center gap-x-1.5 gap-y-1">
                  <span>E-mail cadastrado:</span>
                  <strong className="text-[#1E2817] break-all">{client.client_email}</strong>
                  <button
                    type="button"
                    onClick={() => setEditingEmail(true)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#4A6D38] hover:underline cursor-pointer shrink-0"
                  >
                    <Pencil className="w-3 h-3" />
                    trocar antes de enviar
                  </button>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyInvite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
            >
              {copiedInvite ? <Check className="w-3.5 h-3.5 text-[#C5F04A]" /> : <Copy className="w-3.5 h-3.5 text-[#C5F04A]" />}
              {copiedInvite ? 'Convite copiado' : 'Copiar link e código da Carol'}
            </button>
          </div>
        </LaceCard>
      )}

      {/* Meta para daqui a 2 meses */}
      <LaceCard compact className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-hand text-xl text-[#4A6D38] leading-none">
              Daqui a 2 meses
            </p>
            <h2 className="font-editorial text-2xl text-[#1E2817]">
              Onde queremos chegar
            </h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E6EAD2] text-[#263D1A] text-xs font-bold">
            {targetsDoneCount} de 5 metas
          </span>
        </div>

        <div className="space-y-2.5">
          {CAROL_TARGETS.map((item, idx) => {
            const done = panelState.unlockedTargets.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleTarget(item.id)}
                className={`w-full text-left rounded-2xl border p-3.5 sm:p-4 flex items-start gap-3 transition-all cursor-pointer ${
                  done
                    ? 'bg-[#EEF5DF] border-[#7E9A46]'
                    : 'bg-[#FAF6EC]/90 hover:bg-[#F3EDE0] border-[#D8CEB9]'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-[#263D1A]" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#9AA68D]" />
                  )}
                </span>
                <p
                  className={`text-[13.5px] leading-relaxed ${
                    done ? 'text-[#263D1A] font-medium' : 'text-[#242F1C]'
                  }`}
                >
                  <strong className="font-semibold text-[#1E2817] mr-1.5">{idx + 1}.</strong>
                  {item.text}
                </p>
              </button>
            );
          })}
        </div>
      </LaceCard>

      {/* Quem você é na câmera + Suas 3 cidades */}
      <LaceCard compact className="p-5 sm:p-6 space-y-4">
        <div>
          <p className="font-hand text-xl text-[#4A6D38] leading-none">
            A base por trás dos vídeos
          </p>
          <h2 className="font-editorial text-2xl text-[#1E2817]">
            Quem você é quando liga a câmera
          </h2>
        </div>

        <div className="space-y-3 text-[13.5px] text-[#242F1C] leading-relaxed">
          <p>
            Você é a <strong className="text-[#1E2817]">Carol Gomes</strong> (@caarolgomes), veio do mercado financeiro e estuda Psicologia. Quem precisa se ver nos seus vídeos são mulheres que ganham bem (R$ 15 mil ou mais) e ainda veem o dinheiro escorrer antes do fim do mês, nunca quem entrou procurando dica de investimento ou corte de café.
          </p>
          <p className="text-[#45513C]">
            E lembra sempre de um ponto básico do jeito que a gente faz conteúdo: quem abre o Instagram está lá pra procrastinar, não pra assistir aula. Quando um vídeo começa dando sermão ou tentando explicar tudo de cara, metade das pessoas vai embora nos primeiros 2 segundos. Pega uma ideia só, abre numa cena ou frase que qualquer pessoa entenda e segura a virada pro segundo tempo do vídeo.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {CAROL_CITIES.map((city) => (
            <div key={city.name} className={`rounded-2xl p-4 space-y-1.5 ${city.tone}`}>
              <h3 className="font-editorial text-xl font-semibold">
                {city.name}
              </h3>
              <p className="text-[12.5px] leading-relaxed opacity-95">
                {city.text}
              </p>
            </div>
          ))}
        </div>
      </LaceCard>

      {/* Como gravar e como funciona nossa troca */}
      <LaceCard compact className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-hand text-xl text-[#4A6D38] leading-none">
              O único formato que vamos testar agora
            </p>
            <h2 className="font-editorial text-2xl text-[#1E2817]">
              Formato Substack + nossa troca a cada 15 dias
            </h2>
          </div>

          <a
            href={SUBSTACK_REFERENCE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9E1F24] hover:bg-[#82171B] text-[#FAF6EC] text-xs font-semibold transition-colors"
          >
            Ver vídeo de referência no Instagram
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="space-y-2.5 text-[13.5px] text-[#242F1C] leading-relaxed">
          <p>
            <strong className="text-[#1E2817]">Na hora de gravar:</strong> ambiente aconchegante, luz quente e jeito de conversa de mesa (menos produzida, sem microfone balançando na mão e sem dedo apontado). Deixe um bom espaço livre em cima da cabeça pros prints entrarem.
          </p>
          <p>
            <strong className="text-[#1E2817]">Na metade de cima da tela:</strong> entra o print original do título ou trecho do Substack, com o editor traduzindo para o português e grifando em amarelo (as traduções já estão prontas na aba ao lado). Se o texto já aparece na tela, não leia palavra por palavra o que a pessoa já está lendo.
          </p>
          <p>
            <strong className="text-[#1E2817]">Na metade de baixo:</strong> entram colagens com 3 imagens ou mais de estética classuda do Pinterest ligadas ao assunto. Nada de banco de imagens genérico, e se precisar de ajuda para escolher, o editor pode me chamar.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FAF6EC] border border-[#D8CEB9] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#1E2817]">
              Referências que você mandou (para estudarmos o ritmo juntas):
            </p>
            <span className="text-[11px] text-[#55614A]">
              6 Reels salvos da nossa conversa
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CAROL_WHATSAPP_REFERENCES.map((ref) => (
              <a
                key={ref.url}
                href={ref.url}
                target="_blank"
                rel="noreferrer"
                className="group rounded-xl bg-white/85 hover:bg-white border border-[#DFD5BE] hover:border-[#799349] p-2.5 transition-colors flex flex-col gap-1"
              >
                <span className="inline-flex items-center justify-between gap-1 text-xs font-bold text-[#263D1A] group-hover:text-[#9E1F24]">
                  {ref.handle}
                  <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
                </span>
                <span className="text-[11.5px] text-[#45513C] leading-snug">
                  {ref.note}
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#F7F3E7] border border-[#D4CBB6] p-4 space-y-2 text-[13px] text-[#242F1C] leading-relaxed">
          <p className="font-semibold text-[#1E2817]">
            Combinado antes de ligar a câmera (para acabar com regravação):
          </p>
          <p>
            1. Você escolhe um artigo lá na aba Artigos Substack e, sem jogar nada no ChatGPT, grava lá mesmo um áudio de até 2 minutos contando o seu ponto.
          </p>
          <p>
            2. Eu ouço e te devolvo só o esqueleto (hook, abertura da tese e ideia de fechamento com 1 ideia por vídeo). Eu não escrevo o roteiro por você, eu instruo a direção.
          </p>
          <p>
            3. Você amarra do seu jeito e grava 2 vídeos por semana.
          </p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => onSelectSection('curations')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold transition-colors cursor-pointer"
          >
            Abrir Artigos Substack e escolher os 4 primeiros
            <ArrowRight className="w-3.5 h-3.5 text-[#C5F04A]" />
          </button>
        </div>
      </LaceCard>
    </div>
  );
};
