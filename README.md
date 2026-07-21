# QuotePoongCheon

Ứng dụng web tra cứu và quản trị báo giá vật tư của Công ty TNHH Poong Cheon Vina.

## Tính năng chính

- Catalog responsive cho desktop, tablet và mobile.
- Tìm kiếm có debounce theo tên, mã hàng, quy cách và nhà cung cấp.
- Lọc theo danh mục, nhà cung cấp; sắp xếp theo tên, giá hoặc nhà cung cấp.
- Phân trang catalog và danh sách vật tư quản trị.
- Dashboard quản trị với số liệu tổng quan và lịch sử cập nhật gần đây.
- CRUD vật tư, danh mục, nhà cung cấp và đơn vị tính.
- Cập nhật giá riêng biệt, lưu lịch sử giá và soft-delete dữ liệu.
- Supabase Auth, phân quyền admin, RLS và RPC cho thao tác nhạy cảm.
- Giao diện tiếng Việt, trạng thái loading/error/empty và hỗ trợ bàn phím.
- Tách bundle theo route để giảm dung lượng tải ban đầu.

Xem mô tả chi tiết tại [`docs/FEATURES.md`](./docs/FEATURES.md).

## Công nghệ

- React 19, TypeScript và Vite 8.
- Tailwind CSS 4 và shadcn/ui `base-nova` trên Base UI.
- React Router 7.
- Supabase Postgres, Auth, RLS và RPC.
- Vitest, Testing Library và Oxlint.
- Vercel hoặc Netlify với SPA rewrite.

## Yêu cầu

- Node.js 20 trở lên.
- Một Supabase project đã chạy migration và seed.

## Chạy trên máy local

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Cập nhật `.env` trước khi chạy:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_REQUIRE_LOGIN=false
```

Ứng dụng mặc định chạy tại `http://127.0.0.1:5173` hoặc địa chỉ Vite hiển thị trong terminal.

## Biến môi trường

| Biến | Bắt buộc | Ý nghĩa |
|---|---:|---|
| `VITE_SUPABASE_URL` | Có | URL của Supabase project. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Có* | Publishable/anon key dành cho trình duyệt. |
| `VITE_SUPABASE_ANON_KEY` | Không | Tên legacy, dùng thay publishable key nếu cần. |
| `VITE_REQUIRE_LOGIN` | Không | `false`: catalog public; `true`: catalog yêu cầu đăng nhập. |

\* Có thể dùng `VITE_SUPABASE_ANON_KEY` thay thế. Không đưa `service_role` key vào frontend.

## Các route

| Route | Quyền truy cập | Chức năng |
|---|---|---|
| `/` | Public hoặc user đăng nhập | Catalog, tìm kiếm, lọc, sắp xếp và phân trang. |
| `/login` | Public | Đăng nhập bằng Supabase Auth. |
| `/admin` | Admin | Dashboard quản trị. |
| `/admin/materials` | Admin | Quản lý vật tư và cập nhật giá. |
| `/admin/materials/:id/history` | Admin | Lịch sử giá của vật tư. |
| `/admin/suppliers` | Admin | Quản lý nhà cung cấp. |
| `/admin/categories` | Admin | Quản lý danh mục. |
| `/admin/units` | Admin | Quản lý đơn vị tính. |

## Scripts

| Lệnh | Mô tả |
|---|---|
| `npm run dev` | Chạy Vite dev server. |
| `npm run build` | Type-check và tạo production build trong `dist/`. |
| `npm run preview` | Xem production build trên máy local. |
| `npm run lint` | Chạy Oxlint. |
| `npm test` | Chạy toàn bộ test một lần. |
| `npm run test:watch` | Chạy test ở chế độ theo dõi. |
| `npm run import:baogia -- path/to/file.xlsx` | Đọc Excel và tạo dữ liệu seed trung gian. |
| `npm run export:seed-sql` | Xuất cache JSON thành `supabase/seed.sql`. |

> `xlsx` chỉ phục vụ script import dữ liệu ở môi trường phát triển. Chỉ nhập tệp Excel từ nguồn đáng tin cậy.

## Kiểm tra trước khi bàn giao

```powershell
npm test
npm run lint
npm run build
npm audit
```

Hiện test bao phủ tìm kiếm/sắp xếp, định dạng tiền, pagination và việc Select trong form vật tư hiển thị nhãn thay vì UUID.

## Cấu trúc chính

```text
src/
  components/
    admin/          Form và dialog quản trị
    catalog/        Card, bộ lọc và sắp xếp catalog
    layout/         Header, logo, sidebar, thống kê, pagination
    ui/             Component shadcn/ui
  lib/
    data/           Repository contracts và data source
    supabase/       Client, mapper và repository Supabase
    auth.tsx        Session và kiểm tra profiles.role
    copy.ts         Toàn bộ chuỗi giao diện tiếng Việt
  pages/            Route pages, được lazy-load trong App.tsx
public/
  poongcheon-logo.jfif
supabase/
  migrations/       Schema, RLS, trigger và RPC
  seed.sql           Dữ liệu khởi tạo
```

## Triển khai

Làm theo [`docs/GO_LIVE.md`](./docs/GO_LIVE.md) để tạo Supabase project, thiết lập admin, kiểm tra RLS và deploy frontend.

## Tài liệu

- [`docs/FEATURES.md`](./docs/FEATURES.md) — tính năng và hành vi UI hiện tại.
- [`docs/GO_LIVE.md`](./docs/GO_LIVE.md) — checklist triển khai production.
- [`DESIGN.md`](./DESIGN.md) — quyết định kiến trúc và thiết kế ban đầu.
