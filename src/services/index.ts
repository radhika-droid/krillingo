import { DemoRepository } from './demoRepository';
import type { DataRepository } from './repository';
import { isSupabaseConfigured } from './supabaseClient';
import { SupabaseRepository } from './supabaseRepository';

export const repository: DataRepository = isSupabaseConfigured
  ? new SupabaseRepository()
  : new DemoRepository();

export const isDemoMode = repository.isDemoMode;
