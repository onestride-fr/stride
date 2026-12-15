BEGIN;
CREATE SCHEMA IF NOT EXISTS stride_catalogue_private;
REVOKE ALL ON SCHEMA stride_catalogue_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA stride_catalogue_private TO anon, authenticated;
CREATE TABLE IF NOT EXISTS stride_catalogue_private.contributors (
 id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
 code_hash bytea NOT NULL UNIQUE,
 revoked boolean NOT NULL DEFAULT false,
 expires_at timestamptz NOT NULL DEFAULT now()+interval '1 year'
);
ALTER TABLE stride_catalogue_private.contributors ADD COLUMN IF NOT EXISTS enrolled_at timestamptz;
CREATE INDEX IF NOT EXISTS stride_catalogue_enrol_time ON stride_catalogue_private.contributors (enrolled_at);
CREATE TABLE IF NOT EXISTS stride_catalogue_private.activity (
 reporter uuid NOT NULL REFERENCES stride_catalogue_private.contributors(id),
 gym text NOT NULL REFERENCES public.stride_v1_gyms(name) ON DELETE CASCADE,
 equipment text NOT NULL,
 action text NOT NULL CHECK(action IN ('gym','present','absent')),
 at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(reporter,gym,equipment,action)
);
ALTER TABLE stride_catalogue_private.activity ADD COLUMN IF NOT EXISTS verified_again_at timestamptz;
ALTER TABLE stride_catalogue_private.activity ADD COLUMN IF NOT EXISTS workout_token text;
ALTER TABLE stride_catalogue_private.contributors ENABLE ROW LEVEL SECURITY;
ALTER TABLE stride_catalogue_private.activity ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS stride_catalogue_activity_equipment ON stride_catalogue_private.activity(gym,equipment,action);
CREATE TABLE IF NOT EXISTS stride_catalogue_private.equipment (key text PRIMARY KEY);
ALTER TABLE stride_catalogue_private.equipment ENABLE ROW LEVEL SECURITY;
INSERT INTO stride_catalogue_private.equipment(key) VALUES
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
CREATE OR REPLACE FUNCTION stride_catalogue_private.canonical(p_name text)
RETURNS text LANGUAGE sql IMMUTABLE STRICT SET search_path=''
AS $$ SELECT pg_catalog.regexp_replace(pg_catalog.lower(normalize(p_name,NFD)),'[^a-z0-9]','','g') $$;

CREATE UNIQUE INDEX IF NOT EXISTS stride_v1_gyms_no_duplicate ON public.stride_v1_gyms(stride_catalogue_private.canonical(name));

