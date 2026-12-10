import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Cloud,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  FolderOpen,
  KeyRound,
  Pencil,
  Tag,
  X,
} from 'lucide-react';
import type { Client, NavSection } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard, parseMilestonesFromNote } from './StationeryUI';
import { RichPrompt } from './RichPrompt';

interface AndreineDrawerInfo {
  id: 'gaveta-1' | 'gaveta-2' | 'gaveta-3';
  tapeCode: string;
  name: string;
  shortRole: string;
  cadenceTag: string;
  paperBg: string;
  paperBorder: string;
  tapeBg: string;
  accentColor: string;
  tiltClass: string;
  summary: string;
  formats: string[];
  examples: string[];
  goal: string;
  ctaLabel: string;
  targetSection: NavSection;
}

const ANDREINE_DRAWERS: AndreineDrawerInfo[] = [
  {
    id: 'gaveta-1',
    tapeCode: 'ETIQUETA 01 · ATRAÇÃO',
    name: 'Fura-Bolha & Planilha',
    shortRole: 'Rotina, Execução & Contradições',
    cadenceTag: 'Seg, qua e qui (fim da tarde)',
    paperBg: '#FBF1B8',
    paperBorder: '#DFCE7C',
    tapeBg: '#263D1A',
    accentColor: '#263D1A',
    tiltClass: '-rotate-[1.1deg]',
    summary:
      'Traz gente nova que sofre com excesso de abas abertas, aplicativos com manual de instruções e rotinas cenográficas de internet. Monoassunto estrito: uma única ideia forte por vídeo.',
    formats: [
      'Reels na estante de livros ou fundo neutro (sem cortes picotados)',
      'Trial Reels por 3 a 4 dias antes de subir para o feed principal',
      'Cortes diretos dos episódios do Papo de Quinta no YouTube',
    ],
    examples: [
      'R14 | Um império controlado com post-its (Breaking Bad)',
      'R13 | Hábitos de organização que pioram a situação',
      'R4 | Rotina de isopor e R11 | A vaca foi pro brejo (Trial Reels)',
    ],
    goal: 'Atrair audiência qualificada sem depender de clichês de produtividade.',
    ctaLabel: 'Abrir Roteiros & Stories',
    targetSection: 'scripts',
  },
  {
    id: 'gaveta-2',
    tapeCode: 'ETIQUETA 02 · AUTORIDADE',
    name: 'Inteligência Artesanal',
    shortRole: 'Ciência Cognitiva & Postura de Professora',
    cadenceTag: 'Papo de Quinta + Estante',
    paperBg: '#E4EED8',
    paperBorder: '#BACD9F',
    tapeBg: '#345424',
    accentColor: '#345424',
    tiltClass: 'rotate-[0.8deg]',
    summary:
      'Instala a associação "Andreine enxerga o que eu não estava enxergando". Mais de 500 livros catalogados por assunto (nunca por cor!) traduzidos com clareza cirúrgica e zero papo de coach.',
    formats: [
      'Vídeos em tela cheia na frente da estante com livro físico na mão',
      'Papo de Quinta no YouTube aprofundando temas de comportamento',
      'Carrosséis autorais em quadriculado de caderno ou estilo gibi',
    ],
    examples: [
      'R10 | Skinner, reforço positivo e Inteligência Artesanal',
      'R12 | Viciada em organização (Gavetas mentais)',
      'R9 | Vestido de Activia (Ford Modelo T) e R7 | Viagem para 2014',
    ],
    goal: 'Construir autoridade intelectual e confiança sem passar pano.',
    ctaLabel: 'Abrir Estante Catalogada',
    targetSection: 'references',
  },
  {
    id: 'gaveta-3',
    tapeCode: 'ETIQUETA 03 · CONVERSÃO',
    name: 'Post-its → 2ª Temporada',
    shortRole: 'Vendas Orgânicas, Aulas & Indicações',
    cadenceTag: 'Jan a Mar 2027',
    paperBg: '#F6E6D8',
    paperBorder: '#DFC1A9',
    tapeBg: '#7A2D24',
    accentColor: '#7A2D24',
    tiltClass: '-rotate-[0.6deg]',
    summary:
      'Capitalizar entre janeiro e março com o Descomplicando com Post-its (mais de 20 ferramentas práticas) em aulas convidadas, indicações de ex-clientes e 4 sequências curtas de Stories no celular.',
    formats: [
      'Aulas convidadas nos 5 blocos de Matheus Lourenço (sem cara de VSL)',
      'Vídeo pronto de anúncio na rede + falas-coringa de 20 segundos',
      '4 sequências curtas de Stories (4 a 6 telas, sem designer)',
    ],
    examples: [
      'Kit Orgânico completo (Aba 1 do Google Docs)',
      'Stories prontos pareados com a planilha (Aba 2 do Google Docs)',
      'R5 | Você é uma pessoa confiável? (ponte para o Desempaca)',
    ],
    goal: 'Vender o curso de entrada e preparar base quente para voltarmos em março.',
    ctaLabel: 'Abrir Kit & Documentos',
    targetSection: 'project',
  },
];

