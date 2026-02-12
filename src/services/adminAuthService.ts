import { supabase } from '@/integrations/supabase/client';

interface AdminUser {
  id: string;
  email: string;
  role: 'admin';
}

// Map admin usernames to their Supabase email accounts
const ADMIN_USERNAME_MAP: Record<string, string> = {
  bunhab: 'mediacambodigital@gmail.com',
};

export async function adminLogin(username: string, password: string): Promise<AdminUser> {
  // Resolve username to email, or use as-is if it looks like an email
  const email = ADMIN_USERNAME_MAP[username.toLowerCase()] ?? username;

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error('Invalid credentials');

  const userId = data.user.id;

  // Check if user has admin role
  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .eq('role', 'admin');

  if (!roles || roles.length === 0) {
    await supabase.auth.signOut();
    throw new Error('You do not have admin access');
  }

  const admin: AdminUser = { id: userId, email: data.user.email ?? email, role: 'admin' };
  localStorage.setItem('admin_user', JSON.stringify(admin));
  return admin;
}

export function getStoredAdmin(): AdminUser | null {
  const userStr = localStorage.getItem('admin_user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

export async function adminLogout() {
  localStorage.removeItem('admin_user');
  await supabase.auth.signOut();
  window.location.href = '/admin/login';
}
