import { useState, useEffect, useRef, createContext, useContext, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logout, getProfile, hasToolAccess } from "@/services/authService";
import type { User, Subscription } from "@/types";

interface AuthContextType {
  user: User | null;
  subscription: Subscription | null;
  loading: boolean;
  isAdmin: boolean;
  hasAccess: boolean;
  signOut: () => void;
  refresh: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [refreshCounter, setRefreshCounter] = useState(0);
  const mountedRef = useRef(true);

  // Load profile in a separate effect, outside onAuthStateChange
  useEffect(() => {
    if (!authUserId) return;
    let cancelled = false;
    (async () => {
      try {
        const { user: u, subscription: s, hasApiKey: ak } = await getProfile(authUserId);
        if (!cancelled && mountedRef.current) {
          setUser(u);
          setSubscription(s);
          setHasApiKey(ak);
        }
      } catch {
        if (!cancelled && mountedRef.current) {
          setUser(null);
          setSubscription(null);
          setHasApiKey(false);
        }
      } finally {
        if (!cancelled && mountedRef.current) {
          setLoading(false);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [authUserId, refreshCounter]);

  useEffect(() => {
    mountedRef.current = true;
    const { data: { subscription: authSub } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          setAuthUserId(session.user.id);
        } else {
          setAuthUserId(null);
          setUser(null);
          setSubscription(null);
          setHasApiKey(false);
          setLoading(false);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setAuthUserId(session.user.id);
      } else {
        setLoading(false);
      }
    });

    return () => {
      mountedRef.current = false;
      authSub.unsubscribe();
    };
  }, []);

  const isAdmin = user?.role === 'admin';
  const hasAccess = user && subscription ? hasToolAccess(user, subscription, hasApiKey) : false;

  return (
    <AuthContext.Provider value={{
      user,
      subscription,
      loading,
      isAdmin,
      hasAccess,
      signOut: logout,
      refresh: () => {
        if (user?.id) setRefreshCounter(c => c + 1);
      },
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
