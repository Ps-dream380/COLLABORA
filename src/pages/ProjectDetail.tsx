import { useState } from 'react';
import { ASSETS } from '../constants/assets';
import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { DesktopFooter, MobileBottomNav } from '../components/AppChrome';
import { AiCoachPopover } from '../components/AiCoachPopover';

export function ProjectDetail() {
  const {
    activeProject,
    savedProjectIds,
    toggleSaveProject,
    applyToProject,
    navigate,
    user,
    lang,
    t,
    showToast,
  } = useCollabora();

  const [applyOpen, setApplyOpen] = useState(false);
  const [appName, setAppName] = useState(user.name || '');
  const [appRole, setAppRole] = useState(activeProject?.roles[0] || 'Collaborator');
  const [appNote, setAppNote] = useState('');

  const isSaved = activeProject ? savedProjectIds.includes(activeProject.id) : false;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast(lang === 'th' ? 'คัดลอกลิงก์โปรเจกต์แล้ว!' : 'Project link copied!');
    } catch {
      showToast(lang === 'th' ? 'พร้อมแชร์โปรเจกต์แล้ว!' : 'Project link ready to share!');
    }
  };

  const submitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject) {
      setApplyOpen(false);
      navigate('create-project');
      return;
    }
    applyToProject(activeProject.id, {
      name: appName || user.name || 'Applicant',
      role: appRole,
      discipline: user.discipline || 'Cross-disciplinary',
      note: appNote || 'Excited to contribute to this milestone!',
    });
    setApplyOpen(false);
    setAppNote('');
    showToast(lang === 'th' ? 'ส่งใบสมัครเข้าร่วมทีมแล้ว!' : 'Application submitted!');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <TopBar activeTab="project-detail" activeLabel="Project Detail" activeIcon="description" />

      <main className="flex-1 max-w-[1440px] w-full mx-auto p-5 md:p-8 pb-24 md:pb-12 flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="inline-flex items-center gap-2 text-label-md text-on-surface-variant hover:text-primary"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>{t('Back to Explore')}</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => activeProject && toggleSaveProject(activeProject.id)}
              className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm ${
                isSaved
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface border-outline-variant text-on-surface'
              }`}
            >
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="px-3.5 py-1.5 rounded-full bg-surface border border-outline-variant font-label text-label-sm text-on-surface"
            >
              Share
            </button>
          </div>
        </div>

        {/* Project Header Card */}
        <section className="rounded-2xl bg-surface border border-outline-variant p-6 flex flex-col md:flex-row gap-6 items-start">
          {activeProject?.coverUrl ? (
            <img
              src={activeProject.coverUrl}
              alt={activeProject.title}
              className="w-full md:w-72 h-48 rounded-xl object-cover shrink-0 border border-outline-variant"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full md:w-72 h-48 rounded-xl bg-surface-container-low border border-dashed border-outline-variant flex flex-col items-center justify-center gap-2 text-on-surface-variant shrink-0">
              <span className="material-symbols-outlined text-[28px]">image</span>
              <span className="text-label-sm">Project Cover</span>
            </div>
          )}

          <div className="flex-1 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                {activeProject ? activeProject.category : t('Category')}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-orange-container text-on-orange-container font-label text-label-sm">
                {activeProject ? `${activeProject.version} · Recruiting` : 'Recruiting'}
              </span>
            </div>

            <h1 className="font-headline text-headline-lg text-on-surface">
              {activeProject ? activeProject.title : 'Untitled Project'}
            </h1>
            <p className="text-body-md text-on-surface-variant">
              {activeProject
                ? activeProject.summary
                : 'No project description added yet. Open roles and project milestones will appear here once published.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAppRole(activeProject?.roles[0] || 'Collaborator');
                  setApplyOpen(true);
                }}
                className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90"
              >
                {t('Apply to Join')}
              </button>
              <button
                type="button"
                onClick={() => navigate('workspace', { projectId: activeProject?.id })}
                className="px-5 py-2.5 rounded-full bg-background border border-outline-variant font-label text-label-lg text-on-surface hover:border-primary"
              >
                {t('Open Workspace')}
              </button>
              <button
                type="button"
                onClick={() => navigate('feedback-hub', { projectId: activeProject?.id })}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-orange-container text-on-orange-container font-label text-label-lg hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-[18px]">forum</span>
                <span>{t('Feedback & Revision Hub')}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Overview & Open Roles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-8 rounded-2xl bg-surface border border-outline-variant p-6 flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-on-surface">{t('Project Overview')}</h2>
            <p className="text-body-sm text-on-surface-variant">
              {activeProject
                ? activeProject.summary
                : 'Problem statement, goals, and deliverables have not been filled in yet.'}
            </p>

            {activeProject && activeProject.roles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeProject.roles.map((role) => (
                  <div
                    key={role}
                    className="rounded-xl bg-background border border-outline-variant p-4 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-title text-title-md text-on-surface">{role}</p>
                      <p className="text-body-sm text-on-surface-variant">Open Seat</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAppRole(role);
                        setApplyOpen(true);
                      }}
                      className="px-3 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm"
                    >
                      {t('Apply Now')}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-background border border-dashed border-outline-variant p-6 text-center text-body-sm text-on-surface-variant">
                No open roles listed yet.
              </div>
            )}
          </section>

          <aside className="lg:col-span-4 rounded-2xl bg-surface border border-outline-variant p-6 flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-on-surface">Team &amp; Timeline</h2>
            <div className="text-body-sm text-on-surface-variant space-y-2">
              <p>Collaborators: {activeProject ? activeProject.members.length : 0}</p>
              <p>Timeline: {activeProject?.timeline || 'Not set'}</p>
              <p>Lead: {activeProject?.ownerName || 'Not set'}</p>
            </div>
            {activeProject && activeProject.members.length > 0 && (
              <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
                {activeProject.members.map((m) => (
                  <div key={m.name} className="flex items-center justify-between text-body-sm">
                    <span className="font-label text-on-surface">{m.name}</span>
                    <span className="text-on-surface-variant">{m.role}</span>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* Apply to Join Modal */}
      {applyOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={submitApplication}
            className="bg-surface rounded-2xl border border-outline-variant max-w-md w-full p-6 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                {t('Apply to Join')}
              </h2>
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">{t('Your Name')}</span>
              <input
                type="text"
                required
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Arin S."
                className="rounded-xl bg-background border border-outline-variant px-3.5 py-2 text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Role</span>
              <input
                type="text"
                required
                value={appRole}
                onChange={(e) => setAppRole(e.target.value)}
                className="rounded-xl bg-background border border-outline-variant px-3.5 py-2 text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Why do you want to join?</span>
              <textarea
                rows={3}
                value={appNote}
                onChange={(e) => setAppNote(e.target.value)}
                placeholder="Share your relevant experience and availability..."
                className="rounded-xl bg-background border border-outline-variant px-3.5 py-2 text-body-md"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                className="px-4 py-2 rounded-full border border-outline-variant font-label text-label-md"
              >
                {t('Cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md"
              >
                {t('Apply Now')}
              </button>
            </div>
          </form>
        </div>
      )}

      <DesktopFooter />
      <MobileBottomNav activeTab="project-detail" />

      <AiCoachPopover
        title="AI Idea Coach"
        subtitle="Critique & milestone advice"
        welcomeMessage="Ask me how to apply your project idea, which milestone to tackle first, or to review its strengths and weaknesses."
        placeholder="Ask AI Idea Coach..."
        roleName="AI Idea Coach"
        contextInfo={
          activeProject
            ? `Project "${activeProject.title}" (${activeProject.category}): ${activeProject.summary}`
            : undefined
        }
        chips={[
          { label: 'Apply Idea', prompt: 'How can my skills create the most impact on a team like this?' },
          { label: 'Where to Start', prompt: 'What milestone should this project prioritize first?' },
          { label: 'Strengths & Weaknesses', prompt: 'Evaluate the likely strengths and risks of this project concept.' },
        ]}
        showTriggerButton
        triggerLabel="AI Idea Coach"
        triggerAvatar={ASSETS.login3dShapes}
      />
    </div>
  );
}
