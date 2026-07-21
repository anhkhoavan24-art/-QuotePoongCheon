# Go-live checklist — QuotePoongCheon

Checklist này áp dụng cho kiến trúc hiện tại: Vite SPA kết nối trực tiếp Supabase qua publishable/anon key. Node.js yêu cầu phiên bản 20 trở lên.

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
   Chỉ sử dụng tệp Excel từ nguồn đáng tin cậy; package `xlsx` chỉ chạy trong script import phát triển, không nằm trong bundle trình duyệt.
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

## 3. Kiểm tra chất lượng

Chạy trước mỗi lần deploy:

```bash
npm ci
npm test
npm run lint
npm run build
npm audit
```

- Test và build phải thành công.
- Oxlint không được có error. Cảnh báo Fast Refresh từ file export chung cần được theo dõi nhưng không chặn build.
- Đánh giá mọi cảnh báo `npm audit`; không dùng `npm audit fix --force` nếu chưa kiểm tra breaking changes.
- Audit hiện có thể báo mức `high` cho `xlsx@0.18.5` và npm chưa cung cấp `fixAvailable`. Dependency này chỉ dùng bởi script import local; giới hạn đầu vào ở tệp nội bộ đáng tin cậy cho đến khi chuyển sang phiên bản/giải pháp đã vá.

## 4. Frontend deployment

1. Import GitHub repo.
2. Framework: Vite. Build: `npm run build`. Output: `dist`.
3. Env vars:

| Name | Value |
|------|--------|
| `VITE_SUPABASE_URL` | from Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | publishable / anon key |
| `VITE_REQUIRE_LOGIN` | `false` (public catalog) |

4. Deploy. SPA rewrites có sẵn trong `vercel.json`; cấu hình Netlify nằm trong `netlify.toml`.
5. Không cấu hình `service_role` key trên Vercel/Netlify hoặc trong frontend.

## 5. Smoke test sau deploy

### Catalog

- Logo PoongCheon hiển thị rõ trên desktop và mobile.
- Tìm kiếm, xóa tìm kiếm, lọc, sắp xếp và pagination hoạt động.
- Thử dữ liệu có tên dài, mã dài và đơn giá lớn.
- Loading, lỗi tải và không có kết quả đều có trạng thái rõ ràng.

### Admin

- User thường không truy cập được `/admin/**`; admin truy cập được.
- Sidebar desktop và menu mobile hoạt động.
- Form thêm vật tư hiển thị **tên**, không hiển thị UUID, tại danh mục/NCC/đơn vị tính.
- Thêm và sửa vật tư thành công; giá VND được hiển thị đúng.
- Cập nhật giá tạo thêm một dòng lịch sử.
- Soft-delete yêu cầu xác nhận và ẩn dữ liệu khỏi catalog.
- Các trang danh mục, nhà cung cấp và đơn vị tính thêm/sửa/ẩn được dữ liệu.
- Reload trực tiếp một route lồng như `/admin/materials` không trả về 404.

### Responsive và accessibility

- Kiểm tra tối thiểu ở 375 px, 768 px và 1280 px.
- Có thể thao tác form, Select, Dialog và pagination bằng bàn phím.
- Focus ring và thông báo validation hiển thị rõ.

## 6. Local dev

```bash
cp .env.example .env
# fill VITE_SUPABASE_*
npm run dev
```

## 7. Backup / ops

- Prefer Supabase automatic backups; Free tier: periodic SQL dump.
- Rollback frontend: Vercel previous deployment.
- Password reset: Supabase Auth “Forgot password”.

## 8. Mode B (login required for catalog)

Set `VITE_REQUIRE_LOGIN=true` and tighten RLS: drop `anon` from SELECT policies. App wraps `/` with `RequireLogin`.
