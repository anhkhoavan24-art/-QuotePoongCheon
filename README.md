# QuotePoongCheon

Ứng dụng web **báo giá chi tiết nguyên vật liệu** — Công ty TNHH Poong Cheon Vina.

- **Xem catalog / giá:** không cần đăng nhập (Mode A)  
- **Sửa giá / thêm vật tư:** cần đăng nhập **admin**  
- **Local demo** hoặc **Supabase production**

## Stack

- React + Vite + TypeScript  
- Tailwind CSS v4 + shadcn/ui  
- LocalAdapter (`localStorage` + seed Excel)  
- Supabase (Postgres + Auth + RLS + RPC)  
- Vitest · Vercel SPA  

## Chạy local (demo Excel)

```bash
npm install
npm run dev
```

Mặc định `VITE_DATA_SOURCE=local` — dữ liệu từ `src/data/seed-materials.json` (import từ `D:\Baogia\baogia.xlsx`).

Đăng nhập admin local: email + mật khẩu **bất kỳ** (chỉ DEV / `VITE_ENABLE_ADMIN`).

## Scripts

| Lệnh | Mô tả |
|------|--------|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck + production build |
| `npm run preview` | Xem bản build |
| `npm run lint` | Oxlint |
| `npm test` | Vitest |
| `npm run import:baogia` | Import Excel → seed JSON |
| `npm run export:seed-sql` | Seed JSON → `supabase/seed.sql` |

## Env

Copy `.env.example` → `.env.local`:

| Biến | Ý nghĩa |
|------|---------|
| `VITE_DATA_SOURCE` | `local` (default) \| `supabase` |
| `VITE_SUPABASE_URL` | Project URL |
| `VITE_SUPABASE_ANON_KEY` | Anon key (không dùng service_role) |
| `VITE_REQUIRE_LOGIN` | `false` = catalog public |
| `VITE_ENABLE_ADMIN` | Chỉ local prod demo; **bỏ qua** khi supabase |

## Routes

| Path | Ai | Mô tả |
|------|-----|--------|
| `/` | Public* | Catalog search / filter / sort |
| `/login` | — | Auth local mock hoặc Supabase |
| `/admin/**` | Admin | CRUD + cập nhật giá |

\* `VITE_REQUIRE_LOGIN=true` thì bắt session (Mode B).

## Supabase + deploy

Chi tiết: **[`docs/GO_LIVE.md`](./docs/GO_LIVE.md)**

Tóm tắt:

1. Chạy `supabase/migrations/20260711000000_init.sql`  
2. `npm run export:seed-sql` → chạy `supabase/seed.sql`  
3. Tạo user Auth → `UPDATE profiles SET role = 'admin' WHERE email = '…'`  
4. Vercel: env `VITE_DATA_SOURCE=supabase` + keys; `vercel.json` đã SPA rewrite  
5. CI: `.github/workflows/ci.yml` (lint, test, build)

## Cấu trúc chính

```
src/
  lib/data/           # repository interfaces + LocalAdapter
  lib/supabase/       # client, mappers, Supabase repos
  lib/auth.tsx        # local mock | Supabase session + profiles.role
  pages/admin/        # materials, history, taxonomy
supabase/
  migrations/         # schema RLS RPC
  seed.sql            # generated inserts
docs/GO_LIVE.md
DESIGN.md
```

## Access model

| Hành động | Ai |
|-----------|-----|
| Xem catalog, đơn giá | Public (anon) |
| Thêm/sửa vật tư, cập nhật giá, taxonomy | Admin (`profiles.role`) |
| Lịch sử giá | Admin only (RLS) |

Giá chỉ đổi qua RPC `update_material_price` / `create_material` (trigger chặn UPDATE giá trực tiếp).

## Tài liệu

- [`DESIGN.md`](./DESIGN.md) — kiến trúc đầy đủ  
- [`docs/GO_LIVE.md`](./docs/GO_LIVE.md) — checklist production  
