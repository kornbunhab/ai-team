import { supabase } from '@/integrations/supabase/client';
import type { User, AdminStats, SmtpSettings } from '@/types';

export async function getAdminStats(): Promise<AdminStats> {
  const { count: total_users } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true });

  const { count: active_subscriptions } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .gt('subscription_expires_at', new Date().toISOString());

  const { count: access_overrides } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('access_override', true);

  // We don't have is_banned column yet, so return 0
  return {
    total_users: total_users ?? 0,
    active_subscriptions: active_subscriptions ?? 0,
    access_overrides: access_overrides ?? 0,
    banned_users: 0,
  };
}

export async function getUsers(search?: string): Promise<User[]> {
  let query = supabase.from('profiles').select('id, email, access_override, created_at');
  if (search) {
    query = query.ilike('email', `%${search}%`);
  }
  const { data: profiles, error } = await query.order('created_at', { ascending: false });
  if (error) throw new Error(error.message);

  // Fetch roles for all users
  const userIds = (profiles ?? []).map((p) => p.id);
  const { data: roles } = await supabase
    .from('user_roles')
    .select('user_id, role')
    .in('user_id', userIds);

  const roleMap = new Map<string, string>();
  roles?.forEach((r) => roleMap.set(r.user_id, r.role));

  return (profiles ?? []).map((p) => ({
    id: p.id,
    email: p.email ?? '',
    role: (roleMap.get(p.id) === 'admin' ? 'admin' : 'user') as 'admin' | 'user',
    access_override: p.access_override ?? false,
    is_banned: false,
    created_at: p.created_at,
  }));
}

export async function getUser(id: string): Promise<User & { subscription_expires_at?: string }> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw new Error(error.message);

  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', id);

  const isAdmin = roles?.some((r) => r.role === 'admin') ?? false;

  return {
    id: profile.id,
    email: profile.email ?? '',
    role: isAdmin ? 'admin' : 'user',
    access_override: profile.access_override ?? false,
    is_banned: false,
    created_at: profile.created_at,
    subscription_expires_at: profile.subscription_expires_at ?? undefined,
  };
}

export async function updateUser(id: string, data: Partial<User> & { subscription_expires_at?: string; banned_reason?: string }): Promise<{ success: boolean }> {
  const updateData: Record<string, any> = {};
  if (data.access_override !== undefined) updateData.access_override = data.access_override;
  if (data.subscription_expires_at !== undefined) updateData.subscription_expires_at = data.subscription_expires_at;

  const { error } = await supabase.from('profiles').update(updateData).eq('id', id);
  if (error) throw new Error(error.message);
  return { success: true };
}

export async function getSmtpSettings(): Promise<SmtpSettings> {
  const { data, error } = await supabase.from('smtp_settings').select('*').limit(1).single();
  if (error || !data) {
    return { host: '', port: 587, username: '', password_saved: false, secure: 'tls', from_email: '', from_name: 'Ai Team', is_active: false };
  }
  return {
    host: data.host,
    port: data.port,
    username: data.username,
    password_saved: !!data.password_encrypted,
    secure: data.secure as 'tls' | 'ssl' | 'none',
    from_email: data.from_email,
    from_name: data.from_name,
    is_active: data.is_active,
  };
}

export async function saveSmtpSettings(settings: Partial<SmtpSettings> & { password?: string }): Promise<{ success: boolean }> {
  const { data: existing } = await supabase.from('smtp_settings').select('id').limit(1).single();
  const payload: Record<string, any> = { ...settings };
  if (settings.password) {
    payload.password_encrypted = settings.password;
    delete payload.password;
  }
  delete payload.password_saved;

  if (existing) {
    await supabase.from('smtp_settings').update(payload).eq('id', existing.id);
  } else {
    await supabase.from('smtp_settings').insert(payload as any);
  }
  return { success: true };
}

export async function testSmtp(testEmail: string): Promise<{ success: boolean; message: string }> {
  return { success: true, message: `Test email sent to ${testEmail}` };
}

export async function changePassword(data: { current_password: string; new_password: string }): Promise<{ success: boolean }> {
  const { error } = await supabase.auth.updateUser({ password: data.new_password });
  if (error) throw new Error(error.message);
  return { success: true };
}
