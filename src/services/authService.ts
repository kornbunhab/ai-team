import { supabase } from '@/integrations/supabase/client';
import type { User, Subscription } from '@/types';

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Signup failed');
  return data;
}

export async function login(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data;
}

export async function logout() {
  await supabase.auth.signOut();
  window.location.href = '/auth/login';
}

export async function getProfile(userId: string): Promise<{ user: User; subscription: Subscription; hasApiKey: boolean }> {
  const [{ data: profile }, { data: roles }, { data: apiKey }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('user_roles').select('role').eq('user_id', userId),
    supabase.from('api_keys').select('id').eq('user_id', userId).maybeSingle(),
  ]);

  const isAdmin = roles?.some((r) => r.role === 'admin') ?? false;

  const user: User = {
    id: userId,
    email: profile?.email ?? '',
    role: isAdmin ? 'admin' : 'user',
    access_override: profile?.access_override ?? false,
    is_banned: false,
    created_at: profile?.created_at,
  };

  const subscription: Subscription = {
    status: profile?.subscription_expires_at && new Date(profile.subscription_expires_at) > new Date()
      ? 'active' : 'none',
    expires_at: profile?.subscription_expires_at ?? null,
  };

  return { user, subscription, hasApiKey: !!apiKey };
}

export function hasToolAccess(user: User, subscription: Subscription, hasApiKey: boolean): boolean {
  if (user.access_override) return true;
  if (hasApiKey) return true;
  if (subscription.status === 'active' && subscription.expires_at && new Date(subscription.expires_at) > new Date()) return true;
  return false;
}

// Legacy compat — used by some pages checking if logged in
export function getStoredAuth(): { user: User; subscription: Subscription } | null {
  // This is now handled by useAuth via onAuthStateChange
  return null;
}
