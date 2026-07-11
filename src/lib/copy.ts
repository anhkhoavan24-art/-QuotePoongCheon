/**
 * Central Vietnamese UI strings for QuotePoongCheon.
 * Keep all user-visible copy here (no i18n framework in MVP).
 */
export const copy = {
  app: {
    name: "QuotePoongCheon",
    tagline: "Báo giá vật tư công ty",
  },
  catalog: {
    title: "Danh mục vật tư",
    searchPlaceholder: "Tìm theo tên, mã hàng, quy cách, nhà cung cấp…",
    statsItems: "mặt hàng",
    statsSuppliers: "nhà cung cấp",
    sortNameAsc: "Tên A → Z",
    sortPriceAsc: "Giá thấp → cao",
    sortPriceDesc: "Giá cao → thấp",
    sortSupplier: "Theo nhà cung cấp",
    categories: "Danh mục",
    suppliers: "Nhà cung cấp",
    allCategories: "Tất cả danh mục",
    allSuppliers: "Tất cả nhà cung cấp",
    priceUpdatedAt: "Cập nhật",
    empty: "Chưa có vật tư nào. Thêm vật tư trong trang quản trị.",
    noResults: "Không tìm thấy vật tư phù hợp.",
  },
  admin: {
    title: "Quản trị",
    login: "Đăng nhập",
    logout: "Đăng xuất",
    materials: "Vật tư",
    suppliers: "Nhà cung cấp",
    categories: "Danh mục",
    units: "Đơn vị tính",
    updatePrice: "Cập nhật giá",
    addMaterial: "Thêm vật tư",
    save: "Lưu",
    cancel: "Hủy",
    delete: "Xóa",
    confirmDelete: "Bạn có chắc muốn xóa?",
  },
  auth: {
    loginTitle: "Đăng nhập quản trị",
    email: "Email",
    password: "Mật khẩu",
    submit: "Đăng nhập",
    requiredForEdit: "Cần đăng nhập admin để sửa giá hoặc thêm vật tư.",
  },
  common: {
    loading: "Đang tải…",
    error: "Đã xảy ra lỗi. Vui lòng thử lại.",
  },
} as const;
