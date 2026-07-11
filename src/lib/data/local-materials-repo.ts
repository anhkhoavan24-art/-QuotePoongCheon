import type {
  Counts,
  Material,
  MaterialWithRelations,
  PriceHistory,
} from "@/lib/domain";
import {
  ConflictError,
  NotFoundError,
  type CreateMaterialInput,
  type MaterialsRepository,
  type UpdateMaterialMetaInput,
  type UpdatePriceInput,
} from "@/lib/data/types";
import { loadLocalDb, newId, saveLocalDb } from "@/lib/data/local-db";

function active<T extends { deletedAt: string | null }>(rows: T[]): T[] {
  return rows.filter((r) => r.deletedAt == null);
}

function withRelations(
  material: Material,
  doc: ReturnType<typeof loadLocalDb>,
): MaterialWithRelations | null {
  const category = doc.categories.find((c) => c.id === material.categoryId);
  const supplier = doc.suppliers.find((s) => s.id === material.supplierId);
  const unit = doc.units.find((u) => u.id === material.unitId);
  if (!category || !supplier || !unit) return null;
  return { ...material, category, supplier, unit };
}

export class LocalMaterialsRepository implements MaterialsRepository {
  async listWithRelations(): Promise<MaterialWithRelations[]> {
    const doc = loadLocalDb();
    return active(doc.materials)
      .map((m) => withRelations(m, doc))
      .filter((m): m is MaterialWithRelations => m != null);
  }

  async getById(id: string): Promise<MaterialWithRelations | null> {
    const doc = loadLocalDb();
    const m = doc.materials.find((x) => x.id === id && x.deletedAt == null);
    if (!m) return null;
    return withRelations(m, doc);
  }

  async create(input: CreateMaterialInput): Promise<Material> {
    const doc = loadLocalDb();
    const code = input.productCode.trim();
    const clash = active(doc.materials).some(
      (m) => m.productCode.toLowerCase() === code.toLowerCase(),
    );
    if (clash) throw new ConflictError("Mã hàng đã tồn tại.");
    if (input.unitPrice < 0) throw new ConflictError("Đơn giá không hợp lệ.");

    const now = new Date().toISOString();
    const material: Material = {
      id: newId(),
      name: input.name.trim(),
      productCode: code,
      specification: input.specification?.trim() || null,
      note: input.note?.trim() || null,
      categoryId: input.categoryId,
      supplierId: input.supplierId,
      unitId: input.unitId,
      currentUnitPrice: input.unitPrice,
      priceUpdatedAt: now,
      createdAt: now,
      deletedAt: null,
    };
    const history: PriceHistory = {
      id: newId(),
      materialId: material.id,
      unitPrice: input.unitPrice,
      note: "Giá ban đầu",
      createdAt: now,
      updatedBy: null,
    };
    doc.materials.push(material);
    doc.priceHistory.push(history);
    saveLocalDb(doc);
    return material;
  }

  async updateMeta(
    id: string,
    input: UpdateMaterialMetaInput,
  ): Promise<Material> {
    const doc = loadLocalDb();
    const idx = doc.materials.findIndex((m) => m.id === id && m.deletedAt == null);
    if (idx < 0) throw new NotFoundError("Không tìm thấy vật tư.");
    const m = doc.materials[idx];
    if (input.productCode != null) {
      const code = input.productCode.trim();
      const clash = active(doc.materials).some(
        (x) =>
          x.id !== id && x.productCode.toLowerCase() === code.toLowerCase(),
      );
      if (clash) throw new ConflictError("Mã hàng đã tồn tại.");
      m.productCode = code;
    }
    if (input.name != null) m.name = input.name.trim();
    if (input.specification !== undefined)
      m.specification = input.specification?.trim() || null;
    if (input.note !== undefined) m.note = input.note?.trim() || null;
    if (input.categoryId != null) m.categoryId = input.categoryId;
    if (input.supplierId != null) m.supplierId = input.supplierId;
    if (input.unitId != null) m.unitId = input.unitId;
    doc.materials[idx] = m;
    saveLocalDb(doc);
    return m;
  }

  async updatePrice(id: string, input: UpdatePriceInput): Promise<Material> {
    if (input.unitPrice < 0) throw new ConflictError("Đơn giá không hợp lệ.");
    const doc = loadLocalDb();
    const idx = doc.materials.findIndex((m) => m.id === id && m.deletedAt == null);
    if (idx < 0) throw new NotFoundError("Không tìm thấy vật tư.");
    const now = new Date().toISOString();
    const m = doc.materials[idx];
    m.currentUnitPrice = input.unitPrice;
    m.priceUpdatedAt = now;
    doc.priceHistory.push({
      id: newId(),
      materialId: id,
      unitPrice: input.unitPrice,
      note: input.note?.trim() || null,
      createdAt: now,
      updatedBy: input.updatedBy ?? null,
    });
    doc.materials[idx] = m;
    saveLocalDb(doc);
    return m;
  }

  async softDelete(id: string): Promise<void> {
    const doc = loadLocalDb();
    const m = doc.materials.find((x) => x.id === id && x.deletedAt == null);
    if (!m) throw new NotFoundError("Không tìm thấy vật tư.");
    m.deletedAt = new Date().toISOString();
    saveLocalDb(doc);
  }

  async listPriceHistory(materialId: string): Promise<PriceHistory[]> {
    const doc = loadLocalDb();
    return doc.priceHistory
      .filter((h) => h.materialId === materialId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async recentPriceChanges(limit: number): Promise<PriceHistory[]> {
    const doc = loadLocalDb();
    return [...doc.priceHistory]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  }

  async counts(): Promise<Counts> {
    const doc = loadLocalDb();
    return {
      materials: active(doc.materials).length,
      suppliers: active(doc.suppliers).length,
      categories: active(doc.categories).length,
      units: active(doc.units).length,
    };
  }
}
