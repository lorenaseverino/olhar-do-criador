import React, { useState } from 'react';
import { X, Check, UserPlus, KeyRound } from 'lucide-react';
import type { Client } from '../types';
import { supabase } from '../lib/supabase';
import {
  DEFAULT_KICKOFF_INTRO,
  DEFAULT_KICKOFF_QUESTIONS,
} from '../data/defaultKickoffTemplate';

interface NewClientModalProps {
  onClose: () => void;
  onCreated: (client: Client) => void;
}

const makeSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') +
  '-' +
  Math.floor(100 + Math.random() * 900);

const makeInviteCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `OLHAR-${suffix}`;
};

export const NewClientModal: React.FC<NewClientModalProps> = ({ onClose, onCreated }) => {
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [projectName, setProjectName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [email, setEmail] = useState('');
  const [includeTemplate, setIncludeTemplate] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const inviteCode = makeInviteCode();
      const { data: created, error: insertErr } = await supabase
        .from('clients')
        .insert({
          slug: makeSlug(name),
          name: name.trim(),
          handle: handle.trim(),
          project_name: projectName.trim(),
          subtitle: subtitle.trim(),
          client_email: email.trim().toLowerCase(),
          invite_code: inviteCode,
          welcome_note: `Bem-vindo(a) ao **Olhar do Criador**!\n\nEste é o espaço dedicado ao projeto **${projectName.trim()}**. Aqui ficam o seu Kickoff, a Curadoria de histórias, os Roteiros e todas as Referências do projeto.`,
          kickoff_intro_json: DEFAULT_KICKOFF_INTRO,
          status: 'ativo',
        })
        .select()
        .single();

      if (insertErr || !created) {
        throw new Error(insertErr?.message || 'Não foi possível criar o cliente.');
      }

      const client = created as Client;

      if (includeTemplate) {
        const rows = DEFAULT_KICKOFF_QUESTIONS.map((q) => ({
          ...q,
          client_id: client.id,
        }));
        await supabase.from('kickoff_questions').insert(rows);
      }

      onCreated(client);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar cliente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-3xl bg-white border border-[#D4D9C8] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#EAECE2] text-[#263D1A]">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl text-[#141A10]">Novo Cliente</h2>
              <p className="text-xs text-[#505B49]">Cria o espaço isolado + código de primeiro acesso</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#505B49] hover:bg-[#EAECE2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#505B49] mb-1">Nome do cliente *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Marina Silva"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#505B49] mb-1">@ Instagram</label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@marinasilva"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">Nome do projeto *</label>
            <input
              type="text"
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Ex: Direção Criativa 2027"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">Subtítulo / Período</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Ex: Janeiro — Março 2027"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">E-mail de acesso do cliente *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="cliente@email.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
            />
          </div>

          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FAF9F5] border border-[#DCE1D2] cursor-pointer">
            <input
              type="checkbox"
              checked={includeTemplate}
              onChange={(e) => setIncludeTemplate(e.target.checked)}
              className="mt-0.5 accent-[#263D1A]"
            />
            <span className="text-xs text-[#313B2B] leading-relaxed">
              Já preencher com o <strong>modelo base de Kickoff Zampri (23 perguntas)</strong> — você
              pode editar ou adicionar perguntas específicas depois.
            </span>
          </label>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs text-[#505B49] hover:bg-[#EAECE2] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#263D1A] text-white text-xs font-semibold hover:bg-[#1A2C12] cursor-pointer"
            >
              <Check className="w-4 h-4 text-[#C5F04A]" />
              {saving ? 'Criando espaço...' : 'Criar cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ChangePasswordModalProps {
  onClose: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ onClose }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 6) {
      setError('Use pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirm) {
      setError('As senhas não coincidem.');
      return;
    }
    setSaving(true);
    const { error: err } = await supabase.auth.updateUser({ password: newPassword });
    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    setDone(true);
    setTimeout(onClose, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#D4D9C8] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#EAECE2] text-[#263D1A]">
              <KeyRound className="w-5 h-5" />
            </div>
            <h2 className="font-editorial text-2xl text-[#141A10]">Alterar senha</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#505B49] hover:bg-[#EAECE2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {done ? (
          <div className="p-4 rounded-xl bg-[#EAECE2] text-sm text-[#263D1A] font-medium flex items-center gap-2">
            <Check className="w-4 h-4 text-[#4A6D38]" />
            Senha atualizada com sucesso!
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#505B49] mb-1">Nova senha</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#505B49] mb-1">Confirmar nova senha</label>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
              />
            </div>
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                {error}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs text-[#505B49] hover:bg-[#EAECE2] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-[#263D1A] text-white text-xs font-semibold hover:bg-[#1A2C12] cursor-pointer"
              >
                {saving ? 'Atualizando...' : 'Salvar nova senha'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
