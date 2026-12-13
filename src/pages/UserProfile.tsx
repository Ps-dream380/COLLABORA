import { useState } from 'react';
import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { DesktopFooter, MobileBottomNav } from '../components/AppChrome';

type ProfileTab = 'portfolio' | 'projects' | 'skills' | 'about';

export function UserProfile() {
  const { user, projects, savedProjectIds, navigate, logoutUser, updateUser, lang, t, showToast } =
    useCollabora();

  const [activeTab, setActiveTab] = useState<ProfileTab>('portfolio');
  const [slotFilter, setSlotFilter] = useState<'all' | 'saved'>('all');
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [quickName, setQuickName] = useState(user.name);
  const [quickBio, setQuickBio] = useState(user.bio);

  const displayName = user.name.trim() || t('Your Name');
  const displayHeadline =
    user.headline.trim() ||
    (lang === 'th'
      ? 'ยังไม่ได้เพิ่มคำแนะนำตัว บอกให้ทีมรู้ว่าคุณกำลังสร้างอะไร'
      : 'No headline added yet. Share what you build.');

  const totalCollaborations = projects.reduce(
    (sum, proj) => sum + Math.max(0, proj.members.length - 1),
    0
  );
  const totalEndorsements = projects.reduce((sum, proj) => sum + proj.likes, 0);

  const profileComplete = Boolean(user.name.trim() && (user.headline.trim() || user.skills.length > 0));
  const availabilityLabel =
    user.availability === 'open'
      ? lang === 'th'
        ? 'พร้อมร่วมทีม'
        : 'Open to Collaborate'
      : user.availability === 'looking'
      ? lang === 'th'
        ? 'กำลังมองหาทีม'
        : 'Looking for Team'
      : lang === 'th'
      ? 'กำลังยุ่ง'
      : 'Busy';

  const visibleProjects =
    slotFilter === 'saved' ? projects.filter((p) => savedProjectIds.includes(p.id)) : projects;

  const handleShareProfile = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast(lang === 'th' ? 'คัดลอกลิงก์โปรไฟล์แล้ว' : 'Profile link copied');
  };

  const handleQuickSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      name: quickName.trim() || user.name,
      bio: quickBio.trim(),
      loggedIn: true,
    });
    setQuickModalOpen(false);
    showToast(lang === 'th' ? 'อัปเดตโปรไฟล์เรียบร้อย!' : 'Profile updated!');
  };

  return (
    <div className="bg-background text-on-surface font-body min-h-screen flex flex-col">
      <TopBar activeTab="profile" activeLabel="Profile" activeIcon="person" />

      <main className="flex-1 w-full bg-background py-8 md:py-12 pb-24 md:pb-14 flex flex-col">
        <div className="max-w-[1280px] w-full mx-auto px-5 md:px-8 flex flex-col gap-10">
          {/* 2-Column Hero Split */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Compact Avatar + Name + Big Editorial Headline + Inline Stats + Pill CTAs */}
            <div className="lg:col-span-6 flex flex-col items-start gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface-variant shadow-xs overflow-hidden">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={displayName}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-[28px]">person</span>
                  )}
                </div>
                <span
                  className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-background ${
                    profileComplete ? 'bg-success' : 'bg-outline-variant'
                  }`}
                  title={profileComplete ? 'Profile active' : 'Profile incomplete'}
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-title text-title-lg text-on-surface">{displayName}</p>
                  {user.discipline && (
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                      {user.discipline}
                    </span>
                  )}
                </div>
                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface tracking-tight max-w-xl">
                  {displayHeadline}
                </h1>
              </div>

              <div className="flex items-center gap-4 flex-wrap text-body-md text-on-surface-variant">
                <span>
                  <strong className="text-on-surface font-semibold tabular-nums">
                    {projects.length}
                  </strong>{' '}
                  {lang === 'th' ? 'โปรเจกต์' : 'projects'}
                </span>
                <span>
                  <strong className="text-on-surface font-semibold tabular-nums">
                    {totalCollaborations}
                  </strong>{' '}
                  {lang === 'th' ? 'ความร่วมมือ' : 'collaborations'}
                </span>
                <span>
                  <strong className="text-on-surface font-semibold tabular-nums">
                    {totalEndorsements}
                  </strong>{' '}
                  {lang === 'th' ? 'ถูกใจ' : 'endorsements'}
                </span>
              </div>

              <div className="flex items-center gap-2.5 pt-1 flex-wrap">
                <button
                  type="button"
                  onClick={() => navigate('edit-profile')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-on-surface text-surface font-label text-label-md hover:opacity-90 transition-opacity"
                >
                  <span className="material-symbols-outlined text-[16px]">edit</span>
                  <span>{lang === 'th' ? 'แก้ไขโปรไฟล์' : 'Edit Profile'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('create-project')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-background border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-low transition-colors"
                >
                  <span>{t('Create Project')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShareProfile}
                  aria-label="Share profile"
                  className="w-10 h-10 rounded-full border border-outline-variant bg-background text-on-surface hover:bg-surface-container-low flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">share</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickName(user.name);
                    setQuickBio(user.bio);
                    setQuickModalOpen(true);
                  }}
                  aria-label="Quick edit bio"
                  title={lang === 'th' ? 'แก้ไขแบบด่วน' : 'Quick edit'}
                  className="w-10 h-10 rounded-full border border-outline-variant bg-background text-on-surface hover:bg-surface-container-low flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">more_horiz</span>
                </button>
                {user.loggedIn && (
                  <button
                    type="button"
                    onClick={logoutUser}
                    className="px-4 py-2 rounded-full border border-outline-variant text-on-surface-variant hover:text-error hover:border-error/40 font-label text-label-md transition-colors"
                  >
                    {lang === 'th' ? 'ออกจากระบบ' : 'Log out'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1 text-body-sm text-on-surface-variant">
                <span>{lang === 'th' ? 'สถานะ:' : 'Status:'}</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface font-label text-label-sm">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      user.availability === 'busy'
                        ? 'bg-warning'
                        : profileComplete
                        ? 'bg-success'
                        : 'bg-primary'
                    }`}
                  />
                  <span>
                    {profileComplete
                      ? availabilityLabel
                      : lang === 'th'
                      ? 'โปรไฟล์ยังไม่สมบูรณ์'
                      : 'Profile Incomplete'}
                  </span>
                </span>
              </div>
            </div>

            {/* Right: Dark Rounded Showcase Card with Overlapping Circular Seal */}
            <div className="lg:col-span-6 relative lg:pl-6">
              <div className="hidden sm:flex absolute -left-1 top-6 z-10 w-20 h-20 rounded-full bg-background border border-outline-variant shadow-md items-center justify-center">
                <div className="w-16 h-16 rounded-full border border-dashed border-outline flex flex-col items-center justify-center text-on-surface">
                  <span className="text-[10px] font-label uppercase tracking-wider text-on-surface-variant">
                    {user.skills.length > 0 ? 'PRO' : 'NEW'}
                  </span>
                  <span className="material-symbols-outlined text-[20px] text-primary">hub</span>
                </div>
              </div>

              <div className="relative rounded-3xl bg-[#201A19] dark:bg-[#1C1821] border border-white/10 text-[#FFF2EF] p-7 md:p-9 overflow-hidden shadow-lg min-h-[270px] flex flex-col justify-between">
                <div className="absolute -bottom-12 -left-10 w-56 h-56 rounded-full bg-primary/35 blur-3xl pointer-events-none" />
                <div className="absolute -top-12 right-4 w-48 h-48 rounded-full bg-secondary/25 blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col gap-3 sm:pl-12">
                  <span className="text-label-sm uppercase tracking-wider text-[#FFF2EF]/60">
                    Collaboration Focus
                  </span>
                  {user.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {user.skills.slice(0, 6).map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[#FFF2EF] font-label text-label-md"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5 font-title text-title-lg text-[#FFF2EF]">
                      <span>{lang === 'th' ? 'ยังไม่ได้เพิ่มทักษะ' : 'No skills added yet'}</span>
                      <span className="text-[#FFF2EF]/65 font-normal text-title-md">
                        {lang === 'th'
                          ? 'เพิ่มบทบาทและทักษะของคุณเพื่อให้ทีมค้นพบ'
                          : 'Add your roles & disciplines'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="relative z-10 pt-6 sm:pl-12 flex flex-col gap-3">
                  <span className="text-label-sm text-[#FFF2EF]/60">Joined Teams &amp; Links</span>
                  <div className="grid grid-cols-3 gap-3">
                    {projects.length > 0 ? (
                      projects.slice(0, 3).map((proj) => (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => navigate('project-detail', { projectId: proj.id })}
                          className="rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-2 text-center text-label-sm text-[#FFF2EF] truncate transition-colors"
                        >
                          {proj.title}
                        </button>
                      ))
                    ) : (
                      <>
                        <div className="rounded-lg bg-white/10 border border-white/15 px-3 py-2 text-center text-label-sm text-[#FFF2EF]/70">
                          Empty
                        </div>
                        <div className="rounded-lg bg-white/10 border border-white/15 px-3 py-2 text-center text-label-sm text-[#FFF2EF]/70">
                          Empty
                        </div>
                        <div className="rounded-lg bg-white/10 border border-white/15 px-3 py-2 text-center text-label-sm text-[#FFF2EF]/70">
                          Empty
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Pill Tabs + Right Sort Dropdown */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
            <div className="flex items-center gap-2 overflow-x-auto" role="tablist" aria-label="Profile sections">
              {(
                [
                  { key: 'portfolio', label: 'Portfolio' },
                  { key: 'projects', label: `Projects (${projects.length})` },
                  { key: 'skills', label: 'Skills & Interests' },
                  { key: 'about', label: 'About & Links' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-1.5 rounded-full font-label text-label-md whitespace-nowrap transition-colors ${
                    activeTab === tab.key
                      ? 'bg-surface-container-low text-on-surface'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSlotFilter((f) => (f === 'all' ? 'saved' : 'all'))}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg border border-outline-variant bg-background text-on-surface font-label text-label-md hover:bg-surface-container-low transition-colors"
            >
              <span>{slotFilter === 'all' ? 'All Slots' : `Saved (${savedProjectIds.length})`}</span>
              <span className="material-symbols-outlined text-[16px]">expand_more</span>
            </button>
          </div>

          {/* Tab Panel: Portfolio */}
          {activeTab === 'portfolio' && (
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {visibleProjects.length > 0 ? (
                visibleProjects.map((proj) => (
                  <article
                    key={proj.id}
                    onClick={() => navigate('project-detail', { projectId: proj.id })}
                    className="group relative aspect-[4/3] rounded-2xl bg-surface border border-outline-variant overflow-hidden shadow-sm cursor-pointer flex flex-col"
                  >
                    {proj.coverUrl && (
                      <img
                        src={proj.coverUrl}
                        alt={proj.title}
                        className="w-full h-3/5 object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[11px] font-label text-primary uppercase">
                          {proj.category}
                        </span>
                        <h2 className="font-title text-title-md text-on-surface truncate">
                          {proj.title}
                        </h2>
                      </div>
                      <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
                        <span>{proj.version}</span>
                        <span>{proj.members.length} members</span>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <>
                  <article className="group relative aspect-[4/3] rounded-2xl bg-primary-container/45 border border-outline-variant/60 flex flex-col items-center justify-center gap-2 p-5 overflow-hidden">
                    <span className="w-11 h-11 rounded-full bg-surface/85 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[22px]">image</span>
                    </span>
                    <span className="font-title text-title-md text-on-primary-container">
                      No Work Uploaded
                    </span>
                    <span className="text-label-sm text-on-primary-container/75">
                      Portfolio Slot 1
                    </span>
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
                      <span className="w-7 h-7 rounded-full bg-surface/90 text-on-surface-variant flex items-center justify-center">
                        <span className="material-symbols-outlined text-[14px]">favorite</span>
                      </span>
                      <span className="w-7 h-7 rounded-full bg-surface/90 text-on-surface-variant flex items-center justify-center">
                        <span className="material-symbols-outlined text-[14px]">bookmark</span>
                      </span>
                    </div>
                  </article>

                  <article className="group relative aspect-[4/3] rounded-2xl bg-surface-container-low border border-outline-variant/60 flex flex-col items-center justify-center gap-2 p-5 overflow-hidden">
                    <span className="w-11 h-11 rounded-full bg-surface flex items-center justify-center text-on-surface-variant">
                      <span className="material-symbols-outlined text-[22px]">
                        add_photo_alternate
                      </span>
                    </span>
                    <span className="font-title text-title-md text-on-surface">
                      No Work Uploaded
                    </span>
                    <span className="text-label-sm text-on-surface-variant">Portfolio Slot 2</span>
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
                      <span className="w-7 h-7 rounded-full bg-surface text-on-surface-variant flex items-center justify-center">
                        <span className="material-symbols-outlined text-[14px]">favorite</span>
                      </span>
                      <span className="w-7 h-7 rounded-full bg-surface text-on-surface-variant flex items-center justify-center">
                        <span className="material-symbols-outlined text-[14px]">bookmark</span>
                      </span>
                    </div>
                  </article>

                  <article className="group relative aspect-[4/3] rounded-2xl bg-orange-container/55 border border-outline-variant/60 flex flex-col items-center justify-center gap-2 p-5 overflow-hidden">
                    <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-surface/85 text-on-orange-container flex items-center justify-center">
                      <span className="material-symbols-outlined text-[15px]">web</span>
                    </span>
                    <span className="w-11 h-11 rounded-full bg-surface/85 flex items-center justify-center text-on-orange-container">
                      <span className="material-symbols-outlined text-[22px]">layers</span>
                    </span>
                    <span className="font-title text-title-md text-on-orange-container">
                      No Work Uploaded
                    </span>
                    <span className="text-label-sm text-on-orange-container/80">
                      Portfolio Slot 3
                    </span>
                  </article>
                </>
              )}
            </section>
          )}

          {/* Tab Panel: Projects */}
          {activeTab === 'projects' && (
            <section>
              {projects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low p-10 text-center flex flex-col items-center gap-3">
                  <span className="w-12 h-12 rounded-full bg-surface flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[24px]">folder_open</span>
                  </span>
                  <h2 className="font-title text-title-lg text-on-surface">No Projects Yet</h2>
                  <p className="text-body-md text-on-surface-variant max-w-md">
                    {lang === 'th'
                      ? 'ยังไม่มีโปรเจกต์ที่สร้างหรือเข้าร่วมในขณะนี้'
                      : 'No created or joined projects yet.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('explore')}
                    className="mt-1 px-5 py-2 rounded-full bg-surface border border-outline-variant font-label text-label-md text-primary hover:bg-surface-container"
                  >
                    {t('Explore Projects')}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projects.map((proj) => (
                    <article
                      key={proj.id}
                      className="rounded-2xl border border-outline-variant bg-surface p-5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <span className="text-[11px] font-label text-primary uppercase">
                          {proj.category} · {proj.version}
                        </span>
                        <h3 className="font-title text-title-md text-on-surface truncate">
                          {proj.title}
                        </h3>
                        <p className="text-body-sm text-on-surface-variant line-clamp-1">
                          {proj.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('workspace', { projectId: proj.id })}
                        className="px-4 py-1.5 rounded-full bg-on-surface text-surface font-label text-label-sm shrink-0"
                      >
                        {t('Workspace')}
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Tab Panel: Skills & Interests */}
          {activeTab === 'skills' && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-outline-variant bg-surface p-6 flex flex-col gap-3">
                <h2 className="font-title text-title-lg text-on-surface">Skills</h2>
                {user.skills.length === 0 ? (
                  <p className="text-body-sm text-on-surface-variant">No skills added yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map((s) => (
                      <span
                        key={s}
                        className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="rounded-2xl border border-outline-variant bg-surface p-6 flex flex-col gap-3">
                <h2 className="font-title text-title-lg text-on-surface">Interests &amp; Bio</h2>
                <p className="text-body-sm text-on-surface-variant">
                  {user.bio.trim() || 'No bio or interests added yet.'}
                </p>
              </div>
            </section>
          )}

          {/* Tab Panel: About & Links */}
          {activeTab === 'about' && (
            <section className="rounded-2xl border border-outline-variant bg-surface p-6 flex flex-col gap-3">
              <h2 className="font-title text-title-lg text-on-surface">Portfolio &amp; Links</h2>
              {!user.portfolioUrl && !user.githubUrl ? (
                <p className="text-body-sm text-on-surface-variant">
                  No portfolio links added yet.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {user.portfolioUrl && (
                    <a
                      href={user.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-body-md text-primary hover:underline"
                    >
                      <span className="material-symbols-outlined text-[18px]">language</span>
                      <span>{user.portfolioUrl}</span>
                    </a>
                  )}
                  {user.githubUrl && (
                    <a
                      href={user.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-body-md text-primary hover:underline"
                    >
                      <span className="material-symbols-outlined text-[18px]">code</span>
                      <span>{user.githubUrl}</span>
                    </a>
                  )}
                </div>
              )}
            </section>
          )}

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
            </div>
          </div>
        </div>
      </main>

      {/* Quick Edit Modal */}
      {quickModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Quick edit profile"
        >
          <div className="bg-surface rounded-xl border border-outline-variant max-w-md w-full p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                {lang === 'th' ? 'แก้ไขข้อมูลด่วน' : 'Quick Edit Profile'}
              </h2>
              <button
                type="button"
                onClick={() => setQuickModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full hover:bg-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <form onSubmit={handleQuickSave} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-on-surface">Display Name</span>
                <input
                  type="text"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-3.5 py-2.5 rounded-md bg-background border border-outline-variant text-body-md text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-on-surface">Bio</span>
                <textarea
                  rows={3}
                  value={quickBio}
                  onChange={(e) => setQuickBio(e.target.value)}
                  placeholder="Share what you build..."
                  className="w-full px-3.5 py-2.5 rounded-md bg-background border border-outline-variant text-body-md text-on-surface"
                />
              </label>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setQuickModalOpen(false)}
                  className="px-4 py-2 rounded-md bg-surface border border-outline-variant font-label text-label-lg text-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-md bg-primary text-on-primary font-label text-label-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DesktopFooter />
      <MobileBottomNav activeTab="profile" />
    </div>
  );
}
