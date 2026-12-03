DROP POLICY IF EXISTS "gearhead read public images" ON storage.objects;
DROP POLICY IF EXISTS "gearhead admin list images" ON storage.objects;
CREATE POLICY "gearhead admin list images" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'gearhead-product-images' AND public.is_admin());