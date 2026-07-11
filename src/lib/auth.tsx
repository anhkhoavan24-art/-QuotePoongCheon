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
  /** Supabase Auth email/password. Role comes from profiles.role (RLS). */
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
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
          async (_event, nextSession) => {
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
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAdmin: user?.role === "admin",
      loading,
      login,
      logout,
    }),
    [user, loading, login, logout],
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
