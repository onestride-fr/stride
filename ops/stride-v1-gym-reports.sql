-- Staged migration. Run with candidate on test database first.
BEGIN;
CREATE TABLE IF NOT EXISTS public.stride_reportable_equipment (equipment_key text PRIMARY KEY);
CREATE TABLE IF NOT EXISTS public.stride_equipment_absence_reports (
 gym text NOT NULL,
 equipment_key text NOT NULL REFERENCES public.stride_reportable_equipment(equipment_key),
 reporter uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 reported_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (gym,equipment_key,reporter)
);
CREATE INDEX IF NOT EXISTS stride_absence_reporter_time ON public.stride_equipment_absence_reports(reporter,reported_at);
ALTER TABLE public.stride_reportable_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stride_equipment_absence_reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.stride_reportable_equipment,public.stride_equipment_absence_reports FROM PUBLIC,anon,authenticated;
INSERT INTO public.stride_reportable_equipment(equipment_key) VALUES
 ('abduct'),
 ('adduct'),
 ('assistdip'),
 ('assistpull'),
 ('backext'),
 ('barbench'),
 ('belt'),
 ('bike'),
 ('bird'),
 ('cablebarcurl'),
 ('cablebartri'),
 ('cablecrunch'),
 ('cablecurl'),
 ('cableezcurl'),
 ('cablefly'),
 ('cableflyhigh'),
 ('cableflylow'),
 ('cablekick'),
 ('cablelat'),
 ('cablelatbar'),
 ('cableone'),
 ('cablepress'),
 ('calf'),
 ('cardio'),
 ('crunch'),
 ('curl'),
 ('dblateral'),
 ('dbpress'),
 ('dbrow'),
 ('dbshoulder'),
 ('dead'),
 ('decline'),
 ('eq_airbike'),
 ('eq_anklestrap'),
 ('eq_barbell'),
 ('eq_battle'),
 ('eq_bench'),
 ('eq_box'),
 ('eq_doublepulley'),
 ('eq_dumbbells'),
 ('eq_elliptical'),
 ('eq_ezbar'),
 ('eq_handle'),
 ('eq_highpulley'),
 ('eq_kettlebell'),
 ('eq_latbar'),
 ('eq_lowpulley'),
 ('eq_mat'),
 ('eq_rack'),
 ('eq_rope'),
 ('eq_rower'),
 ('eq_sandbag'),
 ('eq_singlepulley'),
 ('eq_skierg'),
 ('eq_sled'),
 ('eq_stairs'),
 ('eq_straightbar'),
 ('eq_treadmill'),
 ('eq_trx'),
 ('eq_wallball'),
 ('ergair'),
 ('ergellip'),
 ('ergrow'),
 ('ergski'),
 ('ergstairs'),
 ('facepull'),
 ('glutebridge'),
 ('hack'),
 ('ham'),
 ('hammercurl'),
 ('highrow'),
 ('hip'),
 ('incline'),
 ('kbdead'),
 ('kbgoblet'),
 ('kick'),
 ('lat'),
 ('lateral'),
 ('leg'),
 ('legext'),
 ('lowrow'),
 ('lyingham'),
 ('mobilityAnkle'),
 ('mobilityHip'),
 ('mobilityShoulder'),
 ('overheadtri'),
 ('pal'),
 ('pec'),
 ('plank'),
 ('preacher'),
 ('press'),
 ('pullover'),
 ('rear'),
 ('ropewaves'),
 ('row'),
 ('sandbaglift'),
 ('seatedcalf'),
 ('shoulder'),
 ('sledpush'),
 ('standingham'),
 ('stepup'),
 ('straightpull'),
 ('strideAgility'),
 ('strideBalance'),
 ('strideBox'),
 ('strideCircuit'),
 ('strideCool'),
 ('strideCoord'),
 ('strideCorePlay'),
 ('strideDance'),
 ('strideHinge'),
 ('strideMarch'),
 ('strideRope'),
 ('strideSquat'),
 ('strideWallPush'),
 ('strideWarm'),
 ('tri'),
 ('triext'),
 ('trxpress'),
 ('trxrow'),
 ('walkmill'),
 ('wallpress') ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION public.stride_absence_catalogue()
RETURNS TABLE(gym text,equipment_key text,status text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $$
 SELECT r.gym,r.equipment_key,CASE WHEN count(*) >= 2 THEN 'absent' ELSE 'review' END
 FROM public.stride_equipment_absence_reports r
 WHERE EXISTS(SELECT 1 FROM public.demo_gyms g WHERE g.name=r.gym AND NOT COALESCE(g.archived,false))
 GROUP BY r.gym,r.equipment_key
 ORDER BY r.gym,r.equipment_key
$$;
CREATE OR REPLACE FUNCTION public.stride_report_equipment_absent(p_gym text,p_equipment text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE
 v_uid uuid := auth.uid();
 v_count integer;
BEGIN
 IF v_uid IS NULL OR NOT EXISTS(
  SELECT 1 FROM auth.users u WHERE u.id=v_uid AND u.email_confirmed_at IS NOT NULL AND COALESCE(u.is_anonymous,false)=false
 ) THEN
  RAISE EXCEPTION 'Verified account required' USING ERRCODE='42501';
 END IF;
 IF length(p_gym)>150 OR NOT EXISTS(SELECT 1 FROM public.demo_gyms g WHERE g.name=p_gym AND NOT COALESCE(g.archived,false))
 OR NOT EXISTS(SELECT 1 FROM public.stride_reportable_equipment e WHERE e.equipment_key=p_equipment)
 THEN RAISE EXCEPTION 'Unknown gym or equipment' USING ERRCODE='22023'; END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text,0));
 IF NOT EXISTS(SELECT 1 FROM public.stride_equipment_absence_reports r WHERE r.gym=p_gym AND r.equipment_key=p_equipment AND r.reporter=v_uid)
 AND (SELECT count(*) FROM public.stride_equipment_absence_reports r WHERE r.reporter=v_uid AND r.reported_at>now()-interval '1 day')>=12
 THEN RAISE EXCEPTION 'Daily report limit' USING ERRCODE='P0001'; END IF;
 INSERT INTO public.stride_equipment_absence_reports(gym,equipment_key,reporter)
 VALUES (p_gym,p_equipment,v_uid) ON CONFLICT DO NOTHING;
 SELECT count(*) INTO v_count FROM public.stride_equipment_absence_reports r WHERE r.gym=p_gym AND r.equipment_key=p_equipment;
 RETURN CASE WHEN v_count>=2 THEN 'absent' ELSE 'review' END;
END $$;
REVOKE ALL ON FUNCTION public.stride_absence_catalogue() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.stride_report_equipment_absent(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.stride_absence_catalogue() TO anon,authenticated;
GRANT EXECUTE ON FUNCTION public.stride_report_equipment_absent(text,text) TO authenticated;
COMMIT;
