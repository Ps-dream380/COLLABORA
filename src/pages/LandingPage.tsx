import { useState, useEffect, useRef } from 'react';
import { ASSETS } from '../constants/assets';
import { useCollabora } from '../context/CollaboraContext';
import { LangSwitcher } from '../components/LangSwitcher';
import { ThemeToggle } from '../components/ThemeToggle';
import { AiCoachPopover } from '../components/AiCoachPopover';
import type { AppRoute } from '../types';

const CLOUD_ITEMS = [
  { angle: 0.0, rx: 410, ry: -120, rz: 220, phase: 0.2, w: 158, h: 118, img: ASSETS.coverEcotrack, transparent: false },
  { angle: 0.52, rx: 360, ry: 85, rz: 225, phase: 1.1, w: 185, h: 140, img: ASSETS.errorMascot, transparent: true },
  { angle: 1.05, rx: 440, ry: -45, rz: 240, phase: 2.0, w: 165, h: 125, img: ASSETS.coverPixelFolklore, transparent: false },
  { angle: 1.57, rx: 260, ry: 175, rz: 190, phase: 2.7, w: 155, h: 108, img: ASSETS.coverSoundscape, transparent: false },
  { angle: 2.09, rx: 430, ry: -150, rz: 230, phase: 3.4, w: 145, h: 180, img: ASSETS.coverZineStudio, transparent: false },
  { angle: 2.62, rx: 390, ry: 65, rz: 220, phase: 4.1, w: 176, h: 146, img: ASSETS.loginMascot, transparent: true },
  { angle: 3.14, rx: 450, ry: 10, rz: 240, phase: 4.9, w: 150, h: 112, img: ASSETS.coverOpenSyllabus, transparent: false },
  { angle: 3.66, rx: 370, ry: -165, rz: 210, phase: 5.4, w: 148, h: 185, img: ASSETS.avatarMaya, transparent: false },
  { angle: 4.19, rx: 420, ry: 125, rz: 230, phase: 0.8, w: 160, h: 118, img: ASSETS.avatarArin, transparent: false },
  { angle: 4.71, rx: 280, ry: -195, rz: 190, phase: 1.9, w: 168, h: 120, img: ASSETS.avatarKenji, transparent: false },
  { angle: 5.24, rx: 440, ry: 45, rz: 225, phase: 2.9, w: 145, h: 168, img: ASSETS.avatarNadia, transparent: false },
  { angle: 5.76, rx: 350, ry: 145, rz: 200, phase: 3.8, w: 172, h: 130, img: ASSETS.errorMascot, transparent: true },
];

const TIMELINE_CLIPS = [
  { img: ASSETS.coverEcotrack, left: '9.5%', top: '18.5%', delay: '0s', duration: '4.1s' },
  { img: ASSETS.coverSoundscape, left: '22.9%', top: '58.5%', delay: '-1.1s', duration: '4.6s' },
  { img: ASSETS.coverMakerspace, left: '34.1%', top: '18.5%', delay: '-2.3s', duration: '3.9s' },
  { img: ASSETS.coverZineStudio, left: '50.6%', top: '58.5%', delay: '-0.7s', duration: '4.4s' },
  { img: ASSETS.coverPixelFolklore, left: '66.2%', top: '18.5%', delay: '-1.9s', duration: '4.8s' },
];

const FEATURES: {
  route: AppRoute;
  bgClass: string;
  mascot: string;
  titleEn: string;
  titleTh: string;
  descEn: string;
  descTh: string;
  highlights: string[];
}[] = [
  {
    route: 'explore',
    bgClass: 'bg-primary-container text-on-primary-container',
    mascot: ASSETS.errorMascot,
    titleEn: 'Explore Projects',
    titleTh: 'สำรวจโปรเจกต์ชุมชน',
    descEn: 'Discover community projects, browse by category, and share perspectives.',
    descTh: 'ค้นพบโปรเจกต์จากชุมชน แยกตามหมวดหมู่ และร่วมแลกเปลี่ยนมุมมอง',
    highlights: ['Category & discipline filter pills', 'Discovery slots & competitions', 'Quick idea post composer'],
  },
  {
    route: 'workspace',
    bgClass: 'bg-orange-container text-on-orange-container',
    mascot: ASSETS.loginMascot,
    titleEn: 'Project Workspace',
    titleTh: 'พื้นที่ทำงานโปรเจกต์',
    descEn: 'Manage feedback, organize action items, and track improvement progress.',
    descTh: 'จัดการงานสำคัญ แชททีม ประชุมเสียง/วิดีโอ และติดตามความคืบหน้า',
    highlights: ['Live progress tracker & task board', 'Group chat & voice/video room', 'Team roster & activity log'],
  },
  {
    route: 'feedback-hub',
    bgClass: 'bg-secondary-container text-on-secondary-container',
    mascot: ASSETS.featureFeedbackMascot,
    titleEn: 'AI Feedback & Revisions',
    titleTh: 'ศูนย์รับ Feedback และเวอร์ชัน',
    descEn: 'Summarize community reviews into action plans and track versions.',
    descTh: 'สรุปข้อเสนอแนะจากชุมชนเป็น Action Item และบันทึกเวอร์ชันงานต่อเนื่อง',
    highlights: ['Revision timeline & release notes', '1-click convert feedback to task', 'AI priority action checklist'],
  },
  {
    route: 'create-project',
    bgClass: 'bg-yellow-container text-on-yellow-container',
    mascot: ASSETS.featureCoachMascot,
    titleEn: 'Create & Request Feedback',
    titleTh: 'สร้างโปรเจกต์และขอความเห็น',
    descEn: 'Turn rough ideas into clear project pitches and feedback requests in seconds.',
    descTh: 'เปลี่ยนไอเดียตั้งต้นให้เป็นโครงสร้างโปรเจกต์และบทความเปิดรับทีมภายในไม่กี่วินาที',
    highlights: ['Guided launch checklist', 'AI Brief Assistant auto-fill', 'Save Draft or Publish immediately'],
  },
];

