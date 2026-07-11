/** Catalog requires session when true (Mode B). Default public read. */
export function requireLoginForCatalog(): boolean {
  return import.meta.env.VITE_REQUIRE_LOGIN === "true";
}

export function getSupabaseConfig(): { url: string; anonKey: string } {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  // Prefer publishable key (new Supabase dashboard name); fall back to legacy anon key.
  const anonKey =
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined);
  if (!url || !anonKey) {
    throw new Error(
      "Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY).",
    );
  }
  return { url, anonKey };
}
