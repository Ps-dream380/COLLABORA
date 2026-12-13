export type Lang = 'th' | 'en';
export type ThemeMode = 'light' | 'dark';

export type AppRoute =
  | 'landing'
  | 'splash'
  | 'login'
  | 'signup'
  | 'explore'
  | 'my-projects'
  | 'create-project'
  | 'project-detail'
  | 'workspace'
  | 'task-board'
  | 'feedback-hub'
  | 'applications'
  | 'profile'
  | 'edit-profile'
  | 'error-404';

export interface CollaboraUser {
  name: string;
  email: string;
  discipline: string;
  headline: string;
  bio: string;
  availability: 'open' | 'looking' | 'busy';
  skills: string[];
  interests: string[];
  portfolioUrl: string;
  githubUrl: string;
  avatarUrl: string;
  loggedIn: boolean;
}

export interface ProjectMember {
  name: string;
  role: string;
  avatar?: string;
}

export interface ProjectRevision {
  id: string;
  version: string;
  date: string;
  notes: string;
  link?: string;
}

export interface ProjectFeedback {
  id: string;
  author: string;
  role: string;
  avatar: string;
  type: 'suggestion' | 'critique' | 'question';
  status: 'open' | 'in-progress' | 'resolved';
  votes: number;
  voted: boolean;
  time: string;
  target: string;
  text: string;
}

export type TaskStage = 'todo' | 'inProgress' | 'review' | 'backlog' | 'done';

export interface ProjectTask {
  id: string;
  title: string;
  stage: TaskStage;
  priority: 'High' | 'Medium' | 'Low';
  dueDate?: string;
  assignee?: string;
  source?: string;
}

export interface ProjectApplication {
  id: string;
  name: string;
  role: string;
  discipline: string;
  note: string;
  status: 'Pending' | 'Accepted' | 'Declined';
  appliedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  category: string;
  roles: string[];
  timeline?: string;
  visibility?: 'public' | 'invite';
  status: 'active' | 'draft';
  version: string;
  ownerName: string;
  createdAt: string;
  coverUrl?: string;
  likes: number;
  liked?: boolean;
  members: ProjectMember[];
  revisions: ProjectRevision[];
  feedbacks: ProjectFeedback[];
  tasks: ProjectTask[];
  applications: ProjectApplication[];
  chatMessages: ChatMessage[];
}

export interface QuickPost {
  id: string;
  author: string;
  discipline: string;
  text: string;
  tag?: string;
  likes: number;
  liked?: boolean;
  createdAt: string;
}

export interface CreatePrefill {
  title?: string;
  summary?: string;
  roles?: string;
  category?: string;
}
