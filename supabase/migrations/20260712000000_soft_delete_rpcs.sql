-- Soft-delete RPCs (admin-only, bypass SELECT RLS on RETURNING)

CREATE OR REPLACE FUNCTION public.soft_delete_material(p_material_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  UPDATE public.materials
  SET deleted_at = now(),
      updated_at = now()
  WHERE id = p_material_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'material not found or deleted' USING ERRCODE = 'P0002';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.soft_delete_category(p_category_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.materials
    WHERE category_id = p_category_id AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'category still referenced by active materials' USING ERRCODE = '23503';
  END IF;

  UPDATE public.categories
  SET deleted_at = now()
  WHERE id = p_category_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'category not found or deleted' USING ERRCODE = 'P0002';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.soft_delete_supplier(p_supplier_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.materials
    WHERE supplier_id = p_supplier_id AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'supplier still referenced by active materials' USING ERRCODE = '23503';
  END IF;

  UPDATE public.suppliers
  SET deleted_at = now()
  WHERE id = p_supplier_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'supplier not found or deleted' USING ERRCODE = 'P0002';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.soft_delete_unit(p_unit_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.materials
    WHERE unit_id = p_unit_id AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'unit still referenced by active materials' USING ERRCODE = '23503';
  END IF;

  UPDATE public.units
  SET deleted_at = now()
  WHERE id = p_unit_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'unit not found or deleted' USING ERRCODE = 'P0002';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.soft_delete_material(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.soft_delete_category(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.soft_delete_supplier(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.soft_delete_unit(uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.soft_delete_material(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.soft_delete_category(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.soft_delete_supplier(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.soft_delete_unit(uuid) TO authenticated;