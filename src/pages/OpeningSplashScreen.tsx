import { useCollabora } from '../context/CollaboraContext';
import { LangSwitcher } from '../components/LangSwitcher';
import { ThemeToggle } from '../components/ThemeToggle';

export function OpeningSplashScreen() {
  const { lang, navigate } = useCollabora();

  const copy =
    lang === 'th'
      ? {
          verb: 'กำลังเปิด',
          subtitle: 'โปรเจกต์และบริบท AI ของคุณพร้อมทำงานต่อเนื่องตลอดเวลา',
          boot: 'กำลังเตรียมพื้นที่ทำงาน...',
          enterLanding: 'เข้าสู่หน้าหลัก',
          enterLogin: 'เข้าสู่ระบบ',
        }
      : {
          verb: 'Preparing',
          subtitle: 'Your projects and AI context keep syncing seamlessly.',
          boot: 'Initializing workspace...',
          enterLanding: 'Open Landing',
          enterLogin: 'Sign In',
        };

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-hidden bg-background text-on-surface">
      <header className="relative z-10 max-w-[1440px] w-full mx-auto px-6 md:px-10 h-20 flex items-center justify-end gap-2.5">
        <ThemeToggle variant="light" />
        <LangSwitcher variant="light" />
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-6 pb-12">
        <div className="max-w-md w-full flex flex-col items-center text-center gap-5">
          {/* Minimal Orbital Dots Cluster */}
          <div className="relative w-24 h-20 flex items-center justify-center" aria-hidden="true">
            <span className="w-5 h-5 rounded-full bg-on-surface shadow-sm" />
            <span className="dot-float-a absolute top-3 left-6 w-2.5 h-2.5 rounded-full bg-on-surface/80" />
            <span className="dot-float-b absolute bottom-4 right-5 w-3 h-3 rounded-full bg-primary" />
            <span className="dot-float-a absolute top-5 right-7 w-1.5 h-1.5 rounded-full bg-on-surface/50" />
            <span className="dot-float-b absolute bottom-5 left-8 w-2 h-2 rounded-full bg-secondary" />
          </div>

          {/* Two-Tone Headline */}
          <div className="flex flex-col items-center gap-1.5">
            <h1 className="font-display text-headline-md text-on-surface tracking-tight">
              <span>{copy.verb}</span>{' '}
              <span className="text-on-surface-variant font-normal">COLLABORA</span>
            </h1>
            <p className="text-body-md text-on-surface-variant">{copy.subtitle}</p>
          </div>

          {/* Sleek Indeterminate Sliding Pill Bar */}
          <div className="w-full max-w-xs flex flex-col items-center gap-3 pt-1">
            <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
              <div className="h-full rounded-full bg-primary splash-slider" />
            </div>
            <span className="text-body-sm text-on-surface-variant">{copy.boot}</span>
          </div>

          {/* Direct Entry Links */}
          <div className="flex items-center justify-center gap-4 pt-3">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface border border-outline-variant text-label-md font-label text-on-surface hover:border-primary transition-colors"
            >
              <span>{copy.enterLanding}</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="text-label-md font-label text-on-surface-variant hover:text-primary transition-colors"
            >
              {copy.enterLogin}
            </button>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-6 text-center text-label-sm text-on-surface-variant">
        <span>COLLABORA • From Ideas to Impact</span>
      </footer>
    </div>
  );
}
