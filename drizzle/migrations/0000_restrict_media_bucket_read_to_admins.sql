DROP POLICY IF EXISTS "public read media bucket" ON storage.objects;

CREATE POLICY "admin read media bucket"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'media'
  AND (select public.has_role((select auth.uid()), 'admin'::public.app_role))
);