import { useCollabora } from '../context/CollaboraContext';
import type { AppRoute } from '../types';

export function MobileBottomNav({ activeTab }: { activeTab: AppRoute }) {
  const { navigate, t } = useCollabora();

  const items: { route: AppRoute; icon: string; label: string; highlight?: boolean }[] = [
    { route: 'explore', icon: 'explore', label: 'Explore' },
    { route: 'my-projects', icon: 'folder_special', label: 'My Projects' },
    { route: 'create-project', icon: 'add_circle', label: 'Create', highlight: true },
    { route: 'workspace', icon: 'workspaces', label: 'Workspace' },
    { route: 'profile', icon: 'person', label: 'Profile' },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-outline-variant px-2 py-2 grid grid-cols-5 items-center"
      aria-label="Mobile navigation"
    >
      {items.map((item) => {
        const isCurrent = activeTab === item.route;
        return (
          <button
            key={item.route}
            type="button"
            onClick={() => navigate(item.route)}
            aria-current={isCurrent ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 ${
              isCurrent || item.highlight ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            <span
              className={`material-symbols-outlined ${item.highlight ? 'text-[26px]' : 'text-[22px]'}`}
              style={isCurrent ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {item.icon}
            </span>
            <span className="font-label text-label-md">{t(item.label)}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function DesktopFooter() {
  const { navigate, t } = useCollabora();

  return (
    <footer className="hidden md:block border-t border-outline-variant bg-surface">
      <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between text-body-sm text-on-surface-variant">
        <span>COLLABORA — {t('From Ideas to Impact.')}</span>
        <div className="flex items-center gap-6">
          <button type="button" onClick={() => navigate('explore')} className="hover:text-on-surface">
            {t('Explore')}
          </button>
          <button type="button" onClick={() => navigate('my-projects')} className="hover:text-on-surface">
            {t('My Projects')}
          </button>
          <button type="button" onClick={() => navigate('workspace')} className="hover:text-on-surface">
            {t('My Workspace')}
          </button>
          <button type="button" onClick={() => navigate('splash')} className="hover:text-on-surface">
            {t('Splash Screen')}
          </button>
        </div>
      </div>
    </footer>
  );
}
