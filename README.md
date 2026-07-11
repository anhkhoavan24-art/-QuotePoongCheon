# QuotePoongCheon

Ứng dụng web **báo giá chi tiết nguyên vật liệu** của công ty.

- **Xem catalog / giá:** không cần đăng nhập  
- **Sửa giá / thêm vật tư:** cần đăng nhập **admin**

## Stack

- React + Vite + TypeScript  
- Tailwind CSS v4  
- shadcn/ui  
- Vitest  

## Yêu cầu

- **Node.js 20+** (khuyến nghị 20 LTS; máy dev có thể dùng Node 24 LTS)  
- npm 10+

## Chạy local

```bash
npm install
npm run dev
```

Mở URL Vite in ra (thường `http://localhost:5173`).

## Scripts

| Lệnh | Mô tả |
|------|--------|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck + production build |
| `npm run preview` | Xem bản build |
| `npm run lint` | Oxlint |
| `npm test` | Vitest (một lần) |
| `npm run test:watch` | Vitest watch |

## Cấu trúc

```
src/
  components/
    ui/            # shadcn
    layout/        # Header, StatsBar, AdminLayout
    catalog/       # Filter, Sort, Mobile Sheet
    auth/          # RequireAdmin
  pages/           # Catalog, Login, Admin placeholders
  lib/
    copy.ts        # Chuỗi UI tiếng Việt
    auth.tsx       # Mock auth (PR2); Supabase ở PR7
    utils.ts
  App.tsx          # Routes
```

## Routes

| Path | Ai | Mô tả |
|------|-----|--------|
| `/` | Public | Catalog tra cứu (không login) |
| `/login` | — | Đăng nhập admin (mock: email+mật khẩu bất kỳ) |
| `/admin/**` | Admin | Quản trị (cần login) |

## Tài liệu thiết kế

Xem [`DESIGN.md`](./DESIGN.md) (architecture, data model, PR plan).

## Access model (đã chốt)

| Hành động | Ai |
|-----------|-----|
| Xem danh mục, tìm kiếm, xem đơn giá | Public (không login) |
| Thêm/sửa vật tư, cập nhật giá | Admin (login) |

## Tiếp theo

- **PR3:** Domain + LocalAdapter + seed  
- **PR4:** Catalog UX đầy đủ (search/filter/cards)  
- **PR5+:** Admin CRUD + Supabase + deploy  
