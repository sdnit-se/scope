SELECT "databaseSchema" AS schema FROM core.workspace \gset
SET search_path = :"schema";
SELECT 'SET session_replication_role = replica;';
WITH signed_in AS (
  SELECT w.id, w."userId" FROM core."userWorkspace" w JOIN "workspaceMember" m ON m."userId" = w."userId"
  WHERE m.id = ANY (string_to_array(:'members', ',')::uuid[])
), target AS (
  SELECT * FROM core."roleTarget"
  WHERE "userWorkspaceId" IN (SELECT id FROM signed_in) OR "apiKeyId" IS NOT NULL
), rows AS (
  SELECT 'core.workspace' AS tab, to_jsonb(t) AS data FROM core.workspace t
  UNION ALL SELECT 'core."signingKey"', to_jsonb(t) - 'privateKey' FROM core."signingKey" t
  UNION ALL SELECT 'core."apiKey"', to_jsonb(t) FROM core."apiKey" t
  UNION ALL SELECT 'core."user"', to_jsonb(t) FROM core."user" t WHERE id IN (SELECT "userId" FROM signed_in)
  UNION ALL SELECT 'core."userWorkspace"', to_jsonb(t) FROM core."userWorkspace" t WHERE id IN (SELECT id FROM signed_in)
  UNION ALL SELECT 'core."userSession"', to_jsonb(t) FROM core."userSession" t WHERE "userWorkspaceId" IN (SELECT id FROM signed_in)
  UNION ALL SELECT '"workspaceMember"', to_jsonb(t) FROM "workspaceMember" t WHERE "userId" IN (SELECT "userId" FROM signed_in)
  UNION ALL SELECT 'core."roleTarget"', to_jsonb(t) FROM target t
  UNION ALL SELECT 'core.role', to_jsonb(t) FROM core.role t WHERE id IN (SELECT "roleId" FROM target)
  UNION ALL SELECT 'core."objectPermission"', to_jsonb(t) FROM core."objectPermission" t WHERE "roleId" IN (SELECT "roleId" FROM target)
  UNION ALL SELECT 'core."fieldPermission"', to_jsonb(t) FROM core."fieldPermission" t WHERE "roleId" IN (SELECT "roleId" FROM target)
  UNION ALL SELECT 'core.application', to_jsonb(t) FROM core.application t
  UNION ALL SELECT '_gadget', to_jsonb(t) FROM _gadget t
  UNION ALL SELECT 'note', to_jsonb(t) FROM note t WHERE title LIKE 'Scope:%'
  UNION ALL SELECT 'task', to_jsonb(t) FROM task t WHERE title LIKE 'Scope:%'
  UNION ALL SELECT '"noteTarget"', to_jsonb(t) FROM "noteTarget" t WHERE "noteId" IN (SELECT id FROM note WHERE title LIKE 'Scope:%')
  UNION ALL SELECT '"taskTarget"', to_jsonb(t) FROM "taskTarget" t WHERE "taskId" IN (SELECT id FROM task WHERE title LIKE 'Scope:%')
  UNION ALL SELECT 'company', to_jsonb(t) FROM company t WHERE name LIKE 'Mål % AB' OR name = 'Borta AB'
  UNION ALL SELECT 'opportunity', to_jsonb(t) FROM opportunity t WHERE name = 'Affär Mål'
  UNION ALL SELECT 'core."objectMetadata"', to_jsonb(t) FROM core."objectMetadata" t
  UNION ALL SELECT 'core."fieldMetadata"', to_jsonb(t) FROM core."fieldMetadata" t
    WHERE id IN (SELECT "fieldMetadataId" FROM core."fieldPermission" WHERE "roleId" IN (SELECT "roleId" FROM target))
      OR "disabledFieldPermissionActions" ?| ARRAY['canReadFieldValue', 'canUpdateFieldValue']
      OR "objectMetadataId" IN (SELECT id FROM core."objectMetadata"
        WHERE "nameSingular" IN ('person', 'company', 'opportunity', 'workspaceMember', 'gadget', 'task', 'dashboard', 'note', 'noteTarget', 'taskTarget'))
      OR id IN (SELECT "relationTargetFieldMetadataId" FROM core."fieldMetadata" WHERE "disabledFieldPermissionActions" ? 'canReadFieldValue')
)
SELECT format('INSERT INTO %1$s (%2$s) SELECT %2$s FROM jsonb_populate_record(NULL::%1$s, %3$L);', tab, columns, data)
FROM rows, LATERAL (
  SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum) AS columns FROM pg_attribute
  WHERE attrelid = tab::regclass AND attnum > 0 AND NOT attisdropped AND attgenerated = ''
) c;
