import type { DataSource } from "@/lib/data/types";
import { LocalMaterialsRepository } from "@/lib/data/local-materials-repo";
import {
  LocalCategoriesRepository,
  LocalSuppliersRepository,
  LocalUnitsRepository,
} from "@/lib/data/local-taxonomy-repos";
import { getDataSourceKind } from "@/lib/env";
import { SupabaseMaterialsRepository } from "@/lib/supabase/materials-repo";
import {
  SupabaseCategoriesRepository,
  SupabaseSuppliersRepository,
  SupabaseUnitsRepository,
} from "@/lib/supabase/taxonomy-repos";

/**
 * Data source factory: local (default) | supabase.
 * Controlled by VITE_DATA_SOURCE.
 */
export function getDataSource(): DataSource {
  if (getDataSourceKind() === "supabase") {
    return {
      materials: new SupabaseMaterialsRepository(),
      categories: new SupabaseCategoriesRepository(),
      suppliers: new SupabaseSuppliersRepository(),
      units: new SupabaseUnitsRepository(),
    };
  }

  return {
    materials: new LocalMaterialsRepository(),
    categories: new LocalCategoriesRepository(),
    suppliers: new LocalSuppliersRepository(),
    units: new LocalUnitsRepository(),
  };
}

export const dataSource = getDataSource();
