import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  allowLocalAdminUi,
  isSupabaseMode,
} from "@/lib/env";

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
  /** Local mock or Supabase email/password. */
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  mode: "local" | "supabase";
};

const STORAGE_KEY = "quotepoongcheon:auth:v1";

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): AuthUser | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed?.email || (parsed.role !== "admin" && parsed.role !== "viewer")) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function fetchProfileRole(
  userId: string,
): Promise<{ email: string; role: UserRole; id: string } | null> {
  const { getSupabase } = await import("@/lib/supabase/client");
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
  const mode = isSupabaseMode() ? "supabase" : "local";
  const [user, setUser] = useState<AuthUser | null>(() =>
    mode === "local" ? readStoredUser() : null,
  );
  const [loading, setLoading] = useState(mode === "supabase");

  useEffect(() => {
    if (mode !== "supabase") {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      try {
        const { getSupabase } = await import("@/lib/supabase/client");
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
  }, [mode]);

  const login = useCallback(
    async (email: string, password: string) => {
      const trimmed = email.trim();
      if (!trimmed || !password) {
        throw new Error("INVALID_CREDENTIALS");
      }

      if (mode === "local") {
        if (!allowLocalAdminUi()) {
          throw new Error("LOCAL_ADMIN_DISABLED");
        }
        const next: AuthUser = { email: trimmed, role: "admin" };
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setUser(next);
        return;
      }

      const { getSupabase } = await import("@/lib/supabase/client");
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
    },
    [mode],
  );

  const logout = useCallback(async () => {
    if (mode === "local") {
      sessionStorage.removeItem(STORAGE_KEY);
      setUser(null);
      return;
    }
    const { getSupabase } = await import("@/lib/supabase/client");
    await getSupabase().auth.signOut();
    setUser(null);
  }, [mode]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAdmin: user?.role === "admin",
      loading,
      login,
      logout,
      mode,
    }),
    [user, loading, login, logout, mode],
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
