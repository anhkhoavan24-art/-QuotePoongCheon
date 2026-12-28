import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getSupabase } from "@/lib/supabase/client";

export type UserRole = "admin" | "viewer";

export type AuthUser = {
  id?: string;
  email: string;
  role: UserRole;
};

type AuthContextValue = {
  user: AuthUser | null;
  isAdmin: boolean;
  loading: boolean;
  recoveryMode: boolean;
  /** Supabase Auth email/password. Role comes from profiles.role (RLS). */
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchProfileRole(
  userId: string,
): Promise<{ email: string; role: UserRole; id: string } | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, role")
    .eq("id", userId)
    .maybeSingle();
  if (error || !data) return null;
  const role = data.role === "admin" ? "admin" : "viewer";
  return { id: data.id, email: data.email, role };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [recoveryMode, setRecoveryMode] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      try {
        const supabase = getSupabase();

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!cancelled && session?.user) {
          const profile = await fetchProfileRole(session.user.id);
          if (!cancelled) {
            setUser(
              profile ?? {
                id: session.user.id,
                email: session.user.email ?? "",
                role: "viewer",
              },
            );
          }
        } else if (!cancelled) {
          setUser(null);
        }

        const { data } = supabase.auth.onAuthStateChange(
          async (event, nextSession) => {
            if (event === "PASSWORD_RECOVERY") {
              setRecoveryMode(true);
            } else if (event === "SIGNED_OUT") {
              setRecoveryMode(false);
            }
            if (!nextSession?.user) {
              setUser(null);
              return;
            }
            const profile = await fetchProfileRole(nextSession.user.id);
            setUser(
              profile ?? {
                id: nextSession.user.id,
                email: nextSession.user.email ?? "",
                role: "viewer",
              },
            );
          },
        );
        unsubscribe = () => data.subscription.unsubscribe();
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const trimmed = email.trim();
    if (!trimmed || !password) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmed,
      password,
    });
    if (error || !data.user) {
      throw new Error("INVALID_CREDENTIALS");
    }
    const profile = await fetchProfileRole(data.user.id);
    setUser(
      profile ?? {
        id: data.user.id,
        email: data.user.email ?? trimmed,
        role: "viewer",
      },
    );
  }, []);

  const logout = useCallback(async () => {
    await getSupabase().auth.signOut();
    setUser(null);
    setRecoveryMode(false);
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    const trimmed = email.trim();
    if (!trimmed) {
      throw new Error("INVALID_EMAIL");
    }
    const supabase = getSupabase();
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/reset-password`
        : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo,
    });
    if (error) {
      throw new Error(error.message);
    }
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    if (newPassword.length < 8) {
      throw new Error("PASSWORD_TOO_SHORT");
    }
    const supabase = getSupabase();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      throw new Error(error.message);
    }
    setRecoveryMode(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAdmin: user?.role === "admin",
      loading,
      recoveryMode,
      login,
      logout,
      requestPasswordReset,
      updatePassword,
    }),
    [user, loading, recoveryMode, login, logout, requestPasswordReset, updatePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
