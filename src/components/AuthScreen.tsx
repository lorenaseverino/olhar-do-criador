import React, { useMemo, useState } from 'react';
import { Lock, Mail, KeyRound, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { MonsteraPenIcon, ZampriMark } from './BrandMarks';
import { LaceCard } from './StationeryUI';
import asteriscoSvg from '../assets/brand/asterisco.svg';
import zampriCyborgProfile from '../assets/zampri/zampri-cyborg-profile.jpg';
import zampriCyborgStanding from '../assets/zampri/zampri-cyborg.png';

interface AuthScreenProps {
  onAuthenticated: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const isZampriBrand = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return (
      params.get('brand')?.toLowerCase() === 'zampri' ||
      params.get('client')?.toLowerCase() === 'fernanda-lima'
    );
  }, []);

  const initialInvite = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('invite')?.trim().toUpperCase() || '';
  }, []);

  const [mode, setMode] = useState<'login' | 'first-access'>(
    initialInvite ? 'first-access' : 'login'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState(initialInvite);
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
              ? isZampriBrand
                ? 'E-mail ou senha incorretos. Confira os dados enviados pela equipe Zampri.'
                : 'E-mail ou senha incorretos. Confira os dados enviados pela Lorena.'
              : signInError.message
          );
        }
        onAuthenticated();
      } else {
        if (!inviteCode.trim()) {
          throw new Error(
            isZampriBrand
              ? 'Informe o código de convite enviado pela equipe Zampri.'
              : 'Informe o código de convite enviado pela Lorena.'
          );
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

  if (isZampriBrand) {
    return (
      <div
        data-theme="zampri"
        className="relative min-h-screen bg-zampri-auth flex items-center justify-center p-4 sm:p-8 overflow-hidden"
      >
        {/* Prominent standing cyborg on right side of login viewport */}
        <img
          src={zampriCyborgStanding}
          alt=""
          aria-hidden="true"
          className="hidden xl:block fixed right-6 bottom-0 h-[82vh] max-h-[700px] w-auto object-contain pointer-events-none select-none drop-shadow-[0_18px_40px_rgba(0,1,20,0.45)]"
        />

        <div className="relative z-10 w-full max-w-[780px] my-6 rounded-3xl overflow-hidden border border-white/25 shadow-[0_24px_80px_rgba(0,1,20,0.42)] grid md:grid-cols-12">
          {/* Left Zampri dark brand column with iconic cyborg silhouette */}
          <div
            className="md:col-span-6 relative bg-[#000114] text-white p-7 sm:p-8 flex flex-col justify-between gap-7 border-b md:border-b-0 md:border-r border-white/10 overflow-hidden"
            style={{
              backgroundImage: `linear-gradient(155deg, rgba(0, 1, 20, 0.92) 0%, rgba(0, 1, 20, 0.72) 55%, rgba(245, 64, 10, 0.35) 100%), url(${zampriCyborgProfile})`,
              backgroundSize: 'cover',
              backgroundPosition: 'right center',
            }}
          >
            <div className="relative z-10 space-y-5">
              <div className="flex items-center gap-3">
                <ZampriMark className="w-10 h-10 shrink-0" gradient={false} />
                <div>
                  <span className="block text-[26px] font-extrabold tracking-tight leading-none text-white lowercase">
                    zampri
                  </span>
                  <span className="block text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#F59B0A] mt-1">
                    Estratégia · Tráfego · Posicionamento
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-semibold text-[#F59B0A]">
                  Olhar do Criador · Edição Zampri
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight leading-tight text-white">
                  Portal da operação Fernanda Lima
                </h1>
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#E4E4E7]">
                  Posicionamento, estratégia, comercial, anúncios e financeiro em um só lugar.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-2.5 text-xs text-[#F4F4F5]">
                  <CheckCircle2 className="w-4 h-4 text-[#F59B0A] shrink-0" />
                  <span>Espaço privado com salvamento na nuvem</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-[#F4F4F5]">
                  <CheckCircle2 className="w-4 h-4 text-[#F59B0A] shrink-0" />
                  <span>Painel conjunto entre criadora e sócios</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-white/15 flex items-center justify-between text-[11px] text-[#D4D4D8]">
              <span>@fernandalimapediatria</span>
              <span className="text-[#F59B0A] font-semibold">Ciclo 2026 / 2027</span>
            </div>
          </div>

          {/* Right light high-contrast login column */}
          <div className="md:col-span-6 bg-[#FFFFFF] p-7 sm:p-8 flex flex-col justify-center">
            <div className="flex p-1 rounded-xl bg-[#F4F4F6] mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setInfo(null);
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#000114] text-white shadow-xs'
                    : 'text-[#646464] hover:text-[#000114]'
                }`}
              >
                Já tenho acesso
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('first-access');
                  setError(null);
                  setInfo(null);
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  mode === 'first-access'
                    ? 'bg-[#000114] text-white shadow-xs'
                    : 'text-[#646464] hover:text-[#000114]'
                }`}
              >
                Primeiro acesso
              </button>
            </div>

            <h2 className="text-xl font-extrabold tracking-tight text-[#000114] mb-4">
              {mode === 'login' ? 'Entre no portal zampri' : 'Ative seu código de convite'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="zampri-auth-email"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#646464] mb-1"
                >
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#F5400A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="zampri-auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#E4E4E7] text-sm text-[#000114] placeholder:text-[#A4A4A4] focus:outline-none focus:ring-2 focus:ring-[#F5400A]/25 focus:border-[#F5400A]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="zampri-auth-password"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#646464] mb-1"
                >
                  {mode === 'login' ? 'Senha' : 'Crie sua senha'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#F5400A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="zampri-auth-password"
                    name="password"
                    type="password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#E4E4E7] text-sm text-[#000114] placeholder:text-[#A4A4A4] focus:outline-none focus:ring-2 focus:ring-[#F5400A]/25 focus:border-[#F5400A]"
                  />
                </div>
              </div>

              {mode === 'first-access' && (
                <div>
                  <label
                    htmlFor="zampri-auth-invite"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#646464] mb-1"
                  >
                    Código de convite
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#F5400A] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="zampri-auth-invite"
                      name="inviteCode"
                      type="text"
                      required
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      placeholder="ZAMPRI-XXXXXX"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#E4E4E7] text-sm font-mono uppercase text-[#000114] placeholder:text-[#A4A4A4] focus:outline-none focus:ring-2 focus:ring-[#F5400A]/25 focus:border-[#F5400A]"
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-[#FFF4E8] border border-[#F59B0A] text-xs text-[#7C2D12]">
                  {error}
                </div>
              )}

              {info && (
                <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#F59B0A] text-xs text-[#78350F]">
                  {info}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-1 py-3 px-4 rounded-xl bg-[#F5400A] hover:bg-[#D63606] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                {loading ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-[#F59B0A]" />
                    Conectando...
                  </>
                ) : (
                  <>
                    {mode === 'login' ? 'Entrar no portal' : 'Ativar meu acesso'}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-meadow-canvas flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[780px] my-6">
        <LaceCard accent="wax" className="p-5 sm:p-8">
          {/* Typewriter hairline header inspired by stationery moodboard */}
          <div className="flex items-center justify-end border-b border-[#D8CEB9] pb-2.5 mb-6 text-[11px] font-typewriter text-[#5B6750]">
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
                  <span>Um espaço gamificado para sairmos um pouco do Docs!</span>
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
              <div className="flex p-1 rounded-xl bg-[#EAECE2] border border-[#D4CBB6]/70 mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setInfo(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                      : 'text-[#55614A] hover:text-[#263D1A]'
                  }`}
                >
                  Já tenho acesso
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('first-access');
                    setError(null);
                    setInfo(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'first-access'
                      ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                      : 'text-[#55614A] hover:text-[#263D1A]'
                  }`}
                >
                  Primeiro acesso
                </button>
              </div>

              <h2 className="font-editorial text-2xl text-[#263D1A] mb-4">
                {mode === 'login' ? 'Entre no seu espaço' : 'Ative seu código de convite'}
              </h2>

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

                {mode === 'first-access' && (
                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setError(null);
                      }}
                      className="text-[11px] text-[#55614A] hover:text-[#263D1A] underline underline-offset-2 cursor-pointer"
                    >
                      Voltar para entrar com e-mail e senha
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </LaceCard>
      </div>
    </div>
  );
};
