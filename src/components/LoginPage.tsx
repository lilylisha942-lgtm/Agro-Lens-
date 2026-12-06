import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, ArrowRight, Check, AlertCircle, Globe, Loader2 } from 'lucide-react';
import { AgroLensLogoMark } from './BotanicalBackdrop';
import {
  mapAuthError,
  registerWithEmail,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
} from '../services/firebase';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode } from '../types';

interface LoginPageProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
}

type AuthMode = 'signin' | 'signup' | 'reset';

export function LoginPage({ language, onLanguageChange }: LoginPageProps) {
  const t = TRANSLATIONS[language];
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const validateForm = (): string | null => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return 'Please enter a valid email address.';
    }
    if (mode === 'signup' && fullName.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (mode !== 'reset' && password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
      } else if (mode === 'signup') {
        await registerWithEmail(fullName, email, password);
      } else {
        await resetPassword(email);
        setInfoMessage(t.auth.resetSent);
      }
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfoMessage(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#FAF7F1]">
      {/* Left Cinematic Agricultural Panel */}
      <div className="relative lg:col-span-6 min-h-[300px] lg:min-h-screen flex flex-col justify-between overflow-hidden bg-[#26392E] text-[#FAF7F1]">
        <img
          src="/src/assets/images/login_crop_field_1796585520262.jpg"
          alt="Morning sunlight over lush crop rows"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#26392E]/95 via-[#34483B]/72 to-[#26392E]/65"
          aria-hidden="true"
        />

        {/* Subtle botanical line accent */}
        <svg
          className="pointer-events-none absolute -bottom-12 -right-12 w-72 h-72 text-[#F1DED1] opacity-15"
          viewBox="0 0 300 300"
          fill="none"
          aria-hidden="true"
        >
          <path d="M260 280C200 190 150 130 60 75" stroke="currentColor" strokeWidth="1.5" />
          <path d="M165 150C125 135 90 148 75 180C115 190 148 178 165 150Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M195 195C230 178 265 188 282 218C244 232 212 220 195 195Z" stroke="currentColor" strokeWidth="1.2" />
        </svg>

        {/* Brand Header */}
        <div className="relative z-10 p-6 sm:p-10 flex items-center gap-3">
          <AgroLensLogoMark className="w-9 h-9 shrink-0" />
          <div>
            <span className="font-display text-xl font-semibold tracking-tight text-[#FAF7F1]">
              {t.brandName}
            </span>
            <p className="text-xs text-[#F1DED1]/90">{t.tagline}</p>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-xl">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.14] font-semibold text-[#FAF7F1] mb-4">
            {t.auth.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#E5EBDF]/90 leading-relaxed mb-6">
            {t.auth.heroSubtitle}
          </p>
          <ul className="space-y-2.5 text-sm text-[#FAF7F1]/90">
            {t.auth.heroPoints.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#F1DED1] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 hidden lg:flex items-center gap-3 px-12 pb-8 text-xs text-[#E5EBDF]/75">
          <span>Bell Pepper &amp; Potato Leaf Diagnostics</span>
          <span aria-hidden="true">·</span>
          <span>Soil Surface Screening</span>
          <span aria-hidden="true">·</span>
          <span>4 Languages</span>
        </div>
      </div>

      {/* Right Warm Ivory Login Panel */}
      <div className="lg:col-span-6 agrolens-canvas relative flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex justify-end">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#34483B] bg-white border border-[#34483B]/15 rounded-lg px-3 py-1.5 shadow-xs">
            <Globe className="w-3.5 h-3.5 text-[#BD7052]" />
            <select
              aria-label={t.languageLabel}
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="bg-transparent text-[#26392E] focus:outline-none cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="w-full max-w-md mx-auto my-8 bg-white border border-[#34483B]/12 rounded-2xl p-7 sm:p-9 shadow-[0_18px_45px_-22px_rgba(38,57,46,0.2)]">
          <div className="mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#26392E] mb-1.5">
              {mode === 'signin'
                ? t.auth.signInHeading
                : mode === 'signup'
                  ? t.auth.signUpHeading
                  : t.auth.resetHeading}
            </h2>
            <p className="text-sm text-[#34483B]/80 leading-relaxed">
              {mode === 'signin'
                ? t.auth.signInSub
                : mode === 'signup'
                  ? t.auth.signUpSub
                  : t.auth.resetSub}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl bg-[#F1DED1]/70 border border-[#BD7052]/40 px-4 py-3 text-xs sm:text-sm text-[#26392E]"
            >
              <AlertCircle className="w-4 h-4 text-[#A85F43] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl bg-[#E5EBDF] border border-[#34483B]/25 px-4 py-3 text-xs sm:text-sm text-[#26392E]"
            >
              <Check className="w-4 h-4 text-[#34483B] shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          {mode !== 'reset' && (
            <>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full min-h-[44px] flex items-center justify-center gap-3 rounded-xl border border-[#34483B]/20 bg-[#FAF7F1] hover:bg-[#F1DED1]/45 text-[#26392E] font-medium text-sm px-4 py-2.5 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span className="whitespace-nowrap">{t.auth.googleBtn}</span>
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#34483B]/12" />
                <span className="text-xs text-[#34483B]/65">{t.auth.orDivider}</span>
                <div className="h-px flex-1 bg-[#34483B]/12" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="auth-name">
                  {t.auth.nameLabel}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ananya Gowda"
                  className="w-full min-h-[44px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 px-3.5 py-2.5 text-sm text-[#26392E] placeholder:text-[#34483B]/45 focus:outline-none focus:ring-2 focus:ring-[#BD7052]/40 focus:border-[#BD7052]"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="auth-email">
                {t.auth.emailLabel}
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="farmer@example.com"
                className="w-full min-h-[44px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 px-3.5 py-2.5 text-sm text-[#26392E] placeholder:text-[#34483B]/45 focus:outline-none focus:ring-2 focus:ring-[#BD7052]/40 focus:border-[#BD7052]"
                required
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-[#34483B]" htmlFor="auth-password">
                    {t.auth.passwordLabel}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setError(null);
                        setInfoMessage(null);
                      }}
                      className="text-xs text-[#BD7052] hover:text-[#A85F43] font-medium cursor-pointer"
                    >
                      {t.auth.forgotLink}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 pl-3.5 pr-11 py-2.5 text-sm text-[#26392E] placeholder:text-[#34483B]/45 focus:outline-none focus:ring-2 focus:ring-[#BD7052]/40 focus:border-[#BD7052]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#34483B]/70 hover:text-[#26392E] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white font-medium text-sm px-5 py-2.5 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>
                    {mode === 'signin'
                      ? t.auth.signInBtn
                      : mode === 'signup'
                        ? t.auth.signUpBtn
                        : t.auth.resetBtn}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#34483B]/10 text-center">
            {mode === 'reset' ? (
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                  setInfoMessage(null);
                }}
                className="text-xs sm:text-sm font-medium text-[#34483B] hover:text-[#BD7052] cursor-pointer"
              >
                {t.auth.backToSignIn}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                  setError(null);
                  setInfoMessage(null);
                }}
                className="text-xs sm:text-sm font-medium text-[#34483B] hover:text-[#BD7052] cursor-pointer"
              >
                {mode === 'signin' ? t.auth.switchToSignUp : t.auth.switchToSignIn}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-[#34483B]/60">
          {t.brandName} · {t.tagline}
        </p>
      </div>
    </div>
  );
}
