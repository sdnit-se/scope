GRANT SELECT ("workspaceId", "roleId", "objectMetadataId", "deletedAt")
  ON core."rowLevelPermissionPredicate", core."rowLevelPermissionPredicateGroup" TO scope_server;
