-- QuotePoongCheon initial schema (PR6)
-- Mode A: public SELECT catalog (anon + authenticated); writes admin-only via RLS + RPC
-- Apply in Supabase SQL Editor or: supabase db push

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text,
  role text NOT NULL DEFAULT 'viewer'
    CHECK (role IN ('admin', 'viewer')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE public.suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text,
  phone text,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE public.units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  symbol text,
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE public.materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) > 0 AND char_length(name) <= 200),
  product_code text NOT NULL CHECK (char_length(trim(product_code)) > 0 AND char_length(product_code) <= 64),
  specification text CHECK (specification IS NULL OR char_length(specification) <= 500),
  category_id uuid NOT NULL REFERENCES public.categories (id) ON DELETE RESTRICT,
  supplier_id uuid NOT NULL REFERENCES public.suppliers (id) ON DELETE RESTRICT,
  unit_id uuid NOT NULL REFERENCES public.units (id) ON DELETE RESTRICT,
  current_unit_price numeric(18, 2) NOT NULL CHECK (current_unit_price >= 0),
  currency text NOT NULL DEFAULT 'VND',
  price_updated_at timestamptz NOT NULL DEFAULT now(),
  note text CHECK (note IS NULL OR char_length(note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE public.price_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL REFERENCES public.materials (id) ON DELETE RESTRICT,
  unit_price numeric(18, 2) NOT NULL CHECK (unit_price >= 0),
  currency text NOT NULL DEFAULT 'VND',
  note text CHECK (note IS NULL OR char_length(note) <= 500),
  updated_by uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  effective_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

CREATE UNIQUE INDEX uq_materials_product_code_active_ci
  ON public.materials (lower(product_code))
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX uq_categories_name_active
  ON public.categories (name)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX uq_categories_slug_active
  ON public.categories (slug)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX uq_suppliers_name_active
  ON public.suppliers (name)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX uq_units_name_active
  ON public.units (name)
  WHERE deleted_at IS NULL;

CREATE INDEX idx_materials_product_code ON public.materials (product_code);
CREATE INDEX idx_materials_supplier ON public.materials (supplier_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_materials_category ON public.materials (category_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_materials_price ON public.materials (current_unit_price) WHERE deleted_at IS NULL;
CREATE INDEX idx_price_history_material ON public.price_history (material_id, effective_at DESC);
CREATE INDEX idx_price_history_effective ON public.price_history (effective_at DESC);

-- ---------------------------------------------------------------------------
-- Auth bootstrap: profile on signup
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    'viewer'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ---------------------------------------------------------------------------
-- Table GRANTs
-- ---------------------------------------------------------------------------

GRANT SELECT ON TABLE
  public.materials,
  public.categories,
  public.suppliers,
  public.units
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.categories,
  public.suppliers,
  public.units
TO authenticated;

-- materials: no client INSERT (create_material RPC only)
GRANT UPDATE, DELETE ON TABLE public.materials TO authenticated;

-- price_history: SELECT for admin UI; INSERT only via SECURITY DEFINER RPC
GRANT SELECT ON TABLE public.price_history TO authenticated;

GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;

-- ---------------------------------------------------------------------------
-- RLS (Mode A — public catalog read)
-- ---------------------------------------------------------------------------

ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY materials_select_public ON public.materials
  FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL);

CREATE POLICY categories_select_public ON public.categories
  FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL);

CREATE POLICY suppliers_select_public ON public.suppliers
  FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL);

CREATE POLICY units_select_public ON public.units
  FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL);

CREATE POLICY materials_update_admin ON public.materials
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY materials_delete_admin ON public.materials
  FOR DELETE TO authenticated
  USING (public.is_admin());

CREATE POLICY categories_insert_admin ON public.categories
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY categories_update_admin ON public.categories
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY categories_delete_admin ON public.categories
  FOR DELETE TO authenticated
  USING (public.is_admin());

CREATE POLICY suppliers_insert_admin ON public.suppliers
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY suppliers_update_admin ON public.suppliers
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY suppliers_delete_admin ON public.suppliers
  FOR DELETE TO authenticated
  USING (public.is_admin());

CREATE POLICY units_insert_admin ON public.units
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY units_update_admin ON public.units
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY units_delete_admin ON public.units
  FOR DELETE TO authenticated
  USING (public.is_admin());

CREATE POLICY price_history_select_admin ON public.price_history
  FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY profiles_select_self ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY profiles_update_self_display ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

