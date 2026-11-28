CREATE TABLE IF NOT EXISTS public.faq_overrides (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key text NOT NULL UNIQUE,
  content text NOT NULL,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.faq_overrides TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.faq_overrides TO authenticated;
GRANT ALL ON public.faq_overrides TO service_role;

ALTER TABLE public.faq_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read faq overrides" ON public.faq_overrides;
CREATE POLICY "Anyone can read faq overrides"
ON public.faq_overrides
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admins can insert faq overrides" ON public.faq_overrides;
CREATE POLICY "Admins can insert faq overrides"
ON public.faq_overrides
FOR INSERT
TO authenticated
WITH CHECK (lower(auth.jwt() ->> 'email') IN ('ewhz3384@gmail.com', 'elkhabirmalik@gmail.com'));

DROP POLICY IF EXISTS "Admins can update faq overrides" ON public.faq_overrides;
CREATE POLICY "Admins can update faq overrides"
ON public.faq_overrides
FOR UPDATE
TO authenticated
USING (lower(auth.jwt() ->> 'email') IN ('ewhz3384@gmail.com', 'elkhabirmalik@gmail.com'))
WITH CHECK (lower(auth.jwt() ->> 'email') IN ('ewhz3384@gmail.com', 'elkhabirmalik@gmail.com'));

DROP POLICY IF EXISTS "Admins can delete faq overrides" ON public.faq_overrides;
CREATE POLICY "Admins can delete faq overrides"
ON public.faq_overrides
FOR DELETE
TO authenticated
USING (lower(auth.jwt() ->> 'email') IN ('ewhz3384@gmail.com', 'elkhabirmalik@gmail.com'));

DROP TRIGGER IF EXISTS update_faq_overrides_updated_at ON public.faq_overrides;
CREATE TRIGGER update_faq_overrides_updated_at
BEFORE UPDATE ON public.faq_overrides
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