export function LandingPage() {
  const { lang, navigate } = useCollabora();
  const [isCompact, setIsCompact] = useState(false);
  const [timelinePlaying, setTimelinePlaying] = useState(true);
  const [playTime, setPlayTime] = useState(2.4);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<(typeof FEATURES)[number] | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  // 3D cloud rotation state
  const cloudCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const orbitRef = useRef({ rotY: 0, rotX: 0, isDragging: false, lastX: 0, lastY: 0, vx: 0, vy: 0 });
  const [draggingHero, setDraggingHero] = useState(false);

  // Header compaction on scroll
  useEffect(() => {
    const onScroll = () => setIsCompact(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 3D Photo Cloud orbit animation
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const st = orbitRef.current;

      if (!st.isDragging) {
        st.rotY += (0.2 + st.vx) * dt;
        st.rotX += st.vy * dt;
        st.rotX = Math.max(-0.35, Math.min(0.35, st.rotX * 0.96));
        st.vx *= Math.pow(0.05, dt);
        st.vy *= Math.pow(0.05, dt);
      }

      const scaleFactor = Math.min(1, Math.max(0.56, window.innerWidth / 1280));
      const t = now * 0.001;

      CLOUD_ITEMS.forEach((item, idx) => {
        const el = cloudCardRefs.current[idx];
        if (!el) return;
        const a = item.angle + st.rotY;
        const x = Math.sin(a) * item.rx * scaleFactor;
        const z = Math.cos(a) * item.rz * scaleFactor;
        const bob = Math.sin(t * 1.1 + item.phase) * 9;
        const y = (item.ry + bob) * scaleFactor + st.rotX * 140;

        const depthRatio = (z + item.rz * scaleFactor) / (2 * item.rz * scaleFactor || 1);
        const scale = 0.72 + depthRatio * 0.36;
        const opacity = Math.max(0.32, Math.min(0.98, 0.38 + depthRatio * 0.62));
        const blur = z < -50 ? ((Math.abs(z) - 50) / 180) * 1.6 : 0;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(2);
        el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
        el.style.zIndex = String(Math.round(depthRatio * 15));
      });

      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Timeline playhead tick
  useEffect(() => {
    if (!timelinePlaying) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;
      setPlayTime((prev) => (prev + dt) % 6);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [timelinePlaying]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollCarousel = (dir: -1 | 1) => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
    }
  };

  const playheadPct = 8 + 89.6 * (playTime / 6);
  const secs = Math.floor(playTime).toString().padStart(2, '0');
  const cs = Math.floor((playTime % 1) * 100).toString().padStart(2, '0');

  return (
    <div className="landing-scope bg-background text-on-surface min-h-screen overflow-x-hidden">
      {/* SVG Squircle Clip Definition */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id="squircleClip" clipPathUnits="objectBoundingBox">
            <path d="M 0.5,0 C 0.9,0 1,0.1 1,0.5 1,0.9 0.9,1 0.5,1 0.1,1 0,0.9 0,0.5 0,0.1 0.1,0 0.5,0 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Fixed Two-Pill Glass Header */}
      <header className={`glaze-header ${isCompact ? 'is-compact' : ''}`}>
        <div className="glaze-pill glaze-pill-left">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="glaze-logo"
            aria-label="COLLABORA home"
          >
            <span className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-on-primary shadow-sm shrink-0">
              <span className="material-symbols-outlined text-[18px]">hub</span>
            </span>
            <span className="font-display text-title-lg text-on-surface tracking-tight">COLLABORA</span>
          </button>

          <nav className="glaze-nav" aria-label="Site navigation">
            <button type="button" onClick={() => scrollToSection('timelineSection')}>
              {lang === 'th' ? 'ขั้นตอน' : 'Workflow'}
            </button>
            <button type="button" onClick={() => scrollToSection('featured-projects')}>
              {lang === 'th' ? 'ฟีเจอร์' : 'Features'}
            </button>
            <button type="button" onClick={() => scrollToSection('pricing')}>
              {lang === 'th' ? 'แพ็กเกจ' : 'Pricing'}
            </button>
            <button type="button" onClick={() => navigate('explore')}>
              {lang === 'th' ? 'สำรวจ' : 'Explore'}
            </button>
            <button type="button" onClick={() => navigate('my-projects')}>
              {lang === 'th' ? 'พื้นที่ทำงาน' : 'Workspace'}
            </button>
          </nav>

          <button
            type="button"
            className="glaze-more-btn"
            aria-label="Jump to features"
            onClick={() => scrollToSection('featured-projects')}
          >
            <svg viewBox="0 0 4 16" className="w-1 h-4" fill="currentColor">
              <circle cx="2" cy="2" r="2" />
              <circle cx="2" cy="14" r="2" />
            </svg>
          </button>
        </div>

        <div className="glaze-pill glaze-pill-right">
          <ThemeToggle variant="pill" />
          <LangSwitcher variant="pill" />
          <button type="button" onClick={() => navigate('login')} className="glaze-login-link">
            {lang === 'th' ? 'เข้าสู่ระบบ' : 'Log in'}
          </button>
          <button type="button" onClick={() => navigate('signup')} className="glaze-signup-chip">
            {lang === 'th' ? 'เริ่มใช้ฟรี' : 'Try for free'}
          </button>
        </div>
      </header>

      <main>
        {/* Section 1: Hero with Interactive 3D Spatial Photo Cloud */}
        <section
          className={`glaze-hero ${draggingHero ? 'is-dragging' : ''}`}
          onPointerDown={(e) => {
            orbitRef.current.isDragging = true;
            orbitRef.current.lastX = e.clientX;
            orbitRef.current.lastY = e.clientY;
            setDraggingHero(true);
          }}
          onPointerMove={(e) => {
            const st = orbitRef.current;
            if (!st.isDragging) return;
            const dx = e.clientX - st.lastX;
            const dy = e.clientY - st.lastY;
            st.lastX = e.clientX;
            st.lastY = e.clientY;
            st.rotY += dx * 0.005;
            st.rotX = Math.max(-0.35, Math.min(0.35, st.rotX + dy * 0.003));
            st.vx = dx * 0.06;
            st.vy = dy * 0.03;
          }}
          onPointerUp={() => {
            orbitRef.current.isDragging = false;
            setDraggingHero(false);
          }}
          onPointerLeave={() => {
            orbitRef.current.isDragging = false;
            setDraggingHero(false);
          }}
        >
          <div className="hero-cloud-stage" aria-hidden="true">
            <div className="hero-cloud-rig">
              {CLOUD_ITEMS.map((item, idx) => (
                <div
                  key={idx}
                  ref={(el) => {
                    cloudCardRefs.current[idx] = el;
                  }}
                  className={`hero-cloud-card ${
                    item.transparent ? '!bg-transparent !border-0 !shadow-none' : ''
                  }`}
                  style={{
                    width: `${item.w}px`,
                    height: `${item.h}px`,
                    marginLeft: `${-item.w / 2}px`,
                    marginTop: `${-item.h / 2}px`,
                  }}
                >
                  <img
                    src={item.img}
                    alt=""
                    referrerPolicy="no-referrer"
                    className={
                      item.transparent
                        ? '!object-contain drop-shadow-[0_18px_28px_rgba(32,26,25,0.18)]'
                        : ''
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="glaze-hero-content">
            <h1 className="glaze-hero-title">
              <span className="block">From Ideas</span>
              <span className="block">to Impact.</span>
            </h1>
            <div className="glaze-hero-right">
              <p className="glaze-hero-sub">
                {lang === 'th'
                  ? 'เปลี่ยนไอเดียให้เป็นผลงานที่ดีขึ้น ด้วย Feedback, AI และ Community'
                  : 'Turn raw ideas into shipped prototypes with community feedback, AI coaching & cross-disciplinary teams.'}
              </p>
              <div className="glaze-hero-actions">
                <button
                  type="button"
                  onClick={() => navigate('create-project')}
                  className="glaze-hero-cta"
                >
                  {lang === 'th' ? 'เริ่มสร้างโปรเจกต์' : 'Start Your Project'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('explore')}
                  className="glaze-hero-secondary"
                >
                  <span className="material-symbols-outlined text-[18px]">explore</span>
                  <span>{lang === 'th' ? 'สำรวจโปรเจกต์' : 'Explore Projects'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Discipline & Role Ticker */}
        <section id="tickerSection" className="py-12 md:py-16 bg-background">
          <p className="text-center text-body-lg text-on-surface-variant px-6">
            {lang === 'th'
              ? 'ออกแบบมาเพื่อทีมข้ามสายงานที่พร้อมสร้างผลงานจริงไปด้วยกัน'
              : 'Built for cross-disciplinary teams ready to collaborate'}
          </p>
          <div
            className="glaze-marquee mt-10 overflow-hidden w-full"
            style={{
              maskImage: 'linear-gradient(90deg, transparent 0%, #000 4%, #000 96%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(90deg, transparent 0%, #000 4%, #000 96%, transparent 100%)',
            }}
          >
            <div className="glaze-marquee-track">
              {[0, 1].map((loop) => (
                <div
                  key={loop}
                  aria-hidden={loop === 1}
                  className="flex items-center gap-16 md:gap-24 pr-16 md:pr-24 text-on-surface text-2xl md:text-3xl leading-none"
                >
                  <span className="h-10 inline-flex items-center whitespace-nowrap wm-solstiq">UI/UX DESIGN</span>
                  <span className="h-10 inline-flex items-center whitespace-nowrap wm-mavero">FRONTEND DEV</span>
                  <span className="h-10 inline-flex items-center whitespace-nowrap wm-kilnworks">HARDWARE LAB</span>
                  <span className="h-10 inline-flex items-center whitespace-nowrap wm-forgely">SOUND &amp; MEDIA</span>
                  <span className="h-10 inline-flex items-center whitespace-nowrap wm-velda">GAME ART</span>
                  <span className="h-10 inline-flex items-center whitespace-nowrap wm-novakin">Open Research</span>
                  <span className="h-10 inline-flex items-center whitespace-nowrap wm-terravo">PRINT &amp; ZINE</span>
                  <span className="h-10 inline-flex items-center whitespace-nowrap wm-orbelle">SUSTAINABILITY</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: Interactive Dark Timeline Panel + Statement */}
        <section id="timelineSection" className="bg-background overflow-hidden">
          <div className="max-w-[1400px] mx-auto px-4 md:px-14 pt-12 md:pt-20 pb-10">
            <div className="relative w-full aspect-[1372/620] md:aspect-[1372/500] rounded-2xl md:rounded-[40px] bg-[#201A19] border border-white/10 shadow-2xl overflow-hidden">
              {/* Play / Pause Button */}
              <button
                type="button"
                onClick={() => setTimelinePlaying((v) => !v)}
                aria-label={timelinePlaying ? 'Pause timeline' : 'Play timeline'}
                className="absolute left-[2%] top-[4.5%] z-20 w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#332B29] hover:bg-[#4D4543] text-[#FFF2EF] flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {timelinePlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>

              {/* Time Ruler */}
              <div
                className="absolute left-[9%] right-[3%] top-[5.2%] h-6 flex justify-between items-start pointer-events-none text-[#FFF2EF]/85 text-[10px] md:text-xs font-semibold"
                aria-hidden="true"
              >
                {['0s', '1s', '2s', '3s', '4s', '5s', '6s'].map((label, i) => (
                  <div key={label} className="flex items-center gap-4 md:gap-8">
                    <span>{label}</span>
                    {i < 6 && <span className="w-px h-2 bg-white/25 hidden sm:inline-block" />}
                  </div>
                ))}
              </div>

              {/* Lane Labels & Tracks */}
              <span className="absolute left-[3%] top-[32.5%] -translate-y-1/2 font-mono text-[10px] md:text-xs font-semibold text-slate-400">
                V1
              </span>
              <span className="absolute left-[3%] top-[72.5%] -translate-y-1/2 font-mono text-[10px] md:text-xs font-semibold text-slate-400">
                V2
              </span>
              <div className="absolute left-[9%] right-[3%] top-[16%] h-[33%] rounded-xl bg-white/5" />
              <div className="absolute left-[9%] right-[3%] top-[56%] h-[33%] rounded-xl bg-white/5" />

              {/* 5 Interactive Clip Tiles */}
              {TIMELINE_CLIPS.map((clip, i) => (
                <div
                  key={i}
                  className="glaze-clip-slot absolute h-[28%] aspect-square cursor-pointer"
                  style={{ left: clip.left, top: clip.top }}
                  onClick={() => navigate('explore')}
                >
                  <div
                    className="glaze-tile shadow-xl"
                    style={{
                      backgroundImage: `url('${clip.img}')`,
                      animationDelay: clip.delay,
                      animationDuration: clip.duration,
                      animationPlayState: timelinePlaying ? 'running' : 'paused',
                    }}
                  />
                </div>
              ))}

              {/* Moving Orange Playhead */}
              <div
                className="absolute top-[12.5%] bottom-[4.5%] w-0.5 bg-[#ff5512] z-10 pointer-events-none"
                style={{ left: `${playheadPct.toFixed(2)}%` }}
              >
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-[#d93e00] text-white text-[10px] md:text-xs font-semibold tabular-nums px-1.5 py-0.5 rounded">
                  00:{secs}.{cs}
                </span>
              </div>
            </div>
          </div>

          {/* Statement with Embedded Project Squircle Thumbnails */}
          <div className="max-w-5xl mx-auto px-6 py-16 md:py-24">
            <h2 className="glaze-statement">
              COLLABORA{' '}
              <span className="glaze-slot">
                <img src={ASSETS.coverEcotrack} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </span>{' '}
              is the open{' '}
              <span className="glaze-slot">
                <img src={ASSETS.coverSoundscape} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </span>{' '}
              workspace where teams{' '}
              <span className="glaze-slot">
                <img src={ASSETS.coverMakerspace} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </span>{' '}
              pitch ideas, recruit{' '}
              <span className="glaze-slot">
                <img src={ASSETS.coverZineStudio} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </span>{' '}
              collaborators{' '}
              <span className="glaze-slot">
                <img src={ASSETS.coverPixelFolklore} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </span>{' '}
              and ship together.
            </h2>
          </div>
        </section>

        {/* Section 3b: Problem & How It Works */}
        <section className="max-w-[1280px] w-full mx-auto px-6 md:px-10 pt-6 pb-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 rounded-3xl bg-surface border border-outline-variant p-7 flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex flex-col gap-2">
              <span className="w-fit px-3 py-1 rounded-full bg-orange-container text-on-orange-container font-label text-label-sm">
                02 · Problem
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                {lang === 'th'
                  ? 'มีไอเดีย แต่ไม่รู้ว่าจะพัฒนาต่ออย่างไร?'
                  : 'Got an idea, but unsure how to ship it?'}
              </h2>
              <p className="text-body-md text-on-surface-variant">
                {lang === 'th'
                  ? 'หลายคนเริ่มต้นโปรเจกต์คนเดียว ขาดมุมมองจากคนต่างสายงาน และไม่รู้ว่าควรหยิบ Feedback ไหนมาปรับปรุงก่อน'
                  : 'Creators often build in isolation, lack cross-disciplinary feedback, and struggle to turn scattered comments into real action items.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-label-sm text-on-surface-variant">
              <span className="px-3 py-1 rounded-full bg-background border border-outline-variant">
                {lang === 'th' ? 'ขาดทีมต่างสายงาน' : 'Cross-discipline gap'}
              </span>
              <span className="px-3 py-1 rounded-full bg-background border border-outline-variant">
                {lang === 'th' ? 'Feedback กระจัดกระจาย' : 'Scattered feedback'}
              </span>
              <span className="px-3 py-1 rounded-full bg-background border border-outline-variant">
                {lang === 'th' ? 'ต่อยอดเป็นงานจริงยาก' : 'Hard to ship'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-surface border border-outline-variant p-7 flex flex-col justify-between gap-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="w-fit px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                04 · How It Works
              </span>
              <span className="text-label-md font-label text-on-surface-variant">
                Create → Request Feedback → Improve
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-background border border-outline-variant p-4 flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-primary">01 · Create</span>
                <h3 className="font-title text-title-md text-on-surface">
                  {lang === 'th' ? 'สร้างโปรเจกต์' : 'Build Pitch'}
                </h3>
                <p className="text-body-sm text-on-surface-variant">
                  {lang === 'th'
                    ? 'ตั้งเป้าหมาย เปิดรับทีม และอัปโหลดผลงานเริ่มต้น'
                    : 'Set goals, open roles, and share your starter prototype.'}
                </p>
              </div>
              <div className="rounded-2xl bg-background border border-outline-variant p-4 flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-primary">02 · Request Feedback</span>
                <h3 className="font-title text-title-md text-on-surface">
                  {lang === 'th' ? 'รับความเห็น' : 'Collect Reviews'}
                </h3>
                <p className="text-body-sm text-on-surface-variant">
                  {lang === 'th'
                    ? 'เปิดรับมุมมองจากชุมชนและให้ AI ช่วยจัดกลุ่มประเด็น'
                    : 'Gather community critiques and structure them with AI.'}
                </p>
              </div>
              <div className="rounded-2xl bg-background border border-outline-variant p-4 flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-primary">03 · Improve</span>
                <h3 className="font-title text-title-md text-on-surface">
                  {lang === 'th' ? 'พัฒนาต่อยอด' : 'Ship Iterations'}
                </h3>
                <p className="text-body-sm text-on-surface-variant">
                  {lang === 'th'
                    ? 'แปลง Feedback เป็น Action Item และอัปเดตเวอร์ชันใหม่'
                    : 'Convert feedback into tasks and log new versions.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: COLLABORA Platform Features Carousel + Pricing + CTA */}
        <section id="featured-projects" className="max-w-[1280px] w-full mx-auto px-6 md:px-10 py-14 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span>03 · Solution</span>
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Your Project. Better Perspectives.
              </h2>
              <p className="text-body-md text-on-surface-variant">
                {lang === 'th'
                  ? 'AI ช่วยวิเคราะห์ Feedback, Community แลกเปลี่ยนมุมมอง และเปลี่ยนคำแนะนำเป็นงานที่ทำได้จริง'
                  : 'AI-assisted feedback analysis, community reviews, and a live team workspace that turns suggestions into shipped tasks.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Previous feature"
                className="w-10 h-10 rounded-full border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface inline-flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Next feature"
                className="w-10 h-10 rounded-full border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface inline-flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-outline-variant bg-surface font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors"
              >
                <span>{lang === 'th' ? 'เข้าสู่พื้นที่ทำงาน' : 'Try Workspace'}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Feature Cards with Floating Mascots */}
          <div
            ref={carouselRef}
            onMouseEnter={() => setCarouselPaused(true)}
            onMouseLeave={() => setCarouselPaused(false)}
            className="overflow-x-auto pt-16 pb-4 -mx-2 px-2 scroll-smooth"
            aria-label="Platform features"
          >
            <div className="flex gap-6 items-stretch w-max">
              {FEATURES.map((feat, idx) => (
                <article
                  key={feat.route}
                  className={`w-[285px] sm:w-[300px] min-h-[236px] shrink-0 group relative overflow-visible rounded-3xl ${feat.bgClass} p-6 flex flex-col justify-between shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer`}
                  onClick={() => setSelectedFeature(feat)}
                >
                  <div className="flex items-start justify-between">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(feat.route);
                      }}
                      aria-label={`Open ${feat.titleEn}`}
                      className="w-9 h-9 rounded-full bg-surface text-on-surface shadow-sm inline-flex items-center justify-center group-hover:scale-110 transition-transform"
                    >
                      <span className="material-symbols-outlined text-[18px]">north_east</span>
                    </button>
                  </div>
                  <img
                    src={feat.mascot}
                    alt={feat.titleEn}
                    referrerPolicy="no-referrer"
                    style={{
                      animationDelay: `${idx * -0.9}s`,
                      animationPlayState: carouselPaused ? 'paused' : 'running',
                    }}
                    className="mascot-card-float pointer-events-none select-none absolute -top-14 right-4 h-36 w-auto object-contain drop-shadow-[0_14px_22px_rgba(32,26,25,0.22)] group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="flex flex-col gap-1 mt-16">
                    <h3 className="font-title text-title-lg font-bold">
                      {lang === 'th' ? feat.titleTh : feat.titleEn}
                    </h3>
                    <p className="text-body-sm opacity-85 leading-snug">
                      {lang === 'th' ? feat.descTh : feat.descEn}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Pricing Section */}
          <div id="pricing" className="pt-10 pb-4 flex flex-col gap-10">
            <div className="flex flex-col items-center text-center gap-2 max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-outline-variant font-label text-label-sm text-on-surface-variant w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span>{lang === 'th' ? 'แพ็กเกจ' : 'Pricing'}</span>
              </div>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Start Free, Scale When Ready
              </h2>
              <p className="text-body-md text-on-surface-variant">
                {lang === 'th'
                  ? 'ทุกอย่างที่คุณต้องการเพื่อเริ่มต้นโปรเจกต์วันนี้ — ฟีเจอร์ขั้นสูงกำลังมาเร็วๆ นี้'
                  : 'Everything you need to launch your project today — more power coming soon.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl w-full mx-auto pt-16 items-end">
              {/* Plan 1: Free */}
              <div className="relative group pt-4">
                <div className="pointer-events-none select-none absolute -top-16 left-1/2 -translate-x-1/2 flex items-center justify-center gap-2 z-0">
                  <img
                    src={ASSETS.errorMascot}
                    alt="COLLABORA Mascot"
                    referrerPolicy="no-referrer"
                    className="mascot-card-float h-28 w-auto object-contain drop-shadow-[0_10px_18px_rgba(32,26,25,0.2)]"
                  />
                  <img
                    src={ASSETS.featureFeedbackMascot}
                    alt="COLLABORA Feedback Mascot"
                    referrerPolicy="no-referrer"
                    style={{ animationDelay: '-1.2s' }}
                    className="mascot-card-float h-24 w-auto object-contain drop-shadow-[0_10px_18px_rgba(32,26,25,0.2)]"
                  />
                </div>

                <div className="relative z-10 rounded-3xl bg-yellow-container p-4 pt-6 shadow-sm group-hover:shadow-xl transition-all duration-300 flex flex-col">
                  <div className="flex flex-col -space-y-3">
                    {[
                      { icon: 'person_add', chip: 'bg-primary-container text-on-primary-container', text: 'Create Project Profile' },
                      { icon: 'forum', chip: 'bg-orange-container text-on-orange-container', text: 'Receive Community Feedback' },
                      { icon: 'smart_toy', chip: 'bg-secondary-container text-on-secondary-container', text: 'Basic AI Feedback Assistant' },
                      { icon: 'task_alt', chip: 'bg-success-container text-on-success-container', text: 'Manage Feedback & Tasks' },
                    ].map((row) => (
                      <div
                        key={row.text}
                        className="rounded-2xl bg-surface border border-outline-variant/60 px-4 pt-3.5 pb-6 shadow-sm flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`w-7 h-7 rounded-full ${row.chip} inline-flex items-center justify-center shrink-0`}>
                            <span className="material-symbols-outlined text-[15px]">{row.icon}</span>
                          </span>
                          <span className="font-label text-label-lg text-on-surface truncate">{row.text}</span>
                        </div>
                        <span className="material-symbols-outlined text-[18px] text-primary shrink-0">check_circle</span>
                      </div>
                    ))}
                  </div>

                  <div className="relative z-20 -mt-3 rounded-2xl bg-surface p-6 shadow-md border border-outline-variant/50 flex flex-col gap-4">
                    <div className="flex flex-col items-center text-center gap-1">
                      <h3 className="font-headline text-headline-sm text-on-surface">Free</h3>
                      <p className="text-body-sm text-on-surface-variant">Get Started</p>
                    </div>
                    <div className="pt-2 border-t border-outline-variant/60 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => navigate('signup')}
                        className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:opacity-90 transition-opacity shadow-sm inline-flex items-center gap-1.5"
                      >
                        <span>{lang === 'th' ? 'เปิดใช้งานฟรี' : 'Open for Trial'}</span>
                        <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                      </button>
                      <span className="font-headline text-headline-md text-on-surface tabular-nums">฿0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Plan 2: Pro */}
              <div className="relative group pt-4">
                <div className="pointer-events-none select-none absolute -top-16 left-1/2 -translate-x-1/2 flex items-center justify-center gap-2 z-0">
                  <img
                    src={ASSETS.featureCoachMascot}
                    alt="COLLABORA Idea Coach Mascot"
                    referrerPolicy="no-referrer"
                    style={{ animationDelay: '-0.6s' }}
                    className="mascot-card-float h-32 w-auto object-contain drop-shadow-[0_10px_18px_rgba(32,26,25,0.2)]"
                  />
                  <img
                    src={ASSETS.loginMascot}
                    alt="COLLABORA AI Mascot"
                    referrerPolicy="no-referrer"
                    style={{ animationDelay: '-1.9s' }}
                    className="mascot-card-float h-24 w-auto object-contain drop-shadow-[0_10px_18px_rgba(32,26,25,0.2)]"
                  />
                </div>

                <div className="relative z-10 rounded-3xl bg-primary-container p-4 pt-6 shadow-sm group-hover:shadow-xl transition-all duration-300 flex flex-col">
                  <div className="flex flex-col -space-y-3">
                    {[
                      { icon: 'auto_awesome', chip: 'bg-primary-container text-on-primary-container', text: 'Advanced AI Analysis' },
                      { icon: 'insights', chip: 'bg-secondary-container text-on-secondary-container', text: 'Feedback Insights' },
                      { icon: 'workspaces', chip: 'bg-orange-container text-on-orange-container', text: 'Advanced Project Workspace' },
                      { icon: 'history', chip: 'bg-yellow-container text-on-yellow-container', text: 'Advanced Revision History' },
                    ].map((row) => (
                      <div
                        key={row.text}
                        className="rounded-2xl bg-surface border border-outline-variant/60 px-4 pt-3.5 pb-6 shadow-sm flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`w-7 h-7 rounded-full ${row.chip} inline-flex items-center justify-center shrink-0`}>
                            <span className="material-symbols-outlined text-[15px]">{row.icon}</span>
                          </span>
                          <span className="font-label text-label-lg text-on-surface truncate">{row.text}</span>
                        </div>
                        <span className="material-symbols-outlined text-[18px] text-primary shrink-0">bolt</span>
                      </div>
                    ))}
                  </div>

                  <div className="relative z-20 -mt-3 rounded-2xl bg-surface p-6 shadow-md border border-outline-variant/50 flex flex-col gap-4">
                    <div className="flex flex-col items-center text-center gap-1">
                      <h3 className="font-headline text-headline-sm text-on-surface">Pro</h3>
                      <p className="text-body-sm text-on-surface-variant">For serious project builders</p>
                    </div>
                    <div className="pt-2 border-t border-outline-variant/60 flex items-center justify-between gap-3">
                      <span className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant font-label text-label-md">
                        In Development
                      </span>
                      <span className="font-title text-title-lg font-bold text-primary">Coming Soon</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Dark CTA Banner */}
          <div className="mt-4 rounded-3xl bg-[#201A19] dark:bg-[#1D1922] border border-white/10 text-[#FFF2EF] p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-xl">
              <h2 className="font-headline text-headline-lg text-[#FFF2EF]">
                Your Next Project Starts Here.
              </h2>
              <p className="text-body-md text-[#FFF2EF]/75">
                {lang === 'th'
                  ? 'รับ Feedback ที่มีความหมาย หาทิศทางที่ชัดเจน และเปลี่ยนไอเดียให้เป็นผลลัพธ์จริง'
                  : 'Get meaningful feedback, find your direction, and turn ideas into real outcomes.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('signup')}
                className="px-6 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity shadow-sm"
              >
                {lang === 'th' ? 'เริ่มสร้างโปรเจกต์' : 'Start Your Project'}
              </button>
              <button
                type="button"
                onClick={() => navigate('login')}
                className="px-6 py-3 rounded-md border border-white/30 text-[#FFF2EF] font-label text-label-lg hover:bg-white/10 transition-colors"
              >
                {lang === 'th' ? 'เข้าสู่ระบบ' : 'Log in'}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-outline-variant bg-surface/60">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-6 flex flex-wrap items-center justify-between gap-4 text-body-sm text-on-surface-variant">
          <span>COLLABORA — From Ideas to Impact.</span>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => navigate('explore')} className="hover:text-on-surface">
              {lang === 'th' ? 'สำรวจ' : 'Explore'}
            </button>
            <button type="button" onClick={() => navigate('login')} className="hover:text-on-surface">
              {lang === 'th' ? 'เข้าสู่ระบบ' : 'Log in'}
            </button>
            <button type="button" onClick={() => navigate('signup')} className="hover:text-on-surface">
              {lang === 'th' ? 'สมัครสมาชิก' : 'Sign Up'}
            </button>
            <button type="button" onClick={() => navigate('splash')} className="hover:text-on-surface">
              {lang === 'th' ? 'หน้าเริ่มต้น' : 'Splash'}
            </button>
          </div>
        </div>
      </footer>

      {/* Feature Detail Modal */}
      {selectedFeature && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-surface rounded-2xl border border-outline-variant max-w-md w-full p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                  COLLABORA Feature
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface mt-2">
                  {lang === 'th' ? selectedFeature.titleTh : selectedFeature.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeature(null)}
                className="w-8 h-8 rounded-full hover:bg-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="text-body-md text-on-surface-variant">
              {lang === 'th' ? selectedFeature.descTh : selectedFeature.descEn}
            </p>
            <ul className="flex flex-col gap-2">
              {selectedFeature.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2 text-body-sm text-on-surface">
                  <span className="material-symbols-outlined text-[16px] text-primary">check_circle</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedFeature(null)}
                className="px-4 py-2 rounded-full border border-outline-variant font-label text-label-md"
              >
                {lang === 'th' ? 'ปิด' : 'Close'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedFeature.route;
                  setSelectedFeature(null);
                  navigate(target);
                }}
                className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md"
              >
                {lang === 'th' ? 'เปิดหน้านี้เลย' : 'Open Screen'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating AI Idea Coach */}
      <AiCoachPopover
        title={lang === 'th' ? 'AI ผู้ช่วยไอเดีย' : 'AI Feedback Assistant'}
        subtitle={lang === 'th' ? 'วางแผนฟีดแบ็กและขัดเกลาไอเดีย' : 'Pitch polish & feedback strategy'}
        welcomeMessage={
          lang === 'th'
            ? 'ถามฉันได้เกี่ยวกับการเตรียมคำถามขอ Feedback การสรุปความเห็น หรือการจัดโครงสร้างโปรเจกต์เริ่มต้น'
            : 'Ask me how to prepare feedback questions, analyze suggestions, or turn feedback into action items.'
        }
        placeholder={lang === 'th' ? 'ถาม AI ผู้ช่วยไอเดีย...' : 'Ask AI Idea Coach...'}
        roleName="AI Idea Coach"
        chips={[
          { label: lang === 'th' ? 'ช่วยร่าง Pitch' : 'Pitch an Idea', prompt: 'Help me craft a crisp 3-sentence project pitch for cross-disciplinary teammates.' },
          { label: lang === 'th' ? 'คำถามขอ Feedback' : 'Request Feedback', prompt: 'What 3 specific questions should I ask reviewers to get actionable feedback?' },
          { label: lang === 'th' ? 'ทำงานอย่างไร' : 'How It Works', prompt: 'Explain the best COLLABORA workflow from Create to Feedback Hub to Task Board.' },
        ]}
        showTriggerButton
        triggerLabel={lang === 'th' ? 'AI ผู้ช่วยไอเดีย' : 'AI Idea Coach'}
        triggerAvatar={ASSETS.login3dShapes}
      />
    </div>
  );
}
