import { useCollabora } from '../context/CollaboraContext';

interface LangSwitcherProps {
  variant?: 'dark' | 'light' | 'pill';
}

export function LangSwitcher({ variant = 'dark' }: LangSwitcherProps) {
  const { lang, setLang } = useCollabora();

  if (variant === 'light') {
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

  if (variant === 'pill') {
    return (
      <div
        className="inline-flex items-center rounded-full bg-surface-container-low border border-outline-variant p-0.5 shrink-0"
        role="group"
        aria-label="Language switcher"
      >
        <button
          type="button"
          onClick={() => setLang('en')}
          className={
            lang === 'en'
              ? 'px-2 py-0.5 rounded-full text-[11px] font-label bg-primary text-on-primary transition-colors'
              : 'px-2 py-0.5 rounded-full text-[11px] font-label text-on-surface-variant hover:text-on-surface transition-colors'
          }
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => setLang('th')}
          className={
            lang === 'th'
              ? 'px-2 py-0.5 rounded-full text-[11px] font-label bg-primary text-on-primary transition-colors'
              : 'px-2 py-0.5 rounded-full text-[11px] font-label text-on-surface-variant hover:text-on-surface transition-colors'
          }
        >
          ไทย
        </button>
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center rounded-full bg-white/15 p-0.5 border border-white/20 shrink-0"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={
          lang === 'en'
            ? 'px-2 py-0.5 rounded-full text-[11px] font-label bg-white text-[#201A19] transition-colors'
            : 'px-2 py-0.5 rounded-full text-[11px] font-label text-white/80 hover:text-white transition-colors'
        }
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('th')}
        className={
          lang === 'th'
            ? 'px-2 py-0.5 rounded-full text-[11px] font-label bg-white text-[#201A19] transition-colors'
            : 'px-2 py-0.5 rounded-full text-[11px] font-label text-white/80 hover:text-white transition-colors'
        }
      >
        ไทย
      </button>
    </div>
  );
}