const SHELF_BOOKS = [
  { label: 'Skinner', bg: '#2F4A23', text: '#F4F1E4', h: 36, w: 68 },
  { label: 'Extended Mind', bg: '#4E6B38', text: '#FAF6EC', h: 42, w: 102 },
  { label: 'De Bono', bg: '#7A332B', text: '#FAF6EC', h: 34, w: 66 },
  { label: 'Zeigarnik', bg: '#8B6D38', text: '#FAF6EC', h: 40, w: 76 },
  { label: 'Desmurget', bg: '#263D1A', text: '#E7F0D3', h: 38, w: 84 },
  { label: 'Frederick', bg: '#58674C', text: '#FAF6EC', h: 35, w: 74 },
  { label: 'David Allen', bg: '#6C4B34', text: '#FAF6EC', h: 41, w: 86 },
];

const KIT_DOC_URL =
  'https://docs.google.com/document/d/1VzxCWQzIEXmTOY-Hr9BaqpmhXBTNXoj1FfH-lNfYFm0/edit?tab=t.0';
const STORIES_DOC_URL =
  'https://docs.google.com/document/d/1VzxCWQzIEXmTOY-Hr9BaqpmhXBTNXoj1FfH-lNfYFm0/edit?tab=t.bjhclmoop7x';

interface AndreineDeskHomeProps {
  client: Client;
  isAdmin: boolean;
  counts: {
    projectDocs: number;
    answeredKickoff: number;
    totalKickoff: number;
    curations: number;
    scripts: number;
    scriptsToRecord: number;
    references: number;
  };
  onSelectSection: (section: NavSection) => void;
  onClientUpdated?: (updated: Client) => void;
}

