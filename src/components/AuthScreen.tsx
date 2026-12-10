import React, { useState } from 'react';
import { Lock, Mail, KeyRound, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { MonsteraPenIcon } from './BrandMarks';
import { LaceCard } from './StationeryUI';
import asteriscoSvg from '../assets/brand/asterisco.svg';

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

        const trimmedCode = inviteCode.trim();
        window.sessionStorage.setItem('olhar_pending_invite_code', trimmedCode);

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
              window.sessionStorage.removeItem('olhar_pending_invite_code');
              throw new Error(
                'Este e-mail já tem conta. Tente entrar na aba "Já tenho acesso" com sua senha.'
              );
            }
          } else {
            window.sessionStorage.removeItem('olhar_pending_invite_code');
            throw new Error(signUpError.message);
          }
        } else if (!signUpData.session) {
          setInfo(
            'Conta criada! Confira seu e-mail para confirmar e depois faça login com o seu código.'
          );
          setLoading(false);
          return;
        }

        const { error: rpcError } = await supabase.rpc('claim_client_invite', {
          p_invite_code: trimmedCode,
        });

        if (rpcError) {
          window.sessionStorage.removeItem('olhar_pending_invite_code');
          await supabase.auth.signOut();
          throw new Error(rpcError.message);
        }

        window.sessionStorage.removeItem('olhar_pending_invite_code');
        onAuthenticated();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao acessar a plataforma.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-meadow-canvas flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[780px] my-6">
        <LaceCard accent="wax" className="p-5 sm:p-8">
          {/* Typewriter hairline header inspired by stationery moodboard */}
          <div className="flex items-center justify-between border-b border-[#D8CEB9] pb-2.5 mb-6 text-[11px] font-typewriter text-[#5B6750]">
            <span>olhar.do.criador</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#4A6D38]">
              <img src={asteriscoSvg} alt="" className="w-3.5 h-3.5" />
              O seu oásis criativo
            </span>
          </div>

          <div className="grid md:grid-cols-12 gap-7 items-center">
            {/* Left editorial identity column */}
            <div className="md:col-span-6 space-y-4 md:pr-4 md:border-r md:border-dashed md:border-[#D5CBB5]">
              <div className="flex items-center gap-3">
                <MonsteraPenIcon className="w-10 h-11 text-[#799349] shrink-0" />
                <div>
                  <h1 className="font-editorial text-3xl font-medium tracking-tight leading-none text-[#263D1A]">
                    Olhar do Criador
                  </h1>
                  <p className="font-poppins text-[10px] tracking-[0.22em] uppercase text-[#5C6D4C] mt-1.5">
                    Por Lorena Severino
                  </p>
                </div>
              </div>

              <p className="text-[13.5px] leading-relaxed text-[#394531]">
                Seu espaço editorial para acompanhar a curadoria de histórias, revisar roteiros e
                guardar todas as referências do projeto.
              </p>

              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-xs text-[#394531]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4A6D38] shrink-0" />
                  <span>Salvamento automático na nuvem</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#394531]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4A6D38] shrink-0" />
                  <span>Espaço privado, protegido e acessível de qualquer lugar</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2D9C6]">
                <p className="font-hand text-[22px] leading-snug text-[#4A6D38]">
                  As pessoas param pela história e ficam pela forma como você lê o mundo.
                </p>
              </div>
            </div>

            {/* Right compact login column */}
            <div className="md:col-span-6">
              <h2 className="font-editorial text-2xl text-[#263D1A] mb-4">
                {mode === 'login' ? 'Entre no seu espaço' : 'Ative seu primeiro acesso'}
              </h2>

              <div className="flex gap-1 p-1 rounded-xl bg-[#ECE5D4] mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[#FAF6EC] text-[#263D1A] shadow-xs font-semibold'
                      : 'text-[#55614A] hover:text-[#1E2817]'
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
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    mode === 'first-access'
                      ? 'bg-[#FAF6EC] text-[#263D1A] shadow-xs font-semibold'
                      : 'text-[#55614A] hover:text-[#1E2817]'
                  }`}
                >
                  Primeiro acesso
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="auth-email"
                    className="block font-typewriter text-[11px] uppercase tracking-wider text-[#55614A] mb-1"
                  >
                    E-mail
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#799349] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@email.com"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-[#D4CBB6] text-sm text-[#1E2817] placeholder:text-[#989F8D] focus:outline-none focus:ring-2 focus:ring-[#4A6D38]/25 focus:border-[#4A6D38]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block font-typewriter text-[11px] uppercase tracking-wider text-[#55614A] mb-1"
                  >
                    {mode === 'login' ? 'Senha' : 'Crie sua senha'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#799349] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-password"
                      name="password"
                      type="password"
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-[#D4CBB6] text-sm text-[#1E2817] placeholder:text-[#989F8D] focus:outline-none focus:ring-2 focus:ring-[#4A6D38]/25 focus:border-[#4A6D38]"
                    />
                  </div>
                </div>

                {mode === 'first-access' && (
                  <div>
                    <label
                      htmlFor="auth-invite"
                      className="block font-typewriter text-[11px] uppercase tracking-wider text-[#55614A] mb-1"
                    >
                      Código de convite
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#799349] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-invite"
                        name="inviteCode"
                        type="text"
                        required
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                        placeholder="OLHAR-XXXXXX"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/90 border border-[#D4CBB6] text-sm font-mono uppercase text-[#1E2817] focus:outline-none focus:border-[#4A6D38]"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                    {error}
                  </div>
                )}

                {info && (
                  <div className="p-3 rounded-xl bg-[#EAECE2] border border-[#A4B05B] text-xs text-[#263D1A]">
                    {info}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-1 py-3 px-4 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] disabled:opacity-60 text-[#FAF6EC] font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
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
            </div>
          </div>
        </LaceCard>
      </div>
    </div>
  );
};
