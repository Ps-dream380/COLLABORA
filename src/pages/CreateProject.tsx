import { useState, useEffect } from 'react';
import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { DesktopFooter, MobileBottomNav } from '../components/AppChrome';

export function CreateProject() {
  const {
    createProject,
    createPrefill,
    clearPrefill,
    navigate,
    askAi,
    lang,
    t,
    showToast,
  } = useCollabora();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState('Technology');
  const [rolesInput, setRolesInput] = useState('');
  const [timeline, setTimeline] = useState('4 weeks');

  const [briefIdea, setBriefIdea] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (createPrefill) {
      if (createPrefill.title) setTitle(createPrefill.title);
      if (createPrefill.summary) setSummary(createPrefill.summary);
      if (createPrefill.roles) setRolesInput(createPrefill.roles);
      if (createPrefill.category) setCategory(createPrefill.category);
      clearPrefill();
    }
  }, [clearPrefill, createPrefill]);

  const parsedRoles = rolesInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const handleSave = (status: 'active' | 'draft') => {
    const cleanTitle = title.trim() || 'Untitled Project';
    const created = createProject({
      title: cleanTitle,
      summary:
        summary.trim() || 'A collaborative cross-disciplinary project built on COLLABORA.',
      category,
      roles: parsedRoles.length > 0 ? parsedRoles : ['UI/UX Designer', 'Frontend Dev'],
      timeline,
      status,
    });
    showToast(
      status === 'draft'
        ? lang === 'th'
          ? 'บันทึกร่างโปรเจกต์เรียบร้อยแล้ว'
          : 'Draft saved!'
        : lang === 'th'
        ? 'เผยแพร่โปรเจกต์สู่ Explore แล้ว!'
        : 'Project published!'
    );
    navigate(status === 'draft' ? 'my-projects' : 'project-detail', { projectId: created.id });
  };

  const handleAiBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!briefIdea.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    const prompt = `Draft a structured project brief in JSON ONLY (no markdown fences) for this idea: "${briefIdea.trim()}". Return keys: "title" (max 6 words), "summary" (2 clear sentences), "category" (one of Technology, Design, Education, Games, Business), "roles" (comma-separated string of 3 teammate roles).`;
    const res = await askAi(prompt, 'AI Brief Assistant');
    setAiLoading(false);
    if (res.error) {
      setAiError(res.error);
      return;
    }
    if (res.reply) {
      try {
        const cleaned = res.reply.replace(/```json|```/g, '').trim();
        const data = JSON.parse(cleaned) as {
          title?: string;
          summary?: string;
          category?: string;
          roles?: string;
        };
        if (data.title) setTitle(data.title);
        if (data.summary) setSummary(data.summary);
        if (data.category) setCategory(data.category);
        if (data.roles) setRolesInput(data.roles);
        setBriefIdea('');
        showToast(lang === 'th' ? 'AI เติมรายละเอียดโปรเจกต์ให้แล้ว!' : 'Brief auto-filled by AI!');
      } catch {
        setSummary(res.reply);
        setBriefIdea('');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <TopBar activeTab="create-project" activeLabel="Create Project" activeIcon="add_box" />

      <main className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 pb-20 md:pb-0">
        <section className="lg:col-span-8 bg-background p-5 md:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-headline text-headline-lg text-on-surface">
                {t('Create Project')}
              </h1>
              <p className="text-body-sm text-on-surface-variant">
                {lang === 'th'
                  ? 'กำหนดรายละเอียด เป้าหมาย และตำแหน่งที่เปิดรับเพื่อเริ่มต้นหาทีม'
                  : 'Set up your project pitch, milestones, and open roles.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSave('draft')}
              className="px-4 py-2 rounded-full bg-surface border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
            >
              {t('Save Draft')}
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSave('active');
            }}
            className="rounded-2xl bg-surface border border-outline-variant p-6 flex flex-col gap-5"
          >
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">{t('Project Title')}</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Open Campus Wayfinder"
                className="rounded-xl bg-background border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">{t('Summary')}</span>
              <textarea
                rows={4}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="State the problem and what you'll build..."
                className="rounded-xl bg-background border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">{t('Category')}</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl bg-background border border-outline-variant px-3 py-2.5 text-body-md text-on-surface"
                >
                  <option value="Technology">{t('Technology')}</option>
                  <option value="Design">{t('Design')}</option>
                  <option value="Education">{t('Education')}</option>
                  <option value="Games">{t('Games')}</option>
                  <option value="Business">{t('Business')}</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-label-md text-on-surface">{t('Open Roles')}</span>
                <input
                  type="text"
                  value={rolesInput}
                  onChange={(e) => setRolesInput(e.target.value)}
                  placeholder="e.g. UI/UX Designer, Frontend Dev"
                  className="rounded-xl bg-background border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">{t('Timeline')}</span>
              <input
                type="text"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                placeholder="e.g. 4 weeks"
                className="rounded-xl bg-background border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="px-5 py-2.5 rounded-full bg-background border border-outline-variant font-label text-label-md text-on-surface"
              >
                {t('Cancel')}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90"
              >
                {t('Publish Project')}
              </button>
            </div>
          </form>
        </section>

        <aside className="lg:col-span-4 bg-surface border-t lg:border-t-0 lg:border-l border-outline-variant p-5 md:p-6 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">{t('Launch Checklist')}</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
              {[title.trim(), summary.trim(), timeline.trim(), rolesInput.trim()].filter(Boolean).length}/4 Ready
            </span>
          </div>

          <div className="flex flex-col gap-3 text-body-sm">
            {[
              {
                icon: 'edit_document',
                done: Boolean(title.trim() && summary.trim()),
                title: 'Clear summary',
                desc: "State the problem and what you'll build.",
              },
              {
                icon: 'flag',
                done: Boolean(timeline.trim()),
                title: 'Concrete milestones',
                desc: 'Help applicants see the timeline upfront.',
              },
              {
                icon: 'group_add',
                done: parsedRoles.length > 0,
                title: 'Defined roles',
                desc: 'List exact skills and open seats.',
              },
            ].map((step) => (
              <div
                key={step.title}
                className={`p-3.5 rounded-xl bg-background border flex items-start gap-2.5 ${
                  step.done ? 'border-success/50' : 'border-outline-variant'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    step.done ? 'text-success' : 'text-primary'
                  }`}
                >
                  {step.done ? 'check_circle' : step.icon}
                </span>
                <div>
                  <p className="font-label text-on-surface">{step.title}</p>
                  <p className="text-on-surface-variant">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* AI Brief Chatbot Extension */}
          <form
            onSubmit={handleAiBrief}
            className="rounded-2xl bg-background border border-outline-variant p-4 flex flex-col gap-3 mt-auto"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-label text-label-md text-primary">
                <span className="material-symbols-outlined text-[18px]">smart_toy</span> AI Brief Assistant
              </span>
              <span className="text-[11px] text-on-surface-variant">Auto-fill</span>
            </div>
            <p className="text-body-sm text-on-surface-variant">
              {lang === 'th'
                ? 'พิมพ์ไอเดียคร่าวๆ แล้วให้ AI ร่างชื่อโปรเจกต์ สรุป และตำแหน่งที่เปิดรับให้อัตโนมัติ'
                : 'Type a rough idea and I will draft your title, summary, and open roles.'}
            </p>
            {aiError && (
              <p className="text-label-sm text-error bg-error-container px-3 py-1.5 rounded-lg">
                {aiError}
              </p>
            )}
            <div className="flex items-center gap-2 bg-surface border border-outline-variant rounded-full px-3 py-1.5">
              <input
                type="text"
                value={briefIdea}
                onChange={(e) => setBriefIdea(e.target.value)}
                placeholder={lang === 'th' ? 'อธิบายไอเดียของคุณ...' : 'Describe your idea...'}
                className="flex-1 bg-transparent border-0 focus:ring-0 focus:outline-none p-0 text-body-sm"
              />
              <button
                type="submit"
                disabled={aiLoading || !briefIdea.trim()}
                className="w-7 h-7 rounded-full bg-on-surface text-surface flex items-center justify-center shrink-0 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[15px]">
                  {aiLoading ? 'progress_activity' : 'send'}
                </span>
              </button>
            </div>
          </form>
        </aside>
      </main>

      <DesktopFooter />
      <MobileBottomNav activeTab="create-project" />
    </div>
  );
}
