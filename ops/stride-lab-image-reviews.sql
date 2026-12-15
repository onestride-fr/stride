-- Additive, service-only storage for exercise stills; the animation API and tables are unchanged.
CREATE TABLE public.stride_lab_image_reviews (
  token_hash text NOT NULL REFERENCES public.animation_lab_access(token_hash) ON DELETE CASCADE,
  review_key text NOT NULL CHECK (review_key ~ '^[a-z]+-[hf]:[-A-Za-z0-9_]{1,64}:r[1-9][0-9]{0,5}$'),
  edited_at timestamptz NOT NULL,
  review jsonb NOT NULL,
  PRIMARY KEY (token_hash, review_key)
);
ALTER TABLE public.stride_lab_image_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.stride_lab_image_reviews FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.stride_lab_image_reviews TO service_role;

CREATE FUNCTION public.stride_lab_merge_image_reviews(p_hash text, p_rows jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.animation_lab_access WHERE token_hash=p_hash AND revoked IS FALSE) THEN
  RETURN FALSE;
 END IF;
 INSERT INTO public.stride_lab_image_reviews AS existing(token_hash,review_key,edited_at,review)
 SELECT p_hash, x.review_key, x.edited_at, x.review
 FROM jsonb_to_recordset(p_rows) AS x(review_key text, edited_at timestamptz, review jsonb)
 ON CONFLICT (token_hash,review_key) DO UPDATE SET edited_at=EXCLUDED.edited_at, review=EXCLUDED.review
 WHERE (EXCLUDED.edited_at, EXCLUDED.review::text) > (existing.edited_at, existing.review::text);
 RETURN TRUE;
END
$$;
REVOKE ALL ON FUNCTION public.stride_lab_merge_image_reviews(text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.stride_lab_merge_image_reviews(text,jsonb) TO service_role;
