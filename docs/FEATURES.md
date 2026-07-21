# Tính năng QuotePoongCheon

Tài liệu này mô tả trạng thái đã triển khai của ứng dụng. Khi có khác biệt với kế hoạch cũ trong `DESIGN.md`, mã nguồn và tài liệu này là nguồn tham chiếu hiện hành.

## Catalog

- Header cố định với logo PoongCheon, tìm kiếm và trạng thái đăng nhập.
- Tìm kiếm client-side có debounce 250 ms.
- Tìm theo tên vật tư, mã hàng, quy cách, danh mục và nhà cung cấp.
- Lọc theo danh mục và nhà cung cấp; mobile sử dụng Sheet riêng.
- Sắp xếp theo tên, giá tăng/giảm hoặc nhà cung cấp.
- Badge thể hiện bộ lọc đang áp dụng và hỗ trợ xóa từng bộ lọc.
- Pagination 12 vật tư mỗi trang, tự trở về trang đầu khi tìm kiếm/lọc/sắp xếp thay đổi.
- Card vật tư hiển thị mã hàng, danh mục, đơn vị, quy cách, nhà cung cấp, giá và thời gian cập nhật.
- Skeleton khi tải, Alert khi lỗi và Empty state khi không có dữ liệu/kết quả.

## Khu vực quản trị

Mọi route `/admin/**` đều đi qua `RequireAdmin`. Quyền thực tế tiếp tục được Supabase RLS/RPC kiểm soát.

### Dashboard

- Thống kê vật tư, nhà cung cấp, danh mục và đơn vị tính.
- Các lối tắt đến từng khu vực dữ liệu.
- Danh sách 10 thay đổi giá gần nhất.

### Vật tư

- Bảng trên desktop và card trên mobile.
- Tìm kiếm và pagination 15 dòng mỗi trang.
- Thêm/sửa metadata vật tư bằng Dialog.
- Các Select hiển thị tên danh mục, nhà cung cấp và đơn vị nhưng lưu UUID.
- Định dạng và xem trước tiền VND trước khi lưu.
- Cập nhật giá qua luồng riêng; lịch sử giá được ghi bởi backend.
- Soft-delete với AlertDialog xác nhận.
- Toast thông báo thành công hoặc lỗi.

### Danh mục, nhà cung cấp và đơn vị tính

- Xem danh sách, thêm, đổi tên và ẩn dữ liệu.
- Validation tại trường nhập và phản hồi trạng thái đang lưu.

### Lịch sử giá

- Bảng desktop và card mobile.
- Hiển thị đơn giá, thời gian, ghi chú và người cập nhật.
- Có skeleton, trạng thái lỗi và trạng thái chưa có lịch sử.

## Hệ thống giao diện

- Tailwind CSS 4 với semantic color tokens trong `src/index.css`.
- shadcn/ui preset `base-nova`, primitive từ Base UI.
- Geist Variable là font chính.
- Tông xanh thép, điểm nhấn đồng và các token success/warning.
- Component responsive theo hướng mobile-first.
- Focus ring, label, `aria-invalid`, live region và nội dung hỗ trợ screen reader.
- Logo dùng chung qua `src/components/layout/BrandLogo.tsx`; asset nằm tại `public/poongcheon-logo.jfif`.

## Hiệu năng

- Các trang được tải theo route bằng `React.lazy` và `Suspense`.
- Catalog và admin chỉ tải code cần thiết cho route hiện tại.
- Danh sách lớn được chia trang ở UI; có thể chuyển sang server-side pagination khi dữ liệu tăng đáng kể.

## Xác thực và dữ liệu

- Supabase Auth quản lý session.
- `profiles.role = 'admin'` cho phép truy cập giao diện quản trị.
- Repository layer tách UI khỏi câu lệnh Supabase.
- Catalog có thể public hoặc yêu cầu đăng nhập qua `VITE_REQUIRE_LOGIN`.
- Giá chỉ nên thay đổi qua RPC đã định nghĩa trong migration để bảo toàn lịch sử.

## Kiểm thử hiện có

- Chuẩn hóa và tìm kiếm tiếng Việt.
- Sắp xếp danh sách vật tư.
- Định dạng và parse tiền VND.
- Hành vi pagination và trạng thái disabled.
- Nhãn Select trong form vật tư không hiển thị UUID.

Chạy kiểm tra:

```powershell
npm test
npm run lint
npm run build
```
