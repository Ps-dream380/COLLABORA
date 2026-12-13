import { CollaboraProvider, useCollabora } from './context/CollaboraContext';
import { ToastBanner } from './components/Overlays';
import { OpeningSplashScreen } from './pages/OpeningSplashScreen';
import { LandingPage } from './pages/LandingPage';
import { LoginPage, SignUpPage } from './pages/AuthPages';
import { ExploreDashboard } from './pages/ExploreDashboard';
import { MyProjects } from './pages/MyProjects';
import { CreateProject } from './pages/CreateProject';
import { ProjectDetail } from './pages/ProjectDetail';
import { ProjectWorkspace } from './pages/ProjectWorkspace';
import { TaskBoardFlow } from './pages/TaskBoardFlow';
import { FeedbackRevisionHub } from './pages/FeedbackRevisionHub';
import { ApplicationManagement } from './pages/ApplicationManagement';
import { UserProfile } from './pages/UserProfile';
import { EditProfile } from './pages/EditProfile';
import { Error404 } from './pages/Error404';

function AppRouter() {
  const { route } = useCollabora();

  switch (route) {
    case 'splash':
      return <OpeningSplashScreen />;
    case 'landing':
      return <LandingPage />;
    case 'login':
      return <LoginPage />;
    case 'signup':
      return <SignUpPage />;
    case 'explore':
      return <ExploreDashboard />;
    case 'my-projects':
      return <MyProjects />;
    case 'create-project':
      return <CreateProject />;
    case 'project-detail':
      return <ProjectDetail />;
    case 'workspace':
      return <ProjectWorkspace />;
    case 'task-board':
      return <TaskBoardFlow />;
    case 'feedback-hub':
      return <FeedbackRevisionHub />;
    case 'applications':
      return <ApplicationManagement />;
    case 'profile':
      return <UserProfile />;
    case 'edit-profile':
      return <EditProfile />;
    case 'error-404':
    default:
      return <Error404 />;
  }
}

export default function App() {
  return (
    <CollaboraProvider>
      <AppRouter />
      <ToastBanner />
    </CollaboraProvider>
  );
}
