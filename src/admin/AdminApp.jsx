import { ThemeProvider } from '../app/ThemeProvider.jsx';
import { AuthProvider, useAuth } from './app/AuthProvider.jsx';
import { StoreProvider } from './app/StoreProvider.jsx';
import Login from './features/Login/Login.jsx';
import AdminBar from './features/AdminBar/AdminBar.jsx';
import Health from './features/Health/Health.jsx';
import Compose from './features/Compose/Compose.jsx';
import History from './features/History/History.jsx';
import PushLog from './features/PushLog/PushLog.jsx';
import s from './AdminApp.module.css';

// root -> theme -> auth gate -> (signed in) store -> features
export default function AdminApp() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </ThemeProvider>
  );
}

function Gate() {
  const { status } = useAuth();
  if (status === 'resuming') {
    return (
      <p className={s.checking} role="status">
        $ gh auth status<span className={s.cursor} aria-hidden />
      </p>
    );
  }
  if (status !== 'in') return <Login />;
  return (
    <StoreProvider>
      <AdminBar />
      <main className={s.main}>
        <Health />
        <div className={s.grid}>
          <Compose />
          <History />
        </div>
      </main>
      <PushLog />
    </StoreProvider>
  );
}
