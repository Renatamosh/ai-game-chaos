-- Newsletter signups. Visitors can only add an address, through the function below.
-- Only signed-in admins can read or delete the list.
CREATE TABLE IF NOT EXISTS public.newsletter_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (email = lower(email) AND length(email) <= 254),
  page text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.newsletter_signups FROM anon, authenticated;
GRANT SELECT, DELETE ON public.newsletter_signups TO authenticated;
GRANT ALL ON public.newsletter_signups TO service_role;
ALTER TABLE public.newsletter_signups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin read signups" ON public.newsletter_signups;
CREATE POLICY "admin read signups" ON public.newsletter_signups
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "admin delete signups" ON public.newsletter_signups;
CREATE POLICY "admin delete signups" ON public.newsletter_signups
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Answers the same for a new and a known address, so nobody can find out who signed up.
CREATE OR REPLACE FUNCTION public.newsletter_signup(address text, from_page text DEFAULT '')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  clean text := lower(trim(address));
BEGIN
  IF clean IS NULL OR length(clean) > 254 OR clean !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' THEN
    RAISE EXCEPTION 'invalid email address' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.newsletter_signups (email, page)
  VALUES (clean, left(coalesce(from_page, ''), 200))
  ON CONFLICT (email) DO NOTHING;
END;
$$;
REVOKE ALL ON FUNCTION public.newsletter_signup(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.newsletter_signup(text, text) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
