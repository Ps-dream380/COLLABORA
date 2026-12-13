import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  AppRoute,
  CollaboraUser,
  CreatePrefill,
  Lang,
  ThemeMode,
  Project,
  ProjectApplication,
  ProjectFeedback,
  ProjectRevision,
  ProjectTask,
  QuickPost,
  TaskStage,
} from '../types';
import { ASSETS } from '../constants/assets';
import { tr } from '../i18n/translations';

const STORAGE_KEYS = {
  USER: 'collabora_user',
  PROJECTS: 'collabora_projects',
  ACTIVE_ID: 'collabora_active_project_id',
  LANG: 'collabora_lang',
  THEME: 'collabora_theme',
  POSTS: 'collabora_posts',
  SAVED_IDS: 'collabora_saved_ids',
};

const DEFAULT_USER: CollaboraUser = {
  name: '',
  email: '',
  discipline: '',
  headline: '',
  bio: '',
  availability: 'open',
  skills: [],
  interests: [],
  portfolioUrl: '',
  githubUrl: '',
  avatarUrl: '',
  loggedIn: false,
};

const VALID_ROUTES: AppRoute[] = [
  'landing',
  'splash',
  'login',
  'signup',
  'explore',
  'my-projects',
  'create-project',
  'project-detail',
  'workspace',
  'task-board',
  'feedback-hub',
  'applications',
  'profile',
  'edit-profile',
  'error-404',
];

function parseHashRoute(): { route: AppRoute; projectId?: string } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'landing' };
  const [segment, id] = raw.split('/');
  if (VALID_ROUTES.includes(segment as AppRoute)) {
    return { route: segment as AppRoute, projectId: id || undefined };
  }
  return { route: 'error-404' };
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const val = localStorage.getItem(key);
    if (!val) return fallback;
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

