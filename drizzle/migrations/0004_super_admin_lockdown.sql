-- Owner-only writes. Public catalogue and shop-detail reads stay open.
-- Bookings, enquiries and orders are inserted by server functions with the service role,
-- which bypasses RLS. Anonymous clients cannot write these tables.

CREATE TABLE IF NOT EXISTS public.admin_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  actor_id uuid,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id text,
  summary text NOT NULL CHECK (char_length(summary) BETWEEN 1 AND 240),
  detail jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS admin_activity_created_at_idx ON public.admin_activity (created_at DESC);

ALTER TABLE public.admin_activity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_activity FROM PUBLIC, anon;
GRANT SELECT, INSERT ON public.admin_activity TO authenticated;
GRANT ALL ON public.admin_activity TO service_role;

DROP POLICY IF EXISTS "admin read activity" ON public.admin_activity;
CREATE POLICY "admin read activity" ON public.admin_activity
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "admin insert activity" ON public.admin_activity;
CREATE POLICY "admin insert activity" ON public.admin_activity
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmap_tasks ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT policyname, tablename
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = ANY (ARRAY[
        'products', 'shop_categories', 'orders', 'enquiries', 'bookings', 'roadmap_tasks'
      ])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, r.tablename);
  END LOOP;

  FOR r IN
    SELECT policyname, tablename
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = ANY (ARRAY['site_sections', 'site_media'])
      AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, r.tablename);
  END LOOP;
END $$;

REVOKE INSERT, UPDATE, DELETE ON public.products FROM anon;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;

DROP POLICY IF EXISTS "public read visible products" ON public.products;
CREATE POLICY "public read visible products" ON public.products
  FOR SELECT TO anon, authenticated
  USING (visible OR public.is_admin());

DROP POLICY IF EXISTS "admin write products" ON public.products;
CREATE POLICY "admin write products" ON public.products
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

REVOKE INSERT, UPDATE, DELETE ON public.shop_categories FROM anon;
GRANT SELECT ON public.shop_categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.shop_categories TO authenticated;

DROP POLICY IF EXISTS "public read visible categories" ON public.shop_categories;
CREATE POLICY "public read visible categories" ON public.shop_categories
  FOR SELECT TO anon, authenticated
  USING (visible OR public.is_admin());

DROP POLICY IF EXISTS "admin write categories" ON public.shop_categories;
CREATE POLICY "admin write categories" ON public.shop_categories
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

REVOKE INSERT, UPDATE, DELETE ON public.site_sections FROM anon;
GRANT SELECT ON public.site_sections TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_sections TO authenticated;

DROP POLICY IF EXISTS "public read site sections" ON public.site_sections;
CREATE POLICY "public read site sections" ON public.site_sections
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "admin write site sections" ON public.site_sections;
CREATE POLICY "admin write site sections" ON public.site_sections
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

REVOKE INSERT, UPDATE, DELETE ON public.site_media FROM anon;
GRANT SELECT ON public.site_media TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_media TO authenticated;

DROP POLICY IF EXISTS "admin write media" ON public.site_media;
CREATE POLICY "admin write media" ON public.site_media
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

REVOKE ALL ON public.orders FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated;
DROP POLICY IF EXISTS "admin write orders" ON public.orders;
CREATE POLICY "admin write orders" ON public.orders
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

REVOKE ALL ON public.enquiries FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.enquiries TO authenticated;
DROP POLICY IF EXISTS "admin write enquiries" ON public.enquiries;
CREATE POLICY "admin write enquiries" ON public.enquiries
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

REVOKE ALL ON public.bookings FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO authenticated;
DROP POLICY IF EXISTS "admin write bookings" ON public.bookings;
CREATE POLICY "admin write bookings" ON public.bookings
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

REVOKE ALL ON public.roadmap_tasks FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmap_tasks TO authenticated;
DROP POLICY IF EXISTS "admin write roadmap" ON public.roadmap_tasks;
CREATE POLICY "admin write roadmap" ON public.roadmap_tasks
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Product photos: admin list/write only. Public buckets still serve a known object URL.
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND (
        coalesce(qual, '') ILIKE '%gearhead-product-images%'
        OR coalesce(with_check, '') ILIKE '%gearhead-product-images%'
        OR policyname ILIKE '%gearhead%'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', r.policyname);
  END LOOP;
END $$;

DROP POLICY IF EXISTS "gearhead admin list images" ON storage.objects;
CREATE POLICY "gearhead admin list images" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'gearhead-product-images' AND public.is_admin());

DROP POLICY IF EXISTS "gearhead admin insert images" ON storage.objects;
CREATE POLICY "gearhead admin insert images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'gearhead-product-images' AND public.is_admin());

DROP POLICY IF EXISTS "gearhead admin update images" ON storage.objects;
CREATE POLICY "gearhead admin update images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'gearhead-product-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'gearhead-product-images' AND public.is_admin());

DROP POLICY IF EXISTS "gearhead admin delete images" ON storage.objects;
CREATE POLICY "gearhead admin delete images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'gearhead-product-images' AND public.is_admin());

-- Reject every new auth user. The existing owner row is untouched.
CREATE OR REPLACE FUNCTION public.reject_public_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Public sign-up is disabled'
    USING ERRCODE = '42501';
END;
$$;

REVOKE ALL ON FUNCTION public.reject_public_signup() FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'supabase_auth_admin') THEN
    GRANT EXECUTE ON FUNCTION public.reject_public_signup() TO supabase_auth_admin;
  END IF;
END $$;

DROP TRIGGER IF EXISTS reject_public_signup ON auth.users;
CREATE TRIGGER reject_public_signup
  BEFORE INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.reject_public_signup();
