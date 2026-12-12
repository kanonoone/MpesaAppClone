import type { DataService } from './DataService';
import { LocalDemoService } from './localDemoService';
import { SupabaseService } from './supabaseService';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** Demo store by default; Supabase only when both env vars are set at build time. */
export const dataService: DataService = url && anon ? new SupabaseService(url, anon) : new LocalDemoService();

export * from './types';
export type { DataService, Session, DataMode } from './DataService';
export { DomainError } from './domain';
