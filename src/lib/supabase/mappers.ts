import type {
  Category,
  Material,
  MaterialWithRelations,
  PriceHistory,
  Supplier,
  Unit,
} from "@/lib/domain";
import {
  ConflictError,
  NotFoundError,
} from "@/lib/data/types";
import type {
  DbCategory,
  DbMaterial,
  DbPriceHistory,
  DbSupplier,
  DbUnit,
} from "@/lib/supabase/database.types";

export function mapCategory(row: DbCategory): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    deletedAt: row.deleted_at,
  };
}

export function mapSupplier(row: DbSupplier): Supplier {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    deletedAt: row.deleted_at,
  };
}

export function mapUnit(row: DbUnit): Unit {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    deletedAt: row.deleted_at,
  };
}

export function mapMaterial(row: DbMaterial): Material {
  return {
    id: row.id,
    name: row.name,
    productCode: row.product_code,
    specification: row.specification,
    note: row.note,
    categoryId: row.category_id,
    supplierId: row.supplier_id,
    unitId: row.unit_id,
    currentUnitPrice: Number(row.current_unit_price),
    priceUpdatedAt: row.price_updated_at,
    createdAt: row.created_at,
    deletedAt: row.deleted_at,
  };
}

export function mapPriceHistory(row: DbPriceHistory): PriceHistory {
  return {
    id: row.id,
    materialId: row.material_id,
    unitPrice: Number(row.unit_price),
    note: row.note,
    createdAt: row.effective_at,
    updatedBy: row.updated_by,
  };
}

export function mapMaterialWithRelations(
  row: DbMaterial & {
    category: DbCategory;
    supplier: DbSupplier;
    unit: DbUnit;
  },
): MaterialWithRelations {
  return {
    ...mapMaterial(row),
    category: mapCategory(row.category),
    supplier: mapSupplier(row.supplier),
    unit: mapUnit(row.unit),
  };
}

export function mapSupabaseError(error: {
  code?: string;
  message: string;
}): Error {
  const code = error.code ?? "";
  const msg = error.message || "Supabase error";
  if (code === "23505" || /duplicate|unique/i.test(msg)) {
    return new ConflictError("Giá trị đã tồn tại (trùng mã/tên).");
  }
  if (code === "23503") {
    return new NotFoundError("Tham chiếu không hợp lệ hoặc đã bị ẩn.");
  }
  if (code === "42501" || /not authorized/i.test(msg)) {
    return new Error("Không có quyền thực hiện thao tác này.");
  }
  if (code === "P0002" || /not found/i.test(msg)) {
    return new NotFoundError("Không tìm thấy bản ghi.");
  }
  return new Error(msg);
}
