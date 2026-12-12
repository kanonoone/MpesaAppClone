import AsyncStorage from '@react-native-async-storage/async-storage';
import { applyCommand, DomainError } from './domain';
import { seedWorld } from './seed';
import type { DataService, Session } from './DataService';
import type { Command, World } from './types';

const SESSION_KEY = 'msupu.demo.session.v1';
const worldKey = (phone: string) => `msupu.demo.world.v1.${phone}`;
export const DEMO_OTP = '123456';

/** Offline demo implementation: everything lives on the device. */
export class LocalDemoService implements DataService {
  readonly mode = 'demo' as const;
  readonly demoOtp = DEMO_OTP;

  async getSession(): Promise<Session | null> {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  }

  async requestOtp(_phone: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 600)); // feels like an SMS round-trip
  }

  async verifyOtp(phone: string, code: string): Promise<Session> {
    await new Promise((r) => setTimeout(r, 400));
    if (code !== DEMO_OTP) throw new DomainError('errors.otp');
    const session: Session = { userId: 'me', phone };
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  async signOut(): Promise<void> {
    await AsyncStorage.removeItem(SESSION_KEY);
  }

  async load(session: Session): Promise<World> {
    const raw = await AsyncStorage.getItem(worldKey(session.phone));
    if (raw) {
      try {
        const w = JSON.parse(raw) as World;
        if (w.version === 1) return w;
      } catch {
        // fall through to reseed
      }
    }
    const fresh = seedWorld({ phone: session.phone });
    await this.persist(fresh);
    return fresh;
  }

  async execute(world: World, cmd: Command): Promise<World> {
    const next = applyCommand(world, cmd);
    await this.persist(next);
    return next;
  }

  async reset(): Promise<void> {
    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith('msupu.demo.world')));
  }

  private async persist(w: World) {
    await AsyncStorage.setItem(worldKey(w.profile.phone), JSON.stringify(w));
  }
}
