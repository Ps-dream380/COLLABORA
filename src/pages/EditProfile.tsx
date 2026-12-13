import { useState } from 'react';
import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { DesktopFooter, MobileBottomNav } from '../components/AppChrome';

export function EditProfile() {
  const { user, updateUser, navigate, lang, showToast } = useCollabora();

  const [name, setName] = useState(user.name);
  const [discipline, setDiscipline] = useState(user.discipline);
  const [headline, setHeadline] = useState(user.headline);
  const [bio, setBio] = useState(user.bio);
  const [availability, setAvailability] = useState<'open' | 'looking' | 'busy'>(
    user.availability || 'open'
  );
  const [skills, setSkills] = useState<string[]>(user.skills || []);
  const [newSkill, setNewSkill] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState(user.portfolioUrl);
  const [githubUrl, setGithubUrl] = useState(user.githubUrl);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSkill = () => {
    const clean = newSkill.trim();
    if (!clean) return;
    if (skills.length >= 8) {
      showToast(lang === 'th' ? 'เพิ่มทักษะได้สูงสุด 8 รายการ' : 'Maximum 8 skills allowed');
      return;
    }
    if (!skills.includes(clean)) {
      setSkills((prev) => [...prev, clean]);
    }
    setNewSkill('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      name: name.trim() || user.name || 'Your Name',
      discipline,
      headline: headline.trim(),
      bio: bio.trim(),
      availability,
      skills,
      portfolioUrl: portfolioUrl.trim(),
      githubUrl: githubUrl.trim(),
      avatarUrl,
      loggedIn: true,
    });
    showToast(lang === 'th' ? 'บันทึกโปรไฟล์เรียบร้อยแล้ว!' : 'Profile updated!');
    navigate('profile');
  };

  return (
    <div className="bg-background text-on-surface font-body min-h-screen flex flex-col">
      <TopBar activeTab="profile" activeLabel="Profile" activeIcon="person" />

      <main className="flex-1 w-full bg-surface-container-low/50 py-8 md:py-10 pb-24 md:pb-14">
        <div className="max-w-[1120px] w-full mx-auto px-5 md:px-8 flex flex-col gap-6">
          {/* Contextual Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => navigate('profile')}
                className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors w-fit"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                <span>{lang === 'th' ? 'กลับไปหน้าโปรไฟล์' : 'Back to Profile'}</span>
              </button>
              <h1 className="font-headline text-headline-lg text-on-surface">
                {lang === 'th' ? 'แก้ไขโปรไฟล์' : 'Edit Profile'}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('profile')}
                className="px-5 py-2.5 rounded-full border border-outline-variant bg-background text-on-surface font-label text-label-md hover:bg-surface-container-low transition-colors"
              >
                {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
              </button>
              <button
                type="submit"
                form="editProfileForm"
                className="px-5 py-2.5 rounded-full bg-on-surface text-surface font-label text-label-md hover:opacity-90 transition-opacity"
              >
                {lang === 'th' ? 'บันทึกการเปลี่ยนแปลง' : 'Save Changes'}
              </button>
            </div>
          </div>

          <form
            id="editProfileForm"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Left Column: Avatar & Availability */}
            <aside className="lg:col-span-4 flex flex-col gap-5">
              <div className="rounded-2xl bg-background border border-outline-variant p-6 flex flex-col items-center text-center gap-4 shadow-xs">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface-variant overflow-hidden">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={name || 'Avatar preview'}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-[40px]">person</span>
                    )}
                  </div>
                  <label
                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-on-surface text-surface flex items-center justify-center cursor-pointer shadow-sm hover:opacity-90"
                    title="Upload photo"
                  >
                    <span className="material-symbols-outlined text-[16px]">photo_camera</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                  </label>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-title text-title-md text-on-surface">Profile Photo</span>
                  <span className="text-body-sm text-on-surface-variant">
                    JPG or PNG, max 2MB
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-background border border-outline-variant p-6 flex flex-col gap-4 shadow-xs">
                <h2 className="font-title text-title-md text-on-surface">Availability</h2>
                <div className="flex flex-col gap-2">
                  {(
                    [
                      { value: 'open', label: 'Open to Collaborate', labelTh: 'พร้อมร่วมทีม' },
                      { value: 'looking', label: 'Looking for Team', labelTh: 'กำลังหาทีม' },
                      { value: 'busy', label: 'Busy', labelTh: 'ไม่ว่างชั่วคราว' },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-colors ${
                        availability === opt.value
                          ? 'border-primary bg-primary-container/25'
                          : 'border-outline-variant bg-background'
                      }`}
                    >
                      <input
                        type="radio"
                        name="availability"
                        value={opt.value}
                        checked={availability === opt.value}
                        onChange={() => setAvailability(opt.value)}
                        className="text-primary focus:ring-primary"
                      />
                      <span className="font-label text-label-md text-on-surface">
                        {lang === 'th' ? opt.labelTh : opt.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </aside>

            {/* Right Column: Basic Info, Skills, Links */}
            <section className="lg:col-span-8 flex flex-col gap-5">
              <div className="rounded-2xl bg-background border border-outline-variant p-6 md:p-7 flex flex-col gap-5 shadow-xs">
                <h2 className="font-title text-title-lg text-on-surface">Basic Information</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface-variant">
                      Display Name
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low/60 border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface-variant">
                      Primary Discipline
                    </span>
                    <select
                      value={discipline}
                      onChange={(e) => setDiscipline(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low/60 border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none"
                    >
                      <option value="">Select your discipline</option>
                      <option value="UI/UX Design">UI/UX Design</option>
                      <option value="Frontend Engineering">Frontend Engineering</option>
                      <option value="Backend & AI">Backend &amp; AI</option>
                      <option value="Product & Strategy">Product &amp; Strategy</option>
                      <option value="Sound & Media">Sound &amp; Media</option>
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface-variant">Headline</span>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="Share what you build..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low/60 border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface-variant">Bio</span>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell teammates about your background..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low/60 border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              {/* Skills & Roles */}
              <div className="rounded-2xl bg-background border border-outline-variant p-6 md:p-7 flex flex-col gap-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-lg text-on-surface">
                    Skills &amp; Disciplines
                  </h2>
                  <span className="text-label-sm text-on-surface-variant">
                    {skills.length}/8 skills
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {skills.length === 0 ? (
                    <span className="text-body-sm text-on-surface-variant">No skills added yet</span>
                  ) : (
                    skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md"
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => setSkills((prev) => prev.filter((s) => s !== skill))}
                          aria-label={`Remove ${skill}`}
                          className="hover:opacity-70"
                        >
                          <span className="material-symbols-outlined text-[14px]">close</span>
                        </button>
                      </span>
                    ))
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Add a skill (e.g., React, Prototyping)..."
                    className="flex-1 px-3.5 py-2 rounded-lg bg-surface-container-low/60 border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="px-4 py-2 rounded-lg bg-on-surface text-surface font-label text-label-md hover:opacity-90"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Portfolio & Links */}
              <div className="rounded-2xl bg-background border border-outline-variant p-6 md:p-7 flex flex-col gap-4 shadow-xs">
                <h2 className="font-title text-title-lg text-on-surface">Portfolio &amp; Links</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface-variant">
                      Portfolio / Website
                    </span>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://yourportfolio.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low/60 border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface-variant">
                      GitHub / Behance
                    </span>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low/60 border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            </section>
          </form>
        </div>
      </main>

      <DesktopFooter />
      <MobileBottomNav activeTab="profile" />
    </div>
  );
}
