# Go-live checklist — QuotePoongCheon

## 1. Supabase project

1. Create project at [supabase.com](https://supabase.com) (e.g. `quotepoongcheon-prod` + optional staging).
2. **SQL Editor** → paste & run:
   - `supabase/migrations/20260711000000_init.sql`
3. Generate seed SQL (optional, from Excel-imported local seed):
   ```bash
   npm run export:seed-sql
   ```
   Then run `supabase/seed.sql` in SQL Editor (large file; may take a minute).
4. **Auth → Providers**: Email enabled.
5. **Auth → Settings**:
   - Disable **public sign-up** (invite-only / create users in dashboard).
   - Site URL: production URL (e.g. `https://your-app.vercel.app`)
   - Redirect URLs: same origin + `http://localhost:5173/**` for local dev.
6. Create admin user (Dashboard → Authentication → Users → Add user).
7. Promote admin:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@company.com';
   ```
8. Copy **Project URL** + **anon public** key (never use service_role in the SPA).

## 2. Verify security (staging)

| Check | Expected |
|-------|----------|
| Anon SELECT materials | OK (active rows) |
| Anon UPDATE materials | Denied |
| Anon INSERT price_history | Denied |
| Admin `rpc('update_material_price')` | OK + history row |
| Direct `UPDATE materials SET current_unit_price` as admin | **Denied** by trigger |
| Viewer role SELECT price_history | Denied |

## 3. Vercel frontend

1. Import GitHub repo `anhkhoavan24-art/-QuotePoongCheon`.
2. Framework: Vite. Build: `npm run build`. Output: `dist`.
3. Env vars:

| Name | Value |
|------|--------|
| `VITE_DATA_SOURCE` | `supabase` |
| `VITE_SUPABASE_URL` | from Supabase |
| `VITE_SUPABASE_ANON_KEY` | anon key |
| `VITE_REQUIRE_LOGIN` | `false` (public catalog) |
| `VITE_ENABLE_ADMIN` | unset / `false` |

4. Deploy. SPA rewrites are in `vercel.json`.
5. Smoke test: catalog loads without login; admin login works; price update works.

## 4. Local supabase mode

```bash
cp .env.example .env.local
# fill VITE_SUPABASE_* and set VITE_DATA_SOURCE=supabase
npm run dev
```

## 5. Backup / ops

- Prefer Supabase automatic backups; on Free tier, periodically export via SQL dump or re-run seed export from a trusted snapshot.
- Rollback frontend: Vercel previous deployment.
- Password reset: Supabase Auth “Forgot password” (configure email templates).

## 6. Mode B (login required for catalog)

Set `VITE_REQUIRE_LOGIN=true` and tighten RLS: drop `anon` from SELECT policies (re-run adjusted policies). App already wraps `/` with `RequireLogin`.
