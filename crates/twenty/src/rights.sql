WITH role AS (
  SELECT r.id, r."canReadAllObjectRecords", r."canUpdateAllObjectRecords" FROM core."roleTarget" t JOIN core.role r ON r.id = t."roleId"
  WHERE t."workspaceId" = $1 AND (t."userWorkspaceId" = $2 OR t."apiKeyId" = $3)
), row_rules AS (
  SELECT "roleId", "objectMetadataId" FROM core."rowLevelPermissionPredicate"
  WHERE "workspaceId" = $1 AND "deletedAt" IS NULL
  UNION ALL
  SELECT "roleId", "objectMetadataId" FROM core."rowLevelPermissionPredicateGroup"
  WHERE "workspaceId" = $1 AND "deletedAt" IS NULL
), unreadable AS (
  SELECT f."objectMetadataId", f.id, f.name FROM core."fieldMetadata" f
  WHERE f."workspaceId" = $1 AND (
    f."disabledFieldPermissionActions" ? 'canReadFieldValue'
    OR f.id IN (
      SELECT "fieldMetadataId" FROM core."fieldPermission"
      WHERE "roleId" IN (SELECT id FROM role) AND "canReadFieldValue" = false
    )
    OR f."morphId" IN (
      SELECT h."morphId" FROM core."fieldMetadata" h JOIN core."fieldPermission" p ON p."fieldMetadataId" = h.id
      WHERE p."roleId" IN (SELECT id FROM role) AND p."canReadFieldValue" = false AND h."universalIdentifier" = h."morphId"
    )
    OR f.id IN (
      SELECT "relationTargetFieldMetadataId" FROM core."fieldMetadata"
      WHERE "workspaceId" = $1 AND type IN ('RELATION', 'MORPH_RELATION')
        AND "disabledFieldPermissionActions" ? 'canReadFieldValue'
    )
  )
), unwritable AS (
  SELECT f."objectMetadataId", f.name FROM core."fieldMetadata" f
  WHERE f."workspaceId" = $1 AND (
    f."disabledFieldPermissionActions" ? 'canUpdateFieldValue'
    OR f.id IN (
      SELECT "fieldMetadataId" FROM core."fieldPermission"
      WHERE "roleId" IN (SELECT id FROM role) AND "canUpdateFieldValue" = false
    )
  )
)
SELECT o."nameSingular"::text AS object,
  EXISTS (SELECT FROM row_rules WHERE "roleId" = role.id AND "objectMetadataId" = o.id) AS restricted,
  coalesce(p."canReadObjectRecords", o."isSystem" OR role."canReadAllObjectRecords")
    AND NOT coalesce(o."disabledObjectPermissionActions" ? 'canReadObjectRecords', false) AS reads,
  array(
    SELECT u.name::text FROM unreadable u
    WHERE u."objectMetadataId" = o.id AND u.id IS DISTINCT FROM o."labelIdentifierFieldMetadataId"
  ) AS unreadable,
  coalesce(p."canUpdateObjectRecords", o."isSystem" OR role."canUpdateAllObjectRecords")
    AND NOT coalesce(o."disabledObjectPermissionActions" ? 'canUpdateObjectRecords', false) AS updates,
  array(SELECT u.name::text FROM unwritable u WHERE u."objectMetadataId" = o.id) AS unwritable
FROM role
JOIN core."objectMetadata" o ON o."workspaceId" = $1 AND (cardinality($4::text[]) = 0 OR o."nameSingular" = ANY ($4))
LEFT JOIN core."objectPermission" p ON p."roleId" = role.id AND p."objectMetadataId" = o.id
