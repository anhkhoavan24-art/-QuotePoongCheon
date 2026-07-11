import type { Category, Supplier, Unit } from "@/lib/domain";
import {
  ConflictError,
  NotFoundError,
  ReferentialError,
  type CategoriesRepository,
  type SuppliersRepository,
  type UnitsRepository,
} from "@/lib/data/types";
import { loadLocalDb, newId, saveLocalDb } from "@/lib/data/local-db";

function activeMaterialsReferencing(
  field: "categoryId" | "supplierId" | "unitId",
  id: string,
): boolean {
  const doc = loadLocalDb();
  return doc.materials.some((m) => m.deletedAt == null && m[field] === id);
}

function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export class LocalCategoriesRepository implements CategoriesRepository {
  async listActive(): Promise<Category[]> {
    const doc = loadLocalDb();
    return doc.categories
      .filter((c) => c.deletedAt == null)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "vi"));
  }

  async create(name: string): Promise<Category> {
    const doc = loadLocalDb();
    const trimmed = name.trim();
    if (
      doc.categories.some(
        (c) => c.deletedAt == null && c.name.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      throw new ConflictError("Danh mục đã tồn tại.");
    }
    const row: Category = {
      id: newId(),
      name: trimmed,
      slug: slugify(trimmed),
      sortOrder: doc.categories.length,
      createdAt: new Date().toISOString(),
      deletedAt: null,
    };
    doc.categories.push(row);
    saveLocalDb(doc);
    return row;
  }

  async update(id: string, name: string): Promise<Category> {
    const doc = loadLocalDb();
    const c = doc.categories.find((x) => x.id === id && x.deletedAt == null);
    if (!c) throw new NotFoundError("Không tìm thấy danh mục.");
    c.name = name.trim();
    c.slug = slugify(c.name);
    saveLocalDb(doc);
    return c;
  }

  async softDelete(id: string): Promise<void> {
    if (activeMaterialsReferencing("categoryId", id)) {
      throw new ReferentialError("Còn vật tư đang dùng danh mục này.");
    }
    const doc = loadLocalDb();
    const c = doc.categories.find((x) => x.id === id && x.deletedAt == null);
    if (!c) throw new NotFoundError("Không tìm thấy danh mục.");
    c.deletedAt = new Date().toISOString();
    saveLocalDb(doc);
  }
}

export class LocalSuppliersRepository implements SuppliersRepository {
  async listActive(): Promise<Supplier[]> {
    const doc = loadLocalDb();
    return doc.suppliers
      .filter((s) => s.deletedAt == null)
      .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }

  async create(name: string): Promise<Supplier> {
    const doc = loadLocalDb();
    const trimmed = name.trim();
    if (
      doc.suppliers.some(
        (s) => s.deletedAt == null && s.name.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      throw new ConflictError("Nhà cung cấp đã tồn tại.");
    }
    const row: Supplier = {
      id: newId(),
      name: trimmed,
      createdAt: new Date().toISOString(),
      deletedAt: null,
    };
    doc.suppliers.push(row);
    saveLocalDb(doc);
    return row;
  }

  async update(id: string, name: string): Promise<Supplier> {
    const doc = loadLocalDb();
    const s = doc.suppliers.find((x) => x.id === id && x.deletedAt == null);
    if (!s) throw new NotFoundError("Không tìm thấy nhà cung cấp.");
    s.name = name.trim();
    saveLocalDb(doc);
    return s;
  }

  async softDelete(id: string): Promise<void> {
    if (activeMaterialsReferencing("supplierId", id)) {
      throw new ReferentialError("Còn vật tư đang dùng nhà cung cấp này.");
    }
    const doc = loadLocalDb();
    const s = doc.suppliers.find((x) => x.id === id && x.deletedAt == null);
    if (!s) throw new NotFoundError("Không tìm thấy nhà cung cấp.");
    s.deletedAt = new Date().toISOString();
    saveLocalDb(doc);
  }
}

export class LocalUnitsRepository implements UnitsRepository {
  async listActive(): Promise<Unit[]> {
    const doc = loadLocalDb();
    return doc.units
      .filter((u) => u.deletedAt == null)
      .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }

  async create(name: string): Promise<Unit> {
    const doc = loadLocalDb();
    const trimmed = name.trim();
    if (
      doc.units.some(
        (u) => u.deletedAt == null && u.name.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      throw new ConflictError("Đơn vị tính đã tồn tại.");
    }
    const row: Unit = {
      id: newId(),
      name: trimmed,
      createdAt: new Date().toISOString(),
      deletedAt: null,
    };
    doc.units.push(row);
    saveLocalDb(doc);
    return row;
  }

  async update(id: string, name: string): Promise<Unit> {
    const doc = loadLocalDb();
    const u = doc.units.find((x) => x.id === id && x.deletedAt == null);
    if (!u) throw new NotFoundError("Không tìm thấy đơn vị tính.");
    u.name = name.trim();
    saveLocalDb(doc);
    return u;
  }

  async softDelete(id: string): Promise<void> {
    if (activeMaterialsReferencing("unitId", id)) {
      throw new ReferentialError("Còn vật tư đang dùng đơn vị tính này.");
    }
    const doc = loadLocalDb();
    const u = doc.units.find((x) => x.id === id && x.deletedAt == null);
    if (!u) throw new NotFoundError("Không tìm thấy đơn vị tính.");
    u.deletedAt = new Date().toISOString();
    saveLocalDb(doc);
  }
}
