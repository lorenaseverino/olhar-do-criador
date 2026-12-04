import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Compass,
  FileText,
  Bookmark,
  Plus,
  LogOut,
  KeyRound,
  ChevronDown,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Client, NavSection } from '../types';
import { MonsteraPenIcon } from './BrandMarks';

interface SidebarProps {
  isAdmin: boolean;
  userEmail: string;
  clients: Client[];
  selectedClient: Client | null;
  onSelectClient: (client: Client) => void;
  onOpenNewClientModal: () => void;
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  counts: {
    answeredKickoff: number;
    totalKickoff: number;
    curations: number;
    scripts: number;
    references: number;
  };
  onOpenPasswordModal: () => void;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isAdmin,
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
  const navItems: {
    id: NavSection;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: 'overview',
      label: 'Visão Geral',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'kickoff',
      label: 'Kickoff',
      icon: <ClipboardList className="w-4 h-4" />,
      badge:
        counts.totalKickoff > 0
          ? `${counts.answeredKickoff}/${counts.totalKickoff}`
          : undefined,
    },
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
    {
      id: 'references',
      label: 'Referências',
      icon: <Bookmark className="w-4 h-4" />,
      badge: counts.references > 0 ? String(counts.references) : undefined,
    },
  ];

  const sidebarContent = (
    <aside className="h-full w-72 bg-forest-grid text-[#F4F3EE] flex flex-col border-r border-[#3B572B] select-none">
      {/* Brand header */}
      <div className="px-6 pt-6 pb-5 border-b border-white/10 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <MonsteraPenIcon className="w-9 h-10 text-[#A4B05B] shrink-0" />
          <div>
            <div className="font-editorial text-xl font-medium tracking-tight leading-tight text-white">
              Olhar do Criador
            </div>
            <div className="font-poppins text-[9px] tracking-[0.24em] uppercase text-[#A4B05B] mt-0.5">
              Por Lorena Severino
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
          aria-label="Fechar menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Client context / Admin client switcher */}
      <div className="px-4 py-4 border-b border-white/10">
        {isAdmin ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="font-poppins text-[10px] uppercase tracking-[0.18em] text-[#A4B05B] font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5F04A]" />
                Cliente ativo
              </span>
              <button
                type="button"
                onClick={() => {
                  onOpenNewClientModal();
                  onCloseMobile();
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C5F04A] hover:underline cursor-pointer"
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
                className="w-full appearance-none bg-[#1B2D12] border border-[#4A6D38] rounded-xl px-3.5 py-2.5 pr-9 text-sm font-medium text-white focus:outline-none focus:border-[#C5F04A] cursor-pointer"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#1B2D12] text-white">
                    {c.name} · {c.project_name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#A4B05B] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        ) : selectedClient ? (
          <div className="px-2 py-1">
            <p className="font-poppins text-[10px] uppercase tracking-[0.18em] text-[#A4B05B]">
              Projeto em andamento
            </p>
            <p className="font-editorial text-lg text-white leading-snug mt-0.5">
              {selectedClient.project_name}
            </p>
            <p className="text-xs text-[#C7D1BC] mt-0.5">
              {selectedClient.name} {selectedClient.handle && `· ${selectedClient.handle}`}
            </p>
          </div>
        ) : null}
      </div>

      {/* Main Left Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#C5F04A] text-[#1A2C12] shadow-sm font-semibold'
                  : 'text-[#E3E9DA] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <span className={isActive ? 'text-[#1A2C12]' : 'text-[#A4B05B]'}>
                  {item.icon}
                </span>
                {item.label}
              </span>
              {item.badge && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-poppins ${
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
      </nav>

      {/* Footer / User controls */}
      <div className="p-4 border-t border-white/10 bg-[#1B2D12]/60 space-y-2">
        <div className="px-2 pb-1">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                isAdmin ? 'bg-[#C5F04A]' : 'bg-[#A4B05B]'
              }`}
            />
            <span className="text-[11px] uppercase tracking-wider font-poppins text-[#A4B05B] font-semibold">
              {isAdmin ? 'Modo Direção (Admin)' : 'Área do Cliente'}
            </span>
          </div>
          <p className="text-xs text-[#DDE4D2] truncate mt-0.5" title={userEmail}>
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
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs text-[#DDE4D2] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#A4B05B]" />
            Senha
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs text-[#DDE4D2] hover:bg-red-500/20 hover:text-red-200 transition-colors cursor-pointer"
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
      {/* Desktop fixed sidebar */}
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30 w-72">
        {sidebarContent}
      </div>

      {/* Mobile drawer */}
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
