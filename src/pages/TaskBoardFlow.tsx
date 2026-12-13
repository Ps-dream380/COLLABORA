import { useState } from 'react';
import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { DesktopFooter, MobileBottomNav } from '../components/AppChrome';
import { AiCoachPopover } from '../components/AiCoachPopover';
import type { ProjectTask, TaskStage } from '../types';

type BoardViewMode = 'flow' | 'kanban' | 'grid';

const STAGE_META: Record<
  TaskStage,
  { label: string; labelTh: string; next?: TaskStage; badgeClass: string }
> = {
  todo: {
    label: 'To Do',
    labelTh: 'รอดำเนินการ',
    next: 'inProgress',
    badgeClass: 'bg-surface-container-low text-on-surface-variant',
  },
  inProgress: {
    label: 'In Progress',
    labelTh: 'กำลังทำ',
    next: 'review',
    badgeClass: 'bg-secondary-container text-on-secondary-container',
  },
  review: {
    label: 'In Review',
    labelTh: 'รอตรวจสอบ',
    next: 'done',
    badgeClass: 'bg-orange-container text-on-orange-container',
  },
  backlog: {
    label: 'Backlog',
    labelTh: 'คลังไอเดีย',
    next: 'todo',
    badgeClass: 'bg-surface-container text-on-surface-variant',
  },
  done: {
    label: 'Completed',
    labelTh: 'เสร็จสิ้น',
    badgeClass: 'bg-success-container text-on-success-container',
  },
};

