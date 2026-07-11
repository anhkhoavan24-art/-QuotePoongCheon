import type { DataSource } from "@/lib/data/types";
import { LocalMaterialsRepository } from "@/lib/data/local-materials-repo";
import {
  LocalCategoriesRepository,
  LocalSuppliersRepository,
  LocalUnitsRepository,
} from "@/lib/data/local-taxonomy-repos";

/**
 * Data source factory.
 * MVP: local only. PR7 adds supabase when VITE_DATA_SOURCE=supabase.
 */
export function getDataSource(): DataSource {
  return {
    materials: new LocalMaterialsRepository(),
    categories: new LocalCategoriesRepository(),
    suppliers: new LocalSuppliersRepository(),
    units: new LocalUnitsRepository(),
  };
}

export const dataSource = getDataSource();
