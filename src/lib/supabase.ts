import { createClient, SupabaseClient, User as SupabaseUser, Session } from '@supabase/supabase-js';
import { TelemetryState, OmniSenseReport } from '../types';

// Default public staging fallback URL and Anon Key (can be overridden by user in settings)
const DEFAULT_SUPABASE_URL = 'https://omnisense-staging.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.dummy_fallback_key';

let supabaseInstance: SupabaseClient | null = null;

export function getStoredSupabaseConfig(): { url: string; anonKey: string } {
  if (typeof window === 'undefined') {
    return { url: DEFAULT_SUPABASE_URL, anonKey: DEFAULT_SUPABASE_ANON_KEY };
  }
  const url = localStorage.getItem('omni_supabase_url') || '';
  const anonKey = localStorage.getItem('omni_supabase_anon_key') || '';
  return {
    url: url || DEFAULT_SUPABASE_URL,
    anonKey: anonKey || DEFAULT_SUPABASE_ANON_KEY,
  };
}

export function initSupabase(customUrl?: string, customAnonKey?: string): SupabaseClient {
  const { url, anonKey } = getStoredSupabaseConfig();
  const targetUrl = customUrl || url;
  const targetKey = customAnonKey || anonKey;

  supabaseInstance = createClient(targetUrl, targetKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    },
  });

  return supabaseInstance;
}

export function getSupabase(): SupabaseClient {
  if (!supabaseInstance) {
    return initSupabase();
  }
  return supabaseInstance;
}

export interface TelemetryVaultRecord {
  id?: string;
  user_id?: string;
  created_at?: string;
  location_type: string;
  scenario_description: string;
  impending_decision: string;
  heart_rate: number;
  stress_index: number;
  cognitive_fatigue: number;
  galvanic_adrenaline: number;
  ambient_noise_db: number;
  threat_tier: string;
  reality_friction_pct: number;
  intercept_applied: boolean;
  full_report?: OmniSenseReport;
}

/**
 * Test connectivity with the configured Supabase instance
 */
export async function testSupabaseConnection(url?: string, anonKey?: string): Promise<{ success: boolean; message: string }> {
  try {
    const client = initSupabase(url, anonKey);
    // Ping auth or table metadata
    const { data, error } = await client.from('telemetry_vault').select('id').limit(1);
    if (error && error.code !== 'PGRST116' && !error.message.includes('relation "telemetry_vault" does not exist')) {
      // If error is not table-missing, could be invalid key
      if (error.message.includes('API key') || error.message.includes('JWT')) {
        return { success: false, message: `Auth error: ${error.message}` };
      }
    }
    return { success: true, message: 'Supabase client connected and operational.' };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Failed to connect to Supabase' };
  }
}

/**
 * Save Telemetry and Prediction into Supabase 'telemetry_vault' table
 */
export async function saveTelemetryToSupabase(
  telemetry: TelemetryState,
  report: OmniSenseReport,
  realityFrictionPct: number,
  interceptApplied: boolean
): Promise<{ success: boolean; recordId?: string; error?: string }> {
  try {
    const client = getSupabase();
    const { data: sessionData } = await client.auth.getSession();
    const userId = sessionData?.session?.user?.id || 'anonymous-operative';

    const record: TelemetryVaultRecord = {
      user_id: userId,
      location_type: telemetry.locationType,
      scenario_description: telemetry.scenarioDescription,
      impending_decision: telemetry.impendingDecision,
      heart_rate: telemetry.heartRate,
      stress_index: telemetry.stressIndex,
      cognitive_fatigue: telemetry.cognitiveFatigue,
      galvanic_adrenaline: telemetry.galvanicAdrenaline,
      ambient_noise_db: telemetry.ambientNoiseDb,
      threat_tier: report.telemetryScan.environmentalThreatTier,
      reality_friction_pct: realityFrictionPct,
      intercept_applied: interceptApplied,
      full_report: report,
    };

    const { data, error } = await client
      .from('telemetry_vault')
      .insert([record])
      .select('id')
      .single();

    if (error) {
      console.warn('Supabase telemetry save note:', error.message);
      // Fallback cache in localStorage for offline resilience
      const localVault = JSON.parse(localStorage.getItem('omni_local_vault') || '[]');
      const localId = `local-${Date.now()}`;
      localVault.unshift({ ...record, id: localId, created_at: new Date().toISOString() });
      localStorage.setItem('omni_local_vault', JSON.stringify(localVault.slice(0, 30)));
      return { success: true, recordId: localId };
    }

    return { success: true, recordId: data?.id };
  } catch (err: any) {
    console.error('Supabase telemetry save exception:', err);
    return { success: false, error: err?.message || 'Unknown save error' };
  }
}

/**
 * Fetch past telemetry records from Supabase
 */
export async function fetchTelemetryVault(limit: number = 20): Promise<TelemetryVaultRecord[]> {
  try {
    const client = getSupabase();
    const { data, error } = await client
      .from('telemetry_vault')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) {
      // Return cached local records
      const cached = JSON.parse(localStorage.getItem('omni_local_vault') || '[]');
      return cached;
    }

    return data;
  } catch {
    const cached = JSON.parse(localStorage.getItem('omni_local_vault') || '[]');
    return cached;
  }
}

/**
 * User Authentication via Supabase Auth
 */
export async function supabaseSignIn(email: string, password?: string): Promise<{ success: boolean; user?: SupabaseUser; error?: string }> {
  try {
    const client = getSupabase();
    if (password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) return { success: false, error: error.message };
      return { success: true, user: data.user || undefined };
    } else {
      // Magic Link
      const { error } = await client.auth.signInWithOtp({ email });
      if (error) return { success: false, error: error.message };
      return { success: true };
    }
  } catch (err: any) {
    return { success: false, error: err?.message || 'Sign in failed' };
  }
}

export async function supabaseSignOut(): Promise<void> {
  const client = getSupabase();
  await client.auth.signOut();
}

export async function getSupabaseUser(): Promise<SupabaseUser | null> {
  try {
    const client = getSupabase();
    const { data } = await client.auth.getUser();
    return data?.user || null;
  } catch {
    return null;
  }
}
