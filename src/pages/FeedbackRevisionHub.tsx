import { useState } from 'react';
import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { DesktopFooter, MobileBottomNav } from '../components/AppChrome';
import { AiCoachPopover } from '../components/AiCoachPopover';
import { ASSETS } from '../constants/assets';
import type { ProjectFeedback } from '../types';

export function FeedbackRevisionHub() {
  const {
    activeProject,
    createProject,
    addRevision,
    addFeedback,
    toggleVoteFeedback,
    updateFeedbackStatus,
    convertFeedbackToTask,
    navigate,
    lang,
    t,
    showToast,
  } = useCollabora();

  const [revFormOpen, setRevFormOpen] = useState(false);
  const [revVersion, setRevVersion] = useState('');
  const [revLink, setRevLink] = useState('');
  const [revNotes, setRevNotes] = useState('');

  const [fbFormOpen, setFbFormOpen] = useState(false);
  const [fbType, setFbType] = useState<ProjectFeedback['type']>('suggestion');
  const [fbTarget, setFbTarget] = useState('Overall Experience');
  const [fbText, setFbText] = useState('');

  const [statusFilter, setStatusFilter] = useState<'all' | ProjectFeedback['status']>('all');
  const [versionFilter, setVersionFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [aiOpen, setAiOpen] = useState(false);

  const feedbacks = activeProject?.feedbacks || [];
  const revisions = activeProject?.revisions || [];

  const resolvedCount = feedbacks.filter((f) => f.status === 'resolved').length;
  const suggestionCount = feedbacks.filter((f) => f.type === 'suggestion').length;
  const critiqueCount = feedbacks.filter((f) => f.type === 'critique').length;
  const questionCount = feedbacks.filter((f) => f.type === 'question').length;
  const maxTypeCount = Math.max(1, feedbacks.length);

  const actionItems = (activeProject?.tasks || []).filter((task) =>
    task.source?.startsWith('Feedback')
  );

  const filteredFeedbacks = feedbacks.filter((fb) => {
    const matchStatus = statusFilter === 'all' || fb.status === statusFilter;
    const matchSearch =
      !searchQuery.trim() ||
      `${fb.text} ${fb.author} ${fb.target}`
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
    return matchStatus && matchSearch;
  });

  const ensureProject = () => {
    if (activeProject) return activeProject.id;
    const created = createProject({
      title: lang === 'th' ? 'โปรเจกต์ใหม่ของฉัน' : 'My COLLABORA Project',
      summary: lang === 'th' ? 'สร้างจาก Feedback Hub' : 'Created from Feedback & Revision Hub.',
      category: 'Design',
      roles: ['Creator'],
      status: 'active',
    });
    return created.id;
  };

  const handleSaveRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revVersion.trim() || !revNotes.trim()) return;
    const pid = ensureProject();
    addRevision(pid, {
      version: revVersion.trim(),
      date: new Date().toISOString().slice(0, 10),
      notes: revNotes.trim(),
      link: revLink.trim() || undefined,
    });
    setRevVersion('');
    setRevLink('');
    setRevNotes('');
    setRevFormOpen(false);
    showToast(lang === 'th' ? 'บันทึกเวอร์ชันใหม่แล้ว' : 'Revision recorded');
  };

  const handlePostFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbText.trim()) return;
    const pid = ensureProject();
    addFeedback(pid, {
      type: fbType,
      target: fbTarget.trim() || 'General',
      text: fbText.trim(),
    });
    setFbText('');
    setFbFormOpen(false);
    showToast(lang === 'th' ? 'ส่ง Feedback เรียบร้อยแล้ว' : 'Feedback posted');
  };

  const handleConvert = (feedbackId: string) => {
    if (!activeProject) return;
    convertFeedbackToTask(activeProject.id, feedbackId);
    showToast(lang === 'th' ? 'แปลงเป็น Task บนบอร์ดแล้ว' : 'Converted to Action Task');
  };

  const aiContext = activeProject
    ? `Project: ${activeProject.title} (${activeProject.version}). Revisions: ${revisions.length}. Feedback total: ${feedbacks.length} (Suggestions: ${suggestionCount}, Critiques: ${critiqueCount}, Questions: ${questionCount}, Resolved: ${resolvedCount}). Recent feedback: ${feedbacks
        .slice(0, 4)
        .map((f) => `[${f.type}] ${f.text}`)
        .join(' | ')}`
    : 'No active project yet.';

  return (
    <div className="bg-background text-on-surface font-body min-h-screen flex flex-col">
      <TopBar activeTab="feedback-hub" activeLabel="Feedback Hub" activeIcon="reviews" />

      <main className="flex-1 max-w-[1440px] w-full mx-auto p-5 md:p-8 pb-24 md:pb-12 flex flex-col gap-6">
        {/* Breadcrumb & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(activeProject ? 'project-detail' : 'explore')}
            className="inline-flex items-center gap-2 text-label-md text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>
              {lang === 'th' ? 'กลับไปหน้ารายละเอียดโปรเจกต์' : 'Back to Project Detail'}
            </span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('task-board')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">account_tree</span>
              <span>{t('Task Board')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('workspace')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">workspaces</span>
              <span>{lang === 'th' ? 'เปิด Workspace' : 'Open Workspace'}</span>
            </button>
          </div>
        </div>

        {/* Project Context & Summary Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-surface via-surface to-primary-container/30 border border-outline-variant p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
          <div
            className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-orange-container/45 blur-2xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute right-24 -bottom-16 w-48 h-48 rounded-full bg-primary-container/35 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
            <div className="relative shrink-0 self-start sm:self-center">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-background border border-dashed border-outline-variant flex items-center justify-center text-on-surface-variant shadow-sm overflow-hidden">
                {activeProject?.coverUrl ? (
                  <img
                    src={activeProject.coverUrl}
                    alt={activeProject.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="material-symbols-outlined text-[32px]">rate_review</span>
                )}
              </div>
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-on-surface text-surface font-label text-[11px] shadow-sm whitespace-nowrap">
                {activeProject?.version || 'v0.0'}
              </span>
            </div>

            <div className="flex flex-col gap-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      activeProject ? 'bg-success' : 'bg-outline-variant'
                    }`}
                  />
                  <span>
                    {activeProject
                      ? activeProject.title
                      : lang === 'th'
                      ? 'ยังไม่มีโปรเจกต์'
                      : 'No Active Project'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                  <span className="material-symbols-outlined text-[13px]">auto_awesome</span>
                  <span>AI Ready</span>
                </span>
              </div>
              <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface tracking-tight">
                Feedback &amp; Revision Hub
              </h1>
              <p className="text-body-md text-on-surface-variant max-w-2xl">
                {lang === 'th'
                  ? 'รวบรวมความเห็นจากชุมชน ให้ AI ช่วยสรุปเป็น Action Plan และติดตามการพัฒนาข้ามเวอร์ชัน'
                  : 'Collect community critiques, turn them into an AI action plan, and track revisions across versions.'}
              </p>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-3 rounded-2xl bg-background/95 border border-outline-variant divide-x divide-outline-variant shadow-sm shrink-0">
            <div className="px-5 py-3.5 flex flex-col items-center justify-center text-center min-w-[92px]">
              <div className="font-headline text-headline-md text-on-surface leading-tight tabular-nums">
                {feedbacks.length}
              </div>
              <div className="text-label-sm text-on-surface-variant mt-0.5">Feedback</div>
            </div>
            <div className="px-5 py-3.5 flex flex-col items-center justify-center text-center min-w-[92px]">
              <div className="font-headline text-headline-md text-on-surface leading-tight tabular-nums">
                {resolvedCount}
              </div>
              <div className="text-label-sm text-on-surface-variant mt-0.5">
                {lang === 'th' ? 'แก้ไขแล้ว' : 'Resolved'}
              </div>
            </div>
            <div className="px-5 py-3.5 flex flex-col items-center justify-center text-center min-w-[92px]">
              <div className="font-headline text-headline-md text-on-surface leading-tight tabular-nums">
                {revisions.length}
              </div>
              <div className="text-label-sm text-on-surface-variant mt-0.5">
                {lang === 'th' ? 'เวอร์ชัน' : 'Revisions'}
              </div>
            </div>
          </div>
        </section>

        {/* Revision Tracking Timeline */}
        <section
          className="rounded-2xl bg-surface border border-outline-variant p-4 md:p-5 flex flex-col gap-3.5"
          aria-labelledby="revisionHeading"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary">history</span>
              <h2 id="revisionHeading" className="font-headline text-title-lg text-on-surface">
                Revision Tracking
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-background border border-outline-variant text-label-sm text-on-surface-variant font-label">
                {revisions.length} Versions
              </span>
              <button
                type="button"
                onClick={() => setRevFormOpen((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-[14px]">add</span>
                <span>Record Revision</span>
              </button>
            </div>
          </div>

          {revFormOpen && (
            <form
              onSubmit={handleSaveRevision}
              className="rounded-xl bg-background border border-outline-variant p-4 flex flex-col gap-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={revVersion}
                  onChange={(e) => setRevVersion(e.target.value)}
                  placeholder="Version (e.g. v1.1)"
                  className="rounded-lg bg-surface border border-outline-variant text-body-sm text-on-surface px-3 py-2 focus:border-primary focus:outline-none"
                />
                <input
                  type="url"
                  value={revLink}
                  onChange={(e) => setRevLink(e.target.value)}
                  placeholder="Updated Link (optional)"
                  className="sm:col-span-2 rounded-lg bg-surface border border-outline-variant text-body-sm text-on-surface px-3 py-2 focus:border-primary focus:outline-none"
                />
              </div>
              <input
                type="text"
                required
                value={revNotes}
                onChange={(e) => setRevNotes(e.target.value)}
                placeholder={
                  lang === 'th'
                    ? 'อธิบายสิ่งที่ปรับปรุงจาก Feedback ในเวอร์ชันนี้...'
                    : 'What improved in this revision based on feedback?'
                }
                className="rounded-lg bg-surface border border-outline-variant text-body-sm text-on-surface px-3 py-2 focus:border-primary focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRevFormOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-outline-variant text-label-sm font-label text-on-surface-variant"
                >
                  {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-primary text-on-primary text-label-sm font-label hover:opacity-90"
                >
                  Save Revision
                </button>
              </div>
            </form>
          )}

          {revisions.length === 0 ? (
            <div className="rounded-xl bg-background border border-dashed border-outline-variant p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">commit</span>
                </span>
                <div>
                  <p className="font-title text-title-md text-on-surface">
                    {lang === 'th' ? 'ยังไม่มีประวัติเวอร์ชัน' : 'No version history yet'}
                  </p>
                  <p className="text-body-sm text-on-surface-variant">
                    {lang === 'th'
                      ? 'เมื่อคุณสร้างโปรเจกต์และอัปเดตเวอร์ชันใหม่ ประวัติการพัฒนาจะแสดงที่นี่'
                      : 'Once you create a project and ship updates, your version timeline will appear here.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('create-project')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface border border-outline-variant font-label text-label-md text-on-surface hover:border-primary transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>{t('Create Project')}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {revisions.map((rev, idx) => (
                <article
                  key={rev.id}
                  className="rounded-xl bg-background border border-outline-variant p-4 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        idx === 0
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {rev.version}
                    </span>
                    <span className="text-[11px] text-on-surface-variant tabular-nums">
                      {rev.date}
                    </span>
                  </div>
                  <p className="text-body-sm text-on-surface leading-snug">{rev.notes}</p>
                  {rev.link && (
                    <a
                      href={rev.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[12px] font-label text-primary hover:underline truncate"
                    >
                      {rev.link}
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Action Items converted from Feedback */}
        {actionItems.length > 0 && (
          <section className="rounded-2xl bg-primary-container/25 border border-outline-variant p-4 md:p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-primary">
                  task_alt
                </span>
                <h2 className="font-title text-title-md text-on-surface">
                  {lang === 'th' ? 'Action Items จาก Feedback' : 'Converted Action Items'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('task-board')}
                className="font-label text-label-md text-primary hover:underline"
              >
                {t('Open Task Board')} →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {actionItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-surface border border-outline-variant px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="text-body-sm text-on-surface truncate">{item.title}</span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[10px] font-label shrink-0">
                    {item.stage}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Community Feedback & Management */}
        <section className="w-full flex flex-col gap-4">
          <div className="rounded-2xl bg-surface border border-outline-variant p-6 md:p-8 flex flex-col gap-6">
            {/* Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md text-on-surface">
                Community Feedback
              </h2>
              <select
                value={versionFilter}
                onChange={(e) => setVersionFilter(e.target.value)}
                aria-label="Filter by cycle"
                className="rounded-lg bg-background border border-outline-variant text-label-md font-label text-on-surface px-3.5 py-2 focus:border-primary focus:outline-none"
              >
                <option value="all">All Versions</option>
                {revisions.map((r) => (
                  <option key={r.id} value={r.version}>
                    {r.version}
                  </option>
                ))}
              </select>
            </div>

            {/* 3-Column Summary Metrics Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-outline-variant">
              <div className="flex flex-col gap-1">
                <span className="text-label-md text-on-surface-variant">Total Feedback</span>
                <div className="flex items-center gap-2.5">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {feedbacks.length}
                  </span>
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
                    {feedbacks.length > 0 ? `${resolvedCount} resolved` : '—'}
                  </span>
                </div>
                <span className="text-label-sm text-on-surface-variant">
                  {feedbacks.length === 0
                    ? lang === 'th'
                      ? 'รอรับความเห็นแรกจากชุมชน'
                      : 'Waiting for first community review'
                    : lang === 'th'
                    ? 'อัปเดตล่าสุดแบบเรียลไทม์'
                    : 'Live feedback tracked across cycles'}
                </span>
              </div>

              <div className="flex flex-col gap-1 sm:border-l sm:border-outline-variant sm:pl-6">
                <span className="text-label-md text-on-surface-variant">Average Clarity</span>
                <div className="flex items-center gap-2.5">
                  <span className="font-headline text-headline-lg text-on-surface">
                    {feedbacks.length > 0 ? '4.8' : '—'}
                  </span>
                  <div className="flex items-center text-primary">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <span
                        key={star}
                        className={`material-symbols-outlined text-[18px] ${
                          feedbacks.length > 0 ? 'text-primary' : 'text-outline-variant'
                        }`}
                      >
                        star
                      </span>
                    ))}
                  </div>
                </div>
                <span className="text-label-sm text-on-surface-variant">
                  {feedbacks.length === 0
                    ? lang === 'th'
                      ? 'ยังไม่มีคะแนนประเมิน'
                      : 'No ratings yet'
                    : lang === 'th'
                    ? 'คำแนะนำเชิงสร้างสรรค์จากผู้ใช้งาน'
                    : 'Constructive reviewer rating'}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 sm:border-l sm:border-outline-variant sm:pl-6 justify-center">
                <div className="flex items-center gap-2.5 text-label-sm">
                  <span className="w-16 text-on-surface-variant shrink-0">Suggestion</span>
                  <div className="flex-1 h-2 rounded-full bg-surface-container-low overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${(suggestionCount / maxTypeCount) * 100}%` }}
                    />
                  </div>
                  <span className="w-5 text-right text-on-surface font-label tabular-nums">
                    {suggestionCount}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-label-sm">
                  <span className="w-16 text-on-surface-variant shrink-0">Critique</span>
                  <div className="flex-1 h-2 rounded-full bg-surface-container-low overflow-hidden">
                    <div
                      className="h-full rounded-full bg-secondary transition-all"
                      style={{ width: `${(critiqueCount / maxTypeCount) * 100}%` }}
                    />
                  </div>
                  <span className="w-5 text-right text-on-surface font-label tabular-nums">
                    {critiqueCount}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-label-sm">
                  <span className="w-16 text-on-surface-variant shrink-0">Question</span>
                  <div className="flex-1 h-2 rounded-full bg-surface-container-low overflow-hidden">
                    <div
                      className="h-full rounded-full bg-warning transition-all"
                      style={{ width: `${(questionCount / maxTypeCount) * 100}%` }}
                    />
                  </div>
                  <span className="w-5 text-right text-on-surface font-label tabular-nums">
                    {questionCount}
                  </span>
                </div>
              </div>
            </div>

            {/* Compact Filter & Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="tablist"
                  aria-label="Filter feedback by status"
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-background border border-outline-variant"
                >
                  {(
                    [
                      { key: 'all', label: 'All' },
                      { key: 'open', label: 'Open' },
                      { key: 'in-progress', label: 'In Progress' },
                      { key: 'resolved', label: 'Resolved' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={statusFilter === tab.key}
                      onClick={() => setStatusFilter(tab.key)}
                      className={`px-3 py-1 rounded-md font-label text-label-md transition-colors ${
                        statusFilter === tab.key
                          ? 'bg-surface text-on-surface shadow-sm'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background border border-outline-variant focus-within:border-primary transition-colors">
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={lang === 'th' ? 'ค้นหา Feedback...' : 'Search feedback...'}
                    className="w-40 sm:w-48 bg-transparent border-0 focus:ring-0 focus:outline-none p-0 text-body-sm text-on-surface placeholder:text-on-surface-variant"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFbFormOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary font-label text-label-md hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-[16px]">add_comment</span>
                <span>{lang === 'th' ? 'ส่ง Feedback' : 'Post Feedback'}</span>
              </button>
            </div>

            {/* Collapsible Composer */}
            {fbFormOpen && (
              <form
                onSubmit={handlePostFeedback}
                className="rounded-xl bg-background border border-outline-variant p-4 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface">
                    {lang === 'th'
                      ? 'แสดงความคิดเห็นเพื่อช่วยพัฒนาโปรเจกต์'
                      : 'Share actionable feedback to improve the project'}
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={fbTarget}
                      onChange={(e) => setFbTarget(e.target.value)}
                      placeholder="Target area (e.g. UI, Pitch)"
                      className="rounded-full bg-surface border border-outline-variant text-label-sm px-3 py-1 focus:border-primary focus:outline-none"
                    />
                    <select
                      value={fbType}
                      onChange={(e) => setFbType(e.target.value as ProjectFeedback['type'])}
                      aria-label="Feedback category"
                      className="rounded-full bg-surface border border-outline-variant text-label-md font-label text-on-surface px-3 py-1 focus:border-primary focus:outline-none"
                    >
                      <option value="suggestion">Suggestion • ข้อเสนอแนะ</option>
                      <option value="critique">Critique • จุดที่ควรปรับ</option>
                      <option value="question">Question • คำถาม</option>
                    </select>
                  </div>
                </div>
                <textarea
                  rows={2}
                  required
                  value={fbText}
                  onChange={(e) => setFbText(e.target.value)}
                  placeholder={
                    lang === 'th'
                      ? 'พิมพ์ข้อเสนอแนะที่ชัดเจนและนำไปต่อยอดได้...'
                      : 'Write clear, constructive feedback...'
                  }
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant p-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setFbFormOpen(false)}
                    className="px-3.5 py-1.5 rounded-lg border border-outline-variant text-label-md font-label text-on-surface-variant hover:text-on-surface"
                  >
                    {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-on-primary font-label text-label-md hover:opacity-90 transition-opacity"
                  >
                    <span>{lang === 'th' ? 'ส่ง Feedback' : 'Post Feedback'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Feedback Feed */}
            {filteredFeedbacks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-outline-variant bg-background p-10 text-center flex flex-col items-center gap-2.5">
                <span className="w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">forum</span>
                </span>
                <h3 className="font-title text-title-md text-on-surface">
                  {lang === 'th' ? 'ยังไม่มี Feedback ในหมวดนี้' : 'No feedback yet'}
                </h3>
                <p className="text-body-sm text-on-surface-variant max-w-md">
                  {lang === 'th'
                    ? 'กดปุ่ม "ส่ง Feedback" ด้านบนเพื่อเริ่มต้นแลกเปลี่ยนความเห็นและแปลงเป็น Task บนบอร์ด'
                    : 'Click "Post Feedback" above to share suggestions and convert insights into board actions.'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-outline-variant">
                {filteredFeedbacks.map((fb) => (
                  <article key={fb.id} className="py-4 first:pt-0 last:pb-0 flex flex-col gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={fb.avatar}
                          alt={fb.author}
                          className="w-9 h-9 rounded-full object-cover border border-outline-variant shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-title text-title-md text-on-surface">
                              {fb.author}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[11px] font-label">
                              {fb.role}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-label uppercase ${
                                fb.type === 'suggestion'
                                  ? 'bg-primary-container text-on-primary-container'
                                  : fb.type === 'critique'
                                  ? 'bg-orange-container text-on-orange-container'
                                  : 'bg-yellow-container text-on-yellow-container'
                              }`}
                            >
                              {fb.type}
                            </span>
                          </div>
                          <span className="text-[11px] text-on-surface-variant">
                            {fb.target} · {fb.time}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          aria-label="Feedback status"
                          value={fb.status}
                          onChange={(e) =>
                            activeProject &&
                            updateFeedbackStatus(
                              activeProject.id,
                              fb.id,
                              e.target.value as ProjectFeedback['status']
                            )
                          }
                          className="rounded-full bg-background border border-outline-variant px-2.5 py-1 text-[11px] font-label text-on-surface focus:outline-none"
                        >
                          <option value="open">Open</option>
                          <option value="in-progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                    </div>

                    <p className="text-body-md text-on-surface leading-relaxed">{fb.text}</p>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => activeProject && toggleVoteFeedback(activeProject.id, fb.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-label-sm font-label transition-colors ${
                          fb.voted
                            ? 'bg-primary-container border-primary text-on-primary-container'
                            : 'bg-background border-outline-variant text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]">thumb_up</span>
                        <span>{fb.votes}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleConvert(fb.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-on-surface text-surface font-label text-label-sm hover:opacity-90"
                      >
                        <span className="material-symbols-outlined text-[15px]">add_task</span>
                        <span>+ Convert to Action</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <DesktopFooter />
      <MobileBottomNav activeTab="feedback-hub" />

      <AiCoachPopover
        open={aiOpen}
        onOpenChange={setAiOpen}
        showTriggerButton
        triggerLabel="AI Feedback Assistant"
        triggerAvatar={ASSETS.featureFeedbackMascot}
        title="AI Feedback Assistant"
        subtitle={lang === 'th' ? 'พร้อมจำบริบทโปรเจกต์ของคุณ' : 'Remembers your project & revision context'}
        welcomeMessage={
          lang === 'th'
            ? 'เมื่อมี Feedback เข้ามา ฉันพร้อมช่วยสรุปและจัดทำ Action Plan ให้ทันทีครับ'
            : 'Share your latest feedback or click a prompt below and I will turn it into a clear revision plan.'
        }
        placeholder={
          lang === 'th' ? 'ถาม AI เกี่ยวกับ Feedback ของคุณ...' : 'Ask AI about your feedback...'
        }
        roleName="AI Feedback Assistant"
        contextInfo={aiContext}
        chips={[
          {
            label: lang === 'th' ? 'สรุป Feedback' : 'Summarize Feedback',
            prompt:
              lang === 'th'
                ? 'ช่วยสรุปประเด็นสำคัญจาก Feedback ทั้งหมดและจัดลำดับสิ่งที่ควรแก้ก่อน'
                : 'Summarize the key themes across our project feedback and rank top fixes.',
          },
          {
            label: lang === 'th' ? 'วางแผนพัฒนา' : 'Next Revision Plan',
            prompt:
              lang === 'th'
                ? 'ช่วยวางแผน Action Plan สำหรับเวอร์ชันถัดไปจากบริบทโปรเจกต์นี้'
                : 'Create a prioritized action plan for our next version release.',
          },
        ]}
      />
    </div>
  );
}
