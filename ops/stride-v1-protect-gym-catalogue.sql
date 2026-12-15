-- Apply only after testing the new local-edit/read-only client and announcing the transition.
-- Existing catalogue data, read grants, Lab, and privileged catalogue administration are untouched.
BEGIN;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.demo_gyms, public.demo_equipment FROM PUBLIC, anon, authenticated;
DO $$
DECLARE
  target regclass;
  role_name text;
BEGIN
  FOREACH target IN ARRAY ARRAY['public.demo_gyms'::regclass,'public.demo_equipment'::regclass] LOOP
    FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
      IF has_table_privilege(role_name, target, 'INSERT,UPDATE,DELETE,TRUNCATE')
        OR has_any_column_privilege(role_name, target, 'INSERT,UPDATE')
        OR NOT has_table_privilege(role_name, target, 'SELECT') THEN
        RAISE EXCEPTION 'Unexpected client permissions for % on %', role_name, target;
      END IF;
    END LOOP;
  END LOOP;
END $$;
COMMIT;