export function TaskBoardFlow() {
  const {
    activeProject,
    createProject,
    addTask,
    moveTask,
    deleteTask,
    navigate,
    lang,
    t,
    user,
    showToast,
  } = useCollabora();

  const [viewMode, setViewMode] = useState<BoardViewMode>('flow');
  const [zoom, setZoom] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiOpen, setAiOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskStage, setTaskStage] = useState<TaskStage>('todo');
  const [taskPriority, setTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [taskDue, setTaskDue] = useState('');
  const [taskAssignee, setTaskAssignee] = useState(user.name || '');

  const allTasks = activeProject?.tasks || [];
  const filteredTasks = searchQuery.trim()
    ? allTasks.filter((item) =>
        `${item.title} ${item.assignee || ''} ${item.priority}`
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase())
      )
    : allTasks;

  const byStage = (stage: TaskStage) => filteredTasks.filter((item) => item.stage === stage);

  const todoTasks = byStage('todo');
  const inProgressTasks = byStage('inProgress');
  const backlogTasks = byStage('backlog');
  const reviewTasks = byStage('review');
  const doneTasks = byStage('done');

  const upcomingTasks = allTasks.filter((item) => item.stage !== 'done' && item.dueDate).slice(0, 4);

  const openModalForStage = (stage: TaskStage) => {
    setTaskStage(stage);
    setTaskTitle('');
    setTaskPriority('Medium');
    setTaskDue('');
    setTaskAssignee(user.name || '');
    setModalOpen(true);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = taskTitle.trim();
    if (!clean) return;

    let targetId = activeProject?.id;
    if (!targetId) {
      const starter = createProject({
        title: lang === 'th' ? 'โปรเจกต์ใหม่ของฉัน' : 'My Workspace Project',
        summary:
          lang === 'th'
            ? 'สร้างอัตโนมัติจากหน้า Task Board'
            : 'Auto-created from Task Board.',
        category: 'Technology',
        roles: ['Collaborator'],
        status: 'draft',
      });
      targetId = starter.id;
    }

    addTask(targetId, {
      title: clean,
      stage: taskStage,
      priority: taskPriority,
      dueDate: taskDue || undefined,
      assignee: taskAssignee.trim() || undefined,
    });
    setModalOpen(false);
    showToast(lang === 'th' ? 'เพิ่ม Task เรียบร้อยแล้ว' : 'Task created');
  };

  const renderTaskPill = (task: ProjectTask) => {
    const meta = STAGE_META[task.stage];
    return (
      <div
        key={task.id}
        className="rounded-xl bg-background border border-outline-variant p-3 flex items-start justify-between gap-2.5 group"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap mb-1">
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-label ${
                task.priority === 'High'
                  ? 'bg-error-container text-on-error-container'
                  : task.priority === 'Medium'
                  ? 'bg-orange-container text-on-orange-container'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              {task.priority}
            </span>
            {task.dueDate && (
              <span className="text-[11px] text-on-surface-variant tabular-nums">
                {task.dueDate}
              </span>
            )}
          </div>
          <p
            className={`font-label text-label-md leading-snug ${
              task.stage === 'done' ? 'line-through text-on-surface-variant' : 'text-on-surface'
            }`}
          >
            {task.title}
          </p>
          {task.assignee && (
            <p className="text-[11px] text-on-surface-variant mt-0.5">{task.assignee}</p>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {meta.next && activeProject && (
            <button
              type="button"
              onClick={() => moveTask(activeProject.id, task.id, meta.next as TaskStage)}
              title={`Move to ${STAGE_META[meta.next].label}`}
              aria-label={`Move to ${STAGE_META[meta.next].label}`}
              className="w-7 h-7 rounded-full bg-surface border border-outline-variant text-primary hover:bg-primary hover:text-on-primary flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
            </button>
          )}
          {activeProject && (
            <button
              type="button"
              onClick={() => deleteTask(activeProject.id, task.id)}
              title="Delete task"
              aria-label="Delete task"
              className="w-7 h-7 rounded-full text-on-surface-variant hover:text-error hover:bg-error-container/40 flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">close</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-background text-on-surface font-body min-h-screen flex flex-col">
      <TopBar activeTab="task-board" activeLabel="Task Board" activeIcon="account_tree" />

      <main className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 pb-20 md:pb-0">
        {/* Left / Center Flow Canvas (8 cols) */}
        <section className="lg:col-span-8 bg-background p-5 md:p-8 flex flex-col gap-6 relative">
          {/* Top Title + Pill Search Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('workspace')}
                aria-label="Back to Workspace"
                className="w-9 h-9 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              </button>
              <h1 className="font-headline text-headline-lg text-on-surface">
                {activeProject ? `${activeProject.title} — ${t('Task Board')}` : t('Task Board')}
              </h1>
            </div>

            <div className="relative w-full sm:w-64">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'th' ? 'ค้นหางาน...' : 'Search tasks...'}
                aria-label="Search tasks"
                className="w-full pl-10 pr-4 py-2 rounded-full bg-surface-container-low border border-outline-variant text-body-sm text-on-surface placeholder:text-on-surface-variant/80 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
          </div>

          {/* Workspace Body: Left Vertical Rail + Flow / Kanban / Grid */}
          <div className="flex gap-5 items-stretch flex-1">
            {/* Left Vertical View Switcher Rail */}
            <aside
              className="hidden sm:flex flex-col justify-between items-center py-1 shrink-0"
              aria-label="Board view controls"
            >
              <div className="flex flex-col gap-2 p-1.5 rounded-full bg-surface border border-outline-variant shadow-sm">
                <button
                  type="button"
                  onClick={() => setViewMode('flow')}
                  aria-label="Flow view"
                  aria-pressed={viewMode === 'flow'}
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    viewMode === 'flow'
                      ? 'bg-on-surface text-surface'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">account_tree</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('kanban')}
                  aria-label="Kanban view"
                  aria-pressed={viewMode === 'kanban'}
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    viewMode === 'kanban'
                      ? 'bg-on-surface text-surface'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">view_kanban</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    viewMode === 'grid'
                      ? 'bg-on-surface text-surface'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">grid_view</span>
                </button>
              </div>

              <div className="flex flex-col gap-2 items-center">
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      lang === 'th'
                        ? `มีทั้งหมด ${allTasks.length} งาน (${doneTasks.length} เสร็จแล้ว)`
                        : `${allTasks.length} total tasks (${doneTasks.length} done)`
                    )
                  }
                  aria-label="Task summary"
                  className="w-9 h-9 rounded-full bg-surface border border-outline-variant text-on-surface-variant hover:bg-surface-container-low flex items-center justify-center shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">notifications</span>
                </button>
                <div className="flex flex-col gap-1 p-1 rounded-full bg-surface border border-outline-variant shadow-sm">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.06, Number((z + 0.04).toFixed(2))))}
                    aria-label="Zoom in"
                    className="w-7 h-7 rounded-full text-on-surface-variant hover:bg-surface-container-low flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.92, Number((z - 0.04).toFixed(2))))}
                    aria-label="Zoom out"
                    className="w-7 h-7 rounded-full text-on-surface-variant hover:bg-surface-container-low flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">remove</span>
                  </button>
                </div>
              </div>
            </aside>

            {/* Connected Flow / Kanban / Grid Container */}
            <div className="flex-1 flex flex-col justify-between gap-6 relative">
              {viewMode === 'flow' && (
                <div
                  className="relative transition-transform origin-top"
                  style={{ transform: `scale(${zoom})` }}
                >
                  {/* Dashed SVG Connector Lines (Desktop) */}
                  <svg
                    className="hidden md:block absolute inset-0 w-full h-full pointer-events-none z-0"
                    aria-hidden="true"
                    viewBox="0 0 800 560"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M 355 95 H 400 V 185 H 445"
                      fill="none"
                      stroke="#5D688A"
                      strokeOpacity="0.35"
                      strokeWidth="1.75"
                      strokeDasharray="5 5"
                    />
                    <path
                      d="M 355 275 H 400 V 185"
                      fill="none"
                      stroke="#5D688A"
                      strokeOpacity="0.35"
                      strokeWidth="1.75"
                      strokeDasharray="5 5"
                    />
                    <path
                      d="M 400 275 V 395 H 445"
                      fill="none"
                      stroke="#5D688A"
                      strokeOpacity="0.35"
                      strokeWidth="1.75"
                      strokeDasharray="5 5"
                    />
                    <path
                      d="M 355 465 H 400 V 395"
                      fill="none"
                      stroke="#5D688A"
                      strokeOpacity="0.35"
                      strokeWidth="1.75"
                      strokeDasharray="5 5"
                    />
                  </svg>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 items-start relative z-10">
                    {/* Left Column */}
                    <div className="flex flex-col gap-5">
                      {/* Card 1: To Do */}
                      <article className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-col gap-1">
                            <h2 className="font-title text-title-lg text-on-surface">
                              {lang === 'th' ? 'รอดำเนินการ (To Do)' : 'To Do'}
                            </h2>
                            <p className="text-body-sm text-on-surface-variant">
                              {todoTasks.length === 0
                                ? lang === 'th'
                                  ? 'ยังไม่มีงานในรายการ To Do'
                                  : 'No tasks queued in To Do yet.'
                                : `${todoTasks.length} ${lang === 'th' ? 'งานที่รอเริ่มทำ' : 'tasks queued'}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openModalForStage('todo')}
                            className="w-9 h-9 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0 hover:opacity-90"
                            aria-label="Add task to To Do"
                          >
                            <span className="material-symbols-outlined text-[18px]">add</span>
                          </button>
                        </div>

                        {todoTasks.length > 0 && (
                          <div className="flex flex-col gap-2">{todoTasks.map(renderTaskPill)}</div>
                        )}

                        <div className="pt-1 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-md">
                            <span className="w-2 h-2 rounded-full bg-secondary" />
                            <span>
                              {todoTasks.length} {lang === 'th' ? 'งาน' : 'Tasks'}
                            </span>
                          </span>
                          <span className="text-body-sm text-on-surface-variant">
                            {todoTasks.length === 0 ? t('Empty') : lang === 'th' ? 'พร้อมเริ่ม' : 'Ready'}
                          </span>
                        </div>
                      </article>

                      {/* Card 2: In Progress (Spotlight Tilted Pastel Card) */}
                      <article className="bg-secondary-container/55 rounded-2xl border border-outline-variant p-5 shadow-md md:-rotate-1 flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-col gap-1">
                            <h2 className="font-title text-title-lg text-on-surface">
                              {lang === 'th' ? 'กำลังดำเนินการ (In Progress)' : 'In Progress'}
                            </h2>
                            <p className="text-body-sm text-on-surface-variant">
                              {inProgressTasks.length === 0
                                ? lang === 'th'
                                  ? 'ยังไม่มีงานที่กำลังทำอยู่'
                                  : 'No active tasks running right now.'
                                : `${inProgressTasks.length} ${lang === 'th' ? 'งานกำลังเดินหน้า' : 'active tasks'}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openModalForStage('inProgress')}
                            aria-label="Add In Progress task"
                            className="w-10 h-10 rounded-full bg-surface text-on-surface flex items-center justify-center shadow-sm shrink-0 hover:scale-105 transition-transform"
                          >
                            <span className="material-symbols-outlined text-[20px]">play_arrow</span>
                          </button>
                        </div>

                        {inProgressTasks.length > 0 && (
                          <div className="flex flex-col gap-2">
                            {inProgressTasks.map(renderTaskPill)}
                          </div>
                        )}

                        <div className="pt-1 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface text-on-surface font-label text-label-md">
                            <span className="material-symbols-outlined text-[16px]">schedule</span>
                            <span>
                              {inProgressTasks.length} {lang === 'th' ? 'กำลังทำ' : 'Active'}
                            </span>
                          </span>
                          <span className="text-body-sm text-on-surface-variant">
                            {new Set(inProgressTasks.map((i) => i.assignee).filter(Boolean)).size}{' '}
                            {lang === 'th' ? 'ผู้รับผิดชอบ' : 'Assignees'}
                          </span>
                        </div>
                      </article>

                      {/* Card 3: Backlog */}
                      <article className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-col gap-1">
                            <h2 className="font-title text-title-lg text-on-surface">Backlog</h2>
                            <p className="text-body-sm text-on-surface-variant">
                              {lang === 'th'
                                ? 'ไอเดียและงานสำหรับรอบถัดไป'
                                : 'Future ideas and unscheduled items.'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openModalForStage('backlog')}
                            aria-label="Add Backlog item"
                            className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:text-on-surface flex items-center justify-center shrink-0"
                          >
                            <span className="material-symbols-outlined text-[18px]">lock</span>
                          </button>
                        </div>

                        {backlogTasks.length > 0 && (
                          <div className="flex flex-col gap-2">
                            {backlogTasks.map(renderTaskPill)}
                          </div>
                        )}

                        <div className="pt-1 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-md">
                            {backlogTasks.length} {lang === 'th' ? 'ในคลัง' : 'Queued'}
                          </span>
                          <span className="text-body-sm text-on-surface-variant">
                            {backlogTasks.length === 0 ? t('Empty') : lang === 'th' ? 'รอจัดคิว' : 'Queued'}
                          </span>
                        </div>
                      </article>
                    </div>

                    {/* Right Column: 3 Stat Tiles + Review + Completed */}
                    <div className="flex flex-col gap-5">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="px-3 py-3.5 rounded-2xl bg-primary-container/50 border border-outline-variant/60 flex flex-col items-center text-center">
                          <span className="font-headline text-headline-sm text-on-surface tabular-nums">
                            {allTasks.length}
                          </span>
                          <span className="text-body-sm text-on-surface-variant">
                            {lang === 'th' ? 'ทั้งหมด' : 'Total'}
                          </span>
                        </div>
                        <div className="px-3 py-3.5 rounded-2xl bg-success-container border border-outline-variant/60 flex flex-col items-center text-center">
                          <span className="font-headline text-headline-sm text-on-success-container tabular-nums">
                            {doneTasks.length}
                          </span>
                          <span className="text-body-sm text-on-success-container">
                            {lang === 'th' ? 'เสร็จแล้ว' : 'Completed'}
                          </span>
                        </div>
                        <div className="px-3 py-3.5 rounded-2xl bg-surface border border-outline-variant flex flex-col items-center text-center">
                          <span className="font-headline text-headline-sm text-on-surface tabular-nums">
                            {todoTasks.length}
                          </span>
                          <span className="text-body-sm text-on-surface-variant">{t('To Do')}</span>
                        </div>
                      </div>

                      {/* Card 4: In Review */}
                      <article className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-col gap-1">
                            <h2 className="font-title text-title-lg text-on-surface">
                              {lang === 'th' ? 'รอตรวจสอบ (In Review)' : 'In Review'}
                            </h2>
                            <p className="text-body-sm text-on-surface-variant">
                              {reviewTasks.length === 0
                                ? lang === 'th'
                                  ? 'ยังไม่มีงานที่รอเพื่อนร่วมทีมตรวจ'
                                  : 'No deliverables waiting for feedback.'
                                : `${reviewTasks.length} ${lang === 'th' ? 'รายการรอตรวจ' : 'awaiting review'}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openModalForStage('review')}
                            aria-label="Add review item"
                            className="w-9 h-9 rounded-full bg-orange-container text-on-orange-container flex items-center justify-center shrink-0"
                          >
                            <span className="material-symbols-outlined text-[18px]">rate_review</span>
                          </button>
                        </div>

                        {reviewTasks.length > 0 && (
                          <div className="flex flex-col gap-2">
                            {reviewTasks.map(renderTaskPill)}
                          </div>
                        )}

                        <div className="pt-1 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-md">
                            <span className="w-2 h-2 rounded-full bg-orange" />
                            <span>
                              {reviewTasks.length} {lang === 'th' ? 'รอตรวจ' : 'Pending'}
                            </span>
                          </span>
                          <span className="text-body-sm text-on-surface-variant">
                            {reviewTasks.length === 0 ? t('Empty') : lang === 'th' ? 'กำลังตรวจ' : 'Reviewing'}
                          </span>
                        </div>
                      </article>

                      {/* Card 5: Completed */}
                      <article className="bg-surface rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-col gap-1">
                            <h2 className="font-title text-title-lg text-on-surface">
                              {lang === 'th' ? 'เสร็จสิ้น (Completed)' : 'Completed'}
                            </h2>
                            <p className="text-body-sm text-on-surface-variant">
                              {doneTasks.length === 0
                                ? lang === 'th'
                                  ? 'งานที่ทำสำเร็จแล้วจะแสดงที่นี่'
                                  : 'Finished tasks will appear here.'
                                : `${doneTasks.length} ${lang === 'th' ? 'งานสำเร็จแล้ว' : 'completed'}`}
                            </p>
                          </div>
                          <span className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-[18px]">check_circle</span>
                          </span>
                        </div>

                        {doneTasks.length > 0 && (
                          <div className="flex flex-col gap-2">
                            {doneTasks.map(renderTaskPill)}
                          </div>
                        )}

                        <div className="pt-1 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-md">
                            <span className="w-2 h-2 rounded-full bg-success" />
                            <span>
                              {doneTasks.length} {t('Done')}
                            </span>
                          </span>
                          <span className="text-body-sm text-on-surface-variant">
                            {doneTasks.length === 0 ? t('Empty') : lang === 'th' ? 'เรียบร้อย' : 'Complete'}
                          </span>
                        </div>
                      </article>
                    </div>
                  </div>
                </div>
              )}

              {viewMode === 'kanban' && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {(['todo', 'inProgress', 'review', 'done'] as TaskStage[]).map((stageKey) => {
                    const items = byStage(stageKey);
                    const meta = STAGE_META[stageKey];
                    return (
                      <div
                        key={stageKey}
                        className="bg-surface rounded-2xl border border-outline-variant p-4 flex flex-col gap-3 min-h-[260px]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${meta.badgeClass}`}>
                            {lang === 'th' ? meta.labelTh : meta.label} ({items.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => openModalForStage(stageKey)}
                            className="w-7 h-7 rounded-full bg-surface-container-low hover:bg-primary hover:text-on-primary flex items-center justify-center"
                            aria-label={`Add task to ${meta.label}`}
                          >
                            <span className="material-symbols-outlined text-[16px]">add</span>
                          </button>
                        </div>
                        <div className="flex flex-col gap-2">
                          {items.length === 0 ? (
                            <p className="text-body-sm text-on-surface-variant py-6 text-center border border-dashed border-outline-variant rounded-xl">
                              {t('Empty')}
                            </p>
                          ) : (
                            items.map(renderTaskPill)
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {viewMode === 'grid' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredTasks.length === 0 ? (
                    <div className="sm:col-span-2 rounded-2xl border border-dashed border-outline-variant bg-surface-container-low p-10 text-center flex flex-col items-center gap-3">
                      <span className="material-symbols-outlined text-[32px] text-on-surface-variant">
                        checklist
                      </span>
                      <p className="text-body-md text-on-surface-variant">
                        {lang === 'th' ? 'ยังไม่มีงานในบอร์ดนี้' : 'No tasks on this board yet.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => openModalForStage('todo')}
                        className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md"
                      >
                        {lang === 'th' ? '+ เพิ่มงานใหม่' : '+ Create Task'}
                      </button>
                    </div>
                  ) : (
                    filteredTasks.map((task) => renderTaskPill(task))
                  )}
                </div>
              )}

              {/* Bottom-Center Floating Black Pill Dock */}
              <div className="flex justify-center pt-2">
                <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-on-surface text-surface shadow-lg">
                  <button
                    type="button"
                    onClick={() => openModalForStage('todo')}
                    aria-label="Add To Do"
                    title="Add To Do"
                    className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">checklist</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openModalForStage('inProgress')}
                    aria-label="Add In Progress"
                    title="Add In Progress"
                    className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">bolt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openModalForStage('review')}
                    aria-label="Add In Review"
                    title="Add In Review"
                    className="w-8 h-8 rounded-full bg-orange-container text-on-orange-container flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">rate_review</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openModalForStage('done')}
                    aria-label="Add Completed"
                    title="Add Completed"
                    className="w-8 h-8 rounded-full bg-success-container text-on-success-container flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">task_alt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openModalForStage('todo')}
                    aria-label="Create new task"
                    className="w-8 h-8 rounded-full bg-surface/20 text-surface hover:bg-surface/30 flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiOpen((prev) => !prev)}
                    aria-label="AI Task Planner"
                    className="inline-flex items-center gap-1.5 pl-2.5 pr-3 h-8 rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-sm"
                  >
                    <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
                    <span>AI Planner</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Height Right Sidebar: Upcoming Tasks (4 cols) */}
        <aside className="lg:col-span-4 bg-surface border-t lg:border-t-0 lg:border-l border-outline-variant p-6 md:p-8 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">
              {lang === 'th' ? 'งานที่กำลังจะถึงกำหนด' : 'Upcoming Tasks'}
            </h2>
            <span className="material-symbols-outlined text-[20px] text-on-surface-variant">
              event_upcoming
            </span>
          </div>

          {upcomingTasks.length > 0 ? (
            <div className="flex flex-col gap-3.5">
              {upcomingTasks.map((task, idx) => (
                <div
                  key={task.id}
                  className={`rounded-2xl border border-outline-variant/60 p-4 flex flex-col gap-1.5 ${
                    idx === 0
                      ? 'bg-primary-container/35'
                      : idx === 1
                      ? 'bg-secondary-container/35'
                      : 'bg-orange-container/45'
                  }`}
                >
                  <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
                    <span className="font-label text-label-md text-on-surface">
                      {STAGE_META[task.stage].label}
                    </span>
                    <span className="tabular-nums">{task.dueDate}</span>
                  </div>
                  <p className="font-label text-label-lg text-on-surface">{task.title}</p>
                  {task.assignee && (
                    <span className="text-[11px] text-on-surface-variant">{task.assignee}</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              <div className="rounded-2xl bg-primary-container/35 border border-outline-variant/60 p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
                  <span className="font-label text-label-md text-on-surface">Milestone</span>
                  <span>—</span>
                </div>
                <p className="text-body-sm text-on-surface-variant">
                  {lang === 'th' ? 'ยังไม่มี Milestone ที่กำหนดวัน' : 'No upcoming milestone scheduled.'}
                </p>
              </div>

              <div className="rounded-2xl bg-secondary-container/35 border border-outline-variant/60 p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
                  <span className="font-label text-label-md text-on-surface">Task</span>
                  <span>—</span>
                </div>
                <p className="text-body-sm text-on-surface-variant">
                  {lang === 'th'
                    ? 'ยังไม่มีงานที่ระบุวันครบกำหนด'
                    : 'No assigned tasks with due dates yet.'}
                </p>
              </div>

              <div className="rounded-2xl bg-orange-container/45 border border-outline-variant/60 p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
                  <span className="font-label text-label-md text-on-surface">Review</span>
                  <span>—</span>
                </div>
                <p className="text-body-sm text-on-surface-variant">
                  {lang === 'th' ? 'ยังไม่มีรอบตรวจงานทีม' : 'No team reviews scheduled.'}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => openModalForStage('todo')}
            className="w-full py-3 rounded-2xl border border-dashed border-outline-variant bg-background hover:border-primary text-on-surface font-label text-label-md flex items-center justify-center gap-2 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">add_task</span>
            <span>{lang === 'th' ? '+ กำหนดตารางงานใหม่' : 'Schedule a task'}</span>
          </button>
        </aside>
      </main>

      {/* Create New Task Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create new task"
        >
          <div className="bg-surface rounded-2xl border border-outline-variant max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                {lang === 'th' ? 'สร้างงานใหม่ (New Task)' : 'Create New Task'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full hover:bg-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="flex flex-col gap-3.5">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">
                  {lang === 'th' ? 'ชื่องาน' : 'Task Title'}
                </span>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder={lang === 'th' ? 'เช่น ออกแบบ Wireframe หน้าแรก' : 'e.g. Design landing wireframe'}
                  className="px-3.5 py-2.5 rounded-xl bg-background border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-on-surface">
                    {lang === 'th' ? 'สถานะ (Stage)' : 'Stage'}
                  </span>
                  <select
                    value={taskStage}
                    onChange={(e) => setTaskStage(e.target.value as TaskStage)}
                    className="px-3 py-2.5 rounded-xl bg-background border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="todo">To Do</option>
                    <option value="inProgress">In Progress</option>
                    <option value="review">In Review</option>
                    <option value="backlog">Backlog</option>
                    <option value="done">Completed</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-on-surface">
                    {lang === 'th' ? 'ความสำคัญ' : 'Priority'}
                  </span>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as 'High' | 'Medium' | 'Low')}
                    className="px-3 py-2.5 rounded-xl bg-background border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-on-surface">
                    {lang === 'th' ? 'วันครบกำหนด' : 'Due Date'}
                  </span>
                  <input
                    type="date"
                    value={taskDue}
                    onChange={(e) => setTaskDue(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-background border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-on-surface">
                    {lang === 'th' ? 'ผู้รับผิดชอบ' : 'Assignee'}
                  </span>
                  <input
                    type="text"
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
                    placeholder={lang === 'th' ? 'ชื่อสมาชิก' : 'Member name'}
                    className="px-3 py-2 rounded-xl bg-background border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-outline-variant font-label text-label-md text-on-surface-variant"
                >
                  {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:opacity-90"
                >
                  {lang === 'th' ? 'บันทึกงาน' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DesktopFooter />
      <MobileBottomNav activeTab="task-board" />

      <AiCoachPopover
        open={aiOpen}
        onOpenChange={setAiOpen}
        title="AI Task Planner"
        subtitle={lang === 'th' ? 'ช่วยแตก Task และจัดลำดับงานในบอร์ด' : 'Break goals into clear board tasks'}
        welcomeMessage={
          lang === 'th'
            ? 'บอกเป้าหมาย Sprint หรือสิ่งที่ติดขัดได้เลยครับ เดี๋ยวผมช่วยแตก Task และจัดลำดับความสำคัญให้'
            : 'Share your sprint goal or blocker and I will break it down into concrete board tasks.'
        }
        placeholder={lang === 'th' ? 'ขอให้ AI ช่วยวางแผน Task...' : 'Ask AI Task Planner...'}
        roleName="AI Task Planner"
        contextInfo={`Project: ${activeProject?.title || 'None'}. Total tasks: ${allTasks.length} (${todoTasks.length} To Do, ${inProgressTasks.length} In Progress, ${reviewTasks.length} Review, ${doneTasks.length} Done).`}
        chips={[
          {
            label: lang === 'th' ? 'แตกงานเปิดตัว MVP' : 'MVP Breakdown',
            prompt:
              lang === 'th'
                ? 'ช่วยแตกงาน 5 ข้อสำหรับสร้าง MVP ให้เสร็จภายใน 2 สัปดาห์'
                : 'Break down 5 concrete tasks to ship an MVP in 2 weeks.',
          },
          {
            label: lang === 'th' ? 'ลดคอขวดงาน' : 'Unblock Sprint',
            prompt:
              lang === 'th'
                ? 'ช่วยแนะนำวิธีจัดลำดับงานเมื่อมีงานค้างใน To Do และ In Progress เยอะ'
                : 'How should we prioritize when To Do and In Progress tasks stack up?',
          },
        ]}
        showTriggerButton
        triggerLabel="AI Task Planner"
      />
    </div>
  );
}
