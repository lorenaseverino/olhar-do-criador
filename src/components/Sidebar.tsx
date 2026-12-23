import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  BarChart3,
  FolderOpen,
  ClipboardList,
  Compass,
  FileText,
  Megaphone,
  MessageSquareHeart,
  Lightbulb,
  Bookmark,
  CheckSquare,
  Plus,
  LogOut,
  KeyRound,
  ChevronDown,
  ShieldCheck,
  Lock,
  X,
  Target,
  Wallet,
  Sparkles,
  Rocket,
  MessageSquare,
  Eye,
  Clapperboard,
  ClipboardCheck,
  Video,
  Flame,
} from 'lucide-react';
import type { Client, NavSection } from '../types';
import { MonsteraPenIcon, ZampriMark } from './BrandMarks';

interface SidebarProps {
  isAdmin: boolean;
  isCollaborator?: boolean;
  collaboratorName?: string;
  userEmail: string;
  clients: Client[];
  selectedClient: Client | null;
  onSelectClient: (client: Client) => void;
  onOpenNewClientModal: () => void;
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  counts: {
    projectDocs: number;
    answeredKickoff: number;
    totalKickoff: number;
    curations: number;
    scripts: number;
    scriptsToApprove: number;
    scriptsToRecord: number;
    segredinhosActive: number;
    carousels: number;
    carouselsToApprove: number;
    youtube: number;
    youtubeToApprove: number;
    youtubeToRecord: number;
    ads: number;
    feedbacks: number;
    ideasNew: number;
    checklistOpen: number;
    references: number;
  };
  onOpenPasswordModal: () => void;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isAdmin,
  isCollaborator = false,
  collaboratorName,
  userEmail,
  clients,
  selectedClient,
  onSelectClient,
  onOpenNewClientModal,
  activeSection,
  onSelectSection,
  counts,
  onOpenPasswordModal,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}) => {
  const isDiandra = selectedClient?.slug === 'diandra-santos';
  const isCarolMez = selectedClient?.slug === 'carol-mez';
  const isFernandaZampri =
    selectedClient?.slug === 'fernanda-lima' ||
    selectedClient?.handle?.toLowerCase().includes('fernandalima') ||
    selectedClient?.project_name?.toLowerCase().includes('zampri');

  const totalRoteirosToApprove =
    counts.scriptsToApprove + counts.carouselsToApprove + counts.youtubeToApprove;
  const totalRoteirosToRecord = counts.scriptsToRecord + counts.youtubeToRecord;

  const isRoteirosActive =
    (isDiandra || isFernandaZampri) &&
    (activeSection === 'scripts' ||
      activeSection === 'carousels' ||
      activeSection === 'youtube' ||
      activeSection === 'ads');

  type SidebarNavItem = {
    id: NavSection;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    privateOnly?: boolean;
  };

  const navItems: SidebarNavItem[] = isFernandaZampri
    ? [
      {
        id: 'overview',
        label: 'Evolução e passos',
        icon: <Target className="w-4 h-4" />,
      },
      {
        id: 'zampri_positioning',
        label: 'Posicionamento 2027',
        icon: <Compass className="w-4 h-4" />,
      },
      {
        id: 'zampri_launch',
        label: 'Workshop 30/01/2027',
        icon: <Rocket className="w-4 h-4" />,
      },
      {
        id: 'zampri_sales',
        label: 'Comercial',
        icon: <MessageSquare className="w-4 h-4" />,
      },
      {
        id: 'zampri_ads',
        label: 'Anúncios e métricas',
        icon: <BarChart3 className="w-4 h-4" />,
      },
      {
        id: 'zampri_spy',
        label: 'Spy',
        icon: <Eye className="w-4 h-4" />,
      },
      {
        id: 'zampri_finance',
        label: 'Financeiro',
        icon: <Wallet className="w-4 h-4" />,
        badge: '4',
      },
    ]
    : isCarolMez
      ? [
        {
          id: 'overview',
          label: 'Painel de controle',
          icon: <Target className="w-4 h-4" />,
        },
        {
          id: 'curations',
          label: 'Artigos Substack',
          icon: <Compass className="w-4 h-4" />,
          badge: counts.curations > 0 ? String(counts.curations) : undefined,
        },
      ]
      : isDiandra
        ? [
          ...(isAdmin
            ? [
              {
                id: 'checklist' as NavSection,
                label: 'Entregas da semana',
                icon: <CheckSquare className="w-4 h-4" />,
                badge: counts.checklistOpen > 0 ? String(counts.checklistOpen) : undefined,
                privateOnly: true,
              },
            ]
            : []),
          {
            id: 'project',
            label: 'Nossos links',
            icon: <FolderOpen className="w-4 h-4" />,
          },
          {
            id: 'overview',
            label: 'Calendário editorial',
            icon: <CalendarDays className="w-4 h-4" />,
          },
          {
            id: 'ideas',
            label: 'Caixa de ideias',
            icon: <Lightbulb className="w-4 h-4" />,
            badge: counts.ideasNew > 0 ? String(counts.ideasNew) : undefined,
          },
          {
            id: 'diandra_segredinhos',
            label: 'Segredinhos Sujos',
            icon: <Flame className="w-4 h-4" />,
            badge: counts.segredinhosActive > 0 ? String(counts.segredinhosActive) : undefined,
          },
          {
            id: 'diandra_approve',
            label: 'Para aprovar',
            icon: <ClipboardCheck className="w-4 h-4" />,
            badge: totalRoteirosToApprove > 0 ? String(totalRoteirosToApprove) : undefined,
          },
          {
            id: 'diandra_record',
            label: 'Para gravar',
            icon: <Video className="w-4 h-4" />,
            badge: totalRoteirosToRecord > 0 ? String(totalRoteirosToRecord) : undefined,
          },
          {
            id: 'scripts',
            label: 'Roteiros',
            icon: <FileText className="w-4 h-4" />,
          },
          {
            id: 'curations',
            label: 'Radar VIDI',
            icon: <Compass className="w-4 h-4" />,
            badge: counts.curations > 0 ? String(counts.curations) : undefined,
          },
          {
            id: 'metrics',
            label: 'Métricas e comercial',
            icon: <BarChart3 className="w-4 h-4" />,
          },
          ...(!isCollaborator
            ? [
              {
                id: 'feedbacks' as NavSection,
                label: 'Feedbacks',
                icon: <MessageSquareHeart className="w-4 h-4" />,
                badge: counts.feedbacks > 0 ? String(counts.feedbacks) : undefined,
              },
            ]
            : []),
        ]
        : [
          {
            id: 'overview',
            label: 'Visão geral',
            icon: <LayoutDashboard className="w-4 h-4" />,
          },
          ...(!isCollaborator && counts.checklistOpen > 0
            ? [
              {
                id: 'checklist' as NavSection,
                label: 'Checklist e semana',
                icon: <CheckSquare className="w-4 h-4" />,
                badge: String(counts.checklistOpen),
              },
            ]
            : []),
          {
            id: 'project',
            label: 'Projeto',
            icon: <FolderOpen className="w-4 h-4" />,
            badge: counts.projectDocs > 0 ? String(counts.projectDocs) : undefined,
          },
          ...(!isCollaborator
            ? [
              {
                id: 'kickoff' as NavSection,
                label: 'Kickoff',
                icon: <ClipboardList className="w-4 h-4" />,
                badge:
                  counts.totalKickoff > 0
                    ? `${counts.answeredKickoff}/${counts.totalKickoff}`
                    : undefined,
              },
            ]
            : []),
          {
            id: 'curations',
            label: 'Curadoria',
            icon: <Compass className="w-4 h-4" />,
            badge: counts.curations > 0 ? String(counts.curations) : undefined,
          },
          {
            id: 'scripts',
            label: 'Roteiros',
            icon: <FileText className="w-4 h-4" />,
            badge: counts.scripts > 0 ? String(counts.scripts) : undefined,
          },
          ...(selectedClient?.slug === 'ana-eliza'
            ? [
              {
                id: 'recording_guide' as NavSection,
                label: 'Dicas de gravação',
                icon: <Clapperboard className="w-4 h-4" />,
              },
            ]
            : []),
          ...(counts.ads > 0
            ? [
              {
                id: 'ads' as NavSection,
                label: 'Anúncios',
                icon: <Megaphone className="w-4 h-4" />,
                badge: String(counts.ads),
              },
            ]
            : []),
          ...(!isCollaborator && counts.feedbacks > 0
            ? [
              {
                id: 'feedbacks' as NavSection,
                label: 'Feedbacks',
                icon: <MessageSquareHeart className="w-4 h-4" />,
                badge: String(counts.feedbacks),
              },
            ]
            : []),
          {
            id: 'references',
            label: 'Referências',
            icon: <Bookmark className="w-4 h-4" />,
            badge: counts.references > 0 ? String(counts.references) : undefined,
          },
        ];

  const archiveItems: SidebarNavItem[] = isFernandaZampri
    ? [
      {
        id: 'scripts',
        label: 'Roteiros',
        icon: <FileText className="w-4 h-4" />,
        badge: totalRoteirosToApprove > 0 ? String(totalRoteirosToApprove) : undefined,
      },
      {
        id: 'project',
        label: 'Nossos links',
        icon: <FolderOpen className="w-4 h-4" />,
      },
      {
        id: 'zampri_improvements',
        label: 'Melhorias',
        icon: <Sparkles className="w-4 h-4" />,
      },
    ]
    : isCarolMez
      ? []
      : isDiandra
        ? [
          {
            id: 'references',
            label: 'Referências',
            icon: <Bookmark className="w-4 h-4" />,
            badge: counts.references > 0 ? String(counts.references) : undefined,
          },
          ...(!isCollaborator
            ? [
              {
                id: 'kickoff' as NavSection,
                label: 'Kickoff',
                icon: <ClipboardList className="w-4 h-4" />,
              },
            ]
            : []),
        ]
        : [];

  const sidebarContent = (
    <aside
      className={`h-full w-[268px] flex flex-col shadow-2xl select-none ${isFernandaZampri
        ? 'bg-zampri-sidebar text-[#F9F9F9] border-r border-white/10'
        : 'bg-forest-grid text-[#FAF6EC] border-r border-[#3B572B]'
        }`}
    >
      {/* Brand header */}
      <div className="px-4 pt-4 pb-3.5 border-b border-white/12 flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          {isFernandaZampri ? (
            <>
              <ZampriMark className="w-9 h-9 shrink-0" />
              <div>
                <div className="text-[22px] font-extrabold tracking-tight leading-none text-white lowercase">
                  zampri
                </div>
                <div className="text-[9px] tracking-[0.18em] uppercase text-[#F59B0A] font-semibold mt-1">
                  Estratégia · Conteúdo · Tráfego
                </div>
              </div>
            </>
          ) : (
            <>
              <MonsteraPenIcon className="w-8 h-9 text-[#A4B05B] shrink-0" />
              <div>
                <div className="font-editorial text-[20px] font-medium tracking-tight leading-tight text-white">
                  Olhar do Criador
                </div>
                <div className="font-poppins text-[8.5px] tracking-[0.22em] uppercase text-[#A4B05B] mt-0.5">
                  Por Lorena Severino
                </div>
              </div>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
          aria-label="Fechar menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Client context / Admin switcher */}
      <div
        className={`px-3.5 py-3 border-b ${isFernandaZampri ? 'border-white/10' : 'border-dashed border-[#A4B05B]/25'
          }`}
      >
        {isAdmin ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span
                className={`text-[10px] uppercase tracking-wider flex items-center gap-1.5 ${isFernandaZampri
                  ? 'font-semibold text-[#F59B0A]'
                  : 'font-typewriter text-[#C5D18C]'
                  }`}
              >
                <ShieldCheck
                  className={`w-3.5 h-3.5 ${isFernandaZampri ? 'text-[#F5400A]' : 'text-[#D2DF98]'}`}
                />
                Cliente ativo
              </span>
              <button
                type="button"
                onClick={() => {
                  onOpenNewClientModal();
                  onCloseMobile();
                }}
                className={`inline-flex items-center gap-0.5 text-[11px] font-medium underline underline-offset-2 cursor-pointer ${isFernandaZampri
                  ? 'text-white hover:text-[#F59B0A]'
                  : 'text-[#FAF6EC] hover:text-[#D2DF98]'
                  }`}
              >
                <Plus className="w-3 h-3" />
                Novo
              </button>
            </div>

            <div className="relative">
              <select
                value={selectedClient?.id ?? ''}
                onChange={(e) => {
                  const found = clients.find((c) => c.id === Number(e.target.value));
                  if (found) onSelectClient(found);
                }}
                className={`w-full appearance-none rounded-xl px-3 py-2 pr-8 text-xs font-medium truncate focus:outline-none cursor-pointer ${isFernandaZampri
                  ? 'bg-white/8 border border-white/15 text-white focus:border-[#F5400A]'
                  : 'bg-[#1F3115]/90 border border-[#617D47] text-[#FAF6EC] focus:border-[#BCC97D]'
                  }`}
              >
                {clients.map((c) => {
                  const shortProject =
                    c.project_name && c.project_name.length > 14
                      ? c.project_name.split('·')[0].trim()
                      : c.project_name;
                  const optionLabel = shortProject ? `${c.name} · ${shortProject}` : c.name;
                  return (
                    <option
                      key={c.id}
                      value={c.id}
                      className={isFernandaZampri ? 'bg-[#000114] text-white' : 'bg-[#1F3115] text-[#FAF6EC]'}
                    >
                      {optionLabel}
                    </option>
                  );
                })}
              </select>
              <ChevronDown
                className={`w-3.5 h-3.5 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${isFernandaZampri ? 'text-[#F59B0A]' : 'text-[#BCC97D]'
                  }`}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectSection('lorena_hq');
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${activeSection === 'lorena_hq'
                ? isFernandaZampri
                  ? 'bg-[#F5400A] text-white border-[#F5400A] shadow-sm'
                  : 'bg-[#C5F04A] text-[#1A2C12] border-[#C5F04A] shadow-sm'
                : isFernandaZampri
                  ? 'bg-white/6 text-[#E4E4E7] border-white/12 hover:bg-white/12 hover:text-white'
                  : 'bg-[#1A2C12]/70 text-[#E6EBD9] border-[#506B39] hover:bg-[#2E4920] hover:text-white'
                }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                {isFernandaZampri ? (
                  <ZampriMark className="w-4 h-4 shrink-0" />
                ) : (
                  <MonsteraPenIcon
                    className={`w-4 h-4 shrink-0 ${activeSection === 'lorena_hq' ? 'text-[#1A2C12]' : 'text-[#C5F04A]'
                      }`}
                  />
                )}
                <span className="truncate">
                  {isFernandaZampri ? 'QG Direção · Lorena' : 'Meu QG · Lorena'}
                </span>
              </span>
              <Lock
                className={`w-3 h-3 shrink-0 ${activeSection === 'lorena_hq'
                  ? isFernandaZampri
                    ? 'text-white/80'
                    : 'text-[#1A2C12]/70'
                  : isFernandaZampri
                    ? 'text-[#F59B0A]'
                    : 'text-[#A4B05B]'
                  }`}
                aria-label="Só admin vê"
              />
            </button>
          </div>
        ) : selectedClient ? (
          <div className="px-1.5">
            <p
              className={`text-[10px] uppercase tracking-wider ${isFernandaZampri ? 'font-bold text-[#F59B0A]' : 'font-typewriter text-[#BCC97D]'
                }`}
            >
              {isFernandaZampri ? 'Portal da operação' : 'O seu oásis criativo'}
            </p>
            <p
              className={`text-lg leading-snug mt-0.5 ${isFernandaZampri ? 'font-extrabold text-white' : 'font-editorial text-[#FAF6EC]'
                }`}
            >
              {selectedClient.project_name}
            </p>
            <p className={`text-xs mt-0.5 ${isFernandaZampri ? 'text-[#A4A4A4]' : 'text-[#CFD8BD]'}`}>
              {selectedClient.name} {selectedClient.handle && `· ${selectedClient.handle}`}
            </p>
          </div>
        ) : null}
      </div>

      {/* Main Left Navigation */}
      <nav className="flex-1 px-3 py-2.5 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.id === 'scripts' && (isDiandra || isFernandaZampri)
              ? isRoteirosActive
              : activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-left transition-all cursor-pointer focus:outline-none ${isActive
                ? isFernandaZampri
                  ? 'bg-[#F5400A] text-white shadow-sm font-bold'
                  : 'bg-[#C5F04A] text-[#1A2C12] shadow-sm font-semibold'
                : isFernandaZampri
                  ? 'text-[#E4E4E7] hover:bg-white/10 hover:text-white'
                  : 'text-[#E3E9DA] hover:bg-white/10 hover:text-white'
                }`}
            >
              <span className="flex items-center gap-2.5 min-w-0 text-left">
                <span
                  className={`shrink-0 ${isActive
                    ? isFernandaZampri
                      ? 'text-white'
                      : 'text-[#1A2C12]'
                    : isFernandaZampri
                      ? 'text-[#F59B0A]'
                      : 'text-[#A4B05B]'
                    }`}
                >
                  {item.icon}
                </span>
                <span className={isFernandaZampri ? 'whitespace-nowrap' : 'truncate'}>
                  {item.label}
                </span>
              </span>
              {(item.badge || item.privateOnly) && (
                <span className="inline-flex items-center gap-1 shrink-0">
                  {item.privateOnly && (
                    <Lock
                      className={`w-3 h-3 ${isActive
                        ? isFernandaZampri
                          ? 'text-white/80'
                          : 'text-[#1A2C12]/70'
                        : isFernandaZampri
                          ? 'text-[#F59B0A]'
                          : 'text-[#A4B05B]'
                        }`}
                      aria-label="Só admin vê"
                    />
                  )}
                  {item.badge && (
                    <span
                      className={`text-[10.5px] px-2 py-0.5 rounded-full font-poppins ${isActive
                        ? isFernandaZampri
                          ? 'bg-black/25 text-white font-bold'
                          : 'bg-[#1A2C12]/15 text-[#1A2C12] font-semibold'
                        : isFernandaZampri
                          ? 'bg-[#F5400A]/25 text-[#F59B0A] font-bold'
                          : 'bg-white/10 text-[#C9D4BD]'
                        }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </span>
              )}
            </button>
          );
        })}

        {archiveItems.length > 0 && (
          <div
            className={`pt-2 mt-2 border-t space-y-0.5 ${isFernandaZampri ? 'border-white/10' : 'border-dashed border-[#A4B05B]/25'
              }`}
          >
            <p
              className={`px-3 pb-0.5 text-[9.5px] uppercase tracking-widest ${isFernandaZampri
                ? 'font-bold text-[#A4A4A4]'
                : 'font-typewriter text-[#A4B05B]/80'
                }`}
            >
              {isFernandaZampri ? 'Apoio' : 'Arquivo'}
            </p>
            {archiveItems.map((item) => {
              const isActive =
                item.id === 'scripts' && isFernandaZampri
                  ? isRoteirosActive
                  : activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl text-[12.5px] font-medium text-left transition-all cursor-pointer focus:outline-none ${isActive
                    ? isFernandaZampri
                      ? 'bg-[#F5400A] text-white shadow-sm font-bold'
                      : 'bg-[#C5F04A] text-[#1A2C12] shadow-sm font-semibold'
                    : isFernandaZampri
                      ? 'text-[#D4D4D8] hover:bg-white/10 hover:text-white'
                      : 'text-[#CFD8C4] hover:bg-white/10 hover:text-white'
                    }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0 text-left">
                    <span
                      className={`shrink-0 ${isActive
                        ? isFernandaZampri
                          ? 'text-white'
                          : 'text-[#1A2C12]'
                        : isFernandaZampri
                          ? 'text-[#F59B0A]'
                          : 'text-[#A4B05B]'
                        }`}
                    >
                      {item.icon}
                    </span>
                    <span className={isFernandaZampri ? 'whitespace-nowrap' : 'truncate'}>
                      {item.label}
                    </span>
                  </span>
                  {(item.badge || item.privateOnly) && (
                    <span className="inline-flex items-center gap-1 shrink-0">
                      {item.privateOnly && (
                        <Lock
                          className={`w-3 h-3 ${isActive
                            ? isFernandaZampri
                              ? 'text-white/80'
                              : 'text-[#1A2C12]/70'
                            : isFernandaZampri
                              ? 'text-[#F59B0A]'
                              : 'text-[#A4B05B]'
                            }`}
                        />
                      )}
                      {item.badge && (
                        <span
                          className={`text-[10.5px] px-2 py-0.5 rounded-full font-poppins ${isActive
                            ? isFernandaZampri
                              ? 'bg-black/25 text-white font-bold'
                              : 'bg-[#1A2C12]/15 text-[#1A2C12] font-semibold'
                            : isFernandaZampri
                              ? 'bg-white/10 text-[#F59B0A]'
                              : 'bg-white/10 text-[#C9D4BD]'
                            }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </nav>

      {/* Footer / User controls */}
      <div
        className={`p-3 border-t space-y-1.5 ${isFernandaZampri
          ? 'border-white/10 bg-black/40'
          : 'border-dashed border-[#A4B05B]/30 bg-[#1D2E14]/55'
          }`}
      >
        <div className="px-1.5">
          <span
            className={`text-[10px] uppercase tracking-wider ${isFernandaZampri ? 'font-bold text-[#F59B0A]' : 'font-typewriter text-[#BCC97D]'
              }`}
          >
            {isAdmin
              ? 'Modo Direção (Admin)'
              : isCollaborator
                ? `Copywriter · ${collaboratorName || 'Equipe'}`
                : 'Área do Cliente'}
          </span>
          <p className="text-[11.5px] text-[#E6EBD9] truncate mt-0.5" title={userEmail}>
            {userEmail}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              onOpenPasswordModal();
              onCloseMobile();
            }}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-[#E6EBD9] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <KeyRound
              className={`w-3.5 h-3.5 ${isFernandaZampri ? 'text-[#F59B0A]' : 'text-[#BCC97D]'}`}
            />
            Senha
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-[#E6EBD9] transition-colors cursor-pointer ${isFernandaZampri
              ? 'hover:bg-[#F5400A]/25 hover:text-[#F59B0A]'
              : 'hover:bg-red-500/20 hover:text-red-200'
              }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30 w-[268px]">
        {sidebarContent}
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
