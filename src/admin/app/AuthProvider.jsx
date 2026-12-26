import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createClient, verifyToken } from '../github/client.js';
import { ADMIN, unlock } from '../github/seal.js';

const KEY = 'verses:gh-token';
const AuthContext = createContext(null);

// The unsealed token lives in sessionStorage only: gone when the tab closes.
function loadToken() {
  try {
    localStorage.removeItem(KEY); // left over from the token-paste login, never used now
    return sessionStorage.getItem(KEY) || '';
  } catch {
    return '';
  }
}

function saveToken(token) {
  try {
    if (token) sessionStorage.setItem(KEY, token);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* storage blocked: signed in for this page view only */
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function AuthProvider({ children }) {
  const configured = Boolean(ADMIN);
  const [state, setState] = useState({
    // resuming: page load, re-checking this tab's session · checking: a password is being tried
    status: configured ? 'resuming' : 'unconfigured',
    session: null,
    token: '',
    error: '',
  });
  const misses = useRef(0);

  const enter = useCallback(async (token) => {
    const session = await verifyToken(token);
    saveToken(token);
    setState({ status: 'in', session, token, error: '' });
  }, []);

  const signIn = useCallback(
    async (password) => {
      setState((s) => ({ ...s, status: 'checking', error: '' }));
      let token;
      try {
        token = await unlock(password);
      } catch (e) {
        // each miss in this tab waits a little longer (0.6s, 1.2s, … capped at 5s)
        misses.current += 1;
        await sleep(Math.min(600 * misses.current, 5000));
        setState({ status: 'out', session: null, token: '', error: e.message });
        return false;
      }
      misses.current = 0;
      try {
        await enter(token);
        return true;
      } catch (e) {
        saveToken('');
        setState({ status: 'out', session: null, token: '', error: e.message });
        return false;
      }
    },
    [enter],
  );

  const signOut = useCallback(() => {
    saveToken('');
    setState({ status: 'out', session: null, token: '', error: '' });
  }, []);

  // Resume this tab's session, re-verified against GitHub (a revoked token is dropped here).
  useEffect(() => {
    if (!configured) return;
    const stored = loadToken();
    if (!stored) {
      setState((s) => ({ ...s, status: 'out' }));
      return;
    }
    enter(stored).catch((e) => {
      saveToken('');
      setState({ status: 'out', session: null, token: '', error: e.message });
    });
  }, [configured, enter]);

  const gh = useMemo(() => (state.token ? createClient(state.token) : null), [state.token]);
  const value = useMemo(
    () => ({ status: state.status, session: state.session, error: state.error, gh, signIn, signOut }),
    [state.status, state.session, state.error, gh, signIn, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
