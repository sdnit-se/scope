DO $$ BEGIN CREATE ROLE scope_owner NOLOGIN; EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL; END $$;
DO $$ BEGIN CREATE ROLE scope_server LOGIN; EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL; END $$;

CREATE SCHEMA IF NOT EXISTS scope AUTHORIZATION scope_owner;

CREATE TABLE IF NOT EXISTS scope.history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT clock_timestamp(),
  txid xid8 NOT NULL DEFAULT pg_current_xact_id(),
  object text NOT NULL,
  record_id uuid NOT NULL,
  action text NOT NULL CHECK (action IN ('created', 'updated', 'deleted', 'restored', 'destroyed')),
  via text NOT NULL CHECK (via IN ('scope', 'twenty', 'database')),
  actor_source text,
  actor_member uuid,
  actor_name text,
  actor_context jsonb,
  request uuid,
  before jsonb,
  after jsonb
);
CREATE INDEX IF NOT EXISTS history_record ON scope.history (object, record_id, id);

CREATE TABLE IF NOT EXISTS scope.event (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  txid xid8 NOT NULL DEFAULT pg_current_xact_id(),
  history_id bigint NOT NULL REFERENCES scope.history,
  object text NOT NULL,
  record_id uuid NOT NULL,
  action text NOT NULL,
  old_row jsonb,
  new_row jsonb,
  bridged_at timestamptz,
  CHECK (bridged_at IS NULL OR (old_row IS NULL AND new_row IS NULL))
);
CREATE INDEX IF NOT EXISTS event_record ON scope.event (object, record_id);
CREATE INDEX IF NOT EXISTS event_unbridged ON scope.event (id) WHERE old_row IS NOT NULL OR new_row IS NOT NULL;

ALTER TABLE scope.history OWNER TO scope_owner;
ALTER TABLE scope.event OWNER TO scope_owner;

CREATE OR REPLACE FUNCTION scope.capture() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  noise constant text[] := ARRAY['searchVector', 'updatedAt', 'position', 'updatedBySource', 'updatedByWorkspaceMemberId', 'updatedByName', 'updatedByContext'];
  o jsonb := CASE WHEN tg_op <> 'INSERT' THEN to_jsonb(old) END;
  n jsonb := CASE WHEN tg_op <> 'DELETE' THEN to_jsonb(new) END;
  rid uuid := (coalesce(n, o) ->> 'id')::uuid;
  ours boolean := coalesce(current_setting('scope.actor', true), '') <> '';
  actor text := CASE WHEN tg_op = 'INSERT' THEN 'createdBy' ELSE 'updatedBy' END;
  b jsonb; a jsonb; act text; via text; hid bigint;
BEGIN
  IF session_user = 'scope_server' AND NOT ours THEN
    RAISE EXCEPTION 'scope: a write to % names no actor', tg_table_name;
  END IF;
  IF ours AND tg_op = 'UPDATE' AND o -> 'updatedAt' IS NOT DISTINCT FROM n -> 'updatedAt' THEN
    RAISE EXCEPTION 'scope: a write to % must stamp updatedAt and updatedBy', tg_table_name;
  END IF;
  IF tg_op = 'UPDATE' THEN
    SELECT jsonb_object_agg(k, o -> k), jsonb_object_agg(k, n -> k) INTO b, a
    FROM jsonb_object_keys(n) k WHERE k <> ALL (noise) AND o -> k IS DISTINCT FROM n -> k;
    IF b IS NULL THEN RETURN NULL; END IF;
    act := CASE WHEN o ->> 'deletedAt' IS NULL AND n ->> 'deletedAt' IS NOT NULL THEN 'deleted'
                WHEN o ->> 'deletedAt' IS NOT NULL AND n ->> 'deletedAt' IS NULL THEN 'restored' ELSE 'updated' END;
  ELSIF tg_op = 'INSERT' THEN a := n - noise; act := 'created';
  ELSE
    act := 'destroyed';
    DELETE FROM scope.event WHERE object = tg_table_name AND record_id = rid;
    DELETE FROM scope.history WHERE object = tg_table_name AND record_id = rid;
  END IF;
  via := CASE WHEN ours THEN 'scope'
              WHEN tg_op = 'DELETE' OR (tg_op = 'UPDATE' AND o -> 'updatedAt' IS NOT DISTINCT FROM n -> 'updatedAt') THEN 'database'
              ELSE 'twenty' END;
  IF via = 'database' THEN actor := NULL; END IF;
  INSERT INTO scope.history (object, record_id, action, via, actor_source, actor_member, actor_name, actor_context, request, before, after)
  VALUES (tg_table_name, rid, act, via, n ->> (actor || 'Source'), (n ->> (actor || 'WorkspaceMemberId'))::uuid,
    n ->> (actor || 'Name'), n -> (actor || 'Context'), nullif(current_setting('scope.request', true), '')::uuid, b, a)
  RETURNING id INTO hid;
  INSERT INTO scope.event (history_id, object, record_id, action, old_row, new_row)
  VALUES (hid, tg_table_name, rid, act, CASE WHEN via <> 'twenty' AND tg_op = 'UPDATE' THEN o END, CASE WHEN via <> 'twenty' THEN n END);
  PERFORM pg_notify('scope_event', '');
  RETURN NULL;
