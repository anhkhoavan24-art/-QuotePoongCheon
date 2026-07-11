/** Domain entities for QuotePoongCheon materials quotation. */

export type Id = string;

export type Category = {
  id: Id;
  name: string;
  slug: string;
  sortOrder: number;
  createdAt: string;
  deletedAt: string | null;
};

export type Supplier = {
  id: Id;
  name: string;
  createdAt: string;
  deletedAt: string | null;
};

export type Unit = {
  id: Id;
  name: string;
  createdAt: string;
  deletedAt: string | null;
};

export type Material = {
  id: Id;
  name: string;
  productCode: string;
  specification: string | null;
  note: string | null;
  categoryId: Id;
  supplierId: Id;
  unitId: Id;
  currentUnitPrice: number;
  priceUpdatedAt: string;
  createdAt: string;
  deletedAt: string | null;
};

export type PriceHistory = {
  id: Id;
  materialId: Id;
  unitPrice: number;
  note: string | null;
  createdAt: string;
  updatedBy: string | null;
};

/** Material with joined display fields for catalog cards. */
export type MaterialWithRelations = Material & {
  category: Category;
  supplier: Supplier;
  unit: Unit;
};

export type Counts = {
  materials: number;
  suppliers: number;
  categories: number;
  units: number;
};

export type LocalDbDocument = {
  version: number;
  source?: string;
  importedAt?: string;
  categories: Category[];
  suppliers: Supplier[];
  units: Unit[];
  materials: Material[];
  priceHistory: PriceHistory[];
};
