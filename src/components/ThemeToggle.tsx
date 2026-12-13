import { useCollabora } from '../context/CollaboraContext';

interface ThemeToggleProps {
  variant?: 'dark' | 'light' | 'pill';
}

export function ThemeToggle({ variant = 'dark' }: ThemeToggleProps) {
  const { theme, toggleTheme, lang } = useCollabora();
  const isDark = theme === 'dark';

  const ariaLabel = isDark
    ? lang === 'th'
      ? 'สลับเป็นธีมสว่าง'
      : 'Switch to light theme'
    : lang === 'th'
    ? 'สลับเป็นธีมมืด'
    : 'Switch to dark theme';

  if (variant === 'light' || variant === 'pill') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={ariaLabel}
        aria-pressed={isDark}
        title={ariaLabel}
        className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container border border-outline-variant text-on-surface flex items-center justify-center shrink-0 transition-colors"
      >
        <span className="material-symbols-outlined text-[17px]">
          {isDark ? 'light_mode' : 'dark_mode'}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={ariaLabel}
      aria-pressed={isDark}
      title={ariaLabel}
      className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-[#FFF2EF] shrink-0 transition-colors"
    >
      <span className="material-symbols-outlined text-[17px]">
        {isDark ? 'light_mode' : 'dark_mode'}
      </span>
    </button>
  );
}
