import { useState, useRef, useMemo } from 'react';
import { ASSETS, COMPETITIONS } from '../constants/assets';
import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { DesktopFooter, MobileBottomNav } from '../components/AppChrome';
import { AiCoachPopover } from '../components/AiCoachPopover';
import type { Project } from '../types';

const CATEGORIES = [
  { key: 'Technology', label: 'Technology' },
  { key: 'Design', label: 'Design' },
  { key: 'Games', label: 'Games' },
  { key: 'Education', label: 'Education' },
  { key: 'Business', label: 'Business' },
];

type SortOption =
  | 'date-desc'
  | 'date-asc'
  | 'popular-desc'
  | 'popular-asc'
  | 'most-discussed';

type DatePreset = 'all' | '7d' | '30d' | '90d' | 'custom';

function getProjectTimestamp(p: Project): number {
  const dateMs = p.createdAt ? new Date(`${p.createdAt}T00:00:00`).getTime() : 0;
  const idDigits = Number(p.id.replace(/\D/g, '').slice(-13)) || 0;
  return (Number.isFinite(dateMs) ? dateMs : 0) + (idDigits % 86400000);
}

export function ExploreDashboard() {
  const {
    projects,
    posts,
    addQuickPost,
    toggleLikePost,
    toggleLikeProject,
    savedProjectIds,
    toggleSaveProject,
    navigate,
    t,
    lang,
    user,
    showToast,
  } = useCollabora();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [minLikes, setMinLikes] = useState<number>(0);
  const [savedOnly, setSavedOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [composerText, setComposerText] = useState('');
  const [composerTag, setComposerTag] = useState('Idea Pitch');
  const slotsRef = useRef<HTMLDivElement>(null);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.status === 'active'),
    [projects]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    CATEGORIES.forEach((c) => {
      counts[c.key] = publishedProjects.filter(
        (p) => p.category.toLowerCase() === c.key.toLowerCase()
      ).length;
    });
    return counts;
  }, [publishedProjects]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategories.length > 0) count += 1;
    if (datePreset !== 'all') count += 1;
    if (minLikes > 0) count += 1;
    if (savedOnly) count += 1;
    if (sortOption !== 'date-desc') count += 1;
    return count;
  }, [selectedCategories.length, datePreset, minLikes, savedOnly, sortOption]);

  const hasAnyFilterOrSearch = activeFilterCount > 0 || searchQuery.trim().length > 0;

  const filteredProjects = useMemo(() => {
    const now = Date.now();
    const q = searchQuery.trim().toLowerCase();

    return publishedProjects
      .filter((p) => {
        // Category filter (multi-select; empty array means All)
        const catMatch =
          selectedCategories.length === 0 ||
          selectedCategories.some((c) => c.toLowerCase() === p.category.toLowerCase());

        // Search filter
        const searchMatch =
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.ownerName.toLowerCase().includes(q) ||
          p.roles.some((r) => r.toLowerCase().includes(q));

        // Date filter
        let dateMatch = true;
        if (datePreset === '7d' || datePreset === '30d' || datePreset === '90d') {
          const days = datePreset === '7d' ? 7 : datePreset === '30d' ? 30 : 90;
          const cutoff = now - days * 86400000;
          const projDateMs = p.createdAt ? new Date(`${p.createdAt}T23:59:59`).getTime() : 0;
          dateMatch = projDateMs >= cutoff;
        } else if (datePreset === 'custom') {
          if (fromDate && p.createdAt < fromDate) dateMatch = false;
          if (toDate && p.createdAt > toDate) dateMatch = false;
        }

        // Popularity & saved filters
        const likesMatch = p.likes >= minLikes;
        const savedMatch = !savedOnly || savedProjectIds.includes(p.id);

        return catMatch && searchMatch && dateMatch && likesMatch && savedMatch;
      })
      .sort((a, b) => {
        if (sortOption === 'date-desc') {
          return getProjectTimestamp(b) - getProjectTimestamp(a);
        }
        if (sortOption === 'date-asc') {
          return getProjectTimestamp(a) - getProjectTimestamp(b);
        }
        if (sortOption === 'popular-desc') {
          if (b.likes !== a.likes) return b.likes - a.likes;
          if (b.feedbacks.length !== a.feedbacks.length) {
            return b.feedbacks.length - a.feedbacks.length;
          }
          return getProjectTimestamp(b) - getProjectTimestamp(a);
        }
        if (sortOption === 'popular-asc') {
          if (a.likes !== b.likes) return a.likes - b.likes;
          return getProjectTimestamp(b) - getProjectTimestamp(a);
        }
        // most-discussed
        const scoreB = b.feedbacks.length * 3 + b.members.length + b.likes;
        const scoreA = a.feedbacks.length * 3 + a.members.length + a.likes;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return getProjectTimestamp(b) - getProjectTimestamp(a);
      });
  }, [
    publishedProjects,
    selectedCategories,
    searchQuery,
    datePreset,
    fromDate,
    toDate,
    minLikes,
    savedOnly,
    savedProjectIds,
    sortOption,
  ]);

  const filteredCompetitions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COMPETITIONS.filter((comp) => {
      const catMatch =
        selectedCategories.length === 0 ||
        selectedCategories.some((c) => c.toLowerCase() === comp.category.toLowerCase());
      const qMatch =
        !q ||
        `${comp.title} ${comp.org} ${comp.tag} ${comp.roles.join(' ')}`
          .toLowerCase()
          .includes(q);
      return catMatch && qMatch;
    });
  }, [selectedCategories, searchQuery]);

  const toggleCategory = (catKey: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catKey) ? prev.filter((c) => c !== catKey) : [...prev, catKey]
    );
  };

  const scrollSlots = (dir: -1 | 1) => {
    if (slotsRef.current) {
      slotsRef.current.scrollBy({ left: dir * 280, behavior: 'smooth' });
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setSortOption('date-desc');
    setDatePreset('all');
    setFromDate('');
    setToDate('');
    setMinLikes(0);
    setSavedOnly(false);
  };

  const handleQuickPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerText.trim()) return;
    addQuickPost(composerText, composerTag);
    setComposerText('');
    showToast(lang === 'th' ? 'โพสต์ไอเดียไปยังฟีดแล้ว!' : 'Posted to Explore Feed!');
  };

  const datePresetLabels: { key: DatePreset; label: string }[] = [
    { key: 'all', label: lang === 'th' ? 'ทุกช่วงเวลา' : 'Any Time' },
    { key: '7d', label: lang === 'th' ? '7 วันล่าสุด' : 'Last 7 Days' },
    { key: '30d', label: lang === 'th' ? '30 วันล่าสุด' : 'Last 30 Days' },
    { key: '90d', label: lang === 'th' ? '90 วันล่าสุด' : 'Last 90 Days' },
    { key: 'custom', label: lang === 'th' ? 'กำหนดเอง' : 'Custom Range' },
  ];

  const sortOptionsList: { key: SortOption; label: string }[] = [
    { key: 'date-desc', label: lang === 'th' ? 'วันที่: ใหม่ล่าสุด' : 'Date: Newest First' },
    { key: 'date-asc', label: lang === 'th' ? 'วันที่: เก่าสุดก่อน' : 'Date: Oldest First' },
    { key: 'popular-desc', label: lang === 'th' ? 'ความนิยม: มากสุด' : 'Popularity: Most Liked' },
    { key: 'popular-asc', label: lang === 'th' ? 'ความนิยม: น้อยสุด' : 'Popularity: Fresh & Rising' },
    { key: 'most-discussed', label: lang === 'th' ? 'ความเคลื่อนไหวสูงสุด' : 'Most Discussed' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <TopBar activeTab="explore" activeLabel="Explore Feeds" activeIcon="explore" />

      <main className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 pb-20 md:pb-0">
        {/* Center Column (9 cols) */}
        <section className="lg:col-span-9 bg-background p-5 md:p-7 flex flex-col gap-5">
          {/* Wide Search + Filter Drawer Toggle + Black "+" Row */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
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
                placeholder={t('Search projects, skills, or roles...')}
                aria-label="Search projects"
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-surface-container-low border border-outline-variant text-body-sm text-on-surface placeholder:text-on-surface-variant/80 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
              aria-label={lang === 'th' ? 'เปิด/ปิดตัวกรองขั้นสูง' : 'Toggle advanced filters'}
              title={lang === 'th' ? 'ตัวกรองและเรียงลำดับ' : 'Filters & Sorting'}
              className={`relative h-10 px-3.5 rounded-xl border font-label text-label-sm flex items-center gap-1.5 shrink-0 transition-colors ${
                filtersOpen || activeFilterCount > 0
                  ? 'bg-primary-container border-primary text-on-primary-container'
                  : 'bg-surface border-outline-variant text-on-surface hover:bg-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">tune</span>
              <span className="hidden sm:inline">{t('Filter')}</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[11px] font-label flex items-center justify-center tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('create-project')}
              aria-label="Create project"
              title="Create project"
              className="w-10 h-10 rounded-xl bg-on-surface text-surface hover:opacity-90 flex items-center justify-center shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
            </button>
          </div>

          {/* Feeds Header + Quick Sort Tabs & Detailed Sort Select */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-headline text-headline-md text-on-surface">{t('Explore Feeds')}</h1>
            <div className="flex flex-wrap items-center gap-3 text-label-md">
              <button
                type="button"
                onClick={() => setSortOption('date-desc')}
                className={
                  sortOption === 'date-desc'
                    ? 'text-on-surface font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }
              >
                {t('Recent')}
              </button>
              <button
                type="button"
                onClick={() => setSortOption('popular-desc')}
                className={
                  sortOption === 'popular-desc'
                    ? 'text-on-surface font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }
              >
                {t('Popular')}
              </button>

              <div className="flex items-center gap-1.5 rounded-full bg-surface border border-outline-variant px-2.5 py-1">
                <span className="material-symbols-outlined text-[15px] text-on-surface-variant">
                  sort
                </span>
                <select
                  aria-label={lang === 'th' ? 'เรียงลำดับโปรเจกต์' : 'Sort projects'}
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as SortOption)}
                  className="bg-transparent border-0 text-[12px] font-label text-on-surface focus:outline-none cursor-pointer pr-1"
                >
                  {sortOptionsList.map((opt) => (
                    <option key={opt.key} value={opt.key} className="bg-surface text-on-surface">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <span className="text-label-sm text-on-surface-variant tabular-nums">
                {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
              </span>
            </div>
          </div>

          {/* Category Filter Chips (Multi-Select + Live Counts) */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Category filters">
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              aria-pressed={selectedCategories.length === 0}
              className={
                selectedCategories.length === 0
                  ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shadow-sm transition-colors'
                  : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-sm transition-colors'
              }
            >
              <span>{t('All')}</span>
              <span className="text-[10px] opacity-80 tabular-nums">({publishedProjects.length})</span>
            </button>

            {CATEGORIES.map((cat) => {
              const active = selectedCategories.includes(cat.key);
              const count = categoryCounts[cat.key] || 0;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => toggleCategory(cat.key)}
                  aria-pressed={active}
                  className={
                    active
                      ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shadow-sm transition-colors'
                      : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-sm transition-colors'
                  }
                >
                  <span>{t(cat.label)}</span>
                  {count > 0 && (
                    <span className="text-[10px] opacity-80 tabular-nums">({count})</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Expandable Advanced Filtering & Sorting Panel */}
          {filtersOpen && (
            <section
              aria-label={lang === 'th' ? 'ตัวกรองขั้นสูง' : 'Advanced filters'}
              className="rounded-2xl bg-surface border border-outline-variant p-4 md:p-5 flex flex-col gap-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-outline-variant/70">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-primary">
                    filter_alt
                  </span>
                  <h2 className="font-title text-title-md text-on-surface">
                    {lang === 'th' ? 'ตัวกรองและเรียงลำดับขั้นสูง' : 'Advanced Filter & Sort'}
                  </h2>
                </div>
                {hasAnyFilterOrSearch && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-background border border-outline-variant text-label-sm font-label text-on-surface-variant hover:text-primary"
                  >
                    <span className="material-symbols-outlined text-[14px]">restart_alt</span>
                    <span>{lang === 'th' ? 'ล้างทั้งหมด' : 'Clear All'}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Date Range Controls */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-sm text-on-surface-variant flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px]">calendar_today</span>
                    <span>{lang === 'th' ? 'ช่วงวันที่เผยแพร่' : 'Published Date'}</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {datePresetLabels.map((preset) => (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => setDatePreset(preset.key)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-label border transition-colors ${
                          datePreset === preset.key
                            ? 'bg-primary-container border-primary text-on-primary-container'
                            : 'bg-background border-outline-variant text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  {datePreset === 'custom' && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <label className="flex flex-col gap-0.5 text-[11px] text-on-surface-variant">
                        <span>{lang === 'th' ? 'ตั้งแต่' : 'From'}</span>
                        <input
                          type="date"
                          value={fromDate}
                          onChange={(e) => setFromDate(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg bg-background border border-outline-variant text-[12px] text-on-surface focus:border-primary focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-0.5 text-[11px] text-on-surface-variant">
                        <span>{lang === 'th' ? 'ถึงวันที่' : 'To'}</span>
                        <input
                          type="date"
                          value={toDate}
                          onChange={(e) => setToDate(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg bg-background border border-outline-variant text-[12px] text-on-surface focus:border-primary focus:outline-none"
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Popularity Filter Controls */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-sm text-on-surface-variant flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px]">trending_up</span>
                    <span>{lang === 'th' ? 'ความนิยมขั้นต่ำ' : 'Popularity Filter'}</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { value: 0, label: lang === 'th' ? 'ทุกระดับ' : 'Any Likes' },
                      { value: 1, label: lang === 'th' ? '1+ ถูกใจ' : '1+ Likes' },
                      { value: 5, label: lang === 'th' ? '5+ ถูกใจ' : '5+ Likes' },
                      { value: 10, label: lang === 'th' ? '10+ ถูกใจ' : '10+ Likes' },
                    ].map((tier) => (
                      <button
                        key={tier.value}
                        type="button"
                        onClick={() => setMinLikes(tier.value)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-label border transition-colors ${
                          minLikes === tier.value
                            ? 'bg-orange-container border-primary text-on-orange-container'
                            : 'bg-background border-outline-variant text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {tier.label}
                      </button>
                    ))}
                  </div>
                  <label className="inline-flex items-center gap-2 pt-1 cursor-pointer w-fit">
                    <input
                      type="checkbox"
                      checked={savedOnly}
                      onChange={(e) => setSavedOnly(e.target.checked)}
                      className="rounded border-outline-variant text-primary focus:ring-primary"
                    />
                    <span className="text-[12px] font-label text-on-surface">
                      {lang === 'th'
                        ? `เฉพาะที่บันทึกไว้ (${savedProjectIds.length})`
                        : `Saved bookmarks only (${savedProjectIds.length})`}
                    </span>
                  </label>
                </div>

                {/* Sort Order Controls */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-sm text-on-surface-variant flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px]">swap_vert</span>
                    <span>{lang === 'th' ? 'จัดเรียงผลลัพธ์' : 'Sort By'}</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {sortOptionsList.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setSortOption(opt.key)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-label border transition-colors ${
                          sortOption === opt.key
                            ? 'bg-on-surface border-on-surface text-surface'
                            : 'bg-background border-outline-variant text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Active Filter Pills Summary */}
          {hasAnyFilterOrSearch && (
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="font-label text-on-surface-variant">
                {lang === 'th' ? 'กำลังกรอง:' : 'Active:'}
              </span>
              {selectedCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label"
                >
                  <span>{t(cat)}</span>
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              ))}
              {datePreset !== 'all' && (
                <button
                  type="button"
                  onClick={() => {
                    setDatePreset('all');
                    setFromDate('');
                    setToDate('');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label"
                >
                  <span>
                    {datePreset === 'custom'
                      ? `${fromDate || '...'} → ${toDate || '...'}`
                      : datePresetLabels.find((d) => d.key === datePreset)?.label}
                  </span>
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              )}
              {minLikes > 0 && (
                <button
                  type="button"
                  onClick={() => setMinLikes(0)}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-container text-on-orange-container font-label"
                >
                  <span>
                    {minLikes}+ {lang === 'th' ? 'ถูกใจ' : 'likes'}
                  </span>
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              )}
              {savedOnly && (
                <button
                  type="button"
                  onClick={() => setSavedOnly(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-yellow-container text-on-yellow-container font-label"
                >
                  <span>{lang === 'th' ? 'ที่บันทึกไว้' : 'Saved'}</span>
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="text-primary font-label hover:underline ml-1"
              >
                {t('Reset')}
              </button>
            </div>
          )}

          {/* Feed Projects or Filtered Empty State / Authentic Empty Collage Card */}
          <section className="flex flex-col gap-4">
            {filteredProjects.length === 0 && publishedProjects.length > 0 ? (
              <article className="rounded-2xl bg-surface border border-dashed border-outline-variant p-8 text-center flex flex-col items-center gap-3">
                <span className="w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">search_off</span>
                </span>
                <h2 className="font-title text-title-md text-on-surface">
                  {lang === 'th'
                    ? 'ไม่พบโปรเจกต์ที่ตรงกับตัวกรอง'
                    : 'No projects match your current filters'}
                </h2>
                <p className="text-body-sm text-on-surface-variant max-w-md">
                  {lang === 'th'
                    ? 'ลองปรับหมวดหมู่ ช่วงวันที่ หรือระดับความนิยม เพื่อค้นหาโปรเจกต์เพิ่มเติม'
                    : 'Try adjusting the selected categories, date range, or minimum likes to see more projects.'}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:opacity-90"
                >
                  {lang === 'th' ? 'ล้างตัวกรองทั้งหมด' : 'Reset All Filters'}
                </button>
              </article>
            ) : filteredProjects.length === 0 ? (
              <article className="rounded-2xl bg-primary-container/45 border border-outline-variant/60 p-5 flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full bg-surface flex items-center justify-center text-on-surface-variant">
                      <span className="material-symbols-outlined text-[18px]">person</span>
                    </span>
                    <div>
                      <p className="font-title text-title-md text-on-surface">
                        {t('No Projects Published Yet')}
                      </p>
                      <p className="text-label-sm text-on-surface-variant">
                        Empty feed · {posts.length} updates
                      </p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                    more_vert
                  </span>
                </div>

                <p className="text-body-sm text-on-surface-variant">
                  {lang === 'th'
                    ? 'แชร์ไอเดียโปรเจกต์แรกของคุณ เพื่อเปิดรับเพื่อนร่วมทีมและเริ่มต้นสร้างผลงานไปด้วยกัน'
                    : 'Share the first project pitch to recruit teammates and start collaborating.'}
                </p>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="h-24 rounded-xl bg-surface/75 border border-dashed border-outline-variant flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[20px]">image</span>
                  </div>
                  <div className="h-24 rounded-xl bg-surface/75 border border-dashed border-outline-variant flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[20px]">add_photo_alternate</span>
                  </div>
                  <div className="h-24 rounded-xl bg-surface/75 border border-dashed border-outline-variant flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[20px]">workspaces</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-4 text-label-sm text-on-surface-variant">
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">visibility</span> 0
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">favorite</span> {t('Like')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">chat_bubble</span>{' '}
                      {t('Comment')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('create-project')}
                    className="px-3.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm hover:opacity-90"
                  >
                    {t('Start First!')}
                  </button>
                </div>
              </article>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProjects.map((proj) => {
                  const isSaved = savedProjectIds.includes(proj.id);
                  return (
                    <article
                      key={proj.id}
                      className="bg-surface rounded-2xl border border-outline-variant overflow-hidden p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3"
                    >
                      <div className="flex flex-col gap-3">
                        {proj.coverUrl && (
                          <div className="h-36 rounded-xl overflow-hidden bg-surface-container-low relative">
                            <img
                              src={proj.coverUrl}
                              alt={proj.title}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <button
                              type="button"
                              onClick={() => toggleSaveProject(proj.id)}
                              aria-label="Save project"
                              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-background/90 text-on-surface flex items-center justify-center shadow-sm"
                            >
                              <span className="material-symbols-outlined text-[17px]">
                                {isSaved ? 'bookmark_added' : 'bookmark'}
                              </span>
                            </button>
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                            {proj.category}
                          </span>
                          <span className="text-label-sm text-on-surface-variant tabular-nums">
                            {proj.createdAt} · {proj.version}
                          </span>
                        </div>
                        <h3 className="font-title text-title-md text-on-surface">{proj.title}</h3>
                        <p className="text-body-sm text-on-surface-variant line-clamp-2">
                          {proj.summary}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {proj.roles.map((r) => (
                            <span
                              key={r}
                              className="px-2 py-0.5 rounded-full bg-background border border-outline-variant text-[11px] font-label text-on-surface-variant"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-outline-variant/70">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => toggleLikeProject(proj.id)}
                            className={`inline-flex items-center gap-1 text-label-sm font-label ${
                              proj.liked ? 'text-error' : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[16px]">favorite</span>
                            <span>{proj.likes}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate('feedback-hub', { projectId: proj.id })}
                            className="inline-flex items-center gap-1 text-label-sm font-label text-on-surface-variant hover:text-primary"
                          >
                            <span className="material-symbols-outlined text-[16px]">chat_bubble</span>
                            <span>{proj.feedbacks.length}</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => navigate('project-detail', { projectId: proj.id })}
                            className="px-3.5 py-1.5 rounded-full bg-on-surface text-surface font-label text-label-sm hover:opacity-90"
                          >
                            {t('View Project')}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Quick Idea Community Posts */}
            {posts.length > 0 && (
              <div className="flex flex-col gap-3">
                {posts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-2xl bg-surface border border-outline-variant p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-label-sm">
                          {post.author.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <span className="font-label text-label-md text-on-surface">{post.author}</span>
                          <span className="text-[11px] text-on-surface-variant ml-2">
                            {post.discipline} · {post.createdAt}
                          </span>
                        </div>
                      </div>
                      {post.tag && (
                        <span className="px-2.5 py-0.5 rounded-full bg-orange-container text-on-orange-container text-[11px] font-label">
                          {post.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-body-sm text-on-surface">{post.text}</p>
                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => toggleLikePost(post.id)}
                        className={`inline-flex items-center gap-1 text-label-sm font-label ${
                          post.liked ? 'text-error' : 'text-on-surface-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]">favorite</span>
                        <span>{post.likes}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate('create-project', {
                            prefill: { title: post.text.slice(0, 48), summary: post.text },
                          })
                        }
                        className="text-label-sm font-label text-primary hover:underline"
                      >
                        {lang === 'th' ? 'ต่อยอดเป็นโปรเจกต์ →' : 'Turn into Project →'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Discovery Slots Horizontal Carousel */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface">{t('Discovery Slots')}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollSlots(-1)}
                    aria-label="Scroll slots left"
                    className="w-8 h-8 rounded-full bg-surface border border-outline-variant text-on-surface hover:bg-surface-container-low flex items-center justify-center transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollSlots(1)}
                    aria-label="Scroll slots right"
                    className="w-8 h-8 rounded-full bg-surface border border-outline-variant text-on-surface hover:bg-surface-container-low flex items-center justify-center transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                  </button>
                </div>
              </div>

              <div
                ref={slotsRef}
                className="flex items-start gap-3.5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1"
              >
                {[
                  { icon: 'folder_off', label: 'Empty Slot 1', bg: 'bg-surface border border-outline-variant', text: 'text-on-surface-variant', h: 'h-36' },
                  { icon: 'palette', label: 'Empty Slot 2', bg: 'bg-orange-container/55 border border-outline-variant/70', text: 'text-on-orange-container', h: 'h-44' },
                  { icon: 'code', label: 'Empty Slot 3', bg: 'bg-secondary-container/45 border border-outline-variant/70', text: 'text-on-secondary-container', h: 'h-36' },
                  { icon: 'school', label: 'Empty Slot 4', bg: 'bg-primary-container/45 border border-outline-variant/70', text: 'text-on-primary-container', h: 'h-40' },
                  { icon: 'sports_esports', label: 'Empty Slot 5', bg: 'bg-yellow-container/55 border border-outline-variant/70', text: 'text-on-yellow-container', h: 'h-36' },
                ].map((slot, idx) => {
                  const proj = publishedProjects[idx];
                  if (proj) {
                    return (
                      <article
                        key={proj.id}
                        onClick={() => navigate('project-detail', { projectId: proj.id })}
                        className="min-w-[230px] sm:min-w-[260px] shrink-0 snap-start flex flex-col gap-2 cursor-pointer group"
                      >
                        <div className="relative h-40 rounded-2xl overflow-hidden border border-outline-variant">
                          <img
                            src={proj.coverUrl}
                            alt={proj.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            referrerPolicy="no-referrer"
                          />
                          <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-background/90 text-on-surface font-label text-[11px]">
                            {proj.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 px-1">
                          <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[10px] flex items-center justify-center">
                            {proj.members.length}
                          </span>
                          <span className="text-label-sm text-on-surface-variant">
                            {proj.members.length} collaborators
                          </span>
                        </div>
                      </article>
                    );
                  }
                  return (
                    <article
                      key={slot.label}
                      onClick={() => navigate('create-project')}
                      className="min-w-[230px] sm:min-w-[260px] shrink-0 snap-start flex flex-col gap-2 cursor-pointer hover:opacity-90"
                    >
                      <div
                        className={`relative ${slot.h} rounded-2xl ${slot.bg} flex flex-col items-center justify-center gap-1.5`}
                      >
                        <span className={`material-symbols-outlined text-[22px] ${slot.text}`}>
                          {slot.icon}
                        </span>
                        <span className={`text-label-sm ${slot.text}`}>{slot.label}</span>
                      </div>
                      <div className="flex items-center gap-2 px-1">
                        <span className="w-5 h-5 rounded-full bg-surface-container shrink-0" />
                        <span className="text-label-sm text-on-surface-variant">0 collaborators</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Real Competitions, Camps & Innovation Programs */}
          <section className="flex flex-col gap-3.5 pt-1">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {t('Competitions & Camps')}
                </h2>
                <p className="text-body-sm text-on-surface-variant">
                  {lang === 'th'
                    ? 'เวทีจริงในประเทศไทยที่คุณสามารถกดหาทีมแข่งได้ทันที'
                    : 'Real Thai competitions & camps you can form a team for on COLLABORA'}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0">
                {filteredCompetitions.length} {lang === 'th' ? 'รายการ' : 'Active'}
              </span>
            </div>

            {filteredCompetitions.length === 0 ? (
              <div className="rounded-2xl bg-surface border border-dashed border-outline-variant p-5 text-center text-body-sm text-on-surface-variant">
                {lang === 'th'
                  ? 'ไม่มีรายการแข่งขันในหมวดหมู่หรือคำค้นหานี้'
                  : 'No competitions match the selected category or search query.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredCompetitions.map((comp) => (
                  <article
                    key={comp.id}
                    className="rounded-2xl bg-surface border border-outline-variant p-4 flex flex-col justify-between gap-3 hover:border-primary/50 transition-colors"
                  >
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ${comp.badgeColor}`}
                        >
                          <span className="material-symbols-outlined text-[13px]">emoji_events</span>
                          {comp.tag}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-title text-title-md text-on-surface">{comp.title}</h3>
                        <p className="text-[11px] font-label text-on-surface-variant mt-0.5">{comp.org}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {comp.roles.map((role) => (
                          <span
                            key={role}
                            className="px-2 py-0.5 rounded-full bg-surface-container-low border border-outline-variant text-[11px] font-label text-on-surface-variant"
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/60">
                      <span className="text-label-sm text-on-surface-variant inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">groups</span> Open Team Recruitment
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          navigate('create-project', {
                            prefill: {
                              title: comp.title + ' — Team Pitch',
                              summary: `${comp.org}. Recruiting a cross-disciplinary team to compete and build a working prototype.`,
                              roles: comp.roles.join(', '),
                              category: comp.category,
                            },
                          })
                        }
                        className="px-3 py-1 rounded-full bg-on-surface text-surface font-label text-label-sm hover:opacity-90"
                      >
                        {t('Find Team')}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Bottom Composer Card */}
          <form
            onSubmit={handleQuickPost}
            className="rounded-2xl bg-surface border border-outline-variant p-3.5 shadow-sm flex flex-col gap-2.5 mt-auto"
          >
            <div className="flex items-center gap-2.5 bg-background rounded-full px-3.5 py-2 border border-outline-variant">
              <span className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
                <span className="material-symbols-outlined text-[14px]">person</span>
              </span>
              <input
                type="text"
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                placeholder={
                  lang === 'th'
                    ? `แบ่งปันไอเดียสั้นๆ หรือหาทีม, ${user.name || 'คุณ'}...`
                    : 'Share a project idea...'
                }
                className="flex-1 bg-transparent border-0 focus:ring-0 focus:outline-none text-body-sm text-on-surface"
              />
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">mood</span>
            </div>
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 text-label-sm text-on-surface-variant">
                {['Idea Pitch', 'Looking for Team', 'Feedback Needed'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setComposerTag(tag)}
                    className={`px-2.5 py-0.5 rounded-full border text-[11px] font-label ${
                      composerTag === tag
                        ? 'bg-primary-container border-primary text-on-primary-container'
                        : 'bg-background border-outline-variant text-on-surface-variant'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={!composerText.trim()}
                className="px-4 py-1.5 rounded-full bg-on-surface text-surface font-label text-label-sm hover:opacity-90 disabled:opacity-50"
              >
                {t('Post')}
              </button>
            </div>
          </form>
        </section>

        {/* Right Sidebar (3 cols) */}
        <aside className="lg:col-span-3 bg-surface border-t lg:border-t-0 lg:border-l border-outline-variant p-5 md:p-6 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-on-surface">{t('Featured')}</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {[0, 1].map((idx) => {
                const feat = publishedProjects[idx];
                if (feat) {
                  return (
                    <button
                      key={feat.id}
                      type="button"
                      onClick={() => navigate('project-detail', { projectId: feat.id })}
                      className="h-36 rounded-2xl overflow-hidden relative border border-outline-variant text-left p-2.5 flex flex-col justify-between bg-primary-container/55"
                    >
                      {feat.coverUrl && (
                        <img
                          src={feat.coverUrl}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover opacity-35"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <span className="relative z-10 w-6 h-6 rounded-full bg-surface/90 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                      </span>
                      <div className="relative z-10 px-2 py-1 rounded-full bg-surface/95 text-center text-[11px] font-label text-on-surface truncate">
                        {feat.title}
                      </div>
                    </button>
                  );
                }
                return (
                  <div
                    key={idx}
                    className={`h-36 rounded-2xl border border-outline-variant/70 p-2.5 flex flex-col justify-between ${
                      idx === 0 ? 'bg-primary-container/55' : 'bg-orange-container/65'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-surface/80 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[14px]">
                        {idx === 0 ? 'auto_awesome' : 'bolt'}
                      </span>
                    </span>
                    <div className="px-2 py-1 rounded-full bg-surface/90 text-center text-[11px] font-label text-on-surface">
                      {t('Empty Slot')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Suggestions */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">{t('Suggestions')}</h2>
              <span className="text-label-sm text-on-surface-variant tabular-nums">
                {publishedProjects.reduce((acc, p) => acc + p.roles.length, 0)}
              </span>
            </div>
            <div className="flex flex-col gap-2.5">
              {(publishedProjects[0]?.roles.slice(0, 2) || ['Open Role 1', 'Open Role 2']).map(
                (roleName, i) => (
                  <div key={i} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-background border border-outline-variant flex items-center justify-center text-on-surface-variant shrink-0">
                        <span className="material-symbols-outlined text-[18px]">person</span>
                      </span>
                      <div className="min-w-0">
                        <p className="font-label text-label-sm text-on-surface truncate">{roleName}</p>
                        <p className="text-[11px] text-on-surface-variant truncate">
                          {publishedProjects[0] ? publishedProjects[0].title : 'No match yet'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        publishedProjects[0]
                          ? navigate('project-detail', { projectId: publishedProjects[0].id })
                          : navigate('create-project')
                      }
                      className="px-3 py-1 rounded-full bg-on-surface text-surface text-[11px] font-label shrink-0"
                    >
                      {publishedProjects[0] ? t('Apply Now') : t('Invite')}
                    </button>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Pastel Recommendations 2x2 */}
          <div className="flex flex-col gap-3 mt-auto">
            <h2 className="font-headline text-headline-sm text-on-surface">{t('Topics')}</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => toggleCategory('Design')}
                aria-pressed={selectedCategories.includes('Design')}
                className={`aspect-square rounded-full bg-primary-container text-on-primary-container flex flex-col items-center justify-center gap-1 p-2 text-center hover:scale-105 transition-transform ${
                  selectedCategories.includes('Design') ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface' : ''
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">palette</span>
                <span className="font-label text-label-sm">UI/UX</span>
              </button>
              <button
                type="button"
                onClick={() => toggleCategory('Technology')}
                aria-pressed={selectedCategories.includes('Technology')}
                className={`aspect-square rounded-full bg-secondary-container text-on-secondary-container flex flex-col items-center justify-center gap-1 p-2 text-center hover:scale-105 transition-transform ${
                  selectedCategories.includes('Technology') ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface' : ''
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">terminal</span>
                <span className="font-label text-label-sm">Tech</span>
              </button>
              <button
                type="button"
                onClick={() => toggleCategory('Education')}
                aria-pressed={selectedCategories.includes('Education')}
                className={`aspect-square rounded-full bg-orange-container text-on-orange-container flex flex-col items-center justify-center gap-1 p-2 text-center hover:scale-105 transition-transform ${
                  selectedCategories.includes('Education') ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface' : ''
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">school</span>
                <span className="font-label text-label-sm">Edu</span>
              </button>
              <button
                type="button"
                onClick={() => toggleCategory('Games')}
                aria-pressed={selectedCategories.includes('Games')}
                className={`aspect-square rounded-2xl bg-yellow-container text-on-yellow-container flex flex-col items-center justify-center gap-1 p-2 text-center hover:scale-105 transition-transform ${
                  selectedCategories.includes('Games') ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface' : ''
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">sports_esports</span>
                <span className="font-label text-label-sm">Games</span>
              </button>
            </div>
          </div>
        </aside>
      </main>

      <DesktopFooter />
      <MobileBottomNav activeTab="explore" />

      <AiCoachPopover
        title={lang === 'th' ? 'AI แนะนำโปรเจกต์ & ทีม' : 'AI Discovery Assistant'}
        subtitle={lang === 'th' ? 'ช่วยค้นหาโปรเจกต์ ไอเดีย และเพื่อนร่วมทีม' : 'Find projects, competitions & teammates'}
        welcomeMessage={
          lang === 'th'
            ? 'สวัสดีครับ! ถามผมเกี่ยวกับการหาทีมแข่ง Hackathon การเลือกโปรเจกต์ที่เหมาะกับทักษะของคุณ หรือช่วยคิดไอเดียใหม่ได้เลย'
            : 'Hi! Ask me how to pick a project that fits your skills, form a competition team, or brainstorm a fresh pitch.'
        }
        placeholder={lang === 'th' ? 'ถาม AI Chatbot ได้เลย...' : 'Ask AI Chatbot...'}
        roleName="AI Discovery Assistant"
        contextInfo={`Published projects visible: ${filteredProjects.length}/${publishedProjects.length}. Active filter categories: ${
          selectedCategories.length > 0 ? selectedCategories.join(', ') : 'All'
        }. User discipline: ${user.discipline || 'General'}, skills: ${user.skills.join(', ') || 'None specified'}.`}
        chips={[
          {
            label: lang === 'th' ? 'แนะนำโปรเจกต์ให้ฉัน' : 'Recommend a Project',
            prompt:
              lang === 'th'
                ? 'ช่วยแนะนำโปรเจกต์หรือบทบาททีมที่เหมาะกับทักษะของฉันหน่อย'
                : 'Which project role or category fits my current skills best?',
          },
          {
            label: lang === 'th' ? 'ไอเดียแข่ง Hackathon' : 'Competition Pitch',
            prompt:
              lang === 'th'
                ? 'ช่วยคิดไอเดียโปรเจกต์สั้นๆ สำหรับลงแข่งเวทีนวัตกรรมนักศึกษาหน่อย'
                : 'Give me 3 innovative student competition project ideas for a cross-disciplinary team.',
          },
          {
            label: lang === 'th' ? 'วิธีชวนเพื่อนร่วมทีม' : 'Recruit Teammates',
            prompt:
              lang === 'th'
                ? 'แนะนำวิธีเขียนคำชวนหาเพื่อนร่วมทีมให้น่าสนใจใน COLLABORA'
                : 'How should I write an engaging team recruitment post on COLLABORA?',
          },
        ]}
        showTriggerButton
        triggerLabel={lang === 'th' ? 'AI Chatbot' : 'AI Chatbot'}
        triggerAvatar={ASSETS.login3dShapes}
      />
    </div>
  );
}