END $$;
ALTER FUNCTION scope.capture() OWNER TO scope_owner;

CREATE OR REPLACE TRIGGER scope_capture AFTER INSERT OR UPDATE OR DELETE ON person FOR EACH ROW EXECUTE FUNCTION scope.capture();

DO $$ BEGIN
  EXECUTE format('GRANT USAGE ON SCHEMA scope TO %s', (SELECT relowner::regrole FROM pg_class WHERE oid = 'person'::regclass));
  EXECUTE format('GRANT USAGE ON SCHEMA %I TO scope_server', current_schema());
END $$;
GRANT USAGE ON SCHEMA core, scope TO scope_server;
GRANT SELECT ON scope.history, scope.event TO scope_server;
GRANT SELECT (id, "nameFirstName", "nameLastName", "emailsPrimaryEmail", "jobTitle", "companyId", "deletedAt") ON person TO scope_server;
GRANT UPDATE ("nameFirstName", "nameLastName", "jobTitle", "emailsPrimaryEmail", "emailsAdditionalEmails",
  "phonesPrimaryPhoneNumber", "phonesPrimaryPhoneCountryCode", "phonesPrimaryPhoneCallingCode", "phonesAdditionalPhones",
  "updatedAt", "updatedBySource", "updatedByWorkspaceMemberId", "updatedByName", "updatedByContext") ON person TO scope_server;
GRANT SELECT (id, name, "deletedAt") ON company TO scope_server;
GRANT SELECT (id, "userId", "deletedAt") ON "workspaceMember" TO scope_server;
GRANT SELECT (id, "databaseSchema") ON core.workspace TO scope_server;
GRANT SELECT (id, "publicKey", "revokedAt") ON core."signingKey" TO scope_server;
GRANT SELECT (id, "workspaceId", "expiresAt", "revokedAt") ON core."apiKey" TO scope_server;
GRANT SELECT (id, "deletedAt") ON core."user" TO scope_server;
GRANT SELECT (id, "userId", "workspaceId", "deletedAt") ON core."userWorkspace" TO scope_server;
GRANT SELECT ("workspaceId", "roleId", "userWorkspaceId", "apiKeyId") ON core."roleTarget" TO scope_server;
GRANT SELECT (id, "canReadAllObjectRecords") ON core.role TO scope_server;
GRANT SELECT ("roleId", "objectMetadataId", "canReadObjectRecords") ON core."objectPermission" TO scope_server;
GRANT SELECT ("roleId", "fieldMetadataId", "canReadFieldValue") ON core."fieldPermission" TO scope_server;
GRANT SELECT (id, "workspaceId", "nameSingular", "isSystem", "labelIdentifierFieldMetadataId", "disabledObjectPermissionActions") ON core."objectMetadata" TO scope_server;
GRANT SELECT (id, "workspaceId", "objectMetadataId", name, type, "relationTargetFieldMetadataId", "disabledFieldPermissionActions") ON core."fieldMetadata" TO scope_server;
