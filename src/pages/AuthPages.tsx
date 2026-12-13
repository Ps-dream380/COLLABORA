import { useState, useEffect } from 'react';
import { ASSETS } from '../constants/assets';
import { useCollabora } from '../context/CollaboraContext';
import { ThemeToggle } from '../components/ThemeToggle';

export function LoginPage() {
  const { navigate, updateUser, user, t, showToast } = useCollabora();
  const [email, setEmail] = useState(user.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  useEffect(() => {
    if (user.email) setEmail(user.email);
  }, [user.email]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const fallbackName = cleanEmail ? cleanEmail.split('@')[0] : 'Arin S.';
    updateUser({
      name: user.name || fallbackName,
      email: cleanEmail || user.email || 'user@collabora.app',
      loggedIn: true,
    });
    showToast(t('Welcome Back!'));
    navigate('explore');
  };

  return (
    <main className="min-h-screen bg-surface-container-low text-on-surface flex items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-5xl rounded-xl bg-background border border-outline-variant shadow-xl p-4 md:p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Visual Panel */}
        <section className="lg:col-span-6 rounded-lg overflow-hidden bg-surface relative min-h-[420px] lg:min-h-[580px] flex flex-col justify-end">
          <img
            src={ASSETS.login3dShapes}
            alt="Playful 3D abstract shapes representing creative collaboration"
            className="absolute inset-0 w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="relative z-10 m-4 p-4 rounded-md bg-background/90 backdrop-blur border border-outline-variant flex items-center justify-between gap-3">
            <div>
              <p className="font-title text-title-md text-on-surface">{t('From Ideas to Impact.')}</p>
              <p className="text-body-sm text-on-surface-variant">
                {t('Find collaborators, ship prototypes, and grow together.')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('landing')}
              aria-label="Back to landing"
              className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 hover:opacity-90"
            >
              <span className="material-symbols-outlined text-[18px]">hub</span>
            </button>
          </div>
        </section>

        {/* Right Auth Form Panel */}
        <section className="lg:col-span-6 px-4 sm:px-8 py-6 md:py-10 flex flex-col justify-between gap-8">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <span className="w-7 h-7 rounded-sm bg-on-surface text-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">hub</span>
              </span>
              <span className="font-display text-title-md text-on-surface tracking-tight">COLLABORA</span>
            </button>
            <div className="flex items-center gap-2">
              <ThemeToggle variant="light" />
              <LanguagePillLight />
            </div>
          </div>

          <div className="w-full max-w-sm mx-auto flex flex-col gap-6">
            <div className="text-center flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-on-surface">{t('Welcome Back!')}</h1>
              <p className="text-body-sm text-on-surface-variant">
                {t('Enter your details below to open your workspace')}
              </p>
            </div>

            <form onSubmit={handleLogin} className="flex flex-col gap-5">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">{t('Email')}</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-0 focus:outline-none rounded-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">{t('Password')}</span>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('Enter your password')}
                    className="w-full bg-transparent border-0 border-b border-outline-variant pl-0 pr-9 py-2 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-0 focus:outline-none rounded-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-0 p-1 text-on-surface-variant hover:text-on-surface rounded-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>

              <div className="flex items-center justify-between gap-2 text-body-sm">
                <label className="inline-flex items-center gap-2 text-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded-sm border-outline text-primary focus:ring-primary"
                  />
                  <span className="font-label text-label-md text-on-surface">{t('Remember me')}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setForgotOpen(true);
                  }}
                  className="font-label text-label-md text-on-surface-variant hover:text-primary"
                >
                  {t('Forgot password?')}
                </button>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-on-surface text-surface font-label text-label-lg hover:opacity-90 active:scale-95 transition-all"
                >
                  {t('Log in')}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateUser({
                      name: user.name || 'Arin S.',
                      email: user.email || 'arin@university.edu',
                      loggedIn: true,
                    });
                    navigate('explore');
                  }}
                  className="w-full py-3 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container flex items-center justify-center gap-2.5 transition-colors"
                >
                  <GoogleGlyph />
                  <span>{t('Log in with Google')}</span>
                </button>
              </div>
            </form>
          </div>

          <p className="text-center text-body-sm text-on-surface-variant">
            {t("Don't have an account?")}
            <button
              type="button"
              onClick={() => navigate('signup')}
              className="font-label text-label-md text-on-surface hover:text-primary ml-1"
            >
              {t('Sign Up')}
            </button>
          </p>
        </section>
      </div>

      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-surface rounded-2xl border border-outline-variant max-w-sm w-full p-6 shadow-xl flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-on-surface">{t('Forgot password?')}</h2>
            <p className="text-body-sm text-on-surface-variant">
              Enter your account email and we will prepare a reset link.
            </p>
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@university.edu"
              className="w-full px-3.5 py-2.5 rounded-lg bg-background border border-outline-variant text-body-md text-on-surface"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="px-4 py-2 rounded-full border border-outline-variant font-label text-label-md"
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setForgotOpen(false);
                  showToast('Password reset link sent!');
                }}
                className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md"
              >
                Send Link
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export function SignUpPage() {
  const { navigate, updateUser, t, showToast } = useCollabora();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [discipline, setDiscipline] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) return;
    updateUser({
      name: name.trim() || 'Arin S.',
      email: email.trim() || 'arin@university.edu',
      discipline: discipline || 'UI/UX Design',
      loggedIn: true,
    });
    showToast(t('Create Account'));
    navigate('explore');
  };

  return (
    <main className="min-h-screen bg-surface-container-low text-on-surface flex items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-5xl rounded-xl bg-background border border-outline-variant shadow-xl p-4 md:p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Visual Panel */}
        <section className="lg:col-span-6 rounded-lg overflow-hidden bg-surface relative min-h-[420px] lg:min-h-[600px] flex flex-col justify-end">
          <img
            src={ASSETS.login3dShapes}
            alt="Playful 3D abstract shapes representing creative collaboration"
            className="absolute inset-0 w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="relative z-10 m-4 p-4 rounded-md bg-background/90 backdrop-blur border border-outline-variant flex items-center justify-between gap-3">
            <div>
              <p className="font-title text-title-md text-on-surface">{t('From Ideas to Impact.')}</p>
              <p className="text-body-sm text-on-surface-variant">
                {t('Create your profile, join a team, and start building.')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('landing')}
              aria-label="Back to landing"
              className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 hover:opacity-90"
            >
              <span className="material-symbols-outlined text-[18px]">hub</span>
            </button>
          </div>
        </section>

        {/* Right Sign Up Form Panel */}
        <section className="lg:col-span-6 px-4 sm:px-8 py-6 md:py-8 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <span className="w-7 h-7 rounded-sm bg-on-surface text-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">hub</span>
              </span>
              <span className="font-display text-title-md text-on-surface tracking-tight">COLLABORA</span>
            </button>
            <div className="flex items-center gap-2">
              <ThemeToggle variant="light" />
              <LanguagePillLight />
            </div>
          </div>

          <div className="w-full max-w-sm mx-auto flex flex-col gap-5">
            <div className="text-center flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-on-surface">{t('Create Account')}</h1>
              <p className="text-body-sm text-on-surface-variant">
                {t('Start collaborating across disciplines')}
              </p>
            </div>

            <form onSubmit={handleSignUp} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">{t('Full Name')}</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Arin S."
                  className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-0 focus:outline-none rounded-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">{t('Email')}</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-0 focus:outline-none rounded-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">
                  {t('Primary Discipline')}
                </span>
                <select
                  required
                  value={discipline}
                  onChange={(e) => setDiscipline(e.target.value)}
                  className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-body-md text-on-surface focus:border-primary focus:ring-0 focus:outline-none rounded-none"
                >
                  <option value="" disabled>
                    {t('Select your discipline')}
                  </option>
                  <option value="UI/UX Design">{t('UI/UX Design')}</option>
                  <option value="Frontend Engineering">{t('Frontend Engineering')}</option>
                  <option value="Backend & AI">{t('Backend & AI')}</option>
                  <option value="Product & Strategy">{t('Product & Strategy')}</option>
                  <option value="Sound & Media">{t('Sound & Media')}</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">{t('Password')}</span>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password (min. 8 chars)"
                    className="w-full bg-transparent border-0 border-b border-outline-variant pl-0 pr-9 py-2 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-0 focus:outline-none rounded-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-0 p-1 text-on-surface-variant hover:text-on-surface rounded-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>

              <label className="inline-flex items-start gap-2.5 pt-1 text-body-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded-sm border-outline text-primary focus:ring-primary"
                />
                <span className="font-label text-label-md text-on-surface-variant">
                  {t("I agree to COLLABORA's Terms & Community Guidelines")}
                </span>
              </label>

              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-on-surface text-surface font-label text-label-lg hover:opacity-90 active:scale-95 transition-all"
                >
                  {t('Sign Up')}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateUser({
                      name: name.trim() || 'Arin S.',
                      email: email.trim() || 'arin@university.edu',
                      discipline: discipline || 'UI/UX Design',
                      loggedIn: true,
                    });
                    navigate('explore');
                  }}
                  className="w-full py-3 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container flex items-center justify-center gap-2.5 transition-colors"
                >
                  <GoogleGlyph />
                  <span>{t('Sign up with Google')}</span>
                </button>
              </div>
            </form>
          </div>

          <p className="text-center text-body-sm text-on-surface-variant">
            {t('Already have an account?')}
            <button
              type="button"
              onClick={() => navigate('login')}
              className="font-label text-label-md text-on-surface hover:text-primary ml-1"
            >
              {t('Log in')}
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}

function LanguagePillLight() {
  const { lang, setLang } = useCollabora();
  return (
    <div
      className="inline-flex items-center rounded-full bg-surface-container-low p-0.5 border border-outline-variant shrink-0"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={
          lang === 'en'
            ? 'px-2.5 py-0.5 rounded-full text-[11px] font-label bg-on-surface text-surface transition-colors'
            : 'px-2.5 py-0.5 rounded-full text-[11px] font-label text-on-surface-variant hover:text-on-surface transition-colors'
        }
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('th')}
        className={
          lang === 'th'
            ? 'px-2.5 py-0.5 rounded-full text-[11px] font-label bg-on-surface text-surface transition-colors'
            : 'px-2.5 py-0.5 rounded-full text-[11px] font-label text-on-surface-variant hover:text-on-surface transition-colors'
        }
      >
        ไทย
      </button>
    </div>
  );
}

function GoogleGlyph() {
  return (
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
  );
}
