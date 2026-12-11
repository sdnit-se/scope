DO $$ BEGIN
  EXECUTE format('GRANT USAGE ON SCHEMA scope TO %1$s; GRANT SELECT, UPDATE ON scope.event TO %1$s; GRANT SELECT (id, actor_member) ON scope.history TO %1$s',
    (SELECT relowner::regrole FROM pg_class WHERE oid = 'person'::regclass));
END $$;
NOTIFY scope_event;