-- ---------------------------------------------------------------------------
-- Price integrity: trigger + RPCs
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.enforce_material_price_via_rpc()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.current_unit_price IS DISTINCT FROM OLD.current_unit_price
       OR NEW.price_updated_at IS DISTINCT FROM OLD.price_updated_at
    THEN
      IF coalesce(current_setting('app.via_price_rpc', true), '') <> '1' THEN
        RAISE EXCEPTION
          'current_unit_price/price_updated_at may only change via update_material_price or create_material RPC'
          USING ERRCODE = '42501';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_materials_price_rpc_only ON public.materials;
CREATE TRIGGER trg_materials_price_rpc_only
  BEFORE UPDATE ON public.materials
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_material_price_via_rpc();

CREATE OR REPLACE FUNCTION public.update_material_price(
  p_material_id uuid,
  p_unit_price numeric,
  p_note text DEFAULT NULL
) RETURNS public.materials
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.materials;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  IF p_unit_price IS NULL OR p_unit_price < 0 THEN
    RAISE EXCEPTION 'unit_price must be >= 0' USING ERRCODE = '22023';
  END IF;

  IF p_note IS NOT NULL AND char_length(p_note) > 500 THEN
    RAISE EXCEPTION 'note too long' USING ERRCODE = '22023';
  END IF;

  PERFORM set_config('app.via_price_rpc', '1', true);

  INSERT INTO public.price_history (material_id, unit_price, currency, note, updated_by, effective_at)
  VALUES (p_material_id, p_unit_price, 'VND', p_note, auth.uid(), now());

  UPDATE public.materials
  SET current_unit_price = p_unit_price,
      price_updated_at = now(),
      updated_at = now()
  WHERE id = p_material_id AND deleted_at IS NULL
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'material not found or deleted' USING ERRCODE = 'P0002';
  END IF;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.update_material_price(uuid, numeric, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_material_price(uuid, numeric, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.create_material(
  p_name text,
  p_product_code text,
  p_specification text,
  p_category_id uuid,
  p_supplier_id uuid,
  p_unit_id uuid,
  p_unit_price numeric,
  p_note text DEFAULT NULL
) RETURNS public.materials
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.materials;
  v_code text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  v_code := trim(both FROM coalesce(p_product_code, ''));
  IF v_code = '' OR char_length(v_code) > 64 THEN
    RAISE EXCEPTION 'invalid product_code' USING ERRCODE = '22023';
  END IF;

  IF p_name IS NULL OR trim(p_name) = '' OR char_length(p_name) > 200 THEN
    RAISE EXCEPTION 'invalid name' USING ERRCODE = '22023';
  END IF;

  IF p_specification IS NOT NULL AND char_length(p_specification) > 500 THEN
    RAISE EXCEPTION 'specification too long' USING ERRCODE = '22023';
  END IF;

  IF p_note IS NOT NULL AND char_length(p_note) > 500 THEN
    RAISE EXCEPTION 'note too long' USING ERRCODE = '22023';
  END IF;

  IF p_unit_price IS NULL OR p_unit_price < 0 THEN
    RAISE EXCEPTION 'unit_price must be >= 0' USING ERRCODE = '22023';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.categories WHERE id = p_category_id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'category not found or deleted' USING ERRCODE = '23503';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.suppliers WHERE id = p_supplier_id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'supplier not found or deleted' USING ERRCODE = '23503';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.units WHERE id = p_unit_id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'unit not found or deleted' USING ERRCODE = '23503';
  END IF;

  PERFORM set_config('app.via_price_rpc', '1', true);

  INSERT INTO public.materials (
    name, product_code, specification,
    category_id, supplier_id, unit_id,
    current_unit_price, currency, price_updated_at, note
  ) VALUES (
    trim(p_name), v_code, nullif(trim(coalesce(p_specification, '')), ''),
    p_category_id, p_supplier_id, p_unit_id,
    p_unit_price, 'VND', now(), p_note
  )
  RETURNING * INTO v_row;

  INSERT INTO public.price_history (
    material_id, unit_price, currency, note, updated_by, effective_at
  ) VALUES (
    v_row.id, p_unit_price, 'VND', coalesce(p_note, 'initial'), auth.uid(), now()
  );

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.create_material(
  text, text, text, uuid, uuid, uuid, numeric, text
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_material(
  text, text, text, uuid, uuid, uuid, numeric, text
) TO authenticated;

-- Promote first admin after creating Auth user:
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@company.com';