CREATE OR REPLACE FUNCTION stride_catalogue_private.catalogue_change(p_code text,p_action text,p_gym text,p_equipment text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
 v_uid uuid;
 v_gym text;
 v_key text;
 v_equipment text:=coalesce(p_equipment,'');
 v_workout text:=CASE WHEN p_action ~ '^absent:[a-f0-9]{32}$' THEN pg_catalog.split_part(p_action,':',2) END;
 v_action text:=CASE WHEN v_workout IS NOT NULL THEN 'absent' ELSE p_action END;
BEGIN
 IF p_code IS NULL OR p_code !~ '^[a-f0-9]{48}$' THEN RAISE EXCEPTION 'Invalid installation' USING ERRCODE='42501'; END IF;
 SELECT id INTO v_uid FROM stride_catalogue_private.contributors
 WHERE code_hash=pg_catalog.sha256(pg_catalog.convert_to(p_code,'UTF8')) AND NOT revoked AND expires_at>now();
 IF p_action='enrol' THEN
  IF v_uid IS NOT NULL THEN RETURN 'ok'; END IF;
  -- The browser keeps an opaque installation credential, never shown to the user.
  -- Bound public registration across installs as well as writes per install.
  PERFORM pg_catalog.pg_advisory_xact_lock(92413,202);
  IF (SELECT count(*) FROM stride_catalogue_private.contributors WHERE enrolled_at>now()-interval '1 hour')>=60
  OR (SELECT count(*) FROM stride_catalogue_private.contributors WHERE enrolled_at>now()-interval '1 day')>=240
  THEN RAISE EXCEPTION 'Registration rate limit' USING ERRCODE='P0001'; END IF;
  INSERT INTO stride_catalogue_private.contributors(code_hash,enrolled_at)
  VALUES(pg_catalog.sha256(pg_catalog.convert_to(p_code,'UTF8')),now()) ON CONFLICT DO NOTHING;
  IF NOT EXISTS(SELECT 1 FROM stride_catalogue_private.contributors
     WHERE code_hash=pg_catalog.sha256(pg_catalog.convert_to(p_code,'UTF8')) AND NOT revoked AND expires_at>now())
  THEN RAISE EXCEPTION 'Inactive installation' USING ERRCODE='42501'; END IF;
  RETURN 'ok';
 END IF;
 IF v_uid IS NULL THEN RAISE EXCEPTION 'Inactive installation' USING ERRCODE='42501'; END IF;
 IF v_action IS NULL OR v_action NOT IN ('gym','present','absent') OR p_gym IS NULL OR pg_catalog.length(p_gym)>150
 THEN RAISE EXCEPTION 'Invalid gym or action' USING ERRCODE='22023'; END IF;
 IF v_action='gym' AND (pg_catalog.length(p_gym)>100 OR p_gym !~ '^[[:alpha:][:digit:] .&’/-]{2,60} — [[:alpha:][:digit:] .&’/-]{2,60}( — [[:alpha:][:digit:] .&’/-]{1,60})?$'
 OR pg_catalog.split_part(p_gym,' — ',1) !~ '[[:alpha:]]' OR pg_catalog.split_part(p_gym,' — ',2) !~ '[[:alpha:]]'
 OR stride_catalogue_private.canonical(pg_catalog.split_part(p_gym,' — ',1))='maison')
 THEN RAISE EXCEPTION 'Invalid gym or action' USING ERRCODE='22023'; END IF;
 v_key:=stride_catalogue_private.canonical(p_gym);
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text,14));
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_key,15));
 SELECT name INTO v_gym FROM public.stride_v1_gyms WHERE stride_catalogue_private.canonical(name)=v_key AND NOT archived;
 IF p_action='gym' THEN
  IF v_gym IS NOT NULL THEN RETURN v_gym; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(92413,203);
  IF (SELECT count(*) FROM stride_catalogue_private.activity WHERE reporter=v_uid AND action='gym' AND at>now()-interval '1 day')>=5
  OR (SELECT count(*) FROM stride_catalogue_private.activity WHERE action='gym' AND at>now()-interval '1 hour')>=30
  THEN RAISE EXCEPTION 'Daily creation limit' USING ERRCODE='P0001'; END IF;
  INSERT INTO public.stride_v1_gyms(name,display_name) VALUES (p_gym,p_gym);
  INSERT INTO stride_catalogue_private.activity(reporter,gym,equipment,action) VALUES(v_uid,p_gym,'','gym');
  RETURN p_gym;
 END IF;
 IF v_gym IS NULL OR NOT EXISTS(SELECT 1 FROM stride_catalogue_private.equipment WHERE key=v_equipment) THEN
  RAISE EXCEPTION 'Unknown gym or equipment' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM stride_catalogue_private.activity WHERE reporter=v_uid AND gym=v_gym AND equipment=v_equipment AND action=v_action)
  AND ((SELECT count(*) FROM stride_catalogue_private.activity WHERE reporter=v_uid AND action<>'gym' AND at>now()-interval '1 day')>=40
 OR (SELECT count(*) FROM stride_catalogue_private.activity WHERE action<>'gym' AND at>now()-interval '1 hour')>=300)
 THEN RAISE EXCEPTION 'Daily report limit' USING ERRCODE='P0001'; END IF;
 IF p_action='present' THEN
  IF EXISTS(SELECT 1 FROM public.stride_v1_equipment WHERE gym=v_gym AND exercise=v_equipment AND status='absent')
  THEN RETURN 'absent'; END IF;
  DELETE FROM stride_catalogue_private.activity WHERE reporter=v_uid AND gym=v_gym AND equipment=v_equipment AND action='absent';
  INSERT INTO stride_catalogue_private.activity(reporter,gym,equipment,action) VALUES(v_uid,v_gym,v_equipment,p_action) ON CONFLICT DO NOTHING;
  INSERT INTO public.stride_v1_equipment(gym,exercise,status) VALUES(v_gym,v_equipment,'present') ON CONFLICT DO NOTHING;
  RETURN 'present';
 END IF;
 -- An explicit report from a later workout can count a second time.
 -- Resending in the same workout never counts twice.
 IF v_workout IS NOT NULL THEN
  UPDATE stride_catalogue_private.activity SET verified_again_at=now()
   WHERE reporter=v_uid AND gym=v_gym AND equipment=v_equipment AND action='absent'
    AND at>now()-interval '90 days' AND verified_again_at IS NULL
    AND workout_token IS DISTINCT FROM v_workout;
 END IF;
 INSERT INTO stride_catalogue_private.activity(reporter,gym,equipment,action,workout_token) VALUES(v_uid,v_gym,v_equipment,'absent',v_workout)
  ON CONFLICT(reporter,gym,equipment,action) DO UPDATE SET at=now(),verified_again_at=NULL,workout_token=excluded.workout_token
  WHERE stride_catalogue_private.activity.at<=now()-interval '90 days';
 IF (SELECT coalesce(sum(CASE WHEN r.verified_again_at IS NULL THEN 1 ELSE 2 END),0) FROM stride_catalogue_private.activity r JOIN stride_catalogue_private.contributors c ON c.id=r.reporter WHERE r.gym=v_gym AND r.equipment=v_equipment AND r.action='absent' AND NOT c.revoked AND r.at>now()-interval '90 days')>=2 THEN
  INSERT INTO public.stride_v1_equipment(gym,exercise,status) VALUES(v_gym,v_equipment,'absent')
   ON CONFLICT(gym,exercise) DO UPDATE SET status='absent';
  RETURN 'absent';
 END IF;
 RETURN 'review';
