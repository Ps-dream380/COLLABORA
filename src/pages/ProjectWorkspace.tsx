import { useState } from 'react';
import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { DesktopFooter, MobileBottomNav } from '../components/AppChrome';
import { AiCoachPopover } from '../components/AiCoachPopover';
import { GroupChatCallModal } from '../components/Overlays';
import type { TaskStage } from '../types';

export function ProjectWorkspace() {
  const {
    projects,
    activeProject,
    setActiveProjectId,
    navigate,
    lang,
    t,
    addTask,
    moveTask,
    addChatMessage,
    showToast,
  } = useCollabora();

  const [aiOpen, setAiOpen] = useState(false);
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [callMode, setCallMode] = useState<'chat' | 'voice' | 'video'>('chat');
  const [chatText, setChatText] = useState('');
  const [quickTaskTitle, setQuickTaskTitle] = useState('');

  const tasks = activeProject?.tasks || [];
  const todoCount = tasks.filter((item) => item.stage === 'todo' || item.stage === 'backlog').length;
  const inProgressCount = tasks.filter(
    (item) => item.stage === 'inProgress' || item.stage === 'review'
  ).length;
  const doneCount = tasks.filter((item) => item.stage === 'done').length;
  const progressPct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const members = activeProject?.members || [];
  const applications = activeProject?.applications || [];
  const chatMessages = activeProject?.chatMessages || [];

  const recentActivities: { id: string; icon: string; text: string; time: string }[] = [];
  if (activeProject) {
    activeProject.revisions.slice(0, 2).forEach((rev) => {
      recentActivities.push({
        id: `act-rev-${rev.id}`,
        icon: 'history',
        text: `${rev.version}: ${rev.notes}`,
        time: rev.date,
      });
    });
    activeProject.applications.slice(0, 2).forEach((app) => {
      recentActivities.push({
        id: `act-app-${app.id}`,
        icon: 'how_to_reg',
        text:
          lang === 'th'
            ? `${app.name} สมัครในตำแหน่ง ${app.role} (${app.status})`
            : `${app.name} applied for ${app.role} (${app.status})`,
        time: app.appliedAt,
      });
    });
    activeProject.feedbacks.slice(0, 2).forEach((fb) => {
      recentActivities.push({
        id: `act-fb-${fb.id}`,
        icon: 'reviews',
        text:
          lang === 'th'
            ? `${fb.author} ส่งความเห็นในหมวด ${fb.type}`
            : `${fb.author} posted a ${fb.type}`,
        time: fb.time,
      });
    });
  }

  const handleOpenCall = (mode: 'chat' | 'voice' | 'video') => {
    setCallMode(mode);
    setCallModalOpen(true);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = chatText.trim();
    if (!clean) return;
    if (!activeProject) {
      showToast(lang === 'th' ? 'กรุณาสร้างหรือเลือกโปรเจกต์ก่อน' : 'Create or select a project first');
      return;
    }
    addChatMessage(activeProject.id, clean);
    setChatText('');
  };

  const handleQuickAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickTaskTitle.trim();
    if (!clean || !activeProject) return;
    addTask(activeProject.id, {
      title: clean,
      stage: 'todo',
      priority: 'Medium',
    });
    setQuickTaskTitle('');
    showToast(lang === 'th' ? 'เพิ่มงานใหม่เรียบร้อยแล้ว' : 'Task added to workspace');
  };

  const cycleStage = (current: TaskStage): TaskStage => {
    if (current === 'todo' || current === 'backlog') return 'inProgress';
    if (current === 'inProgress' || current === 'review') return 'done';
    return 'todo';
  };

  const aiContext = activeProject
    ? `Project: ${activeProject.title}. Summary: ${activeProject.summary}. Tasks: ${tasks.length} total (${doneCount} done, ${inProgressCount} in progress, ${todoCount} to do). Members: ${members.map((m) => `${m.name} (${m.role})`).join(', ')}.`
    : 'No active project selected yet.';

  return (
    <div className="bg-background text-on-surface font-body min-h-screen flex flex-col">
      <TopBar activeTab="workspace" activeLabel="Workspace" activeIcon="workspaces" />

      <main className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 pb-20 md:pb-0">
        {/* Left / Center Main Canvas (8 cols) */}
        <section className="lg:col-span-8 bg-background p-5 md:p-8 flex flex-col gap-6 relative">
          {/* Workspace Header & Quick Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-12 h-12 rounded-2xl bg-surface border border-outline-variant flex items-center justify-center text-on-surface-variant shrink-0 shadow-sm overflow-hidden">
                {activeProject?.coverUrl ? (
                  <img
                    src={activeProject.coverUrl}
                    alt={activeProject.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="material-symbols-outlined text-[24px]">workspaces</span>
                )}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-headline text-headline-lg text-on-surface truncate">
                    {activeProject ? activeProject.title : t('No Active Project')}
                  </h1>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                      activeProject
                        ? activeProject.status === 'active'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-yellow-container text-on-yellow-container'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {activeProject
                      ? activeProject.status === 'active'
                        ? t('Active')
                        : t('Draft')
                      : t('Empty')}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-body-sm text-on-surface-variant">
                  <span>
                    {lang === 'th'
                      ? `พื้นที่ทำงานทีม · สมาชิก ${members.length} คน`
                      : `Shared team workspace · ${members.length} collaborators`}
                  </span>
                  {projects.length > 1 && (
                    <select
                      aria-label="Switch active project"
                      value={activeProject?.id || ''}
                      onChange={(e) => setActiveProjectId(e.target.value)}
                      className="rounded-full bg-surface border border-outline-variant px-2.5 py-0.5 text-[12px] font-label text-on-surface focus:outline-none focus:border-primary"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenCall('voice')}
                className="w-9 h-9 rounded-full bg-surface border border-outline-variant text-on-surface hover:bg-surface-container-low flex items-center justify-center transition-colors"
                aria-label="Start group voice call"
                title={lang === 'th' ? 'โทรเสียงกลุ่ม' : 'Voice Call'}
              >
                <span className="material-symbols-outlined text-[18px]">call</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenCall('video')}
                className="w-9 h-9 rounded-full bg-on-surface text-surface hover:opacity-90 flex items-center justify-center transition-opacity"
                aria-label="Start group video call"
                title={lang === 'th' ? 'วิดีโอคอลกลุ่ม' : 'Video Call'}
              >
                <span className="material-symbols-outlined text-[18px]">videocam</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('task-board')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md shadow-sm hover:opacity-90"
              >
                <span className="material-symbols-outlined text-[18px]">view_kanban</span>
                <span>{t('Open Task Board')}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('applications')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
              >
                {t('Applications')} ({applications.length})
              </button>
            </div>
          </div>

          {/* Workspace Body: Left Vertical Rail + Main Cards */}
          <div className="flex gap-5 items-stretch flex-1">
            {/* Left Vertical View Switcher Rail */}
            <aside
              className="hidden sm:flex flex-col justify-between items-center py-1 shrink-0"
              aria-label="Workspace view controls"
            >
              <div className="flex flex-col gap-2 p-1.5 rounded-full bg-surface border border-outline-variant shadow-sm">
                <button
                  type="button"
                  onClick={() => navigate('workspace')}
                  aria-label="Overview"
                  aria-current="page"
                  className="w-9 h-9 rounded-full bg-on-surface text-surface flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]">dashboard</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('task-board')}
                  aria-label="Flow Task Board"
                  title={t('Task Board')}
                  className="w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container-low flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]">account_tree</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('feedback-hub')}
                  aria-label="Feedback Hub"
                  title={t('Feedback Hub')}
                  className="w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container-low flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]">reviews</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigate('applications')}
                aria-label="Applications"
                title={t('Applications')}
                className="w-9 h-9 rounded-full bg-surface border border-outline-variant text-on-surface-variant hover:bg-surface-container-low flex items-center justify-center shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
              </button>
            </aside>

            {/* Main Content Stack */}
            <div className="flex-1 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-5">
                {/* 3 Compact Stat Tiles + Progress */}
                <section className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col gap-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-title text-title-lg text-on-surface">
                      {lang === 'th' ? 'ความคืบหน้าโปรเจกต์' : 'Project Progress'}
                    </h2>
                    <span className="font-display text-title-md text-on-surface-variant tabular-nums shrink-0">
                      {progressPct}% {lang === 'th' ? 'เสร็จสิ้น' : 'Complete'}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="px-3 py-3 rounded-2xl bg-secondary-container/50 border border-outline-variant/60 flex flex-col items-center text-center">
                      <span className="font-headline text-headline-sm text-on-surface tabular-nums">
                        {todoCount}
                      </span>
                      <span className="text-body-sm text-on-surface-variant">{t('To Do')}</span>
                    </div>
                    <div className="px-3 py-3 rounded-2xl bg-primary-container/50 border border-outline-variant/60 flex flex-col items-center text-center">
                      <span className="font-headline text-headline-sm text-on-surface tabular-nums">
                        {inProgressCount}
                      </span>
                      <span className="text-body-sm text-on-surface-variant">
                        {t('In Progress')}
                      </span>
                    </div>
                    <div className="px-3 py-3 rounded-2xl bg-success-container border border-outline-variant/60 flex flex-col items-center text-center">
                      <span className="font-headline text-headline-sm text-on-success-container tabular-nums">
                        {doneCount}
                      </span>
                      <span className="text-body-sm text-on-success-container">{t('Done')}</span>
                    </div>
                  </div>
                </section>

                {/* Project Description */}
                <section className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title text-title-lg text-on-surface">
                      {lang === 'th' ? 'รายละเอียดโปรเจกต์' : 'Project Description'}
                    </h2>
                    {activeProject && (
                      <button
                        type="button"
                        onClick={() => navigate('project-detail', { projectId: activeProject.id })}
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        {lang === 'th' ? 'ดูหน้าโปรเจกต์' : 'View Detail'}
                      </button>
                    )}
                  </div>
                  {activeProject ? (
                    <>
                      <p className="text-body-sm text-on-surface-variant leading-relaxed">
                        {activeProject.summary}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className="px-2.5 py-0.5 rounded-full bg-primary-container/60 text-on-primary-container font-label text-label-sm">
                          {activeProject.category}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
                          {activeProject.version}
                        </span>
                        {activeProject.roles.map((r) => (
                          <span
                            key={r}
                            className="px-2.5 py-0.5 rounded-full bg-background border border-outline-variant text-on-surface-variant font-label text-label-sm"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-body-sm text-on-surface-variant">
                        {lang === 'th'
                          ? 'ยังไม่ได้เลือกหรือสร้างโปรเจกต์ เริ่มสร้างโปรเจกต์ใหม่เพื่อเปิดใช้งานพื้นที่ทำงานร่วมกัน'
                          : 'No project description added yet. Create or join a project to start collaborating in this workspace.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('create-project')}
                        className="px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md shrink-0"
                      >
                        {t('Create Project')}
                      </button>
                    </div>
                  )}
                </section>

                {/* Priority Task Summary */}
                <section className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col gap-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-title text-title-lg text-on-surface">
                      {lang === 'th' ? 'สรุปงานสำคัญ' : 'Priority Task Summary'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate('task-board')}
                      className="font-label text-label-md text-primary hover:underline shrink-0"
                    >
                      {t('Open Task Board')} →
                    </button>
                  </div>

                  {activeProject && (
                    <form onSubmit={handleQuickAddTask} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={quickTaskTitle}
                        onChange={(e) => setQuickTaskTitle(e.target.value)}
                        placeholder={
                          lang === 'th' ? 'เพิ่มงานด่วนใน Workspace...' : 'Quick add a priority task...'
                        }
                        className="flex-1 px-3.5 py-2 rounded-xl bg-background border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!quickTaskTitle.trim()}
                        className="px-4 py-2 rounded-xl bg-on-surface text-surface font-label text-label-md disabled:opacity-40"
                      >
                        {lang === 'th' ? 'เพิ่ม' : 'Add'}
                      </button>
                    </form>
                  )}

                  {tasks.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low p-6 text-center">
                      <p className="text-body-md text-on-surface-variant">
                        {lang === 'th' ? 'ยังไม่มีรายการงานในขณะนี้' : 'No tasks created yet.'}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {tasks.slice(0, 5).map((task) => (
                        <div
                          key={task.id}
                          className="rounded-xl border border-outline-variant bg-background px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                activeProject && moveTask(activeProject.id, task.id, cycleStage(task.stage))
                              }
                              aria-label="Cycle task status"
                              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                                task.stage === 'done'
                                  ? 'bg-success text-on-success border-success'
                                  : task.stage === 'inProgress' || task.stage === 'review'
                                  ? 'bg-primary/15 text-primary border-primary'
                                  : 'bg-surface border-outline-variant text-on-surface-variant hover:border-primary'
                              }`}
                            >
                              <span className="material-symbols-outlined text-[14px]">
                                {task.stage === 'done'
                                  ? 'check'
                                  : task.stage === 'inProgress'
                                  ? 'play_arrow'
                                  : 'circle'}
                              </span>
                            </button>
                            <div className="min-w-0">
                              <p
                                className={`font-label text-label-lg truncate ${
                                  task.stage === 'done'
                                    ? 'line-through text-on-surface-variant'
                                    : 'text-on-surface'
                                }`}
                              >
                                {task.title}
                              </p>
                              <p className="text-[11px] text-on-surface-variant">
                                {task.assignee || activeProject?.ownerName} · {task.stage}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-[11px] shrink-0 ${
                              task.priority === 'High'
                                ? 'bg-error-container text-on-error-container'
                                : task.priority === 'Medium'
                                ? 'bg-orange-container text-on-orange-container'
                                : 'bg-surface-container text-on-surface-variant'
                            }`}
                          >
                            {task.priority}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Bottom-Center Floating Black Pill Dock */}
              <div className="flex justify-center pt-2">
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
                    onClick={() => navigate('my-projects')}
                    aria-label="My Projects"
                    className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">folder_special</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('task-board')}
                    aria-label="Flow Task Board"
                    className="w-8 h-8 rounded-full bg-orange-container text-on-orange-container flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">account_tree</span>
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
                    onClick={() => setAiOpen((prev) => !prev)}
                    aria-label="AI Workspace Copilot"
                    className="inline-flex items-center gap-1.5 pl-2.5 pr-3 h-8 rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-sm"
                  >
                    <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
                    <span>AI Copilot</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Height Right Sidebar (4 cols) */}
        <aside className="lg:col-span-4 bg-surface border-t lg:border-t-0 lg:border-l border-outline-variant p-6 md:p-8 flex flex-col gap-5">
          {/* Team Members */}
          <section className="rounded-2xl border border-outline-variant bg-background p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">
                {lang === 'th' ? 'สมาชิกทีม' : 'Team Members'}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-md tabular-nums">
                {members.length} {lang === 'th' ? 'คน' : 'active'}
              </span>
            </div>
            {members.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant">
                {lang === 'th' ? 'ยังไม่มีผู้ร่วมทีมในโปรเจกต์นี้' : 'No collaborators have joined yet.'}
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {members.map((m) => (
                  <div key={m.name} className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm flex items-center justify-center overflow-hidden shrink-0">
                        {m.avatar ? (
                          <img
                            src={m.avatar}
                            alt={m.name}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          m.name.slice(0, 2).toUpperCase()
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-label text-label-md text-on-surface truncate">{m.name}</p>
                        <p className="text-[11px] text-on-surface-variant truncate">{m.role}</p>
                      </div>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-success shrink-0" title="Active" />
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Group Chat & Calling */}
          <section className="rounded-2xl border border-outline-variant bg-background p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-title text-title-lg text-on-surface">
                  {lang === 'th' ? 'แชทกลุ่มทีม' : 'Group Chat'}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
                  {chatMessages.length}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenCall('voice')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[14px]">call</span>
                  <span>Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenCall('video')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-on-surface text-surface font-label text-label-sm hover:opacity-90"
                >
                  <span className="material-symbols-outlined text-[14px]">videocam</span>
                  <span>Video</span>
                </button>
              </div>
            </div>

            {chatMessages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low px-3.5 py-4 text-body-sm text-on-surface-variant text-center">
                {lang === 'th' ? 'ยังไม่มีข้อความกลุ่มในขณะนี้' : 'No group messages yet.'}
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-body-sm text-on-surface"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-on-surface-variant mb-0.5">
                      <strong className="text-on-surface font-label">{msg.sender}</strong>
                      <span>{msg.time}</span>
                    </div>
                    <p>{msg.text}</p>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleSendChat}
              className="flex items-center gap-2 bg-surface border border-outline-variant rounded-full px-3 py-1.5 focus-within:border-primary"
            >
              <button
                type="button"
                onClick={() => handleOpenCall('chat')}
                aria-label="Open full team chat modal"
                className="text-on-surface-variant hover:text-primary flex items-center"
              >
                <span className="material-symbols-outlined text-[18px]">open_in_full</span>
              </button>
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder={lang === 'th' ? 'ส่งข้อความถึงทีม...' : 'Message team...'}
                aria-label="Message team"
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

          {/* Recent Activity */}
          <section className="rounded-2xl border border-outline-variant bg-background p-5 flex flex-col gap-3">
            <h2 className="font-title text-title-lg text-on-surface">
              {lang === 'th' ? 'กิจกรรมล่าสุด' : 'Recent Activity'}
            </h2>
            {recentActivities.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant">
                {lang === 'th' ? 'ยังไม่มีกิจกรรมล่าสุดในโปรเจกต์' : 'No recent activity yet.'}
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {recentActivities.map((act) => (
                  <div key={act.id} className="flex items-start gap-2.5 text-body-sm">
                    <span className="w-7 h-7 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-primary shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[15px]">{act.icon}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-on-surface leading-snug">{act.text}</p>
                      <span className="text-[11px] text-on-surface-variant">{act.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </main>

      <DesktopFooter />
      <MobileBottomNav activeTab="workspace" />

      <GroupChatCallModal
        open={callModalOpen}
        onClose={() => setCallModalOpen(false)}
        initialMode={callMode}
      />

      <AiCoachPopover
        open={aiOpen}
        onOpenChange={setAiOpen}
        title="AI Workspace Copilot"
        subtitle={lang === 'th' ? 'ผู้ช่วยวางแผนและบริหารทีมใน Workspace' : 'Real-time team & sprint copilot'}
        welcomeMessage={
          lang === 'th'
            ? 'สวัสดีครับ! ให้ผมช่วยจัดลำดับงานวันนี้ สรุปสถานะทีม หรือแนะนำ Milestone ถัดไปได้เลยครับ'
            : 'Hi! Ask me to prioritize today’s sprint, unblock team handoffs, or plan your next milestone.'
        }
        placeholder={lang === 'th' ? 'ถาม AI Copilot เกี่ยวกับโปรเจกต์นี้...' : 'Ask AI Copilot about this workspace...'}
        roleName="AI Workspace Copilot"
        contextInfo={aiContext}
        chips={[
          {
            label: lang === 'th' ? 'สรุปสถานะทีม' : 'Sprint Check-in',
            prompt:
              lang === 'th'
                ? 'ช่วยสรุปสถานะปัจจุบันของโปรเจกต์และจุดที่ทีมควรโฟกัสสัปดาห์นี้'
                : 'Summarize current project progress and what the team should focus on this week.',
          },
          {
            label: lang === 'th' ? 'แนะนำ 3 งานถัดไป' : 'Suggest 3 Tasks',
            prompt:
              lang === 'th'
                ? 'ช่วยแนะนำ 3 งานสำคัญถัดไปพร้อมผู้รับผิดชอบที่เหมาะสม'
                : 'Suggest 3 high-impact next tasks and which role should own each.',
          },
          {
            label: lang === 'th' ? 'ร่างวาระประชุมทีม' : 'Standup Agenda',
            prompt:
              lang === 'th'
                ? 'ช่วยร่างวาระประชุมสั้น 15 นาทีสำหรับทีมของเรา'
                : 'Draft a tight 15-minute team sync agenda for our active project.',
          },
        ]}
        showTriggerButton
        triggerLabel="AI Copilot"
      />
    </div>
  );
}
