import type {
  Category,
  Counts,
  Material,
  MaterialWithRelations,
  PriceHistory,
  Supplier,
  Unit,
} from "@/lib/domain";

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}

export class ReferentialError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReferentialError";
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export type CreateMaterialInput = {
  name: string;
  productCode: string;
  specification?: string | null;
  note?: string | null;
  categoryId: string;
  supplierId: string;
  unitId: string;
  unitPrice: number;
};

export type UpdateMaterialMetaInput = {
  name?: string;
  productCode?: string;
  specification?: string | null;
  note?: string | null;
  categoryId?: string;
  supplierId?: string;
  unitId?: string;
};

export type UpdatePriceInput = {
  unitPrice: number;
  note?: string | null;
  updatedBy?: string | null;
};

export interface MaterialsRepository {
  listWithRelations(): Promise<MaterialWithRelations[]>;
  getById(id: string): Promise<MaterialWithRelations | null>;
  create(input: CreateMaterialInput): Promise<Material>;
  updateMeta(id: string, input: UpdateMaterialMetaInput): Promise<Material>;
  updatePrice(id: string, input: UpdatePriceInput): Promise<Material>;
  softDelete(id: string): Promise<void>;
  listPriceHistory(materialId: string): Promise<PriceHistory[]>;
  recentPriceChanges(limit: number): Promise<PriceHistory[]>;
  counts(): Promise<Counts>;
}

export interface CategoriesRepository {
  listActive(): Promise<Category[]>;
  create(name: string): Promise<Category>;
  update(id: string, name: string): Promise<Category>;
  softDelete(id: string): Promise<void>;
}

export interface SuppliersRepository {
  listActive(): Promise<Supplier[]>;
  create(name: string): Promise<Supplier>;
  update(id: string, name: string): Promise<Supplier>;
  softDelete(id: string): Promise<void>;
}

export interface UnitsRepository {
  listActive(): Promise<Unit[]>;
  create(name: string): Promise<Unit>;
  update(id: string, name: string): Promise<Unit>;
  softDelete(id: string): Promise<void>;
}

export type DataSource = {
  materials: MaterialsRepository;
  categories: CategoriesRepository;
  suppliers: SuppliersRepository;
  units: UnitsRepository;
};
