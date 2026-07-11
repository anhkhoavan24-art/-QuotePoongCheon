import type { DataSource } from "@/lib/data/types";
import { SupabaseMaterialsRepository } from "@/lib/supabase/materials-repo";
import {
  SupabaseCategoriesRepository,
  SupabaseSuppliersRepository,
  SupabaseUnitsRepository,
} from "@/lib/supabase/taxonomy-repos";

/**
 * App data source: Supabase only (Postgres + RLS + RPC).
 */
export function getDataSource(): DataSource {
  return {
    materials: new SupabaseMaterialsRepository(),
    categories: new SupabaseCategoriesRepository(),
    suppliers: new SupabaseSuppliersRepository(),
    units: new SupabaseUnitsRepository(),
  };
}

export const dataSource = getDataSource();
