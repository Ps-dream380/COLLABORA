import { useState } from 'react';
import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { DesktopFooter, MobileBottomNav } from '../components/AppChrome';
import { AiCoachPopover } from '../components/AiCoachPopover';
import { GroupChatCallModal } from '../components/Overlays';

type ProjectTab = 'created' | 'joined' | 'applications' | 'drafts';

export function MyProjects() {
  const { projects, user, navigate, activeProject, setActiveProjectId, addChatMessage, lang, t } =
    useCollabora();
  const [activeTab, setActiveTab] = useState<ProjectTab>('created');
  const [chatMsg, setChatMsg] = useState('');
  const [aiOpen, setAiOpen] = useState(false);
  const [callModalMode, setCallModalMode] = useState<'chat' | 'voice' | 'video' | null>(null);
  const [sidebarSearch, setSidebarSearch] = useState('');

  const createdProjects = projects.filter((p) => p.status === 'active');
  const drafts = projects.filter((p) => p.status === 'draft');
  const joinedProjects = projects.filter(
    (p) =>
      p.status === 'active' &&
      user.name &&
      p.members.some((m) => m.name === user.name && m.role !== 'Project Lead')
  );
  const applicationsList = projects.flatMap((p) =>
    p.applications.map((a) => ({ ...a, projectId: p.id, projectTitle: p.title }))
  );

  const visibleSidebarProjects = projects.filter(
    (p) => !sidebarSearch.trim() || p.title.toLowerCase().includes(sidebarSearch.toLowerCase())
  );

  const firstActive = activeProject || createdProjects[0] || null;
  const totalTasks = projects.reduce((sum, p) => sum + p.tasks.length, 0);
  const doneTasks = projects.reduce(
    (sum, p) => sum + p.tasks.filter((tk) => tk.stage === 'done').length,
    0
  );
  const pctDone = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <TopBar activeTab="my-projects" activeLabel="My Projects" activeIcon="folder_special" />

      <main className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 pb-20 md:pb-0">
        {/* Left Column: All Projects Feed (3 cols) */}
        <aside className="lg:col-span-3 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline-variant p-5 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">All Projects</h2>
            <div className="relative flex items-center">
              <input
                type="search"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder={t('Search')}
                aria-label="Filter my projects"
                className="w-28 focus:w-36 transition-all pl-3 pr-2 py-1 rounded-full bg-background border border-outline-variant text-label-sm focus:outline-none"
              />
            </div>
          </div>

          {/* 4 Circular Category Counters */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <button
              type="button"
              onClick={() => setActiveTab('created')}
              className="flex flex-col items-center gap-1.5"
            >
              <div className="relative w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">add_box</span>
                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-on-surface text-surface text-[10px] font-label flex items-center justify-center tabular-nums">
                  {createdProjects.length}
                </span>
              </div>
              <span className="text-label-sm text-on-surface">{t('Created')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('joined')}
              className="flex flex-col items-center gap-1.5"
            >
              <div className="relative w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">group</span>
                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-on-surface text-surface text-[10px] font-label flex items-center justify-center tabular-nums">
                  {joinedProjects.length}
                </span>
              </div>
              <span className="text-label-sm text-on-surface">{t('Joined')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('applications')}
              className="flex flex-col items-center gap-1.5"
            >
              <div className="relative w-12 h-12 rounded-full bg-orange-container text-on-orange-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">send</span>
                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-on-surface text-surface text-[10px] font-label flex items-center justify-center tabular-nums">
                  {applicationsList.length}
                </span>
              </div>
              <span className="text-label-sm text-on-surface">{t('Applications')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('drafts')}
              className="flex flex-col items-center gap-1.5"
            >
              <div className="relative w-12 h-12 rounded-full bg-surface border border-outline-variant text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">edit_note</span>
                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-on-surface text-surface text-[10px] font-label flex items-center justify-center tabular-nums">
                  {drafts.length}
                </span>
              </div>
              <span className="text-label-sm text-on-surface">{t('Drafts')}</span>
            </button>
          </div>

          {/* Project Preview Cards */}
          <div className="flex flex-col gap-3">
            {visibleSidebarProjects.length === 0 ? (
              <article className="rounded-2xl bg-background border border-outline-variant p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-2">
                    <span className="w-7 h-7 rounded-full bg-primary-container border-2 border-background" />
                    <span className="w-7 h-7 rounded-full bg-secondary-container border-2 border-background" />
                    <span className="w-7 h-7 rounded-full bg-orange-container border-2 border-background" />
                  </div>
                  <span className="w-6 h-6 rounded-full bg-on-surface text-surface text-[11px] font-label flex items-center justify-center">
                    0
                  </span>
                </div>
                <div>
                  <span className="text-label-sm text-on-surface-variant">{t('Empty Slot')}</span>
                  <h3 className="font-title text-title-md text-on-surface">No active project yet</h3>
                </div>
                <div className="rounded-xl bg-surface-container-low border border-dashed border-outline-variant p-4 flex items-center justify-center gap-2 text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">folder_off</span>
                  <span className="text-label-sm">No preview</span>
                </div>
                <div className="flex items-center justify-between text-label-sm text-on-surface-variant pt-1">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-outline-variant" /> None
                  </span>
                  <span>0 tasks · 0 members</span>
                </div>
              </article>
            ) : (
              visibleSidebarProjects.slice(0, 3).map((proj) => (
                <article
                  key={proj.id}
                  onClick={() => setActiveProjectId(proj.id)}
                  className={`rounded-2xl bg-background border p-4 flex flex-col gap-2.5 cursor-pointer transition-colors ${
                    firstActive?.id === proj.id ? 'border-primary shadow-sm' : 'border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-[10px] font-label">
                      {proj.status === 'draft' ? t('Drafts') : proj.category}
                    </span>
                    <span className="text-[11px] text-on-surface-variant tabular-nums">
                      {proj.tasks.length} tasks
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-on-surface truncate">{proj.title}</h3>
                  <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
                    <span>{proj.members.length} members</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveProjectId(proj.id);
                        navigate('workspace', { projectId: proj.id });
                      }}
                      className="text-primary font-label hover:underline"
                    >
                      {t('Open Workspace')} →
                    </button>
                  </div>
                </article>
              ))
            )}

            <article className="rounded-2xl bg-background border border-outline-variant p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-label-sm text-on-surface-variant">Draft Slot</span>
                <button
                  type="button"
                  onClick={() => navigate('create-project')}
                  aria-label="Create new project"
                  className="w-8 h-8 rounded-full bg-on-surface text-surface flex items-center justify-center hover:opacity-90"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
              </div>
              <p className="font-title text-title-md text-on-surface">
                {drafts.length > 0 ? drafts[0].title : 'No saved drafts'}
              </p>
              <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
                <span>{drafts.length} drafts</span>
                <span>Ready to start</span>
              </div>
            </article>
          </div>
        </aside>

        {/* Center Column: My Projects Canvas (5 cols) */}
        <section className="lg:col-span-5 bg-background p-5 md:p-7 flex flex-col gap-5 relative">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface">{t('My Projects')}</h1>
                <p className="text-body-sm text-on-surface-variant">
                  {lang === 'th'
                    ? 'ติดตามโปรเจกต์ที่คุณสร้าง เข้าร่วม หรือกำลังเตรียมเปิดตัว'
                    : 'Track projects you lead, collaborate on, or are preparing to launch.'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 pt-1">
                <button
                  type="button"
                  onClick={() => setCallModalMode('voice')}
                  className="w-9 h-9 rounded-full bg-surface border border-outline-variant text-on-surface hover:bg-surface-container-low flex items-center justify-center transition-colors"
                  aria-label="Start group voice call"
                  title="Voice Call"
                >
                  <span className="material-symbols-outlined text-[18px]">call</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCallModalMode('video')}
                  className="w-9 h-9 rounded-full bg-on-surface text-surface hover:opacity-90 flex items-center justify-center transition-opacity"
                  aria-label="Start group video call"
                  title="Video Call"
                >
                  <span className="material-symbols-outlined text-[18px]">videocam</span>
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div
              role="tablist"
              aria-label="My projects categories"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-container-low border border-outline-variant self-start max-w-full overflow-x-auto"
            >
              {(
                [
                  { id: 'created', label: `${t('Created')} (${createdProjects.length})` },
                  { id: 'joined', label: `${t('Joined')} (${joinedProjects.length})` },
                  { id: 'applications', label: `${t('Applications')} (${applicationsList.length})` },
                  { id: 'drafts', label: `${t('Drafts')} (${drafts.length})` },
                ] as { id: ProjectTab; label: string }[]
              ).map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={
                      selected
                        ? 'px-3 py-1.5 rounded-full bg-surface text-on-surface shadow-sm font-label text-label-sm whitespace-nowrap'
                        : 'px-3 py-1.5 rounded-full text-on-surface-variant hover:text-on-surface font-label text-label-sm whitespace-nowrap'
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Panel Content */}
          {activeTab === 'created' &&
            (createdProjects.length === 0 ? (
              <section className="flex-1 bg-surface rounded-2xl border border-dashed border-outline-variant p-7 text-center flex flex-col items-center justify-center gap-4 shadow-sm">
                <div className="relative w-44 h-32 flex items-center justify-center">
                  <div className="absolute w-24 h-24 rounded-2xl bg-primary-container/80 border border-outline-variant -rotate-12 -translate-x-6" />
                  <div className="absolute w-24 h-24 rounded-2xl bg-secondary-container/80 border border-outline-variant rotate-12 translate-x-6" />
                  <div className="relative z-10 w-28 h-28 rounded-2xl bg-background border border-outline-variant shadow-md flex flex-col items-center justify-center gap-1">
                    <span className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[20px]">add_box</span>
                    </span>
                    <span className="text-label-sm text-on-surface-variant">0 Projects</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1 max-w-sm">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    {lang === 'th' ? 'ยังไม่มีโปรเจกต์ที่สร้าง' : 'No created projects yet'}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">
                    {lang === 'th'
                      ? 'เริ่มต้นสร้างโปรเจกต์แรกของคุณ เพื่อหาเพื่อนร่วมทีมและจัดการงานร่วมกัน'
                      : 'Start your first project to recruit collaborators and organize tasks together.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('create-project')}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-on-surface text-surface font-label text-label-md shadow-sm hover:opacity-90"
                >
                  <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                  <span>{t('Create Project')}</span>
                </button>
              </section>
            ) : (
              <div className="flex flex-col gap-3 flex-1">
                {createdProjects.map((proj) => (
                  <article
                    key={proj.id}
                    className="rounded-2xl bg-surface border border-outline-variant p-4 shadow-sm flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                          {proj.category} · {proj.version}
                        </span>
                        <h3 className="font-headline text-title-lg text-on-surface mt-1.5">
                          {proj.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('workspace', { projectId: proj.id })}
                        className="px-3.5 py-1.5 rounded-full bg-on-surface text-surface font-label text-label-sm shrink-0"
                      >
                        {t('Open Workspace')}
                      </button>
                    </div>
                    <p className="text-body-sm text-on-surface-variant line-clamp-2">{proj.summary}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-outline-variant/60">
                      <button
                        type="button"
                        onClick={() => navigate('task-board', { projectId: proj.id })}
                        className="px-3 py-1 rounded-full bg-background border border-outline-variant text-label-sm font-label hover:border-primary"
                      >
                        {t('Task Board')} ({proj.tasks.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('feedback-hub', { projectId: proj.id })}
                        className="px-3 py-1 rounded-full bg-background border border-outline-variant text-label-sm font-label hover:border-primary"
                      >
                        {t('Feedback Hub')} ({proj.feedbacks.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('applications', { projectId: proj.id })}
                        className="px-3 py-1 rounded-full bg-background border border-outline-variant text-label-sm font-label hover:border-primary"
                      >
                        {t('Applications')} ({proj.applications.length})
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ))}

          {activeTab === 'joined' && (
            <section className="flex-1 bg-surface rounded-2xl border border-dashed border-outline-variant p-7 text-center flex flex-col items-center justify-center gap-4 shadow-sm">
              {joinedProjects.length === 0 ? (
                <>
                  <span className="w-14 h-14 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[28px]">group</span>
                  </span>
                  <div className="flex flex-col gap-1.5 max-w-sm">
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      No joined projects yet
                    </h2>
                    <p className="text-body-sm text-on-surface-variant">
                      Once a project creator accepts your application, the project will appear here.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('explore')}
                    className="px-5 py-2.5 rounded-full bg-on-surface text-surface font-label text-label-md shadow-sm hover:opacity-90"
                  >
                    {t('Explore Projects')}
                  </button>
                </>
              ) : (
                <div className="w-full flex flex-col gap-3 text-left">
                  {joinedProjects.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl bg-background border border-outline-variant p-4 flex items-center justify-between"
                    >
                      <div>
                        <h3 className="font-title text-title-md">{p.title}</h3>
                        <p className="text-body-sm text-on-surface-variant">{p.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('workspace', { projectId: p.id })}
                        className="px-3.5 py-1.5 rounded-full bg-primary text-on-primary text-label-sm font-label"
                      >
                        {t('Open Workspace')}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'applications' && (
            <section className="flex-1 bg-surface rounded-2xl border border-outline-variant p-5 flex flex-col justify-center gap-3 shadow-sm">
              {applicationsList.length === 0 ? (
                <div className="text-center flex flex-col items-center gap-3 py-6">
                  <span className="w-14 h-14 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[28px]">send</span>
                  </span>
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    No submitted applications yet
                  </h2>
                  <p className="text-body-sm text-on-surface-variant max-w-sm">
                    Browse open roles on Explore and apply to projects that match your skills.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('explore')}
                    className="px-5 py-2.5 rounded-full bg-on-surface text-surface font-label text-label-md"
                  >
                    {t('Explore Projects')}
                  </button>
                </div>
              ) : (
                applicationsList.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-xl bg-background border border-outline-variant p-3.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-title text-title-md text-on-surface">
                        {app.name} — {app.role}
                      </p>
                      <p className="text-body-sm text-on-surface-variant">{app.projectTitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('applications', { projectId: app.projectId })}
                      className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"
                    >
                      {app.status}
                    </button>
                  </div>
                ))
              )}
            </section>
          )}

          {activeTab === 'drafts' && (
            <section className="flex-1 bg-surface rounded-2xl border border-dashed border-outline-variant p-5 flex flex-col justify-center gap-3 shadow-sm">
              {drafts.length === 0 ? (
                <div className="text-center flex flex-col items-center gap-3 py-6">
                  <span className="w-14 h-14 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[28px]">edit_note</span>
                  </span>
                  <h2 className="font-headline text-headline-sm text-on-surface">No saved drafts</h2>
                  <p className="text-body-sm text-on-surface-variant max-w-sm">
                    Drafts you save while creating a project will show up here so you can finish them anytime.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('create-project')}
                    className="px-5 py-2.5 rounded-full bg-on-surface text-surface font-label text-label-md"
                  >
                    {t('Create Project')}
                  </button>
                </div>
              ) : (
                drafts.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl bg-background border border-outline-variant p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-title text-title-md">{d.title}</h3>
                      <p className="text-body-sm text-on-surface-variant">{d.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('create-project', {
                          prefill: {
                            title: d.title,
                            summary: d.summary,
                            roles: d.roles.join(', '),
                            category: d.category,
                          },
                        })
                      }
                      className="px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm"
                    >
                      Edit Draft
                    </button>
                  </div>
                ))
              )}
            </section>
          )}

          {/* Always-Accessible Team Group Chat Bar */}
          <section
            aria-label="Group chat and calling"
            className="rounded-2xl bg-surface border border-outline-variant p-4 flex flex-col gap-3 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[15px]">groups</span>
                </span>
                <span className="font-label text-label-md text-on-surface">Team Group Chat</span>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant text-label-sm">
                  {firstActive ? firstActive.members.length : 0} online
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCallModalMode('voice')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-background border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[14px]">call</span>
                  <span>Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCallModalMode('video')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-on-surface text-surface font-label text-label-sm hover:opacity-90"
                >
                  <span className="material-symbols-outlined text-[14px]">videocam</span>
                  <span>Video</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCallModalMode('chat')}
              className="rounded-xl bg-background border border-dashed border-outline-variant px-3.5 py-2.5 text-body-sm text-on-surface-variant flex items-center justify-between gap-2 text-left hover:border-primary"
            >
              <span className="truncate">
                {firstActive && firstActive.chatMessages.length > 0
                  ? `${firstActive.chatMessages[firstActive.chatMessages.length - 1].sender}: ${
                      firstActive.chatMessages[firstActive.chatMessages.length - 1].text
                    }`
                  : 'No messages yet. Start a group conversation or huddle.'}
              </span>
              <span className="text-label-sm font-label shrink-0 tabular-nums">
                {firstActive ? firstActive.chatMessages.length : 0}
              </span>
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatMsg.trim()) return;
                if (firstActive) {
                  addChatMessage(firstActive.id, chatMsg);
                  setChatMsg('');
                } else {
                  setCallModalMode('chat');
                }
              }}
              className="flex items-center gap-2 bg-background border border-outline-variant rounded-full px-3 py-1.5"
            >
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                attach_file
              </span>
              <input
                type="text"
                value={chatMsg}
                onChange={(e) => setChatMsg(e.target.value)}
                placeholder="Message group..."
                aria-label="Message group"
                className="flex-1 bg-transparent border-0 focus:ring-0 focus:outline-none p-0 text-body-sm text-on-surface placeholder:text-on-surface-variant/70"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-8 h-8 rounded-full bg-on-surface text-surface flex items-center justify-center hover:opacity-90 shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">send</span>
              </button>
            </form>
          </section>

          {/* Bottom-Center Floating Black Pill Dock */}
          <div className="flex justify-center pt-1 mt-auto">
            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-on-surface text-surface shadow-lg">
              <button
                type="button"
                onClick={() => navigate('explore')}
                aria-label="Explore"
                className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[16px]">explore</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('workspace')}
                aria-label="Workspace"
                className="w-8 h-8 rounded-full bg-orange-container text-on-orange-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[16px]">workspaces</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('task-board')}
                aria-label="Task Board"
                className="w-8 h-8 rounded-full bg-success-container text-on-success-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[16px]">view_kanban</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('create-project')}
                aria-label="Create Project"
                className="w-8 h-8 rounded-full bg-surface/20 text-surface hover:bg-surface/30 flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
              </button>
              <button
                type="button"
                onClick={() => setAiOpen((v) => !v)}
                aria-label="AI Portfolio Coach"
                className="inline-flex items-center gap-1.5 pl-2.5 pr-3 h-8 rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-sm"
              >
                <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
                <span>AI Coach</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Project Overview Bento Grid (4 cols) */}
        <aside className="lg:col-span-4 bg-surface border-t lg:border-t-0 lg:border-l border-outline-variant p-5 md:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">{t('Project Overview')}</h2>
            <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
              {createdProjects.length} Active
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {/* Tilted Warm Accent Summary Card */}
            <div className="rounded-2xl bg-orange text-on-orange p-4 shadow-md -rotate-2 flex flex-col justify-between min-h-[140px]">
              <div>
                <p className="font-label text-label-md">{t('Summary')}</p>
                <p className="text-label-sm opacity-75 tabular-nums">{projects.length} Projects</p>
              </div>
              <div className="flex items-end gap-1 h-10 my-2" aria-hidden="true">
                {[3, 6, 4, 8, 5, 7, 3, 6].map((h, i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-full bg-on-orange/50"
                    style={{ height: `${h * 4}px` }}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-on-orange text-orange flex items-center justify-center">
                  <span className="material-symbols-outlined text-[14px]">play_arrow</span>
                </span>
                <span className="text-label-sm font-label tabular-nums">{pctDone}%</span>
              </div>
            </div>

            {/* Assets Slot */}
            <div className="rounded-2xl bg-background border border-outline-variant p-4 flex flex-col justify-between min-h-[140px]">
              <div>
                <p className="font-label text-label-md text-on-surface">Assets</p>
                <p className="text-label-sm text-on-surface-variant tabular-nums">
                  {projects.reduce((s, p) => s + p.revisions.length, 0)} revisions
                </p>
              </div>
              <div className="flex items-center justify-center py-2">
                <div className="w-14 h-11 rounded-lg bg-primary-container/60 border border-outline-variant -rotate-6" />
                <div className="w-14 h-11 rounded-lg bg-secondary-container/60 border border-outline-variant rotate-6 -ml-6" />
              </div>
              <p className="text-label-sm text-on-surface-variant">
                {projects.length > 0 ? 'Synced in workspace' : 'No media uploaded'}
              </p>
            </div>

            {/* Circular Ring Card */}
            <div className="rounded-2xl bg-background border border-outline-variant p-4 flex flex-col items-center justify-between gap-2">
              <span className="self-start font-label text-label-md text-on-surface">Progress</span>
              <div className="w-20 h-20 rounded-full border-4 border-dashed border-primary/40 flex flex-col items-center justify-center">
                <span className="font-headline text-title-lg text-on-surface tabular-nums">
                  {pctDone}%
                </span>
                <span className="text-[10px] text-on-surface-variant">{t('Done')}</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('create-project')}
                className="w-full py-1.5 rounded-full bg-on-surface text-surface text-center font-label text-label-sm hover:opacity-90"
              >
                {t('Start a Project')}
              </button>
            </div>

            {/* Docs Slot Card */}
            <div className="rounded-2xl bg-background border border-outline-variant p-4 flex flex-col justify-between">
              <span className="font-label text-label-md text-on-surface">Feedback</span>
              <div className="relative flex items-center justify-center py-3">
                <span className="w-14 h-14 rounded-xl bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant">
                  <span className="material-symbols-outlined text-[22px]">description</span>
                </span>
                <span className="absolute top-1 left-5 w-5 h-5 rounded-full bg-on-surface text-surface text-[10px] font-label flex items-center justify-center tabular-nums">
                  {projects.reduce((s, p) => s + p.feedbacks.length, 0)}
                </span>
              </div>
              <p className="text-label-sm text-on-surface-variant">
                {projects.reduce((s, p) => s + p.feedbacks.length, 0)} reviews
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-background border border-outline-variant p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">Tasks</span>
                <span className="text-label-sm text-on-surface-variant tabular-nums">{totalTasks}</span>
              </div>
              <p className="text-label-sm text-on-surface-variant">
                {totalTasks === 0 ? 'No tasks queued' : `${doneTasks} completed`}
              </p>
            </div>
            <div className="rounded-2xl bg-background border border-outline-variant p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">Roles</span>
                <span className="text-label-sm text-on-surface-variant tabular-nums">
                  {projects.reduce((s, p) => s + p.roles.length, 0)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-md bg-primary-container/60" />
                <span className="w-6 h-6 rounded-md bg-secondary-container/60" />
                <span className="w-6 h-6 rounded-md bg-orange-container/60" />
              </div>
            </div>
          </div>

          {/* Bottom Arc Gauge Card */}
          <div className="rounded-2xl bg-background border border-outline-variant p-4 flex flex-col items-center gap-3 mt-auto">
            <div className="w-full flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface">{t('Timeline')}</span>
              <button
                type="button"
                onClick={() => navigate('task-board')}
                aria-label="Open task board"
                className="material-symbols-outlined text-[18px] text-on-surface-variant hover:text-primary"
              >
                add
              </button>
            </div>
            <div className="w-44 h-20 rounded-t-full border-t-4 border-x-4 border-dashed border-outline-variant flex flex-col items-center justify-end pb-2">
              <span className="text-[11px] text-on-surface-variant">Next Milestone</span>
              <span className="font-headline text-headline-sm text-on-surface tabular-nums">
                {firstActive?.timeline || '00:00'}
              </span>
            </div>
            <div className="w-full flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => navigate('feedback-hub')}
                className="w-7 h-7 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-primary"
              >
                <span className="material-symbols-outlined text-[15px]">attach_file</span>
              </button>
              <button
                type="button"
                onClick={() => setCallModalMode('voice')}
                className="px-4 py-1.5 rounded-full bg-on-surface text-surface flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[16px]">graphic_eq</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('task-board')}
                className="w-7 h-7 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-primary"
              >
                <span className="material-symbols-outlined text-[15px]">tune</span>
              </button>
            </div>
          </div>
        </aside>
      </main>

      <DesktopFooter />
      <MobileBottomNav activeTab="my-projects" />

      <GroupChatCallModal
        open={callModalMode !== null}
        initialMode={callModalMode || 'chat'}
        onClose={() => setCallModalMode(null)}
      />

      <AiCoachPopover
        open={aiOpen}
        onOpenChange={setAiOpen}
        title="AI Portfolio Coach"
        subtitle="Project triage & sprint focus"
        welcomeMessage="Ask me which project to focus on first, how to balance drafts vs active builds, or how to revive a stalled team."
        placeholder="Ask AI Portfolio Coach..."
        roleName="AI Portfolio Coach"
        contextInfo={`User has ${createdProjects.length} active projects and ${drafts.length} drafts.`}
        chips={[
          { label: 'Prioritize', prompt: 'How should I prioritize between starting a new draft and shipping an active project?' },
          { label: 'Revive Team', prompt: 'Give me 3 steps to get a quiet cross-disciplinary student team active again.' },
          { label: 'Scope Cut', prompt: 'How should I narrow project scope so my team ships an MVP in 2 weeks?' },
        ]}
        showTriggerButton
        triggerLabel="AI Portfolio Coach"
      />
    </div>
  );
}
