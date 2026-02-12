export interface User {
  id: string;
  email: string;
  role: 'user' | 'admin';
  access_override: boolean;
  is_banned: boolean;
  banned_reason?: string;
  created_at?: string;
}

export interface Subscription {
  status: 'active' | 'expired' | 'none';
  expires_at: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
  subscription: Subscription;
}

export interface ApiKey {
  provider: string;
  is_saved: boolean;
  masked_key?: string;
}

export interface ToolRun {
  id: string;
  tool_slug: string;
  input_json: Record<string, any>;
  output_text: string;
  created_at: string;
}

export interface SmtpSettings {
  host: string;
  port: number;
  username: string;
  password_saved: boolean;
  secure: 'tls' | 'ssl' | 'none';
  from_email: string;
  from_name: string;
  is_active: boolean;
}

export interface AdminStats {
  total_users: number;
  active_subscriptions: number;
  access_overrides: number;
  banned_users: number;
}
