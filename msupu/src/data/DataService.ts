import type { Command, World } from './types';

export type DataMode = 'demo' | 'supabase';

export interface Session {
  userId: string;
  phone: string; // 2547XXXXXXXX
}

/**
 * The single data interface the UI talks to. Two implementations:
 *  - LocalDemoService: seeded, AsyncStorage-persisted, works offline with no keys (default)
 *  - SupabaseService: enabled when EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY are set
 */
export interface DataService {
  readonly mode: DataMode;
  /** Demo OTP shown on the OTP screen (demo mode only). */
  readonly demoOtp?: string;

  getSession(): Promise<Session | null>;
  requestOtp(phone: string): Promise<void>;
  verifyOtp(phone: string, code: string): Promise<Session>;
  signOut(): Promise<void>;

  /** Load (or create on first sign-in) the user's world. */
  load(session: Session): Promise<World>;
  /** Apply a command and persist it. Returns the new world. Throws DomainError on validation failure. */
  execute(world: World, cmd: Command): Promise<World>;
  /** Wipe local demo data (demo) or local cache (supabase). */
  reset(): Promise<void>;
}
