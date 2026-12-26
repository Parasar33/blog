import { ThemeProvider } from './app/ThemeProvider.jsx';
import { RepoProvider } from './app/RepoProvider.jsx';
import TopBar from './features/chrome/TopBar/TopBar.jsx';
import Footer from './features/chrome/Footer/Footer.jsx';
import Keys from './features/chrome/Keys/Keys.jsx';
import RepoHeader from './features/overview/RepoHeader/RepoHeader.jsx';
import Workspace from './features/workspace/Workspace.jsx';
import ShowView from './features/show/ShowView/ShowView.jsx';

// root -> providers -> chrome + features. Each feature owns its folder and talks to the
// shared state only through useRepo() / useTheme().
export default function App() {
  return (
    <ThemeProvider>
      <RepoProvider>
        <TopBar />
        <main>
          <RepoHeader />
          <Workspace />
        </main>
        <Footer />
        <ShowView />
        <Keys />
      </RepoProvider>
    </ThemeProvider>
  );
}
