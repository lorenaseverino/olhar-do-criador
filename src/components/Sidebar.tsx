import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Bell,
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
} from 'lucide-react';
import type { Client, NavSection } from '../types';
import { MonsteraPenIcon } from './BrandMarks';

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
    unreadNotifications: number;
    projectDocs: number;
    answeredKickoff: number;
    totalKickoff: number;
    curations: number;
    scripts: number;
    scriptsToApprove: number;
    scriptsToRecord: number;
    carousels: number;
    carouselsToApprove: number;
    youtube: number;
    youtubeToApprove: number;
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

  const totalRoteirosToApprove =
    counts.scriptsToApprove + counts.carouselsToApprove + counts.youtubeToApprove;

  const isRoteirosActive =
    isDiandra &&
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

  const navItems: SidebarNavItem[] = isDiandra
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
          id: 'scripts',
          label: 'Roteiros',
          icon: <FileText className="w-4 h-4" />,
          badge: totalRoteirosToApprove > 0 ? String(totalRoteirosToApprove) : undefined,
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
        {
          id: 'notifications',
          label: 'Notificações',
          icon: <Bell className="w-4 h-4" />,
          badge: counts.unreadNotifications > 0 ? String(counts.unreadNotifications) : undefined,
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

  const archiveItems: SidebarNavItem[] = isDiandra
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
    <aside className="h-full w-64 bg-forest-grid text-[#FAF6EC] flex flex-col border-r border-[#3B572B] shadow-2xl select-none">
      {/* Brand header */}
      <div className="px-5 pt-6 pb-5 border-b border-white/12 flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <MonsteraPenIcon className="w-8 h-9 text-[#A4B05B] shrink-0" />
          <div>
            <div className="font-editorial text-[20px] font-medium tracking-tight leading-tight text-white">
              Olhar do Criador
            </div>
            <div className="font-poppins text-[8.5px] tracking-[0.22em] uppercase text-[#A4B05B] mt-0.5">
              Por Lorena Severino
            </div>
          </div>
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
      <div className="px-4 py-4 border-b border-dashed border-[#A4B05B]/25">
        {isAdmin ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#C5D18C] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D2DF98]" />
                Cliente ativo
              </span>
              <button
                type="button"
                onClick={() => {
                  onOpenNewClientModal();
                  onCloseMobile();
                }}
                className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#FAF6EC] hover:text-[#D2DF98] underline underline-offset-2 cursor-pointer"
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
                className="w-full appearance-none bg-[#1F3115]/90 border border-[#617D47] rounded-xl px-3 py-2 pr-8 text-xs font-medium text-[#FAF6EC] focus:outline-none focus:border-[#BCC97D] cursor-pointer"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#1F3115] text-[#FAF6EC]">
                    {c.name} · {c.project_name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#BCC97D] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectSection('lorena_hq');
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                activeSection === 'lorena_hq'
                  ? 'bg-[#C5F04A] text-[#1A2C12] border-[#C5F04A] shadow-sm'
                  : 'bg-[#1A2C12]/70 text-[#E6EBD9] border-[#506B39] hover:bg-[#2E4920] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <MonsteraPenIcon
                  className={`w-4 h-4 shrink-0 ${
                    activeSection === 'lorena_hq' ? 'text-[#1A2C12]' : 'text-[#C5F04A]'
                  }`}
                />
                <span className="truncate">Meu QG · Lorena</span>
              </span>
              <Lock
                className={`w-3 h-3 shrink-0 ${
                  activeSection === 'lorena_hq' ? 'text-[#1A2C12]/70' : 'text-[#A4B05B]'
                }`}
                aria-label="Só você vê"
              />
            </button>
          </div>
        ) : selectedClient ? (
          <div className="px-1.5">
            <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#BCC97D]">
              O seu oásis criativo
            </p>
            <p className="font-editorial text-lg text-[#FAF6EC] leading-snug mt-0.5">
              {selectedClient.project_name}
            </p>
            <p className="text-xs text-[#CFD8BD] mt-0.5">
              {selectedClient.name} {selectedClient.handle && `· ${selectedClient.handle}`}
            </p>
          </div>
        ) : null}
      </div>

      {/* Main Left Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.id === 'scripts' && isDiandra ? isRoteirosActive : activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13.5px] font-medium text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5F04A]/70 ${
                isActive
                  ? 'bg-[#C5F04A] text-[#1A2C12] shadow-sm font-semibold'
                  : 'text-[#E3E9DA] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0 text-left">
                <span className={`shrink-0 ${isActive ? 'text-[#1A2C12]' : 'text-[#A4B05B]'}`}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              {(item.badge || item.privateOnly) && (
                <span className="inline-flex items-center gap-1 shrink-0">
                  {item.privateOnly && (
                    <Lock
                      className={`w-3 h-3 ${isActive ? 'text-[#1A2C12]/70' : 'text-[#A4B05B]'}`}
                      aria-label="Só você vê"
                    />
                  )}
                  {item.badge && (
                    <span
                      className={`text-[10.5px] px-2 py-0.5 rounded-full font-poppins ${
                        isActive
                          ? 'bg-[#1A2C12]/15 text-[#1A2C12] font-semibold'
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
          <div className="pt-3 mt-3 border-t border-dashed border-[#A4B05B]/25 space-y-1">
            <p className="px-3 pb-1 font-typewriter text-[9.5px] uppercase tracking-widest text-[#A4B05B]/80">
              Arquivo
            </p>
            {archiveItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5F04A]/70 ${
                    isActive
                      ? 'bg-[#C5F04A] text-[#1A2C12] shadow-sm font-semibold'
                      : 'text-[#CFD8C4] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0 text-left">
                    <span className={`shrink-0 ${isActive ? 'text-[#1A2C12]' : 'text-[#A4B05B]'}`}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`text-[10.5px] px-2 py-0.5 rounded-full font-poppins ${
                        isActive
                          ? 'bg-[#1A2C12]/15 text-[#1A2C12] font-semibold'
                          : 'bg-white/10 text-[#C9D4BD]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </nav>

      {/* Footer / User controls */}
      <div className="p-3.5 border-t border-dashed border-[#A4B05B]/30 bg-[#1D2E14]/55 space-y-2">
        <div className="px-1.5">
          <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#BCC97D]">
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
            <KeyRound className="w-3.5 h-3.5 text-[#BCC97D]" />
            Senha
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-[#E6EBD9] hover:bg-red-500/20 hover:text-red-200 transition-colors cursor-pointer"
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
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30 w-64">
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
