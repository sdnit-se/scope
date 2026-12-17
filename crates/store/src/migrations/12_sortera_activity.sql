CREATE TABLE IF NOT EXISTS scope.sortera_activity (
  member uuid REFERENCES scope.sortera ON DELETE CASCADE,
  id bigint GENERATED ALWAYS AS IDENTITY,
  message_id text NOT NULL,
  sorted_at timestamptz NOT NULL DEFAULT now(),
  detail text NOT NULL,
  undone boolean,
  PRIMARY KEY (member, id)
);

ALTER TABLE scope.sortera_activity ADD COLUMN IF NOT EXISTS pending_since text;

CREATE UNIQUE INDEX IF NOT EXISTS sortera_pending_change
  ON scope.sortera_activity (member, message_id) WHERE pending_since IS NOT NULL;

ALTER TABLE scope.sortera_label ADD COLUMN IF NOT EXISTS undoable boolean NOT NULL DEFAULT true;

ALTER TABLE scope.sortera_activity OWNER TO scope_owner;

DO $$ BEGIN
  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON scope.sortera_activity TO %s',
    (SELECT relowner::regrole FROM pg_class WHERE oid = 'person'::regclass));
END $$;
