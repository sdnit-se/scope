SELECT o."nameSingular"::text AS object,
  coalesce(p."canReadObjectRecords", o."isSystem" OR r."canReadAllObjectRecords") AS reads,
  array(
    SELECT f.name::text FROM core."fieldPermission" fp JOIN core."fieldMetadata" f ON f.id = fp."fieldMetadataId"
    WHERE fp."roleId" = r.id AND fp."objectMetadataId" = o.id AND fp."canReadFieldValue" = false
      AND fp."fieldMetadataId" IS DISTINCT FROM o."labelIdentifierFieldMetadataId"
  ) AS unreadable
FROM core."roleTarget" t
JOIN core.role r ON r.id = t."roleId"
JOIN core."objectMetadata" o ON o."workspaceId" = t."workspaceId" AND o."nameSingular" = ANY ($4)
LEFT JOIN core."objectPermission" p ON p."roleId" = r.id AND p."objectMetadataId" = o.id
WHERE t."workspaceId" = $1 AND (t."userWorkspaceId" = $2 OR t."apiKeyId" = $3)
