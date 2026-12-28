import type {
  Counts,
  Material,
  MaterialWithRelations,
  PriceHistory,
} from "@/lib/domain";
import {
  NotFoundError,
  type CreateMaterialInput,
  type MaterialsRepository,
  type UpdateMaterialMetaInput,
  type UpdatePriceInput,
} from "@/lib/data/types";
import { getSupabase } from "@/lib/supabase/client";
import { invalidateCatalogCache } from "@/lib/catalog-cache";
import type {
  DbCategory,
  DbMaterial,
  DbSupplier,
  DbUnit,
} from "@/lib/supabase/database.types";
import {
  mapMaterial,
  mapMaterialWithRelations,
  mapPriceHistory,
  mapSupabaseError,
} from "@/lib/supabase/mappers";

type JoinedMaterial = DbMaterial & {
  category: DbCategory;
  supplier: DbSupplier;
  unit: DbUnit;
};

const MATERIAL_SELECT = `
  *,
  category:categories!inner(*),
  supplier:suppliers!inner(*),
  unit:units!inner(*)
`;

export class SupabaseMaterialsRepository implements MaterialsRepository {
  async listWithRelations(): Promise<MaterialWithRelations[]> {
    const supabase = getSupabase();
    const pageSize = 1000;
    const all: JoinedMaterial[] = [];
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await supabase
        .from("materials")
        .select(MATERIAL_SELECT)
        .is("deleted_at", null)
        .order("name")
        .range(from, from + pageSize - 1);

      if (error) throw mapSupabaseError(error);
      const batch = (data ?? []) as unknown as JoinedMaterial[];
      all.push(...batch);
      if (batch.length < pageSize) break;
    }
    return all.map(mapMaterialWithRelations);
  }

  async getById(id: string): Promise<MaterialWithRelations | null> {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("materials")
      .select(MATERIAL_SELECT)
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle();

    if (error) throw mapSupabaseError(error);
    if (!data) return null;
    return mapMaterialWithRelations(data as unknown as JoinedMaterial);
  }

  async create(input: CreateMaterialInput): Promise<Material> {
    const supabase = getSupabase();
    const { data, error } = await supabase.rpc("create_material", {
      p_name: input.name.trim(),
      p_product_code: input.productCode.trim(),
      p_specification: input.specification?.trim() || null,
      p_category_id: input.categoryId,
      p_supplier_id: input.supplierId,
      p_unit_id: input.unitId,
      p_unit_price: input.unitPrice,
      p_note: input.note?.trim() || null,
    });

    if (error) throw mapSupabaseError(error);
    if (!data) throw new Error("create_material returned empty");
    invalidateCatalogCache();
    return mapMaterial(data as DbMaterial);
  }

  async updateMeta(
    id: string,
    input: UpdateMaterialMetaInput,
  ): Promise<Material> {
    const supabase = getSupabase();
    const patch: Partial<DbMaterial> = {
      updated_at: new Date().toISOString(),
    };
    if (input.name != null) patch.name = input.name.trim();
    if (input.productCode != null) patch.product_code = input.productCode.trim();
    if (input.specification !== undefined)
      patch.specification = input.specification?.trim() || null;
    if (input.note !== undefined) patch.note = input.note?.trim() || null;
    if (input.categoryId != null) patch.category_id = input.categoryId;
    if (input.supplierId != null) patch.supplier_id = input.supplierId;
    if (input.unitId != null) patch.unit_id = input.unitId;

    // Never send current_unit_price / price_updated_at (trigger + RPC only)
    const { data, error } = await supabase
      .from("materials")
      .update(patch)
      .eq("id", id)
      .is("deleted_at", null)
      .select("*")
      .maybeSingle();

    if (error) throw mapSupabaseError(error);
    if (!data) throw new NotFoundError("Không tìm thấy vật tư.");
    invalidateCatalogCache();
    return mapMaterial(data as DbMaterial);
  }

  async updatePrice(id: string, input: UpdatePriceInput): Promise<Material> {
    const supabase = getSupabase();
    const { data, error } = await supabase.rpc("update_material_price", {
      p_material_id: id,
      p_unit_price: input.unitPrice,
      p_note: input.note?.trim() || null,
    });

    if (error) throw mapSupabaseError(error);
    if (!data) throw new NotFoundError("Không tìm thấy vật tư.");
    invalidateCatalogCache();
    return mapMaterial(data as DbMaterial);
  }

  async softDelete(id: string): Promise<void> {
    const supabase = getSupabase();
    const { error } = await supabase.rpc("soft_delete_material", {
      p_material_id: id,
    });
    if (error) throw mapSupabaseError(error);
    invalidateCatalogCache();
  }

  async listPriceHistory(materialId: string): Promise<PriceHistory[]> {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("price_history")
      .select("*")
      .eq("material_id", materialId)
      .order("effective_at", { ascending: false });

    if (error) throw mapSupabaseError(error);
    return (data ?? []).map((row) =>
      mapPriceHistory(row as import("@/lib/supabase/database.types").DbPriceHistory),
    );
  }

  async recentPriceChanges(limit: number): Promise<PriceHistory[]> {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("price_history")
      .select("*")
      .order("effective_at", { ascending: false })
      .limit(limit);

    if (error) throw mapSupabaseError(error);
    return (data ?? []).map((row) =>
      mapPriceHistory(row as import("@/lib/supabase/database.types").DbPriceHistory),
    );
  }

  async counts(): Promise<Counts> {
    const supabase = getSupabase();
    const [materials, suppliers, categories, units] = await Promise.all([
      supabase
        .from("materials")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null),
      supabase
        .from("suppliers")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null),
      supabase
        .from("categories")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null),
      supabase
        .from("units")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null),
    ]);

    for (const r of [materials, suppliers, categories, units]) {
      if (r.error) throw mapSupabaseError(r.error);
    }

    return {
      materials: materials.count ?? 0,
      suppliers: suppliers.count ?? 0,
      categories: categories.count ?? 0,
      units: units.count ?? 0,
    };
  }
}
