-- A fresh production catalogue. Do not copy Demo rows or modify Demo tables.
BEGIN;
CREATE TABLE public.stride_v1_gyms (
  name text PRIMARY KEY CHECK (char_length(name) BETWEEN 1 AND 150),
  display_name text,
  archived boolean NOT NULL DEFAULT false
);
CREATE TABLE public.stride_v1_equipment (
  gym text NOT NULL REFERENCES public.stride_v1_gyms(name) ON DELETE CASCADE,
  exercise text NOT NULL CHECK (char_length(exercise) BETWEEN 1 AND 120),
  status text NOT NULL CHECK (status IN ('present','absent')),
  PRIMARY KEY (gym,exercise)
);
ALTER TABLE public.stride_v1_gyms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stride_v1_equipment ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.stride_v1_gyms, public.stride_v1_equipment FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.stride_v1_gyms, public.stride_v1_equipment TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stride_v1_gyms, public.stride_v1_equipment TO service_role;
CREATE POLICY stride_v1_gyms_read ON public.stride_v1_gyms FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY stride_v1_equipment_read ON public.stride_v1_equipment FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.stride_v1_gyms g WHERE g.name=gym AND NOT g.archived));
DO $$
BEGIN
 IF EXISTS (SELECT 1 FROM public.stride_v1_gyms) OR EXISTS (SELECT 1 FROM public.stride_v1_equipment) THEN
   RAISE EXCEPTION 'New production catalogue is not empty';
 END IF;
END $$;
COMMIT;
