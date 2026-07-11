# QuotePoongCheon

Ứng dụng web **báo giá chi tiết nguyên vật liệu** — Công ty TNHH Poong Cheon Vina.

- **Xem catalog / giá:** không cần đăng nhập (Mode A)  
- **Sửa giá / thêm vật tư:** đăng nhập **admin** (Supabase Auth + `profiles.role`)  
- **Backend:** Supabase only (Postgres + Auth + RLS + RPC)

## Stack

- React + Vite + TypeScript  
- Tailwind CSS v4 + shadcn/ui  
- Supabase (Postgres + Auth + RLS + RPC)  
- Vitest · Vercel SPA  

## Chạy dev

```bash
npm install
cp .env.example .env   # set VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

Catalog và admin đều đọc/ghi **Supabase**. Setup DB: [`docs/GO_LIVE.md`](./docs/GO_LIVE.md).

## Scripts

| Lệnh | Mô tả |
|------|--------|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck + production build |
| `npm run preview` | Xem bản build |
| `npm run lint` | Oxlint |
| `npm test` | Vitest |
| `npm run import:baogia` | Excel → `supabase/seed.sql` (nạp DB bằng SQL Editor) |
| `npm run export:seed-sql` | Cache JSON → `supabase/seed.sql` |

## Env

| Biến | Ý nghĩa |
|------|---------|
| `VITE_SUPABASE_URL` | Project URL (**bắt buộc**) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable / anon key (**bắt buộc**, không dùng service_role) |
| `VITE_REQUIRE_LOGIN` | `false` = catalog public |

## Routes

| Path | Ai | Mô tả |
|------|-----|--------|
| `/` | Public* | Catalog search / filter / sort |
| `/login` | — | Supabase Auth |
| `/admin/**` | Admin | CRUD + cập nhật giá |

\* `VITE_REQUIRE_LOGIN=true` thì bắt session (Mode B).

## Supabase + deploy

Chi tiết: **[`docs/GO_LIVE.md`](./docs/GO_LIVE.md)**

1. Chạy `supabase/migrations/20260711000000_init.sql`  
2. Chạy `supabase/seed.sql`  
3. Tạo user Auth → `UPDATE profiles SET role = 'admin' WHERE email = '…'`  
4. Vercel: `VITE_SUPABASE_*` + optional `VITE_REQUIRE_LOGIN`  

## Cấu trúc chính

```
src/
  lib/data/           # repository interfaces + factory (Supabase)
  lib/supabase/       # client, mappers, repos
  lib/auth.tsx        # Supabase session + profiles.role
  pages/admin/        # materials, history, taxonomy
supabase/
  migrations/         # schema RLS RPC
  seed.sql            # bulk seed inserts
```

## Access model

| Hành động | Ai |
|-----------|-----|
| Xem catalog, đơn giá | Public (anon) |
| Thêm/sửa vật tư, cập nhật giá, taxonomy | Admin (`profiles.role`) |
| Lịch sử giá | Admin only (RLS) |

Giá chỉ đổi qua RPC `update_material_price` / `create_material`.

## Tài liệu

- [`DESIGN.md`](./DESIGN.md) — kiến trúc  
- [`docs/GO_LIVE.md`](./docs/GO_LIVE.md) — checklist production  
