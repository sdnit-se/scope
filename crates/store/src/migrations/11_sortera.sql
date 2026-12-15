CREATE TABLE IF NOT EXISTS scope.sortera (
  member uuid PRIMARY KEY REFERENCES core."userWorkspace" (id) ON DELETE CASCADE,
  connection text NOT NULL
);

CREATE TABLE IF NOT EXISTS scope.sortera_label (
  member uuid REFERENCES scope.sortera ON DELETE CASCADE,
  message_id text NOT NULL,
  label_id text NOT NULL,
  history_id text NOT NULL,
  PRIMARY KEY (member, message_id)
);

ALTER TABLE scope.sortera OWNER TO scope_owner;
ALTER TABLE scope.sortera_label OWNER TO scope_owner;

DO $$ BEGIN
  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON scope.sortera, scope.sortera_label TO %s',
    (SELECT relowner::regrole FROM pg_class WHERE oid = 'person'::regclass));
END $$;
