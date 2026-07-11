import type { Category, Supplier, Unit } from "@/lib/domain";
import {
  NotFoundError,
  ReferentialError,
  type CategoriesRepository,
  type SuppliersRepository,
  type UnitsRepository,
} from "@/lib/data/types";
import { getSupabase } from "@/lib/supabase/client";
import type {
  DbCategory,
  DbSupplier,
  DbUnit,
} from "@/lib/supabase/database.types";
import {
  mapCategory,
  mapSupplier,
  mapUnit,
  mapSupabaseError,
} from "@/lib/supabase/mappers";

function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function hasActiveMaterials(
  field: "category_id" | "supplier_id" | "unit_id",
  id: string,
): Promise<boolean> {
  const supabase = getSupabase();
  const { count, error } = await supabase
    .from("materials")
    .select("id", { count: "exact", head: true })
    .eq(field, id)
    .is("deleted_at", null);
  if (error) throw mapSupabaseError(error);
  return (count ?? 0) > 0;
}

export class SupabaseCategoriesRepository implements CategoriesRepository {
  async listActive(): Promise<Category[]> {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .is("deleted_at", null)
      .order("sort_order")
      .order("name");
    if (error) throw mapSupabaseError(error);
    return (data ?? []).map((r) => mapCategory(r as DbCategory));
  }

  async create(name: string): Promise<Category> {
    const supabase = getSupabase();
    const trimmed = name.trim();
    const { data, error } = await supabase
      .from("categories")
      .insert({ name: trimmed, slug: slugify(trimmed) })
      .select("*")
      .single();
    if (error) throw mapSupabaseError(error);
    return mapCategory(data as DbCategory);
  }

  async update(id: string, name: string): Promise<Category> {
    const supabase = getSupabase();
    const trimmed = name.trim();
    const { data, error } = await supabase
      .from("categories")
      .update({ name: trimmed, slug: slugify(trimmed) })
      .eq("id", id)
      .is("deleted_at", null)
      .select("*")
      .maybeSingle();
    if (error) throw mapSupabaseError(error);
    if (!data) throw new NotFoundError("Không tìm thấy danh mục.");
    return mapCategory(data as DbCategory);
  }

  async softDelete(id: string): Promise<void> {
    if (await hasActiveMaterials("category_id", id)) {
      throw new ReferentialError("Còn vật tư đang dùng danh mục này.");
    }
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("categories")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .is("deleted_at", null)
      .select("id")
      .maybeSingle();
    if (error) throw mapSupabaseError(error);
    if (!data) throw new NotFoundError("Không tìm thấy danh mục.");
  }
}

export class SupabaseSuppliersRepository implements SuppliersRepository {
  async listActive(): Promise<Supplier[]> {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("suppliers")
      .select("*")
      .is("deleted_at", null)
      .order("name");
    if (error) throw mapSupabaseError(error);
    return (data ?? []).map((r) => mapSupplier(r as DbSupplier));
  }

  async create(name: string): Promise<Supplier> {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("suppliers")
      .insert({ name: name.trim() })
      .select("*")
      .single();
    if (error) throw mapSupabaseError(error);
    return mapSupplier(data as DbSupplier);
  }

  async update(id: string, name: string): Promise<Supplier> {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("suppliers")
      .update({ name: name.trim() })
      .eq("id", id)
      .is("deleted_at", null)
      .select("*")
      .maybeSingle();
    if (error) throw mapSupabaseError(error);
    if (!data) throw new NotFoundError("Không tìm thấy nhà cung cấp.");
    return mapSupplier(data as DbSupplier);
  }

  async softDelete(id: string): Promise<void> {
    if (await hasActiveMaterials("supplier_id", id)) {
      throw new ReferentialError("Còn vật tư đang dùng nhà cung cấp này.");
    }
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("suppliers")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .is("deleted_at", null)
      .select("id")
      .maybeSingle();
    if (error) throw mapSupabaseError(error);
    if (!data) throw new NotFoundError("Không tìm thấy nhà cung cấp.");
  }
}

export class SupabaseUnitsRepository implements UnitsRepository {
  async listActive(): Promise<Unit[]> {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("units")
      .select("*")
      .is("deleted_at", null)
      .order("name");
    if (error) throw mapSupabaseError(error);
    return (data ?? []).map((r) => mapUnit(r as DbUnit));
  }

  async create(name: string): Promise<Unit> {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("units")
      .insert({ name: name.trim() })
      .select("*")
      .single();
    if (error) throw mapSupabaseError(error);
    return mapUnit(data as DbUnit);
  }

  async update(id: string, name: string): Promise<Unit> {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("units")
      .update({ name: name.trim() })
      .eq("id", id)
      .is("deleted_at", null)
      .select("*")
      .maybeSingle();
    if (error) throw mapSupabaseError(error);
    if (!data) throw new NotFoundError("Không tìm thấy đơn vị tính.");
    return mapUnit(data as DbUnit);
  }

  async softDelete(id: string): Promise<void> {
    if (await hasActiveMaterials("unit_id", id)) {
      throw new ReferentialError("Còn vật tư đang dùng đơn vị tính này.");
    }
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("units")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .is("deleted_at", null)
      .select("id")
      .maybeSingle();
    if (error) throw mapSupabaseError(error);
    if (!data) throw new NotFoundError("Không tìm thấy đơn vị tính.");
  }
}
