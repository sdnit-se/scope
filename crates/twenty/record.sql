SELECT "databaseSchema" AS schema FROM core.workspace \gset
SET search_path = :"schema";
SELECT relowner::regrole AS twenty FROM pg_class WHERE oid = 'person'::regclass \gset
CREATE SCHEMA snapshot;
GRANT USAGE ON SCHEMA snapshot TO :"twenty";
CREATE TABLE snapshot.write (seq bigint GENERATED ALWAYS AS IDENTITY, old_row jsonb, new_row jsonb);
CREATE FUNCTION snapshot.record() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  INSERT INTO snapshot.write (old_row, new_row)
  VALUES (CASE WHEN tg_op <> 'INSERT' THEN to_jsonb(old) END, CASE WHEN tg_op <> 'DELETE' THEN to_jsonb(new) END);
  RETURN NULL;
END $$;
CREATE TRIGGER snapshot_record AFTER INSERT OR UPDATE OR DELETE ON person FOR EACH ROW EXECUTE FUNCTION snapshot.record();
