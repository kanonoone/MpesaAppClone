import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { dataService, DomainError } from '@/data';
import type { Command, Lang, Role, Session, World } from '@/data';
import { DEMO_CHV } from '@/data/seed';
import { I18nProvider, isTKey, translate } from '@/i18n';
import { Toast, ToastMsg } from '@/components/Toast';

type Status = 'loading' | 'signedOut' | 'ready';

interface AppStore {
  status: Status;
  session: Session | null;
  world: World | null;
  /** PIN unlock is in-memory only, so the app re-locks on every cold start. */
  unlocked: boolean;
  lang: Lang;
  role: Role | null;
  mode: typeof dataService.mode;
  demoOtp?: string;
  setUnlocked(v: boolean): void;
  signIn(session: Session): Promise<void>;
  signOut(): Promise<void>;
  /** Run a command. Returns true on success; shows a translated toast on DomainError. */
  run(cmd: Command, opts?: { silent?: boolean }): Promise<boolean>;
  setGuestLang(l: Lang): void;
  toast(text: string, kind?: ToastMsg['kind']): void;
  resetDemo(): Promise<void>;
  refresh(): Promise<void>;
}

const Ctx = createContext<AppStore | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [session, setSession] = useState<Session | null>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [guestLang, setGuestLang] = useState<Lang>('en');
  const [toastMsg, setToastMsg] = useState<ToastMsg | null>(null);
  const worldRef = useRef<World | null>(null);
  worldRef.current = world;
  const queue = useRef(Promise.resolve());

  const lang: Lang = world?.profile.language ?? guestLang;

  const toast = useCallback((text: string, kind: ToastMsg['kind'] = 'info') => {
    setToastMsg({ id: Date.now(), text, kind });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const s = await dataService.getSession();
        if (s) {
          setSession(s);
          setWorld(await dataService.load(s));
          setStatus('ready');
        } else setStatus('signedOut');
      } catch {
        setStatus('signedOut');
      }
    })();
  }, []);

  const signIn = useCallback(async (s: Session) => {
    setSession(s);
    const w = await dataService.load(s);
    if (w.profile.language !== guestLang && !w.profile.pinHash) {
      // Carry the language picked on the login screen into a brand-new profile.
      setWorld(await dataService.execute(w, { type: 'setLanguage', lang: guestLang }));
    } else setWorld(w);
    setStatus('ready');
  }, [guestLang]);

  const signOut = useCallback(async () => {
    await dataService.signOut();
    setSession(null);
    setWorld(null);
    setUnlocked(false);
    setStatus('signedOut');
  }, []);

  const run = useCallback(
    (cmd: Command, opts?: { silent?: boolean }) => {
      // Serialise commands so rapid taps never race on stale state.
      const p = queue.current.then(async () => {
        const current = worldRef.current;
        if (!current) return false;
        try {
          const next = await dataService.execute(current, cmd);
          worldRef.current = next;
          setWorld(next);
          return true;
        } catch (e) {
          const key = e instanceof DomainError ? e.key : 'errors.generic';
          if (!opts?.silent) toast(translate(current.profile.language, isTKey(key) ? key : 'errors.generic'), 'error');
          if (!(e instanceof DomainError)) console.warn('[msupu] command failed', cmd.type, e);
          return false;
        }
      });
      queue.current = p.then(() => undefined);
      return p;
    },
    [toast],
  );

  // Demo only: a CHV vouches for the mother's new loan a few seconds after she asks,
  // so the "2 community approvals" flow is visible. The 2nd approval comes from the
  // Health Centre wallet (switch role in Services).
  const pendingMine = world?.loans.find((l) => l.borrowerId === 'me' && l.status === 'pending' && l.approvals.length === 0);
  useEffect(() => {
    if (dataService.mode !== 'demo' || !pendingMine) return;
    const id = setTimeout(() => {
      run({ type: 'approveLoan', loanId: pendingMine.id, approverId: DEMO_CHV.id, approverName: DEMO_CHV.name }, { silent: true });
    }, 4000);
    return () => clearTimeout(id);
  }, [pendingMine?.id, run]);

  const resetDemo = useCallback(async () => {
    await dataService.reset();
    if (session) setWorld(await dataService.load(session));
    setUnlocked(false);
  }, [session]);

  const refresh = useCallback(async () => {
    if (session) setWorld(await dataService.load(session));
  }, [session]);

  const value = useMemo<AppStore>(
    () => ({
      status, session, world, unlocked, lang, role: world?.profile.role ?? null, mode: dataService.mode, demoOtp: dataService.demoOtp,
      setUnlocked, signIn, signOut, run, setGuestLang, toast, resetDemo, refresh,
    }),
    [status, session, world, unlocked, lang, signIn, signOut, run, toast, resetDemo, refresh],
  );

  return (
    <Ctx.Provider value={value}>
      <I18nProvider lang={lang}>
        {children}
        <Toast msg={toastMsg} onHide={() => setToastMsg(null)} />
      </I18nProvider>
    </Ctx.Provider>
  );
}

export function useApp(): AppStore {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside AppStoreProvider');
  return v;
}

/** For screens that only render once signed in. */
export function useWorld(): World {
  const { world } = useApp();
  if (!world) throw new Error('World not loaded');
  return world;
}
