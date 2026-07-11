/** Minimal Supabase Database typing for QuotePoongCheon. */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type DbMaterial = {
  id: string;
  name: string;
  product_code: string;
  specification: string | null;
  category_id: string;
  supplier_id: string;
  unit_id: string;
  current_unit_price: number;
  currency: string;
  price_updated_at: string;
  note: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type DbCategory = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
  deleted_at: string | null;
};

export type DbSupplier = {
  id: string;
  name: string;
  code: string | null;
  phone: string | null;
  note: string | null;
  created_at: string;
  deleted_at: string | null;
};

export type DbUnit = {
  id: string;
  name: string;
  symbol: string | null;
  created_at: string;
  deleted_at: string | null;
};

export type DbPriceHistory = {
  id: string;
  material_id: string;
  unit_price: number;
  currency: string;
  note: string | null;
  updated_by: string | null;
  effective_at: string;
};

export type DbProfile = {
  id: string;
  email: string;
  display_name: string | null;
  role: "admin" | "viewer";
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      materials: {
        Row: DbMaterial;
        Insert: Partial<DbMaterial> & {
          name: string;
          product_code: string;
          category_id: string;
          supplier_id: string;
          unit_id: string;
          current_unit_price: number;
        };
        Update: Partial<DbMaterial>;
        Relationships: [];
      };
      categories: {
        Row: DbCategory;
        Insert: Partial<DbCategory> & { name: string; slug: string };
        Update: Partial<DbCategory>;
        Relationships: [];
      };
      suppliers: {
        Row: DbSupplier;
        Insert: Partial<DbSupplier> & { name: string };
        Update: Partial<DbSupplier>;
        Relationships: [];
      };
      units: {
        Row: DbUnit;
        Insert: Partial<DbUnit> & { name: string };
        Update: Partial<DbUnit>;
        Relationships: [];
      };
      price_history: {
        Row: DbPriceHistory;
        Insert: Partial<DbPriceHistory> & {
          material_id: string;
          unit_price: number;
        };
        Update: Partial<DbPriceHistory>;
        Relationships: [];
      };
      profiles: {
        Row: DbProfile;
        Insert: Partial<DbProfile> & { id: string; email: string };
        Update: Partial<DbProfile>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_material: {
        Args: {
          p_name: string;
          p_product_code: string;
          p_specification: string | null;
          p_category_id: string;
          p_supplier_id: string;
          p_unit_id: string;
          p_unit_price: number;
          p_note?: string | null;
        };
        Returns: DbMaterial;
      };
      update_material_price: {
        Args: {
          p_material_id: string;
          p_unit_price: number;
          p_note?: string | null;
        };
        Returns: DbMaterial;
      };
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      soft_delete_material: {
        Args: { p_material_id: string };
        Returns: undefined;
      };
      soft_delete_category: {
        Args: { p_category_id: string };
        Returns: undefined;
      };
      soft_delete_supplier: {
        Args: { p_supplier_id: string };
        Returns: undefined;
      };
      soft_delete_unit: {
        Args: { p_unit_id: string };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
