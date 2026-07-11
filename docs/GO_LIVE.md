# Go-live checklist — QuotePoongCheon

## 1. Supabase project

1. Create project at [supabase.com](https://supabase.com).
2. **SQL Editor** → paste & run (in order):
   - `supabase/migrations/20260711000000_init.sql` (schema, RLS, RPCs)
   - `supabase/seed.sql` (catalog data)
3. Re-seed from Excel later (optional):
   ```bash
   npm run import:baogia -- path/to/baogia.xlsx
   # then re-run supabase/seed.sql in SQL Editor
   ```
4. **Auth → Providers**: Email enabled.
5. **Auth → Settings**:
   - Disable **public sign-up**.
   - Site URL: production URL (e.g. `https://your-app.vercel.app`)
   - Redirect URLs: production + `http://localhost:5173/**` for dev.
6. Create admin user (Dashboard → Authentication → Users → Add user).
7. Promote admin:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@company.com';
   ```
8. Copy **Project URL** + **publishable / anon** key (never use service_role in the SPA).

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

1. Import GitHub repo.
2. Framework: Vite. Build: `npm run build`. Output: `dist`.
3. Env vars:

| Name | Value |
|------|--------|
| `VITE_SUPABASE_URL` | from Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | publishable / anon key |
| `VITE_REQUIRE_LOGIN` | `false` (public catalog) |

4. Deploy. SPA rewrites are in `vercel.json`.
5. Smoke test: catalog loads; admin login works; price update works.

## 4. Local dev

```bash
cp .env.example .env
# fill VITE_SUPABASE_*
npm run dev
```

## 5. Backup / ops

- Prefer Supabase automatic backups; Free tier: periodic SQL dump.
- Rollback frontend: Vercel previous deployment.
- Password reset: Supabase Auth “Forgot password”.

## 6. Mode B (login required for catalog)

Set `VITE_REQUIRE_LOGIN=true` and tighten RLS: drop `anon` from SELECT policies. App wraps `/` with `RequireLogin`.