END $$;

CREATE OR REPLACE FUNCTION stride_catalogue_private.catalogue_reviews()
RETURNS TABLE(gym text,equipment_key text,status text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT r.gym,r.equipment,'review'::text
 FROM stride_catalogue_private.activity r
 JOIN stride_catalogue_private.contributors c ON c.id=r.reporter
 JOIN public.stride_v1_gyms g ON g.name=r.gym AND NOT g.archived
 WHERE r.action='absent' AND NOT c.revoked AND r.at>now()-interval '90 days'
 AND NOT EXISTS(SELECT 1 FROM public.stride_v1_equipment e WHERE e.gym=r.gym AND e.exercise=r.equipment AND e.status='absent')
 GROUP BY r.gym,r.equipment
$$;

CREATE OR REPLACE FUNCTION public.stride_v1_catalogue_change(p_code text,p_action text,p_gym text DEFAULT NULL,p_equipment text DEFAULT NULL)
RETURNS text LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT stride_catalogue_private.catalogue_change(p_code,p_action,p_gym,p_equipment)
$$;
CREATE OR REPLACE FUNCTION public.stride_v1_catalogue_reviews()
RETURNS TABLE(gym text,equipment_key text,status text)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT * FROM stride_catalogue_private.catalogue_reviews()
$$;
REVOKE ALL ON ALL TABLES IN SCHEMA stride_catalogue_private FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA stride_catalogue_private FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.stride_v1_catalogue_change(text,text,text,text),public.stride_v1_catalogue_reviews() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION stride_catalogue_private.catalogue_change(text,text,text,text),stride_catalogue_private.catalogue_reviews(),public.stride_v1_catalogue_change(text,text,text,text),public.stride_v1_catalogue_reviews() TO anon, authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
