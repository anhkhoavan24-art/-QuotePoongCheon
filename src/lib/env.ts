export type DataSourceKind = "local" | "supabase";

export function getDataSourceKind(): DataSourceKind {
  const v = (import.meta.env.VITE_DATA_SOURCE as string | undefined)?.toLowerCase();
  return v === "supabase" ? "supabase" : "local";
}

export function isSupabaseMode(): boolean {
  return getDataSourceKind() === "supabase";
}

/** Catalog requires session when true (Mode B). Default public read. */
export function requireLoginForCatalog(): boolean {
  return import.meta.env.VITE_REQUIRE_LOGIN === "true";
}

/**
 * Local-only demo admin gate.
 * Supabase mode ignores this flag (authorization = profiles.role + RLS).
 */
export function allowLocalAdminUi(): boolean {
  if (isSupabaseMode()) return false;
  if (import.meta.env.DEV) return true;
  return import.meta.env.VITE_ENABLE_ADMIN === "true";
}

export function getSupabaseConfig(): { url: string; anonKey: string } {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  // Prefer publishable key (new Supabase dashboard name); fall back to legacy anon key.
  const anonKey =
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined);
  if (!url || !anonKey) {
    throw new Error(
      "Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) for supabase mode.",
    );
  }
  return { url, anonKey };
}