export const AndreineDeskHome: React.FC<AndreineDeskHomeProps> = ({
  client,
  isAdmin,
  counts,
  onSelectSection,
  onClientUpdated,
}) => {
  const [activeDrawer, setActiveDrawer] = useState<
    'all' | 'gaveta-1' | 'gaveta-2' | 'gaveta-3'
  >('all');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailDraft, setEmailDraft] = useState(client.client_email);
  const [savingEmail, setSavingEmail] = useState(false);

  const selectedDrawerObj =
    activeDrawer === 'all'
      ? null
      : ANDREINE_DRAWERS.find((d) => d.id === activeDrawer) ?? null;

  const { introText, milestones } = useMemo(
    () => parseMilestonesFromNote(client.welcome_note || ''),
    [client.welcome_note]
  );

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

  const copyInvite = () => {
    if (!client.invite_code) return;
    navigator.clipboard.writeText(
      `Oi Andreine! Montei o seu espaço personalizado no Olhar do Criador com tudo da nossa 1ª temporada organizado por gavetas (Kit Orgânico, Stories prontos, roteiros, pautas do Papo de Quinta e Estante Catalogada):\n\nLink: ${window.location.origin}${window.location.pathname}?client=${client.slug}\nE-mail: ${client.client_email}\nCódigo de primeiro acesso (aba Primeiro acesso): ${client.invite_code}`
    );
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-[860px] mx-auto">
      {/* Top Flight Plan Banner (Jan a Mar 2027) */}
      <LaceCard compact className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#1E2817] text-[#FAF6EC] font-mono text-[10px] tracking-[0.14em] uppercase shadow-xs">
            <Tag className="w-3 h-3 text-[#C5F04A]" />
            Plano de voo · Jan a Mar 2027
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={KIT_DOC_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E9F0D6] hover:bg-[#DCE7C0] text-[#263D1A] text-[11px] font-semibold transition-colors"
            >
              Kit Orgânico (Docs)
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={STORIES_DOC_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FBF1B8] hover:bg-[#F4E492] text-[#3B3008] text-[11px] font-semibold transition-colors"
            >
              Stories Prontos (Docs)
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-[#2D3826] leading-relaxed">
          Reels da planilha no ar nos seus dias quentes (<strong>segunda, quarta e quinta no fim da tarde</strong>) + <strong>Papo de Quinta</strong> no YouTube + <strong>Trial Reels</strong> (3 a 4 dias em teste) + vendas orgânicas e por indicação do <strong>Descomplicando com Post-its</strong> até retomarmos a 2ª temporada em março.
        </p>
      </LaceCard>

      {/* Main Hero: Quadriculado Desk + Bookshelf Spines + 3 Interactive Post-its */}
      <LaceCard accent="wax" className="p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DED5C2] pb-2.5 text-[10.5px] font-typewriter text-[#55614A]">
          <span>
            Mesa &amp; Etiquetas · {client.name} ({client.handle})
          </span>
          <span className="inline-flex items-center gap-1 text-[#4A6D38] font-bold">
            <Cloud className="w-3.5 h-3.5" />
            Sincronizado na nuvem
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <p className="font-hand text-2xl text-[#4A6D38] leading-none">
              Inteligência Artesanal · Sem método pronto de prateleira
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1E2817] leading-tight mt-1">
              As 3 gavetas da Andreine
            </h1>
            <p className="text-xs sm:text-sm text-[#4F5B46] mt-1.5 max-w-xl leading-relaxed">
              Sem florzinha e sem rotina de vitrine: um quadro quadriculado com as 3 frentes do seu conteúdo até março. Clique em qualquer post-it para abrir formatos, exemplos e atalhos.
            </p>
          </div>
          {activeDrawer !== 'all' && (
            <button
              type="button"
              onClick={() => setActiveDrawer('all')}
              className="self-start md:self-auto px-3 py-1.5 rounded-xl border border-[#D4CBB6] bg-white/80 hover:bg-white text-xs font-semibold text-[#263D1A] cursor-pointer"
            >
              Ver os 3 post-its
            </button>
          )}
        </div>

        {/* Graph-Paper Desk Canvas (Quadriculado estilo caderno) */}
        <div className="relative rounded-2xl border border-[#D8CFB8] bg-[#F7F2E4] overflow-hidden shadow-inner">
          {/* Crisp 20px graph paper grid */}
          <div
            className="absolute inset-0 pointer-events-none opacity-65"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(74, 109, 56, 0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(74, 109, 56, 0.11) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />

          <div className="relative p-4 sm:p-6 space-y-5">
            {/* Miniature Cataloged Bookshelf Strip (arranged by subject, never by color!) */}
            <div className="rounded-xl bg-[#EFE8D5]/90 border border-[#D9CEB6] px-3.5 py-2.5 flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap items-end gap-1.5">
                {SHELF_BOOKS.map((book) => (
                  <button
                    key={book.label}
                    type="button"
                    onClick={() => onSelectSection('references')}
                    title={`Abrir ${book.label} na Estante Catalogada`}
                    className="rounded-t-[4px] rounded-b-[2px] px-2 flex items-center justify-center shadow-xs transition-transform hover:-translate-y-1 cursor-pointer border-b-2 border-black/25"
                    style={{
                      backgroundColor: book.bg,
                      color: book.text,
                      height: `${book.h}px`,
                      minWidth: `${book.w}px`,
                    }}
                  >
                    <span className="font-typewriter text-[9.5px] font-bold tracking-tight truncate">
                      {book.label}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onSelectSection('references')}
                className="inline-flex items-center gap-1 text-[10.5px] font-typewriter text-[#4A6D38] hover:underline cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                +500 livros · por assunto, nunca por cor
              </button>
            </div>

            {/* 3 Tactile Post-its with Japanese Embossed Label-Maker Tape */}
            <div className="grid md:grid-cols-3 gap-4">
              {ANDREINE_DRAWERS.map((drawer) => {
                const isSelected = activeDrawer === drawer.id;
                const isDimmed = activeDrawer !== 'all' && !isSelected;
                return (
                  <button
                    key={drawer.id}
                    type="button"
                    onClick={() =>
                      setActiveDrawer(isSelected ? 'all' : drawer.id)
                    }
                    className={`group text-left rounded-sm p-4 pt-5 flex flex-col justify-between gap-3.5 transition-all duration-200 cursor-pointer relative ${
                      isSelected
                        ? 'rotate-0 scale-[1.01] ring-2 ring-[#263D1A] shadow-md'
                        : `${drawer.tiltClass} hover:rotate-0 hover:-translate-y-1 shadow-sm`
                    } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
                    style={{
                      backgroundColor: drawer.paperBg,
                      border: `1px solid ${drawer.paperBorder}`,
                      boxShadow: isSelected
                        ? '0 10px 22px rgba(30, 40, 23, 0.16)'
                        : '0 4px 10px rgba(30, 40, 23, 0.09)',
                    }}
                  >
                    {/* Embossed Japanese Label-Maker Tape */}
                    <div
                      className="inline-flex items-center self-start px-2 py-0.5 rounded-[2px] font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#FAF6EC] shadow-xs -mt-2"
                      style={{ backgroundColor: drawer.tapeBg }}
                    >
                      {drawer.tapeCode}
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-editorial text-xl font-medium text-[#1E2817] leading-snug">
                        {drawer.name}
                      </h3>
                      <p className="text-[11px] font-semibold text-[#4B5642]">
                        {drawer.shortRole}
                      </p>
                      <p className="text-xs text-[#2E3826] leading-relaxed">
                        {drawer.summary}
                      </p>
                    </div>

                    <div
                      className="pt-2 border-t border-dashed border-black/15 flex items-center justify-between text-[11px] font-semibold"
                      style={{ color: drawer.accentColor }}
                    >
                      <span>{drawer.cadenceTag}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Expanded Drawer Detail Panel */}
            {selectedDrawerObj && (
              <div className="rounded-2xl bg-[#FAF6EC] border border-[#D8CEB9] p-5 space-y-4 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span
                      className="inline-block px-2 py-0.5 rounded-[2px] font-mono text-[10px] tracking-[0.12em] uppercase text-[#FAF6EC]"
                      style={{ backgroundColor: selectedDrawerObj.tapeBg }}
                    >
                      {selectedDrawerObj.tapeCode}
                    </span>
                    <h2 className="font-editorial text-2xl text-[#1E2817] mt-1.5">
                      {selectedDrawerObj.name} · {selectedDrawerObj.shortRole}
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#E9F0D6] text-[#263D1A] text-[11px] font-semibold">
                    {selectedDrawerObj.cadenceTag}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl stitched-inner p-3.5 space-y-1.5">
                    <p className="font-typewriter text-[10.5px] uppercase tracking-wider font-bold text-[#4A6D38]">
                      Formatos que combinam com você
                    </p>
                    <ul className="space-y-1 text-xs text-[#2D3826]">
                      {selectedDrawerObj.formats.map((f) => (
                        <li key={f} className="flex items-start gap-1.5">
                          <span style={{ color: selectedDrawerObj.accentColor }}>•</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl stitched-inner p-3.5 space-y-1.5">
                    <p className="font-typewriter text-[10.5px] uppercase tracking-wider font-bold text-[#4A6D38]">
                      Peças prontas nesta gaveta
                    </p>
                    <ul className="space-y-1 text-xs text-[#2D3826]">
                      {selectedDrawerObj.examples.map((ex) => (
                        <li key={ex} className="flex items-start gap-1.5">
                          <span style={{ color: selectedDrawerObj.accentColor }}>•</span>
                          <span>{ex}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-dashed border-[#D8CEB9]">
                  <p className="text-xs text-[#4F5B46]">
                    <strong className="text-[#1E2817]">Objetivo:</strong>{' '}
                    {selectedDrawerObj.goal}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectSection(selectedDrawerObj.targetSection)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#FAF6EC] cursor-pointer"
                    style={{ backgroundColor: selectedDrawerObj.tapeBg }}
                  >
                    {selectedDrawerObj.ctaLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </LaceCard>

      {/* 4 Quick Index Drawers */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onSelectSection('project')}
          className="text-left lace-card-sm p-4 flex flex-col justify-between gap-3 hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <FolderOpen className="w-4 h-4 text-[#4A6D38]" />
            <span className="font-typewriter text-[11px] font-bold text-[#4A6D38]">
              {counts.projectDocs} links
            </span>
          </div>
          <div>
            <p className="font-editorial text-lg text-[#1E2817] leading-tight">
              Kit &amp; Documentos
            </p>
            <p className="text-[11px] text-[#55614A] mt-0.5">
              Kit Orgânico, Stories, Curso e ClickUp
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('scripts')}
          className="text-left lace-card-sm p-4 flex flex-col justify-between gap-3 hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <FileText className="w-4 h-4 text-[#4A6D38]" />
            <span className="font-typewriter text-[11px] font-bold text-[#4A6D38]">
              {counts.scripts} peças
            </span>
          </div>
          <div>
            <p className="font-editorial text-lg text-[#1E2817] leading-tight">
              Roteiros &amp; Stories
            </p>
            <p className="text-[11px] text-[#55614A] mt-0.5">
              {counts.scriptsToRecord > 0
                ? `${counts.scriptsToRecord} prontos para gravar`
                : 'Todos os roteiros da 1ª temporada'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('curations')}
          className="text-left lace-card-sm p-4 flex flex-col justify-between gap-3 hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <Compass className="w-4 h-4 text-[#4A6D38]" />
            <span className="font-typewriter text-[11px] font-bold text-[#4A6D38]">
              {counts.curations} pautas
            </span>
          </div>
          <div>
            <p className="font-editorial text-lg text-[#1E2817] leading-tight">
              Papo de Quinta
            </p>
            <p className="text-[11px] text-[#55614A] mt-0.5">
              Teses autorais e ideias para 2027
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('references')}
          className="text-left lace-card-sm p-4 flex flex-col justify-between gap-3 hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <Bookmark className="w-4 h-4 text-[#4A6D38]" />
            <span className="font-typewriter text-[11px] font-bold text-[#4A6D38]">
              {counts.references} obras
            </span>
          </div>
          <div>
            <p className="font-editorial text-lg text-[#1E2817] leading-tight">
              Estante Catalogada
            </p>
            <p className="text-[11px] text-[#55614A] mt-0.5">
              Livros e estudos do curso e roteiros
            </p>
          </div>
        </button>
      </div>

      {/* Welcome Note + Season 1 -> Season 2 Milestones */}
      <LaceCard compact className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#DED5C2] pb-2.5">
          <div>
            <p className="font-hand text-xl text-[#4A6D38] leading-none">
              Recado da Lô
            </p>
            <h2 className="font-editorial text-2xl text-[#1E2817]">
              Encerramento da 1ª temporada e ponte para março
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectSection('kickoff')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E9F0D6] hover:bg-[#DCE7C0] text-[#263D1A] text-xs font-semibold cursor-pointer"
          >
            Mapa Temporada 2 ({counts.answeredKickoff}/{counts.totalKickoff})
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="text-sm text-[#2D3826] leading-relaxed space-y-2.5">
          <RichPrompt text={introText} />
        </div>

        {milestones.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            {milestones.map((m) => (
              <div
                key={`${m.dateLabel}-${m.title}`}
                className="rounded-xl bg-[#FAF6EC] border border-[#E2D9C6] px-3.5 py-2.5 flex items-start gap-2.5"
              >
                <span className="px-2 py-0.5 rounded bg-[#263D1A] text-[#FAF6EC] font-mono text-[10px] font-bold shrink-0 mt-0.5">
                  {m.dateLabel}
                </span>
                <p className="text-xs text-[#2D3826] leading-relaxed">{m.title}</p>
              </div>
            ))}
          </div>
        )}
      </LaceCard>

      {/* Pending invite banner for Admin */}
      {isAdmin && client.invite_code && !client.user_id && (
        <LaceCard
          compact
          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 flex-1 min-w-0">
            <KeyRound className="w-4 h-4 text-[#4A6D38] shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              {editingEmail ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="email"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    placeholder="andreine@..."
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#9BAE68] text-xs text-[#1E2817] focus:outline-none min-w-[210px]"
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
                    className="p-1 text-[#6C7762] hover:text-[#1E2817] cursor-pointer"
                    aria-label="Cancelar"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <p className="text-xs font-semibold text-[#263D1A] flex flex-wrap items-center gap-1.5">
                  <span>
                    Convite pendente para {client.name} ({client.client_email})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEmailDraft(client.client_email);
                      setEditingEmail(true);
                    }}
                    className="inline-flex items-center gap-0.5 text-[11px] font-normal text-[#4A6D38] hover:underline cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    trocar e-mail
                  </button>
                </p>
              )}
              <p className="text-xs text-[#55614A] mt-0.5">
                Código de primeiro acesso:{' '}
                <strong className="font-mono bg-[#E4E9CB] px-2 py-0.5 rounded text-[#263D1A]">
                  {client.invite_code}
                </strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={copyInvite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-medium hover:bg-[#1D3014] cursor-pointer shrink-0"
          >
            {copiedInvite ? (
              <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedInvite ? 'Copiado!' : 'Copiar convite'}
          </button>
        </LaceCard>
      )}
    </div>
  );
};