interface CollaboraContextValue {
  route: AppRoute;
  navigate: (to: AppRoute, options?: { projectId?: string; prefill?: CreatePrefill }) => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  t: (en: string) => string;
  user: CollaboraUser;
  updateUser: (patch: Partial<CollaboraUser>) => void;
  logoutUser: () => void;
  projects: Project[];
  activeProjectId: string | null;
  setActiveProjectId: (id: string) => void;
  activeProject: Project | null;
  createPrefill: CreatePrefill | null;
  clearPrefill: () => void;
  createProject: (input: {
    title: string;
    summary: string;
    category: string;
    roles: string[];
    timeline?: string;
    visibility?: 'public' | 'invite';
    status: 'active' | 'draft';
    coverUrl?: string;
  }) => Project;
  deleteProject: (id: string) => void;
  toggleLikeProject: (id: string) => void;
  savedProjectIds: string[];
  toggleSaveProject: (id: string) => void;
  posts: QuickPost[];
  addQuickPost: (text: string, tag?: string) => void;
  toggleLikePost: (id: string) => void;
  addTask: (
    projectId: string,
    task: { title: string; stage: TaskStage; priority: 'High' | 'Medium' | 'Low'; dueDate?: string; assignee?: string; source?: string }
  ) => void;
  moveTask: (projectId: string, taskId: string, stage: TaskStage) => void;
  deleteTask: (projectId: string, taskId: string) => void;
  addFeedback: (
    projectId: string,
    fb: { text: string; type: ProjectFeedback['type']; target: string; author?: string; role?: string }
  ) => void;
  toggleVoteFeedback: (projectId: string, feedbackId: string) => void;
  updateFeedbackStatus: (projectId: string, feedbackId: string, status: ProjectFeedback['status']) => void;
  convertFeedbackToTask: (projectId: string, feedbackId: string) => void;
  addRevision: (projectId: string, rev: Omit<ProjectRevision, 'id'>) => void;
  applyToProject: (projectId: string, app: { name: string; role: string; discipline: string; note: string }) => void;
  updateApplicationStatus: (projectId: string, appId: string, status: ProjectApplication['status']) => void;
  addChatMessage: (projectId: string, text: string, sender?: string) => void;
  askAi: (
    prompt: string,
    role: string,
    context?: string,
    history?: { role: 'user' | 'model'; text: string }[]
  ) => Promise<{ reply?: string; error?: string }>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const CollaboraContext = createContext<CollaboraContextValue | null>(null);

export function CollaboraProvider({ children }: { children: React.ReactNode }) {
  const initialHash = parseHashRoute();
  const [route, setRoute] = useState<AppRoute>(initialHash.route);
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LANG);
      return saved === 'en' || saved === 'th' ? saved : 'th';
    } catch {
      return 'th';
    }
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
      return 'light';
    } catch {
      return 'light';
    }
  });

  const [user, setUser] = useState<CollaboraUser>(() => ({
    ...DEFAULT_USER,
    ...safeReadJson<Partial<CollaboraUser>>(STORAGE_KEYS.USER, {}),
  }));

  const [projects, setProjects] = useState<Project[]>(() =>
    safeReadJson<Project[]>(STORAGE_KEYS.PROJECTS, [])
  );

  const [activeProjectId, setActiveProjectIdState] = useState<string | null>(() => {
    try {
      return initialHash.projectId || localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);
    } catch {
      return null;
    }
  });

  const [posts, setPosts] = useState<QuickPost[]>(() =>
    safeReadJson<QuickPost[]>(STORAGE_KEYS.POSTS, [])
  );

  const [savedProjectIds, setSavedProjectIds] = useState<string[]>(() =>
    safeReadJson<string[]>(STORAGE_KEYS.SAVED_IDS, [])
  );

  const [createPrefill, setCreatePrefill] = useState<CreatePrefill | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, next);
      document.documentElement.lang = next;
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    const root = document.documentElement;
    root.classList.add('theme-transition');
    setThemeState(next);
    window.setTimeout(() => {
      root.classList.remove('theme-transition');
    }, 340);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [setTheme, theme]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      if (parsed.projectId) {
        setActiveProjectIdState(parsed.projectId);
        try {
          localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, parsed.projectId);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const setActiveProjectId = useCallback((id: string) => {
    setActiveProjectIdState(id);
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, id);
    } catch {
      // ignore
    }
  }, []);

  const navigate = useCallback(
    (to: AppRoute, options?: { projectId?: string; prefill?: CreatePrefill }) => {
      if (options?.projectId) {
        setActiveProjectId(options.projectId);
      }
      if (options?.prefill) {
        setCreatePrefill(options.prefill);
      }
      const nextHash = options?.projectId ? `#/${to}/${options.projectId}` : to === 'landing' ? '#/' : `#/${to}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      setRoute(to);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setActiveProjectId]
  );

  const clearPrefill = useCallback(() => setCreatePrefill(null), []);

  const updateUser = useCallback((patch: Partial<CollaboraUser>) => {
    setUser((prev) => {
      const updated = { ...prev, ...patch };
      safeWriteJson(STORAGE_KEYS.USER, updated);
      return updated;
    });
  }, []);

  const logoutUser = useCallback(() => {
    setUser(DEFAULT_USER);
    safeWriteJson(STORAGE_KEYS.USER, DEFAULT_USER);
    navigate('landing');
  }, [navigate]);

  const persistProjects = useCallback((updater: (prev: Project[]) => Project[]) => {
    setProjects((prev) => {
      const next = updater(prev);
      safeWriteJson(STORAGE_KEYS.PROJECTS, next);
      return next;
    });
  }, []);

  const createProject = useCallback(
    (input: {
      title: string;
      summary: string;
      category: string;
      roles: string[];
      timeline?: string;
      visibility?: 'public' | 'invite';
      status: 'active' | 'draft';
      coverUrl?: string;
    }) => {
      const coversByCat: Record<string, string> = {
        Technology: ASSETS.coverEcotrack,
        Design: ASSETS.coverZineStudio,
        Games: ASSETS.coverPixelFolklore,
        Education: ASSETS.coverOpenSyllabus,
        Business: ASSETS.coverMakerspace,
      };
      const ownerName = user.name.trim() || 'Your Name';
      const newProj: Project = {
        id: 'proj-' + Date.now(),
        title: input.title.trim() || 'Untitled Project',
        summary: input.summary.trim() || 'A collaborative project on COLLABORA.',
        category: input.category || 'Technology',
        roles: input.roles.length > 0 ? input.roles : ['Collaborator'],
        timeline: input.timeline || '4–6 weeks',
        visibility: input.visibility || 'public',
        status: input.status,
        version: 'v1.0',
        ownerName,
        createdAt: new Date().toISOString().slice(0, 10),
        coverUrl: input.coverUrl || coversByCat[input.category] || ASSETS.coverEcotrack,
        likes: 0,
        liked: false,
        members: [{ name: ownerName, role: 'Project Lead', avatar: user.avatarUrl || ASSETS.avatarArin }],
        revisions: [
          {
            id: 'rev-' + Date.now(),
            version: 'v1.0',
            date: new Date().toISOString().slice(0, 10),
            notes: input.status === 'active' ? 'Initial project published to Explore.' : 'Initial draft created.',
          },
        ],
        feedbacks: [],
        tasks: [
          {
            id: 'task-' + Date.now() + '-1',
            title: 'Define milestone roadmap & team roles',
            stage: 'todo',
            priority: 'High',
            assignee: ownerName,
          },
        ],
        applications: [],
        chatMessages: [
          {
            id: 'msg-' + Date.now(),
            sender: ownerName,
            text:
              lang === 'th'
                ? `เริ่มต้นโปรเจกต์ "${input.title.trim() || 'โปรเจกต์ใหม่'}" เรียบร้อยแล้ว ยินดีต้อนรับทุกคนเข้าสู่พื้นที่ทำงาน!`
                : `Started "${input.title.trim() || 'New Project'}". Welcome to the workspace!`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ],
      };

      persistProjects((prev) => [newProj, ...prev]);
      setActiveProjectId(newProj.id);
      return newProj;
    },
    [lang, persistProjects, setActiveProjectId, user.avatarUrl, user.name]
  );

  const deleteProject = useCallback(
    (id: string) => {
      persistProjects((prev) => prev.filter((p) => p.id !== id));
      if (activeProjectId === id) {
        setActiveProjectIdState(null);
      }
    },
    [activeProjectId, persistProjects]
  );

  const toggleLikeProject = useCallback(
    (id: string) => {
      persistProjects((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, liked: !p.liked, likes: Math.max(0, p.likes + (p.liked ? -1 : 1)) }
            : p
        )
      );
    },
    [persistProjects]
  );

  const toggleSaveProject = useCallback((id: string) => {
    setSavedProjectIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      safeWriteJson(STORAGE_KEYS.SAVED_IDS, next);
      return next;
    });
  }, []);

  const addQuickPost = useCallback(
    (text: string, tag?: string) => {
      const clean = text.trim();
      if (!clean) return;
      const post: QuickPost = {
        id: 'post-' + Date.now(),
        author: user.name.trim() || 'Your Name',
        discipline: user.discipline || 'Collaborator',
        text: clean,
        tag: tag || 'Community Update',
        likes: 0,
        liked: false,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setPosts((prev) => {
        const next = [post, ...prev];
        safeWriteJson(STORAGE_KEYS.POSTS, next);
        return next;
      });
    },
    [user.discipline, user.name]
  );

  const toggleLikePost = useCallback((id: string) => {
    setPosts((prev) => {
      const next = prev.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: Math.max(0, p.likes + (p.liked ? -1 : 1)) }
          : p
      );
      safeWriteJson(STORAGE_KEYS.POSTS, next);
      return next;
    });
  }, []);

  const addTask = useCallback(
    (
      projectId: string,
      task: { title: string; stage: TaskStage; priority: 'High' | 'Medium' | 'Low'; dueDate?: string; assignee?: string; source?: string }
    ) => {
      const item: ProjectTask = {
        id: 'task-' + Date.now() + Math.random().toString(36).slice(2, 5),
        title: task.title.trim(),
        stage: task.stage,
        priority: task.priority,
        dueDate: task.dueDate,
        assignee: task.assignee || user.name || 'Your Name',
        source: task.source,
      };
      persistProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, tasks: [item, ...p.tasks] } : p))
      );
    },
    [persistProjects, user.name]
  );

  const moveTask = useCallback(
    (projectId: string, taskId: string, stage: TaskStage) => {
      persistProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? { ...p, tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, stage } : t)) }
            : p
        )
      );
    },
    [persistProjects]
  );

  const deleteTask = useCallback(
    (projectId: string, taskId: string) => {
      persistProjects((prev) =>
        prev.map((p) =>
          p.id === projectId ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId) } : p
        )
      );
    },
    [persistProjects]
  );

  const addFeedback = useCallback(
    (
      projectId: string,
      fb: { text: string; type: ProjectFeedback['type']; target: string; author?: string; role?: string }
    ) => {
      const item: ProjectFeedback = {
        id: 'fb-' + Date.now(),
        author: fb.author || user.name.trim() || 'Community Reviewer',
        role: fb.role || user.discipline || 'Reviewer',
        avatar: user.avatarUrl || ASSETS.avatarMaya,
        type: fb.type,
        status: 'open',
        votes: 1,
        voted: false,
        time: lang === 'th' ? 'เมื่อสักครู่' : 'Just now',
        target: fb.target || 'General',
        text: fb.text.trim(),
      };
      persistProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, feedbacks: [item, ...p.feedbacks] } : p))
      );
    },
    [lang, persistProjects, user.avatarUrl, user.discipline, user.name]
  );

  const toggleVoteFeedback = useCallback(
    (projectId: string, feedbackId: string) => {
      persistProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                feedbacks: p.feedbacks.map((f) =>
                  f.id === feedbackId
                    ? { ...f, voted: !f.voted, votes: Math.max(0, f.votes + (f.voted ? -1 : 1)) }
                    : f
                ),
              }
            : p
        )
      );
    },
    [persistProjects]
  );

  const updateFeedbackStatus = useCallback(
    (projectId: string, feedbackId: string, status: ProjectFeedback['status']) => {
      persistProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                feedbacks: p.feedbacks.map((f) => (f.id === feedbackId ? { ...f, status } : f)),
              }
            : p
        )
      );
    },
    [persistProjects]
  );

  const convertFeedbackToTask = useCallback(
    (projectId: string, feedbackId: string) => {
      const proj = projects.find((p) => p.id === projectId);
      const fb = proj?.feedbacks.find((f) => f.id === feedbackId);
      if (!fb) return;
      addTask(projectId, {
        title: fb.text.length > 72 ? fb.text.slice(0, 69) + '...' : fb.text,
        stage: 'todo',
        priority: fb.type === 'critique' ? 'High' : 'Medium',
        source: `Feedback · ${fb.author}`,
      });
      updateFeedbackStatus(projectId, feedbackId, 'in-progress');
    },
    [addTask, projects, updateFeedbackStatus]
  );

  const addRevision = useCallback(
    (projectId: string, rev: Omit<ProjectRevision, 'id'>) => {
      const entry: ProjectRevision = { id: 'rev-' + Date.now(), ...rev };
      persistProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? { ...p, version: rev.version, revisions: [entry, ...p.revisions] }
            : p
        )
      );
    },
    [persistProjects]
  );

  const applyToProject = useCallback(
    (projectId: string, app: { name: string; role: string; discipline: string; note: string }) => {
      const entry: ProjectApplication = {
        id: 'app-' + Date.now(),
        name: app.name.trim() || user.name.trim() || 'Applicant',
        role: app.role || 'Collaborator',
        discipline: app.discipline || user.discipline || 'Cross-disciplinary',
        note: app.note.trim(),
        status: 'Pending',
        appliedAt: new Date().toISOString().slice(0, 10),
      };
      persistProjects((prev) =>
        prev.map((p) =>
          p.id === projectId ? { ...p, applications: [entry, ...p.applications] } : p
        )
      );
    },
    [persistProjects, user.discipline, user.name]
  );

  const updateApplicationStatus = useCallback(
    (projectId: string, appId: string, status: ProjectApplication['status']) => {
      persistProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const targetApp = p.applications.find((a) => a.id === appId);
          let nextMembers = p.members;
          if (status === 'Accepted' && targetApp) {
            if (!p.members.some((m) => m.name === targetApp.name)) {
              nextMembers = [...p.members, { name: targetApp.name, role: targetApp.role }];
            }
          }
          return {
            ...p,
            members: nextMembers,
            applications: p.applications.map((a) => (a.id === appId ? { ...a, status } : a)),
          };
        })
      );
    },
    [persistProjects]
  );

  const addChatMessage = useCallback(
    (projectId: string, text: string, sender?: string) => {
      const clean = text.trim();
      if (!clean) return;
      persistProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                chatMessages: [
                  ...p.chatMessages,
                  {
                    id: 'chat-' + Date.now(),
                    sender: sender || user.name.trim() || 'Your Name',
                    text: clean,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  },
                ],
              }
            : p
        )
      );
    },
    [persistProjects, user.name]
  );

  const askAi = useCallback(
    async (
      prompt: string,
      role: string,
      context?: string,
      history?: { role: 'user' | 'model'; text: string }[]
    ) => {
      try {
        const res = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, role, lang, context, history }),
        });
        const data = (await res.json()) as { reply?: string; error?: string };
        if (!res.ok) {
          return { error: data.error || `Request failed (${res.status})` };
        }
        return { reply: data.reply };
      } catch (err: unknown) {
        return { error: err instanceof Error ? err.message : 'Network error calling AI assistant.' };
      }
    },
    [lang]
  );

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const t = useCallback((en: string) => tr(en, lang), [lang]);

  return (
    <CollaboraContext.Provider
      value={{
        route,
        navigate,
        lang,
        setLang,
        theme,
        setTheme,
        toggleTheme,
        t,
        user,
        updateUser,
        logoutUser,
        projects,
        activeProjectId,
        setActiveProjectId,
        activeProject,
        createPrefill,
        clearPrefill,
        createProject,
        deleteProject,
        toggleLikeProject,
        savedProjectIds,
        toggleSaveProject,
        posts,
        addQuickPost,
        toggleLikePost,
        addTask,
        moveTask,
        deleteTask,
        addFeedback,
        toggleVoteFeedback,
        updateFeedbackStatus,
        convertFeedbackToTask,
        addRevision,
        applyToProject,
        updateApplicationStatus,
        addChatMessage,
        askAi,
        toast,
        showToast,
      }}
    >
      {children}
    </CollaboraContext.Provider>
  );
}

export function useCollabora(): CollaboraContextValue {
  const ctx = useContext(CollaboraContext);
  if (!ctx) {
    throw new Error('useCollabora must be used inside CollaboraProvider');
  }
  return ctx;
}
