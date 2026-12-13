import { useState } from 'react';
import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { DesktopFooter, MobileBottomNav } from '../components/AppChrome';
import { AiCoachPopover } from '../components/AiCoachPopover';
import type { ProjectApplication } from '../types';

export function ApplicationManagement() {
  const {
    activeProject,
    updateApplicationStatus,
    navigate,
    lang,
    t,
    showToast,
  } = useCollabora();

  const [statusFilter, setStatusFilter] = useState<'All' | ProjectApplication['status']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [declineTarget, setDeclineTarget] = useState<ProjectApplication | null>(null);
  const [aiOpen, setAiOpen] = useState(false);

  const applications = activeProject?.applications || [];
  const pendingCount = applications.filter((a) => a.status === 'Pending').length;
  const acceptedCount = applications.filter((a) => a.status === 'Accepted').length;
  const declinedCount = applications.filter((a) => a.status === 'Declined').length;
  const reviewedPct =
    applications.length > 0
      ? Math.round(((acceptedCount + declinedCount) / applications.length) * 100)
      : 0;

  const filteredApps = applications.filter((app) => {
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      `${app.name} ${app.role} ${app.discipline} ${app.note}`
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleAccept = (app: ProjectApplication) => {
    if (!activeProject) return;
    updateApplicationStatus(activeProject.id, app.id, 'Accepted');
    showToast(
      lang === 'th'
        ? `รับ ${app.name} เข้าร่วมทีมในตำแหน่ง ${app.role} แล้ว`
        : `${app.name} accepted as ${app.role}`
    );
  };

  const confirmDecline = () => {
    if (!activeProject || !declineTarget) return;
    updateApplicationStatus(activeProject.id, declineTarget.id, 'Declined');
    showToast(
      lang === 'th'
        ? `อัปเดตสถานะใบสมัครของ ${declineTarget.name} แล้ว`
        : `Declined application from ${declineTarget.name}`
    );
    setDeclineTarget(null);
  };

  const rolesList = activeProject?.roles || [];

  return (
    <div className="bg-background text-on-surface font-body min-h-screen flex flex-col">
      <TopBar activeTab="applications" activeLabel="Applications" activeIcon="how_to_reg" />

      <main className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 pb-20 md:pb-0">
        {/* Left / Center Main Canvas (8 cols) */}
        <section className="lg:col-span-8 bg-background p-5 md:p-8 flex flex-col gap-6 relative">
          {/* Top Title + Pill Search Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('my-projects')}
                aria-label="Back to My Projects"
                className="w-9 h-9 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              </button>
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface">
                  {activeProject ? `${activeProject.title} — ${t('Applications')}` : t('Applications')}
                </h1>
                <p className="text-body-sm text-on-surface-variant">
                  {lang === 'th'
                    ? 'ตรวจสอบและคัดเลือกผู้สมัครเข้าร่วมทีมของคุณ'
                    : 'Review incoming collaborator applications.'}
                </p>
              </div>
            </div>

            <div className="relative w-full sm:w-64">
              <span
                className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'th' ? 'ค้นหาผู้สมัคร...' : 'Search'}
                aria-label="Search applications"
                className="w-full pl-10 pr-4 py-2 rounded-full bg-surface-container-low border border-outline-variant text-body-sm text-on-surface placeholder:text-on-surface-variant/80 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
          </div>

          {/* Status Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'All', label: `All (${applications.length})` },
                { key: 'Pending', label: `Pending (${pendingCount})` },
                { key: 'Accepted', label: `Accepted (${acceptedCount})` },
                { key: 'Declined', label: `Declined (${declinedCount})` },
              ] as const
            ).map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setStatusFilter(chip.key)}
                className={`px-4 py-2 rounded-full font-label text-label-md transition-colors ${
                  statusFilter === chip.key
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Applicant Grid or Reference-Inspired 3-Column Empty Slot Grid */}
          {filteredApps.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {filteredApps.map((app) => (
                <article
                  key={app.id}
                  className="bg-surface rounded-2xl border border-outline-variant overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  <div className="p-4 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-label ${
                          app.status === 'Accepted'
                            ? 'bg-success-container text-on-success-container'
                            : app.status === 'Declined'
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-yellow-container text-on-yellow-container'
                        }`}
                      >
                        {app.status}
                      </span>
                      <span className="w-11 h-11 rounded-full bg-primary-container text-on-primary-container font-label text-label-md flex items-center justify-center shrink-0">
                        {app.name.slice(0, 2).toUpperCase()}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-title text-title-md text-on-surface">{app.name}</h2>
                      <p className="text-body-sm text-primary font-label">{app.role}</p>
                      <p className="text-[11px] text-on-surface-variant mt-0.5">{app.discipline}</p>
                    </div>

                    {app.note && (
                      <p className="text-body-sm text-on-surface-variant line-clamp-3 bg-background rounded-xl p-2.5 border border-outline-variant/70">
                        {app.note}
                      </p>
                    )}
                  </div>

                  <div className="bg-surface-container-low px-4 py-3 flex items-center justify-between gap-2 border-t border-outline-variant/60">
                    <span className="text-[11px] text-on-surface-variant tabular-nums">
                      {app.appliedAt}
                    </span>
                    {app.status === 'Pending' ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDeclineTarget(app)}
                          className="px-2.5 py-1 rounded-full bg-surface border border-outline-variant text-label-sm font-label text-on-surface-variant hover:text-error"
                        >
                          {lang === 'th' ? 'ปฏิเสธ' : 'Decline'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAccept(app)}
                          className="px-3 py-1 rounded-full bg-primary text-on-primary text-label-sm font-label hover:opacity-90"
                        >
                          {lang === 'th' ? 'รับเข้าทีม' : 'Accept'}
                        </button>
                      </div>
                    ) : (
                      <span className="text-label-sm font-label text-on-surface-variant">
                        {app.status === 'Accepted'
                          ? lang === 'th'
                            ? 'เข้าร่วมทีมแล้ว'
                            : 'On Team'
                          : lang === 'th'
                          ? 'ปฏิเสธแล้ว'
                          : 'Declined'}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
              {/* Slot 1 */}
              <article className="bg-surface rounded-2xl border border-outline-variant overflow-hidden shadow-sm flex flex-col justify-between">
                <div className="p-4 flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-on-surface tabular-nums">—</span>
                    <span className="text-[11px] text-on-surface-variant">Pending</span>
                  </div>
                  <span className="w-12 h-12 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant shrink-0">
                    <span className="material-symbols-outlined text-[22px]">person</span>
                  </span>
                </div>
                <div className="px-4 pb-3 flex flex-col gap-0.5">
                  <p className="font-title text-title-md text-on-surface">No Applicant</p>
                  <p className="text-body-sm text-on-surface-variant">
                    {rolesList[0] || 'Role Slot 1'}
                  </p>
                </div>
                <div className="bg-primary-container/40 px-4 py-2.5 flex items-center justify-between text-body-sm text-on-surface-variant">
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                    <span>Empty</span>
                  </span>
                  <span className="material-symbols-outlined text-[16px]">graphic_eq</span>
                </div>
              </article>

              {/* Slot 2 */}
              <article className="bg-surface rounded-2xl border border-outline-variant overflow-hidden shadow-sm flex flex-col justify-between">
                <div className="p-4 flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-on-surface tabular-nums">—</span>
                    <span className="text-[11px] text-on-surface-variant">Pending</span>
                  </div>
                  <span className="w-12 h-12 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant shrink-0">
                    <span className="material-symbols-outlined text-[22px]">person</span>
                  </span>
                </div>
                <div className="px-4 pb-3 flex flex-col gap-0.5">
                  <p className="font-title text-title-md text-on-surface">No Applicant</p>
                  <p className="text-body-sm text-on-surface-variant">
                    {rolesList[1] || 'Role Slot 2'}
                  </p>
                </div>
                <div className="bg-orange-container/50 px-4 py-2.5 flex items-center justify-between text-body-sm text-on-surface-variant">
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                    <span>Empty</span>
                  </span>
                  <span className="material-symbols-outlined text-[16px]">graphic_eq</span>
                </div>
              </article>

              {/* Slot 3 */}
              <article className="bg-surface rounded-2xl border border-outline-variant overflow-hidden shadow-sm flex flex-col justify-between">
                <div className="p-4 flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-on-surface tabular-nums">—</span>
                    <span className="text-[11px] text-on-surface-variant">Pending</span>
                  </div>
                  <span className="w-12 h-12 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant shrink-0">
                    <span className="material-symbols-outlined text-[22px]">person</span>
                  </span>
                </div>
                <div className="px-4 pb-3 flex flex-col gap-0.5">
                  <p className="font-title text-title-md text-on-surface">No Applicant</p>
                  <p className="text-body-sm text-on-surface-variant">
                    {rolesList[2] || 'Role Slot 3'}
                  </p>
                </div>
                <div className="bg-secondary-container/45 px-4 py-2.5 flex items-center justify-between text-body-sm text-on-surface-variant">
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                    <span>Empty</span>
                  </span>
                  <span className="material-symbols-outlined text-[16px]">graphic_eq</span>
                </div>
              </article>

              {/* Slot 4: Dashed Container + Tilted Spotlight Card */}
              <div className="rounded-2xl border border-dashed border-outline-variant p-1 flex flex-col">
                <article className="bg-surface rounded-2xl border border-outline-variant overflow-hidden shadow-md md:-rotate-2 flex-1 flex flex-col justify-between">
                  <div className="p-4 flex items-start justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-title text-title-md text-on-surface tabular-nums">
                        {applications.length}
                      </span>
                      <span className="text-[11px] text-on-surface-variant">Inbox</span>
                    </div>
                    <span className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">inbox</span>
                    </span>
                  </div>
                  <div className="px-4 pb-3 flex flex-col gap-0.5">
                    <p className="font-title text-title-md text-on-surface">
                      {applications.length === 0 ? 'No Applications' : 'No Matching Filter'}
                    </p>
                    <p className="text-body-sm text-on-surface-variant">
                      {lang === 'th' ? 'รอรับใบสมัครจากผู้สนใจ' : 'Waiting for applicants'}
                    </p>
                  </div>
                  <div className="bg-yellow-container/60 px-4 py-2.5 flex items-center justify-between text-body-sm text-on-surface-variant">
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">schedule</span>
                      <span>{pendingCount} pending</span>
                    </span>
                    <span className="material-symbols-outlined text-[16px]">graphic_eq</span>
                  </div>
                </article>
              </div>

              {/* Slot 5: Pastel Highlight Action Card */}
              <article className="bg-secondary-container/65 rounded-2xl border border-outline-variant/60 p-5 shadow-sm flex flex-col items-center justify-center text-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('create-project')}
                  aria-label="Create Project"
                  className="w-12 h-12 rounded-full bg-surface text-on-surface shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <span className="material-symbols-outlined text-[22px]">add</span>
                </button>
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-title text-title-md text-on-surface">Invite Collaborators</h2>
                  <p className="text-body-sm text-on-surface-variant">
                    {lang === 'th'
                      ? 'เปิดรับผู้ร่วมทีมเพื่อรับใบสมัครใหม่'
                      : 'Launch a project to receive applications'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('create-project')}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-surface text-on-surface font-label text-label-md shadow-sm hover:opacity-90"
                >
                  {t('Create Project')}
                </button>
              </article>

              {/* Slot 6 */}
              <article className="bg-surface rounded-2xl border border-outline-variant overflow-hidden shadow-sm flex flex-col justify-between">
                <div className="p-4 flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-on-surface tabular-nums">—</span>
                    <span className="text-[11px] text-on-surface-variant">Pending</span>
                  </div>
                  <span className="w-12 h-12 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant shrink-0">
                    <span className="material-symbols-outlined text-[22px]">person</span>
                  </span>
                </div>
                <div className="px-4 pb-3 flex flex-col gap-0.5">
                  <p className="font-title text-title-md text-on-surface">No Applicant</p>
                  <p className="text-body-sm text-on-surface-variant">
                    {rolesList[3] || 'Role Slot 4'}
                  </p>
                </div>
                <div className="bg-primary-container/40 px-4 py-2.5 flex items-center justify-between text-body-sm text-on-surface-variant">
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                    <span>Empty</span>
                  </span>
                  <span className="material-symbols-outlined text-[16px]">graphic_eq</span>
                </div>
              </article>
            </div>
          )}

          {/* Bottom-Center Floating Black Pill Dock */}
          <div className="flex justify-center pt-2 mt-auto">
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
                onClick={() => navigate('workspace')}
                aria-label="Workspace"
                className="w-8 h-8 rounded-full bg-orange-container text-on-orange-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[16px]">workspaces</span>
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
                aria-label="AI Screening Coach"
                className="inline-flex items-center gap-1.5 pl-2.5 pr-3 h-8 rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-label-sm"
              >
                <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
                <span>AI Screen</span>
              </button>
            </div>
          </div>
        </section>

        {/* Full-Height Right Sidebar (4 cols — Leaderboard / Queue Style) */}
        <aside className="lg:col-span-4 bg-surface border-t lg:border-t-0 lg:border-l border-outline-variant p-6 md:p-8 flex flex-col gap-5">
          <div className="flex items-center justify-center gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">Review Queue</h2>
            <span className="material-symbols-outlined text-[22px] text-primary">emoji_events</span>
          </div>

          {/* Centered Spotlight Badge */}
          <div className="flex flex-col items-center text-center gap-2 py-2">
            <div className="relative">
              <span className="w-16 h-16 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[30px]">how_to_reg</span>
              </span>
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-yellow-container text-on-yellow-container font-label text-label-md flex items-center justify-center shadow-sm tabular-nums">
                {pendingCount}
              </span>
            </div>
            <p className="font-title text-title-md text-on-surface mt-1">Application Inbox</p>
            <span className="px-4 py-1 rounded-full bg-on-surface text-surface font-label text-label-md -rotate-2 shadow-sm tabular-nums">
              {reviewedPct}% reviewed
            </span>
          </div>

          {/* Ranked Role Slots */}
          <div className="flex flex-col gap-2.5">
            {(rolesList.length > 0 ? rolesList : ['Role Slot 1', 'Role Slot 2', 'Role Slot 3'])
              .slice(0, 4)
              .map((roleName, index) => {
                const countForRole = applications.filter((a) => a.role === roleName).length;
                const badgeBg =
                  index === 0
                    ? 'bg-secondary-container text-on-secondary-container'
                    : index === 1
                    ? 'bg-yellow-container text-on-yellow-container'
                    : 'bg-primary-container text-on-primary-container';
                return (
                  <div
                    key={roleName + index}
                    className="bg-background rounded-2xl border border-outline-variant/80 px-3.5 py-2.5 flex items-center justify-between gap-3 shadow-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
                        <span className="material-symbols-outlined text-[18px]">person</span>
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-label-md text-on-surface truncate">
                          {roleName}
                        </span>
                        <span className="text-[11px] text-on-surface-variant">
                          {countForRole} {lang === 'th' ? 'ผู้สมัคร' : 'applicants'}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`w-7 h-7 rounded-full font-label text-label-md flex items-center justify-center tabular-nums shrink-0 ${badgeBg}`}
                    >
                      {index + 1}
                    </span>
                  </div>
                );
              })}
          </div>
        </aside>
      </main>

      {/* Decline Confirmation Modal */}
      {declineTarget && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Decline applicant confirmation"
        >
          <div className="bg-surface rounded-2xl border border-outline-variant max-w-sm w-full p-6 shadow-xl flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-on-surface">
              {lang === 'th' ? 'ยืนยันการปฏิเสธใบสมัคร?' : 'Decline Applicant?'}
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              {lang === 'th'
                ? `คุณต้องการเปลี่ยนสถานะใบสมัครของ ${declineTarget.name} (${declineTarget.role}) เป็น Declined ใช่หรือไม่`
                : `Are you sure you want to decline ${declineTarget.name}'s application for ${declineTarget.role}?`}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeclineTarget(null)}
                className="px-4 py-2 rounded-full border border-outline-variant font-label text-label-md text-on-surface"
              >
                {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={confirmDecline}
                className="px-4 py-2 rounded-full bg-error text-on-error font-label text-label-md hover:opacity-90"
              >
                {lang === 'th' ? 'ยืนยันปฏิเสธ' : 'Decline'}
              </button>
            </div>
          </div>
        </div>
      )}

      <DesktopFooter />
      <MobileBottomNav activeTab="applications" />

      <AiCoachPopover
        open={aiOpen}
        onOpenChange={setAiOpen}
        title="AI Screening Coach"
        subtitle={lang === 'th' ? 'ช่วยคัดกรองและตั้งคำถามสัมภาษณ์ผู้สมัคร' : 'Evaluate fit & prepare interview questions'}
        welcomeMessage={
          lang === 'th'
            ? 'สวัสดีครับ! ให้ผมช่วยร่างคำถามสัมภาษณ์หรือแนะนำเกณฑ์คัดเลือกผู้ร่วมทีมที่เหมาะกับโปรเจกต์ได้เลยครับ'
            : 'Ask me to draft screening criteria, onboarding messages, or role interview prompts.'
        }
        placeholder={lang === 'th' ? 'ขอคำแนะนำการคัดเลือกทีม...' : 'Ask AI Screening Coach...'}
        roleName="AI Screening Coach"
        contextInfo={`Project: ${activeProject?.title || 'None'}. Open roles: ${rolesList.join(', ')}. Applications: ${applications.length} (${pendingCount} pending).`}
        chips={[
          {
            label: lang === 'th' ? 'คำถามสัมภาษณ์ 3 ข้อ' : '3 Interview Prompts',
            prompt:
              lang === 'th'
                ? 'ช่วยคิดคำถามสั้น 3 ข้อเพื่อคัดเลือกผู้ร่วมทีมที่ทำงานร่วมกันได้ดี'
                : 'Give me 3 concise screening questions to evaluate collaborator fit.',
          },
          {
            label: lang === 'th' ? 'ข้อความต้อนรับสมาชิกใหม่' : 'Welcome Message',
            prompt:
              lang === 'th'
                ? 'ช่วยร่างข้อความสั้นๆ ต้อนรับสมาชิกใหม่ที่เพิ่งกดรับเข้าทีม'
                : 'Draft a warm onboarding welcome message for newly accepted teammates.',
          },
        ]}
        showTriggerButton
        triggerLabel="AI Screening Coach"
      />
    </div>
  );
}
