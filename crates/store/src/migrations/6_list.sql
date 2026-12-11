DO $$ BEGIN
  EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA %I TO scope_server', current_schema());
  EXECUTE format('ALTER DEFAULT PRIVILEGES FOR ROLE %s IN SCHEMA %I GRANT SELECT ON TABLES TO scope_server',
    (SELECT relowner::regrole FROM pg_class WHERE oid = 'person'::regclass), current_schema());
END $$;
GRANT SELECT (id, "universalIdentifier") ON core.application TO scope_server;
GRANT SELECT ("labelSingular", "applicationId", "isActive", overrides) ON core."objectMetadata" TO scope_server;
GRANT SELECT (label, type, options, settings, "isActive", "relationTargetObjectMetadataId", "createdAt", overrides) ON core."fieldMetadata" TO scope_server;
