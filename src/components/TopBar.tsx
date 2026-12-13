import { useCollabora } from '../context/CollaboraContext';
import type { AppRoute } from '../types';
import { LangSwitcher } from './LangSwitcher';
import { ThemeToggle } from './ThemeToggle';

interface TopBarProps {
  activeTab: AppRoute;
  activeLabel: string;
  activeIcon: string;
}

const NAV_ITEMS: { route: AppRoute; icon: string; label: string }[] = [
  { route: 'explore', icon: 'explore', label: 'Explore' },
  { route: 'my-projects', icon: 'folder_special', label: 'My Projects' },
  { route: 'create-project', icon: 'add_box', label: 'Create' },
  { route: 'workspace', icon: 'workspaces', label: 'Workspace' },
  { route: 'task-board', icon: 'account_tree', label: 'Task Board' },
  { route: 'feedback-hub', icon: 'reviews', label: 'Feedback Hub' },
  { route: 'applications', icon: 'how_to_reg', label: 'Applications' },
];

export function TopBar({ activeTab, activeLabel, activeIcon }: TopBarProps) {
  const { navigate, user, t } = useCollabora();

  return (
    <header className="sticky top-0 z-30 bg-[#201A19] dark:bg-[#19161C] text-[#FFF2EF] border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="flex items-center gap-2.5 shrink-0 text-left hover:opacity-90 transition-opacity"
        >
          <span className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-on-primary shadow-sm">
            <span className="material-symbols-outlined text-[18px]">hub</span>
          </span>
          <span className="font-display text-title-lg text-[#FFF2EF] tracking-tight">COLLABORA</span>
        </button>

        <nav className="hidden md:flex items-center gap-5" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => navigate(activeTab)}
            className="inline-flex items-center gap-2 text-[#FFF2EF] font-label text-label-lg"
            aria-current="page"
          >
            <span className="material-symbols-outlined text-[18px]">{activeIcon}</span>
            <span>{t(activeLabel)}</span>
          </button>

          {NAV_ITEMS.filter((item) => item.route !== activeTab).map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => navigate(item.route)}
              aria-label={t(item.label)}
              title={t(item.label)}
              className="text-[#FFF2EF]/70 hover:text-[#FFF2EF] transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle variant="dark" />
          <LangSwitcher variant="dark" />
          <button
            type="button"
            onClick={() => navigate('profile')}
            className={`flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full transition-colors ${
              activeTab === 'profile' || activeTab === 'edit-profile'
                ? 'bg-white/15'
                : 'hover:bg-white/10'
            }`}
            aria-label={t('Profile')}
          >
            <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-[#FFF2EF] overflow-hidden shrink-0">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name || 'Avatar'} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <span className="material-symbols-outlined text-[18px]">person</span>
              )}
            </span>
            <div className="hidden lg:flex flex-col text-left leading-tight">
              <span className="font-label text-label-md text-[#FFF2EF]">{user.name || t('Your Name')}</span>
              <span className="text-[11px] text-[#FFF2EF]/65">{t('Profile')}</span>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
