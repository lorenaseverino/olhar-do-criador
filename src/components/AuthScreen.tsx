import React, { useState } from 'react';
import { Lock, Mail, KeyRound, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { MonsteraPenIcon, EditorialAsterisk } from './BrandMarks';

interface AuthScreenProps {
  onAuthenticated: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'first-access'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    const normalizedEmail = email.trim().toLowerCase();

    try {
      if (mode === 'login') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (signInError) {
          throw new Error(
            signInError.message.includes('Invalid login credentials')
              ? 'E-mail ou senha incorretos. Confira os dados enviados pela Lorena.'
              : signInError.message
          );
        }
        onAuthenticated();
      } else {
        if (!inviteCode.trim()) {
          throw new Error('Informe o código de convite enviado pela Lorena.');
        }
        if (password.length < 6) {
          throw new Error('Escolha uma senha com pelo menos 6 caracteres.');
        }

        // 1. Try signing up; if already signed up, try signing in
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
        });

        if (signUpError) {
          if (signUpError.message.toLowerCase().includes('already registered')) {
            const { error: signInErr } = await supabase.auth.signInWithPassword({
              email: normalizedEmail,
              password,
            });
            if (signInErr) {
              throw new Error(
                'Este e-mail já tem conta. Tente entrar na aba "Já tenho acesso" com sua senha.'
              );
            }
          } else {
            throw new Error(signUpError.message);
          }
        } else if (!signUpData.session) {
          // If email confirmation is enabled on project
          setInfo(
            'Conta criada! Confira seu e-mail para confirmar e depois faça login com o seu código.'
          );
          setLoading(false);
          return;
        }

        // 2. Claim client workspace with invite code
        const { error: rpcError } = await supabase.rpc('claim_client_invite', {
          p_invite_code: inviteCode.trim(),
        });

        if (rpcError) {
          await supabase.auth.signOut();
          throw new Error(rpcError.message);
        }

        onAuthenticated();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao acessar a plataforma.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl grid md:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-[#D4D9C8] bg-white">
        {/* Left editorial brand panel */}
        <div className="md:col-span-5 bg-forest-grid text-[#F4F3EE] p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5F04A]/15 border border-[#C5F04A]/35 text-[#C5F04A] text-[11px] font-poppins font-medium tracking-widest uppercase mb-8">
              <EditorialAsterisk className="w-3 h-3" />
              Portal Exclusivo
            </div>

            <div className="flex items-center gap-3.5 mb-5">
              <MonsteraPenIcon className="w-11 h-12 text-[#A4B05B] shrink-0" />
              <div>
                <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight leading-none text-white">
                  Olhar do Criador
                </h1>
                <p className="font-poppins text-[10px] tracking-[0.26em] uppercase text-[#A4B05B] mt-2">
                  Por Lorena Severino
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#DDE4D2] mt-6">
              Seu espaço editorial dedicado para construir a Bíblia do Conteúdo, acompanhar a
              curadoria de histórias, revisar roteiros e guardar todas as referências do projeto.
            </p>
          </div>

          <div className="relative z-10 mt-10 pt-6 border-t border-white/15 space-y-2.5">
            <div className="flex items-center gap-2.5 text-xs text-[#DDE4D2]">
              <CheckCircle2 className="w-4 h-4 text-[#C5F04A] shrink-0" />
              <span>Salvamento automático em tempo real na nuvem</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#DDE4D2]">
              <CheckCircle2 className="w-4 h-4 text-[#C5F04A] shrink-0" />
              <span>Espaço privado, protegido e acessível de qualquer lugar</span>
            </div>
            <p className="font-hand text-xl text-[#C5F04A] pt-2">
              as pessoas param pela história — e ficam pela forma como você lê o mundo.
            </p>
          </div>
        </div>

        {/* Right login form */}
        <div className="md:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-[#FAF9F5]">
          <div className="mb-7">
            <p className="font-poppins text-[11px] tracking-[0.2em] uppercase text-[#4A6D38] font-semibold">
              Acesso à área do cliente
            </p>
            <h2 className="font-editorial text-3xl text-[#141A10] mt-1.5">
              {mode === 'login' ? 'Entre no seu espaço' : 'Ative seu primeiro acesso'}
            </h2>
          </div>

          <div className="flex gap-1 p-1 rounded-xl bg-[#EAECE2] mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#263D1A] shadow-sm font-semibold'
                  : 'text-[#505B49] hover:text-[#141A10]'
              }`}
            >
              Já tenho acesso
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('first-access');
                setError(null);
              }}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                mode === 'first-access'
                  ? 'bg-white text-[#263D1A] shadow-sm font-semibold'
                  : 'text-[#505B49] hover:text-[#141A10]'
              }`}
            >
              Primeiro acesso (convite)
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#505B49] mb-1.5">
                E-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#799349] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-[#D4D9C8] text-sm text-[#141A10] placeholder:text-[#8E9887] focus:outline-none focus:ring-2 focus:ring-[#4A6D38]/30 focus:border-[#4A6D38]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#505B49] mb-1.5">
                {mode === 'login' ? 'Senha' : 'Crie sua senha'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#799349] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-[#D4D9C8] text-sm text-[#141A10] placeholder:text-[#8E9887] focus:outline-none focus:ring-2 focus:ring-[#4A6D38]/30 focus:border-[#4A6D38]"
                />
              </div>
            </div>

            {mode === 'first-access' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#505B49] mb-1.5">
                  Código de convite
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#799349] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                    placeholder="EX: ZAMPRI-4821"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-[#D4D9C8] text-sm font-mono uppercase text-[#141A10] placeholder:text-[#8E9887] focus:outline-none focus:ring-2 focus:ring-[#4A6D38]/30 focus:border-[#4A6D38]"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
                {error}
              </div>
            )}

            {info && (
              <div className="p-3.5 rounded-xl bg-[#EAECE2] border border-[#A4B05B] text-xs text-[#263D1A] leading-relaxed">
                {info}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-5 rounded-xl bg-[#263D1A] hover:bg-[#1E3114] disabled:opacity-60 text-white font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer"
            >
              {loading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-[#C5F04A]" />
                  Conectando...
                </>
              ) : (
                <>
                  {mode === 'login' ? 'Entrar no Olhar do Criador' : 'Ativar meu espaço'}
                  <ArrowRight className="w-4 h-4 text-[#C5F04A]" />
                </>
              )}
            </button>
          </form>

          <p className="text-[11px] text-[#7A8473] mt-6 text-center">
            Dúvidas com seu acesso? Fale direto com a Lorena no WhatsApp.
          </p>
        </div>
      </div>
    </div>
  );
};
