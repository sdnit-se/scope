CREATE TYPE core."applicationVariable_scope_enum" AS ENUM (
    'WORKSPACE',
    'USER'
);
CREATE TYPE core."calendarChannel_contactautocreationpolicy_enum" AS ENUM (
    'AS_PARTICIPANT_AND_ORGANIZER',
    'AS_PARTICIPANT',
    'AS_ORGANIZER',
    'NONE'
);
CREATE TYPE core."calendarChannel_syncstage_enum" AS ENUM (
    'PENDING_CONFIGURATION',
    'CALENDAR_EVENT_LIST_FETCH_PENDING',
    'CALENDAR_EVENT_LIST_FETCH_SCHEDULED',
    'CALENDAR_EVENT_LIST_FETCH_ONGOING',
    'CALENDAR_EVENTS_IMPORT_PENDING',
    'CALENDAR_EVENTS_IMPORT_SCHEDULED',
    'CALENDAR_EVENTS_IMPORT_ONGOING',
    'FAILED'
);
CREATE TYPE core."calendarChannel_syncstatus_enum" AS ENUM (
    'NOT_SYNCED',
    'ONGOING',
    'ACTIVE',
    'FAILED_INSUFFICIENT_PERMISSIONS',
    'FAILED_UNKNOWN'
);
CREATE TYPE core."calendarChannel_visibility_enum" AS ENUM (
    'METADATA',
    'SHARE_EVERYTHING'
);
CREATE TYPE core."calendarChannel_webhooksubscriptionstatus_enum" AS ENUM (
    'PENDING',
    'ACTIVE',
    'FAILED',
    'EXPIRED'
);
CREATE TYPE core."commandMenuItem_availabilitytype_enum" AS ENUM (
    'GLOBAL',
    'GLOBAL_OBJECT_CONTEXT',
    'RECORD_SELECTION',
    'FALLBACK'
);
CREATE TYPE core."connectionProvider_scope_enum" AS ENUM (
    'WORKSPACE',
    'USER'
);
CREATE TYPE core."dataSource_type_enum" AS ENUM (
    'postgres'
);
CREATE TYPE core."dpaAgreement_type_enum" AS ENUM (
    'CLICK_THROUGH',
    'SIGNED'
);
CREATE TYPE core."emailingDomain_status_enum" AS ENUM (
    'PENDING',
    'VERIFIED',
    'FAILED',
    'TEMPORARY_FAILURE'
);
CREATE TYPE core."emailingDomain_tenantstatus_enum" AS ENUM (
    'ACTIVE',
    'PAUSED',
    'SANDBOX'
);
CREATE TYPE core."emailingDomain_unsubscribehostnamestatus_enum" AS ENUM (
    'PENDING',
    'ACTIVE',
    'FAILED'
);
CREATE TYPE core."fieldMetadata_writability_enum" AS ENUM (
    'OPEN',
    'APPLICATION',
    'SYSTEM'
);
CREATE TYPE core.file_status_enum AS ENUM (
    'PENDING',
    'UPLOADED'
);
CREATE TYPE core."indexMetadata_indextype_enum" AS ENUM (
    'BTREE',
    'GIN'
);
CREATE TYPE core."keyValuePair_type_enum" AS ENUM (
    'USER_VARIABLE',
    'FEATURE_FLAG',
    'CONFIG_VARIABLE',
    'APPLICATION_VARIABLE'
);
CREATE TYPE core."logicFunction_executionmode_enum" AS ENUM (
    'LIVE',
    'PREBUILT'
);
CREATE TYPE core."messageChannel_contactautocreationpolicy_enum" AS ENUM (
    'SENT_AND_RECEIVED',
    'SENT',
    'NONE'
);
CREATE TYPE core."messageChannel_messagefolderimportpolicy_enum" AS ENUM (
    'ALL_FOLDERS',
    'SELECTED_FOLDERS'
);
CREATE TYPE core."messageChannel_pendinggroupemailsaction_enum" AS ENUM (
    'GROUP_EMAILS_DELETION',
    'GROUP_EMAILS_IMPORT',
    'NONE'
);
CREATE TYPE core."messageChannel_syncstage_enum" AS ENUM (
    'PENDING_CONFIGURATION',
    'MESSAGE_LIST_FETCH_PENDING',
    'MESSAGE_LIST_FETCH_SCHEDULED',
    'MESSAGE_LIST_FETCH_ONGOING',
    'MESSAGES_IMPORT_PENDING',
    'MESSAGES_IMPORT_SCHEDULED',
    'MESSAGES_IMPORT_ONGOING',
    'FAILED'
);
CREATE TYPE core."messageChannel_syncstatus_enum" AS ENUM (
    'NOT_SYNCED',
    'ONGOING',
    'ACTIVE',
    'FAILED_INSUFFICIENT_PERMISSIONS',
    'FAILED_UNKNOWN'
);
CREATE TYPE core."messageChannel_type_enum" AS ENUM (
    'EMAIL',
    'SMS',
    'EMAIL_GROUP',
    'APP'
);
CREATE TYPE core."messageChannel_visibility_enum" AS ENUM (
    'METADATA',
    'SUBJECT',
    'SHARE_EVERYTHING'
);
CREATE TYPE core."messageChannel_webhooksubscriptionstatus_enum" AS ENUM (
    'PENDING',
    'ACTIVE',
    'FAILED',
    'EXPIRED'
);
CREATE TYPE core."messageFolder_pendingsyncaction_enum" AS ENUM (
    'FOLDER_DELETION',
    'FOLDER_IMPORT',
    'NONE'
);
CREATE TYPE core."navigationMenuItem_type_enum" AS ENUM (
    'VIEW',
    'FOLDER',
    'LINK',
    'OBJECT',
    'RECORD',
    'PAGE_LAYOUT',
    'AGENT_CHAT_CHANNEL'
);
CREATE TYPE core."objectMetadata_openrecordin_enum" AS ENUM (
    'SIDE_PANEL',
    'RECORD_PAGE',
    'USER_CHOICE'
);
CREATE TYPE core."objectMetadata_readability_enum" AS ENUM (
    'OPEN',
    'PRIVATE',
    'INHERITED',
    'APPLICATION',
    'SYSTEM'
);
CREATE TYPE core."objectMetadata_sharingreach_enum" AS ENUM (
    'ROLE_ACCESS',
    'WORKSPACE'
);
CREATE TYPE core."objectMetadata_writability_enum" AS ENUM (
    'OPEN',
    'APPLICATION',
    'SYSTEM'
);
CREATE TYPE core."pageLayoutTab_layoutmode_enum" AS ENUM (
    'GRID',
    'VERTICAL_LIST',
    'CANVAS'
);
CREATE TYPE core."pageLayoutWidget_type_enum" AS ENUM (
    'VIEW',
    'IFRAME',
    'FIELD',
    'FIELDS',
    'GRAPH',
    'STANDALONE_RICH_TEXT',
    'TIMELINE',
    'TASKS',
    'NOTES',
    'FILES',
    'EMAILS',
    'CALENDAR',
    'FIELD_RICH_TEXT',
    'WORKFLOW',
    'WORKFLOW_VERSION',
    'WORKFLOW_RUN',
    'FRONT_COMPONENT',
    'RECORD_TABLE',
    'EMAIL_THREAD',
    'CALL_RECORDING_SUMMARY',
    'CALL_RECORDING_TRANSCRIPT',
    'MESSAGE_CAMPAIGN_BODY',
    'MESSAGE_CAMPAIGN_DETAILS',
    'FORM_FIELD',
    'CHAT_THREADS',
    'CHAT'
);
CREATE TYPE core."pageLayout_type_enum" AS ENUM (
    'RECORD_INDEX',
    'RECORD_PAGE',
    'DASHBOARD',
    'STANDALONE_PAGE',
    'RECORD_FORM'
);
CREATE TYPE core."routeTrigger_httpmethod_enum" AS ENUM (
    'GET',
    'POST',
    'PUT',
    'PATCH',
    'DELETE'
);
CREATE TYPE core."rowLevelPermissionPredicateGroup_logicaloperator_enum" AS ENUM (
    'AND',
    'OR'
);
CREATE TYPE core."rowLevelPermissionPredicate_operand_enum" AS ENUM (
    'IS',
    'IS_NOT_NULL',
    'IS_NOT',
    'LESS_THAN_OR_EQUAL',
    'GREATER_THAN_OR_EQUAL',
    'IS_BEFORE',
    'IS_AFTER',
    'CONTAINS',
    'DOES_NOT_CONTAIN',
    'IS_EMPTY',
    'IS_NOT_EMPTY',
    'IS_RELATIVE',
    'IS_IN_PAST',
    'IS_IN_FUTURE',
    'IS_TODAY',
    'VECTOR_SEARCH'
);
CREATE TYPE core."settingsMenuItem_scope_enum" AS ENUM (
    'WORKSPACE',
    'USER'
);
CREATE TYPE core."twoFactorAuthenticationMethod_status_enum" AS ENUM (
    'PENDING',
    'VERIFIED'
);
CREATE TYPE core."twoFactorAuthenticationMethod_strategy_enum" AS ENUM (
    'TOTP'
);
CREATE TYPE core."unsubscribeTopic_visibility_enum" AS ENUM (
    'PUBLIC',
    'PRIVATE'
);
CREATE TYPE core."viewField_aggregateoperation_enum" AS ENUM (
    'MIN',
    'MAX',
    'AVG',
    'SUM',
    'COUNT',
    'COUNT_UNIQUE_VALUES',
    'COUNT_EMPTY',
    'COUNT_NOT_EMPTY',
    'COUNT_TRUE',
    'COUNT_FALSE',
    'PERCENTAGE_EMPTY',
    'PERCENTAGE_NOT_EMPTY'
);
CREATE TYPE core."viewFilterGroup_logicaloperator_enum" AS ENUM (
    'AND',
    'OR',
    'NOT'
);
CREATE TYPE core."viewFilter_operand_enum" AS ENUM (
    'IS',
    'IS_NOT_NULL',
    'IS_NOT',
    'LESS_THAN_OR_EQUAL',
    'GREATER_THAN_OR_EQUAL',
    'IS_BEFORE',
    'IS_AFTER',
    'CONTAINS',
    'DOES_NOT_CONTAIN',
    'IS_EMPTY',
    'IS_NOT_EMPTY',
    'IS_RELATIVE',
    'IS_IN_PAST',
    'IS_IN_FUTURE',
    'IS_TODAY',
    'VECTOR_SEARCH'
);
CREATE TYPE core."viewSort_direction_enum" AS ENUM (
    'ASC',
    'DESC'
);
CREATE TYPE core.view_calendarlayout_enum AS ENUM (
    'DAY',
    'WEEK',
    'MONTH'
);
CREATE TYPE core.view_kanbanaggregateoperation_enum AS ENUM (
    'MIN',
    'MAX',
    'AVG',
    'SUM',
    'COUNT',
    'COUNT_UNIQUE_VALUES',
    'COUNT_EMPTY',
    'COUNT_NOT_EMPTY',
    'COUNT_TRUE',
    'COUNT_FALSE',
    'PERCENTAGE_EMPTY',
    'PERCENTAGE_NOT_EMPTY'
);
CREATE TYPE core.view_key_enum AS ENUM (
    'INDEX'
);
CREATE TYPE core.view_openrecordin_enum AS ENUM (
    'SIDE_PANEL',
    'RECORD_PAGE'
);
CREATE TYPE core.view_type_enum AS ENUM (
    'TABLE',
    'KANBAN',
    'CALENDAR',
    'LIST',
    'FIELDS_WIDGET',
    'TABLE_WIDGET',
    'KANBAN_WIDGET',
    'LIST_WIDGET',
    'CALENDAR_WIDGET'
);
CREATE TYPE core.view_visibility_enum AS ENUM (
    'WORKSPACE',
    'UNLISTED'
);
CREATE TYPE core."workflowVersion_status_enum" AS ENUM (
    'DRAFT',
    'ACTIVE',
    'DEACTIVATED',
    'ARCHIVED'
);
CREATE TYPE core."workspaceSSOIdentityProvider_status_enum" AS ENUM (
    'Active',
    'Inactive',
    'Error'
);
CREATE TYPE core."workspaceSSOIdentityProvider_type_enum" AS ENUM (
    'OIDC',
    'SAML'
);
CREATE TYPE core."workspace_activationStatus_enum" AS ENUM (
    'ONGOING_CREATION',
    'PENDING_CREATION',
    'CREATED',
    'ACTIVE',
    'INACTIVE',
    'SUSPENDED'
);
CREATE TYPE core.workspace_discoverability_enum AS ENUM (
    'PUBLIC',
    'MEMBERS_AND_INVITEES',
    'HIDDEN'
);
CREATE FUNCTION core."syncConnectedAccountScopeAndVisibility"() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        IF TG_OP = 'INSERT' THEN
          IF NEW."visibility" IS NOT NULL THEN
            NEW."scope" := upper(NEW."visibility");
          ELSE
            NEW."visibility" := lower(NEW."scope");
          END IF;
        ELSIF NEW."scope" IS DISTINCT FROM OLD."scope" THEN
          NEW."visibility" := lower(NEW."scope");
        ELSIF NEW."visibility" IS DISTINCT FROM OLD."visibility" THEN
          NEW."scope" := upper(NEW."visibility");
        END IF;
        RETURN NEW;
      END;
      $$;
CREATE TABLE core._typeorm_generated_columns_and_materialized_views (
    type character varying NOT NULL,
    database character varying,
    schema character varying,
    "table" character varying,
    name character varying,
    value text
);
CREATE TABLE core._typeorm_migrations (
    id integer NOT NULL,
    "timestamp" bigint NOT NULL,
    name character varying NOT NULL
);
CREATE SEQUENCE core._typeorm_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE core._typeorm_migrations_id_seq OWNED BY core._typeorm_migrations.id;
CREATE TABLE core.agent (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    label character varying NOT NULL,
    icon character varying,
    description text,
    prompt text NOT NULL,
    "modelId" character varying DEFAULT 'workspace-default-model'::character varying NOT NULL,
    "responseFormat" jsonb DEFAULT '{"type": "text"}'::jsonb,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "applicationId" uuid NOT NULL,
    "modelConfiguration" jsonb,
    "universalIdentifier" uuid NOT NULL,
    "isSystem" boolean DEFAULT false NOT NULL,
    triggers jsonb DEFAULT '[]'::jsonb NOT NULL,
    overrides jsonb,
    "isActive" boolean DEFAULT true NOT NULL
);
CREATE TABLE core."agentChatChannel" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    icon character varying,
    color character varying,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."agentChatChannelRole" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "channelId" uuid NOT NULL,
    "roleId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."apiKey" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    "revokedAt" timestamp with time zone,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."appToken" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "userId" uuid,
    "workspaceId" uuid,
    type text DEFAULT 'REFRESH_TOKEN'::text NOT NULL,
    value text,
    "expiresAt" timestamp with time zone NOT NULL,
    "deletedAt" timestamp with time zone,
    "revokedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    context jsonb
);
CREATE TABLE core.application (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    name text NOT NULL,
    description text,
    version text,
    "sourceType" text DEFAULT 'local'::text NOT NULL,
    "sourcePath" text NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "logicFunctionLayerId" uuid,
    "canBeUninstalled" boolean DEFAULT true NOT NULL,
    "defaultRoleId" uuid,
    "packageJsonChecksum" text,
    "packageJsonFileId" uuid,
    "yarnLockChecksum" text,
    "yarnLockFileId" uuid,
    "availablePackages" jsonb DEFAULT '{}'::jsonb NOT NULL,
    "settingsCustomTabFrontComponentId" uuid,
    "applicationRegistrationId" uuid,
    "isSdkLayerStale" boolean DEFAULT false NOT NULL,
    logo text,
    "primaryPublicDomainId" uuid,
    "logoFileId" uuid,
    "autoUpgrade" boolean DEFAULT false NOT NULL,
    "sdkClientCoreChecksum" text,
    "frontComponentSharedDependenciesChecksum" text,
    "frontComponentSharedDependenciesBuiltPath" text,
    "uninstallLogicFunctionId" uuid,
    "uninstallHookCompletedForRequestedAt" timestamp with time zone,
    state text DEFAULT 'INSTALLED'::text NOT NULL,
    billing jsonb DEFAULT '{}'::jsonb NOT NULL,
    "healthCheckLogicFunctionId" uuid,
    "grantedCapabilities" character varying[] DEFAULT '{}'::character varying[] NOT NULL
);
CREATE TABLE core."applicationAuthorization" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "userId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "userWorkspaceId" uuid NOT NULL,
    scopes text[],
    "lastAuthorizedAt" timestamp with time zone,
    "lastUsedAt" timestamp with time zone NOT NULL,
    "revokedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."applicationRegistration" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    name text NOT NULL,
    "oAuthClientId" text NOT NULL,
    "oAuthClientSecretHash" text,
    "oAuthRedirectUris" text[] DEFAULT '{}'::text[] NOT NULL,
    "oAuthScopes" text[] DEFAULT '{}'::text[] NOT NULL,
    "createdByUserId" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "workspaceId" uuid,
    "sourceType" text DEFAULT 'local'::text NOT NULL,
    "sourcePackage" text,
    "tarballFileId" uuid,
    "latestAvailableVersion" text,
    "isVetted" boolean DEFAULT false NOT NULL,
    manifest jsonb,
    "isListed" boolean DEFAULT false NOT NULL,
    "isPreInstalled" boolean DEFAULT false NOT NULL,
    logo text,
    description text,
    author text,
    category text,
    "websiteUrl" text,
    "aboutDescription" text,
    "termsUrl" text,
    "emailSupport" text,
    "issueReportUrl" text,
    screenshots text[] DEFAULT '{}'::text[] NOT NULL,
    "galleryImages" jsonb,
    "logoFileId" uuid,
    "pricingDescription" text,
    CONSTRAINT "CHK_NPM_HAS_SOURCE_PACKAGE" CHECK ((("sourceType" <> 'npm'::text) OR ("sourcePackage" IS NOT NULL)))
);
CREATE TABLE core."applicationRegistrationVariable" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    key text NOT NULL,
    "encryptedValue" text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    "isSecret" boolean DEFAULT true NOT NULL,
    "isRequired" boolean DEFAULT false NOT NULL,
    "applicationRegistrationId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    type text DEFAULT 'TEXT'::text NOT NULL,
    options jsonb,
    "isDeprecated" boolean DEFAULT false NOT NULL,
    CONSTRAINT "CHK_applicationRegistrationVariable_deprecated_not_required" CHECK ((NOT ("isRequired" AND "isDeprecated"))),
    CONSTRAINT "CHK_applicationRegistrationVariable_encryptedValue_encrypted" CHECK (("encryptedValue" ~~ 'enc:v2:%'::text))
);
CREATE TABLE core."applicationRegistrationVersion" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "applicationRegistrationId" uuid NOT NULL,
    version character varying NOT NULL,
    "sourceType" character varying NOT NULL,
    "sourcePackage" character varying,
    "tarballFileId" uuid,
    "tarballUrl" character varying,
    "publishedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "CHK_APP_REG_VERSION_NPM_HAS_SOURCE_PACKAGE" CHECK (((("sourceType")::text <> 'npm'::text) OR ("sourcePackage" IS NOT NULL)))
);
CREATE TABLE core."applicationTranslation" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "applicationRegistrationId" uuid,
    locale text NOT NULL,
    messages jsonb DEFAULT '{}'::jsonb NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone
);
CREATE TABLE core."applicationVariable" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    key text NOT NULL,
    value text,
    description text DEFAULT ''::text NOT NULL,
    "isSecret" boolean DEFAULT false NOT NULL,
    "applicationId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    type text DEFAULT 'TEXT'::text NOT NULL,
    options jsonb,
    "isDeprecated" boolean DEFAULT false NOT NULL,
    label text DEFAULT ''::text NOT NULL,
    "isRequired" boolean DEFAULT false NOT NULL,
    scope core."applicationVariable_scope_enum" DEFAULT 'WORKSPACE'::core."applicationVariable_scope_enum" NOT NULL,
    "defaultValue" text,
    CONSTRAINT "CHK_applicationVariable_default_value_not_secret" CHECK ((NOT ("isSecret" AND ("defaultValue" IS NOT NULL)))),
    CONSTRAINT "CHK_applicationVariable_deprecated_not_required" CHECK ((NOT ("isRequired" AND "isDeprecated"))),
    CONSTRAINT "CHK_applicationVariable_value_encrypted" CHECK ((value ~~ 'enc:v2:%'::text)),
    CONSTRAINT "CHK_applicationVariable_value_null_only_for_user_scope" CHECK (((scope = 'USER'::core."applicationVariable_scope_enum") = (value IS NULL)))
);
CREATE TABLE core."approvedAccessDomain" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    domain character varying NOT NULL,
    "isValidated" boolean DEFAULT false NOT NULL,
    "workspaceId" uuid NOT NULL
);
CREATE TABLE core."calendarChannel" (
    "workspaceId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    handle character varying NOT NULL,
    "syncStatus" core."calendarChannel_syncstatus_enum" DEFAULT 'NOT_SYNCED'::core."calendarChannel_syncstatus_enum" NOT NULL,
    "syncStage" core."calendarChannel_syncstage_enum" NOT NULL,
    visibility core."calendarChannel_visibility_enum" NOT NULL,
    "isContactAutoCreationEnabled" boolean DEFAULT true NOT NULL,
    "contactAutoCreationPolicy" core."calendarChannel_contactautocreationpolicy_enum" DEFAULT 'AS_PARTICIPANT_AND_ORGANIZER'::core."calendarChannel_contactautocreationpolicy_enum" NOT NULL,
    "isSyncEnabled" boolean DEFAULT true NOT NULL,
    "syncCursor" character varying,
    "syncedAt" timestamp with time zone,
    "syncStageStartedAt" timestamp with time zone,
    "throttleFailureCount" integer DEFAULT 0 NOT NULL,
    "connectedAccountId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "webhookSubscriptionExternalId" character varying,
    "webhookSubscriptionExternalResourceId" character varying,
    "webhookSubscriptionClientState" character varying,
    "webhookSubscriptionStatus" core."calendarChannel_webhooksubscriptionstatus_enum",
    "webhookSubscriptionExpiresAt" timestamp with time zone,
    "excludePrivateEvents" boolean DEFAULT false NOT NULL
);
CREATE TABLE core."commandMenuItem" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "workflowVersionId" uuid,
    label character varying NOT NULL,
    icon character varying,
    "isPinned" boolean DEFAULT false NOT NULL,
    "availabilityType" core."commandMenuItem_availabilitytype_enum" DEFAULT 'GLOBAL'::core."commandMenuItem_availabilitytype_enum" NOT NULL,
    "availabilityObjectMetadataId" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "frontComponentId" uuid,
    "conditionalAvailabilityExpression" character varying,
    "shortLabel" character varying,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "engineComponentKey" character varying NOT NULL,
    "hotKeys" text[],
    payload jsonb,
    "pageLayoutId" uuid,
    overrides jsonb,
    "isActive" boolean DEFAULT true NOT NULL,
    "isSystemSideEffect" boolean DEFAULT false NOT NULL,
    "navigationTargetObjectMetadataId" uuid,
    "conditionalPinnedExpression" character varying,
    "coreWorkflowVersionId" uuid,
    CONSTRAINT "CHK_CMD_MENU_ITEM_ENGINE_KEY_COHERENCE" CHECK ((((("engineComponentKey")::text = 'TRIGGER_WORKFLOW_VERSION'::text) AND (("workflowVersionId" IS NOT NULL) OR ("coreWorkflowVersionId" IS NOT NULL)) AND ("frontComponentId" IS NULL) AND (payload IS NULL) AND ("navigationTargetObjectMetadataId" IS NULL)) OR ((("engineComponentKey")::text = 'FRONT_COMPONENT_RENDERER'::text) AND ("frontComponentId" IS NOT NULL) AND ("workflowVersionId" IS NULL) AND ("coreWorkflowVersionId" IS NULL) AND (payload IS NULL) AND ("navigationTargetObjectMetadataId" IS NULL)) OR ((("engineComponentKey")::text = 'NAVIGATION'::text) AND (((payload IS NOT NULL) AND ("navigationTargetObjectMetadataId" IS NULL)) OR ((payload IS NULL) AND ("navigationTargetObjectMetadataId" IS NOT NULL))) AND ("workflowVersionId" IS NULL) AND ("coreWorkflowVersionId" IS NULL) AND ("frontComponentId" IS NULL)) OR ((("engineComponentKey")::text <> ALL ((ARRAY['TRIGGER_WORKFLOW_VERSION'::character varying, 'FRONT_COMPONENT_RENDERER'::character varying, 'NAVIGATION'::character varying])::text[])) AND ("workflowVersionId" IS NULL) AND ("coreWorkflowVersionId" IS NULL) AND ("frontComponentId" IS NULL) AND (payload IS NULL) AND ("navigationTargetObjectMetadataId" IS NULL))))
);
CREATE TABLE core."connectedAccount" (
    "workspaceId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    handle character varying NOT NULL,
    provider character varying NOT NULL,
    "accessToken" character varying,
    "refreshToken" character varying,
    "lastCredentialsRefreshedAt" timestamp with time zone,
    "authFailedAt" timestamp with time zone,
    "handleAliases" character varying[],
    scopes character varying[],
    "connectionParameters" jsonb,
    "lastSignedInAt" timestamp with time zone,
    "oidcTokenClaims" jsonb,
    "userWorkspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "connectionProviderId" uuid,
    "applicationId" uuid,
    name character varying,
    visibility character varying NOT NULL,
    "archivedAt" timestamp with time zone,
    "authFailedReason" character varying,
    "externalAccountId" character varying(512),
    scope character varying DEFAULT 'USER'::character varying NOT NULL,
    "accessTokenExpiresAt" timestamp with time zone,
    CONSTRAINT "CHK_connectedAccount_accessToken_encrypted" CHECK ((("accessToken" IS NULL) OR (("accessToken")::text ~~ 'enc:v2:%'::text))),
    CONSTRAINT "CHK_connectedAccount_connectionParameters_encrypted" CHECK ((("connectionParameters" IS NULL) OR ((((("connectionParameters" -> 'IMAP'::text) ->> 'password'::text) IS NULL) OR ((("connectionParameters" -> 'IMAP'::text) ->> 'password'::text) ~~ 'enc:v2:%'::text)) AND (((("connectionParameters" -> 'SMTP'::text) ->> 'password'::text) IS NULL) OR ((("connectionParameters" -> 'SMTP'::text) ->> 'password'::text) ~~ 'enc:v2:%'::text)) AND (((("connectionParameters" -> 'CALDAV'::text) ->> 'password'::text) IS NULL) OR ((("connectionParameters" -> 'CALDAV'::text) ->> 'password'::text) ~~ 'enc:v2:%'::text))))),
    CONSTRAINT "CHK_connectedAccount_refreshToken_encrypted" CHECK ((("refreshToken" IS NULL) OR (("refreshToken")::text ~~ 'enc:v2:%'::text)))
);
CREATE TABLE core."connectionProvider" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "workspaceId" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    name character varying NOT NULL,
    "displayName" character varying NOT NULL,
    type character varying NOT NULL,
    "oauthConfig" jsonb,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "onConnectLogicFunctionUniversalIdentifier" uuid,
    "onDisconnectLogicFunctionUniversalIdentifier" uuid,
    logo character varying,
    "identifyAccountLogicFunctionUniversalIdentifier" uuid,
    scope core."connectionProvider_scope_enum" DEFAULT 'WORKSPACE'::core."connectionProvider_scope_enum" NOT NULL,
    "customConfig" jsonb
);
CREATE TABLE core."dataSource" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    label character varying,
    url character varying,
    schema character varying,
    type core."dataSource_type_enum" DEFAULT 'postgres'::core."dataSource_type_enum" NOT NULL,
    "isRemote" boolean DEFAULT false NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."deferredWorkspaceMigrationAction" (
    "workspaceId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "applicationUniversalIdentifier" character varying NOT NULL,
    name character varying NOT NULL,
    payload jsonb NOT NULL,
    "position" integer NOT NULL,
    "runByVersion" character varying,
    status character varying DEFAULT 'PENDING'::character varying NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    "lastError" text,
    "startedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."dpaAgreement" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    type core."dpaAgreement_type_enum" NOT NULL,
    "templateVersion" character varying NOT NULL,
    region character varying NOT NULL,
    "processorEntity" character varying NOT NULL,
    "customerLegalEntityName" character varying,
    "signatoryName" character varying,
    "signatoryTitle" character varying,
    "signedFileId" uuid,
    "acceptedByUserId" uuid,
    "acceptedByEmail" character varying,
    "acceptedAt" timestamp with time zone NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "workspaceId" uuid NOT NULL
);
CREATE TABLE core."emailingDomain" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    domain character varying NOT NULL,
    status core."emailingDomain_status_enum" DEFAULT 'PENDING'::core."emailingDomain_status_enum" NOT NULL,
    "verificationRecords" jsonb,
    "verifiedAt" timestamp with time zone,
    "workspaceId" uuid NOT NULL,
    "tenantStatus" core."emailingDomain_tenantstatus_enum" DEFAULT 'ACTIVE'::core."emailingDomain_tenantstatus_enum" NOT NULL,
    "unsubscribeHostname" character varying,
    "unsubscribeHostnameId" character varying,
    "unsubscribeHostnameStatus" core."emailingDomain_unsubscribehostnamestatus_enum"
);
CREATE TABLE core."featureFlag" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    key text NOT NULL,
    "workspaceId" uuid NOT NULL,
    value boolean NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."fieldMetadata" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "objectMetadataId" uuid NOT NULL,
    type character varying NOT NULL,
    name character varying NOT NULL,
    label character varying NOT NULL,
    "defaultValue" jsonb,
    description text,
    icon character varying,
    options jsonb,
    settings jsonb,
    "isActive" boolean DEFAULT false NOT NULL,
    "isSystem" boolean DEFAULT false NOT NULL,
    "isUIReadOnly" boolean DEFAULT false NOT NULL,
    "isNullable" boolean DEFAULT true,
    "workspaceId" uuid NOT NULL,
    "isLabelSyncedWithName" boolean DEFAULT false NOT NULL,
    "relationTargetFieldMetadataId" uuid,
    "relationTargetObjectMetadataId" uuid,
    "morphId" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "isUIEditable" boolean DEFAULT true NOT NULL,
    "isSystemSideEffect" boolean DEFAULT false NOT NULL,
    overrides jsonb,
    writability core."fieldMetadata_writability_enum" DEFAULT 'OPEN'::core."fieldMetadata_writability_enum" NOT NULL,
    "isAuditLogged" boolean DEFAULT true NOT NULL,
    "disabledFieldPermissionActions" jsonb,
    CONSTRAINT "CHK_FIELD_METADATA_MORPH_RELATION_REQUIRES_MORPH_ID" CHECK ((((type)::text <> 'MORPH_RELATION'::text) OR (((type)::text = 'MORPH_RELATION'::text) AND ("morphId" IS NOT NULL))))
);
CREATE TABLE core."fieldPermission" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "roleId" uuid NOT NULL,
    "objectMetadataId" uuid NOT NULL,
    "fieldMetadataId" uuid NOT NULL,
    "canReadFieldValue" boolean,
    "canUpdateFieldValue" boolean,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL
);
CREATE TABLE core.file (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    size bigint NOT NULL,
    "workspaceId" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "applicationId" uuid,
    path character varying NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "isStaticAsset" boolean DEFAULT false NOT NULL,
    settings jsonb,
    "mimeType" character varying DEFAULT 'application/octet-stream'::character varying NOT NULL,
    status core.file_status_enum DEFAULT 'UPLOADED'::core.file_status_enum NOT NULL,
    "applicationRegistrationId" uuid,
    "contentSha256" character varying,
    CONSTRAINT "CHK_FILE_WORKSPACE_ID_OR_APPLICATION_REGISTRATION_ID" CHECK ((("workspaceId" IS NOT NULL) OR ("applicationRegistrationId" IS NOT NULL))),
    CONSTRAINT "CHK_FILE_WORKSPACE_ID_XOR_APPLICATION_REGISTRATION_ID" CHECK ((("workspaceId" IS NULL) OR ("applicationRegistrationId" IS NULL)))
);
CREATE TABLE core."frontComponent" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    description character varying,
    "sourceComponentPath" character varying NOT NULL,
    "builtComponentPath" character varying NOT NULL,
    "componentName" character varying NOT NULL,
    "builtComponentChecksum" character varying NOT NULL,
    "isHeadless" boolean DEFAULT false NOT NULL,
    "usesSdkClient" boolean DEFAULT false NOT NULL,
    "widgetAvailability" jsonb DEFAULT '[]'::jsonb NOT NULL
);
CREATE TABLE core."indexFieldMetadata" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "indexMetadataId" uuid NOT NULL,
    "fieldMetadataId" uuid NOT NULL,
    "order" integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "workspaceId" uuid NOT NULL,
    "subFieldName" text
);
CREATE TABLE core."indexMetadata" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    name character varying NOT NULL,
    "workspaceId" uuid NOT NULL,
    "objectMetadataId" uuid NOT NULL,
    "isUnique" boolean DEFAULT false NOT NULL,
    "indexWhereClause" text,
    "indexType" core."indexMetadata_indextype_enum" DEFAULT 'BTREE'::core."indexMetadata_indextype_enum" NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "isSystemSideEffect" boolean DEFAULT false NOT NULL
);
CREATE TABLE core."keyValuePair" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "userId" uuid,
    "workspaceId" uuid,
    key text NOT NULL,
    value jsonb,
    "textValueDeprecated" text,
    type core."keyValuePair_type_enum" DEFAULT 'USER_VARIABLE'::core."keyValuePair_type_enum" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "applicationId" uuid
);
CREATE TABLE core."logicFunction" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    description character varying,
    runtime character varying DEFAULT 'nodejs22.x'::character varying NOT NULL,
    "timeoutSeconds" integer DEFAULT 300 NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    checksum text,
    "sourceHandlerPath" character varying NOT NULL,
    "handlerName" character varying NOT NULL,
    "builtHandlerPath" character varying NOT NULL,
    "cronTriggerSettings" jsonb,
    "databaseEventTriggerSettings" jsonb,
    "httpRouteTriggerSettings" jsonb,
    "isBuildUpToDate" boolean DEFAULT true NOT NULL,
    "toolTriggerSettings" jsonb,
    "workflowActionTriggerSettings" jsonb,
    "executionMode" core."logicFunction_executionmode_enum" DEFAULT 'LIVE'::core."logicFunction_executionmode_enum" NOT NULL,
    "serverRouteTriggerSettings" jsonb,
    CONSTRAINT "CHK_349d2959a97c0b14fa0bf7cadd" CHECK ((("timeoutSeconds" >= 1) AND ("timeoutSeconds" <= 900)))
);
CREATE TABLE core."logicFunctionLayer" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "packageJson" jsonb NOT NULL,
    "yarnLock" text NOT NULL,
    "yarnLockChecksum" text NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "packageJsonChecksum" text,
    "availablePackages" jsonb DEFAULT '{}'::jsonb NOT NULL
);
CREATE TABLE core."mcpServer" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    label character varying NOT NULL,
    url character varying NOT NULL,
    "connectionProviderId" uuid,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."messageChannel" (
    "workspaceId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    visibility core."messageChannel_visibility_enum" NOT NULL,
    handle character varying NOT NULL,
    type core."messageChannel_type_enum" NOT NULL,
    "isContactAutoCreationEnabled" boolean DEFAULT true NOT NULL,
    "contactAutoCreationPolicy" core."messageChannel_contactautocreationpolicy_enum" DEFAULT 'SENT'::core."messageChannel_contactautocreationpolicy_enum" NOT NULL,
    "messageFolderImportPolicy" core."messageChannel_messagefolderimportpolicy_enum" DEFAULT 'ALL_FOLDERS'::core."messageChannel_messagefolderimportpolicy_enum" NOT NULL,
    "excludeNonProfessionalEmails" boolean DEFAULT true NOT NULL,
    "excludeGroupEmails" boolean DEFAULT true NOT NULL,
    "pendingGroupEmailsAction" core."messageChannel_pendinggroupemailsaction_enum" NOT NULL,
    "isSyncEnabled" boolean DEFAULT true NOT NULL,
    "syncCursor" character varying,
    "syncedAt" timestamp with time zone,
    "syncStatus" core."messageChannel_syncstatus_enum" DEFAULT 'NOT_SYNCED'::core."messageChannel_syncstatus_enum" NOT NULL,
    "syncStage" core."messageChannel_syncstage_enum" NOT NULL,
    "syncStageStartedAt" timestamp with time zone,
    "throttleFailureCount" integer DEFAULT 0 NOT NULL,
    "throttleRetryAfter" timestamp with time zone,
    "connectedAccountId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "webhookSubscriptionExternalId" character varying,
    "webhookSubscriptionClientState" character varying,
    "webhookSubscriptionStatus" core."messageChannel_webhooksubscriptionstatus_enum",
    "webhookSubscriptionExpiresAt" timestamp with time zone,
    "displayName" character varying,
    "participantHandleFieldUniversalIdentifier" uuid,
    "messagingProviderUniversalIdentifier" uuid
);
CREATE TABLE core."messageFolder" (
    "workspaceId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying,
    "syncCursor" character varying,
    "isSentFolder" boolean NOT NULL,
    "isSynced" boolean NOT NULL,
    "parentFolderId" character varying,
    "externalId" character varying,
    "pendingSyncAction" core."messageFolder_pendingsyncaction_enum" DEFAULT 'NONE'::core."messageFolder_pendingsyncaction_enum" NOT NULL,
    "messageChannelId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."messagingProvider" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    "displayName" character varying NOT NULL,
    "connectionProviderUniversalIdentifier" uuid NOT NULL,
    "sendMessageLogicFunctionUniversalIdentifier" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."navigationMenuItem" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "userWorkspaceId" uuid,
    "targetRecordId" uuid,
    "targetObjectMetadataId" uuid,
    "viewId" uuid,
    name text,
    "folderId" uuid,
    "position" double precision NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    link text,
    color text,
    icon text,
    type core."navigationMenuItem_type_enum" NOT NULL,
    "pageLayoutId" uuid,
    "agentChatChannelId" uuid,
    CONSTRAINT "CHK_navigation_menu_item_type_fields" CHECK (((type = 'FOLDER'::core."navigationMenuItem_type_enum") OR ((type = 'OBJECT'::core."navigationMenuItem_type_enum") AND ("targetObjectMetadataId" IS NOT NULL)) OR ((type = 'VIEW'::core."navigationMenuItem_type_enum") AND ("viewId" IS NOT NULL)) OR ((type = 'RECORD'::core."navigationMenuItem_type_enum") AND ("targetRecordId" IS NOT NULL) AND ("targetObjectMetadataId" IS NOT NULL)) OR ((type = 'LINK'::core."navigationMenuItem_type_enum") AND (link IS NOT NULL)) OR ((type = 'PAGE_LAYOUT'::core."navigationMenuItem_type_enum") AND ("pageLayoutId" IS NOT NULL)) OR ((type = 'AGENT_CHAT_CHANNEL'::core."navigationMenuItem_type_enum") AND ("agentChatChannelId" IS NOT NULL))))
);
CREATE TABLE core."objectMetadata" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "dataSourceId" uuid,
    "nameSingular" character varying NOT NULL,
    "namePlural" character varying NOT NULL,
    "labelSingular" character varying NOT NULL,
    "labelPlural" character varying NOT NULL,
    description text,
    icon character varying,
    "targetTableName" character varying NOT NULL,
    "isRemote" boolean DEFAULT false NOT NULL,
    "isActive" boolean DEFAULT false NOT NULL,
    "isSystem" boolean DEFAULT false NOT NULL,
    "isUIReadOnly" boolean DEFAULT false NOT NULL,
    "isAuditLogged" boolean DEFAULT true NOT NULL,
    "isSearchable" boolean DEFAULT false NOT NULL,
    "duplicateCriteria" jsonb,
    shortcut character varying,
    "labelIdentifierFieldMetadataId" uuid,
    "imageIdentifierFieldMetadataId" uuid,
    "isLabelSyncedWithName" boolean DEFAULT false NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "applicationId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    color text,
    "isUIEditable" boolean DEFAULT true NOT NULL,
    "isUICreatable" boolean DEFAULT true NOT NULL,
    overrides jsonb,
    "openRecordIn" core."objectMetadata_openrecordin_enum" DEFAULT 'USER_CHOICE'::core."objectMetadata_openrecordin_enum" NOT NULL,
    writability core."objectMetadata_writability_enum" DEFAULT 'OPEN'::core."objectMetadata_writability_enum" NOT NULL,
    readability core."objectMetadata_readability_enum" DEFAULT 'OPEN'::core."objectMetadata_readability_enum" NOT NULL,
    "readabilityParentFieldUniversalIdentifiers" uuid[],
    "sharingReach" core."objectMetadata_sharingreach_enum" DEFAULT 'WORKSPACE'::core."objectMetadata_sharingreach_enum" NOT NULL,
    "disabledObjectPermissionActions" jsonb
);
CREATE TABLE core."objectPermission" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "roleId" uuid NOT NULL,
    "objectMetadataId" uuid NOT NULL,
    "canReadObjectRecords" boolean,
    "canUpdateObjectRecords" boolean,
    "canSoftDeleteObjectRecords" boolean,
    "canDestroyObjectRecords" boolean,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL
);
CREATE TABLE core."pageLayout" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    "workspaceId" uuid NOT NULL,
    type core."pageLayout_type_enum" DEFAULT 'RECORD_PAGE'::core."pageLayout_type_enum" NOT NULL,
    "objectMetadataId" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "defaultTabToFocusOnMobileAndSidePanelId" uuid,
    "isSystemSideEffect" boolean DEFAULT false NOT NULL,
    "isFirstTabPinned" boolean DEFAULT true NOT NULL
);
CREATE TABLE core."pageLayoutTab" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    title character varying NOT NULL,
    "workspaceId" uuid NOT NULL,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "pageLayoutId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    icon character varying,
    "layoutMode" core."pageLayoutTab_layoutmode_enum" DEFAULT 'GRID'::core."pageLayoutTab_layoutmode_enum" NOT NULL,
    overrides jsonb,
    "isActive" boolean DEFAULT true NOT NULL,
    "isSystemSideEffect" boolean DEFAULT false NOT NULL
);
CREATE TABLE core."pageLayoutWidget" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "pageLayoutTabId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    title character varying NOT NULL,
    type core."pageLayoutWidget_type_enum" DEFAULT 'VIEW'::core."pageLayoutWidget_type_enum" NOT NULL,
    "objectMetadataId" uuid,
    "gridPosition" jsonb NOT NULL,
    configuration jsonb NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "conditionalDisplay" jsonb,
    "position" jsonb,
    overrides jsonb,
    "isActive" boolean DEFAULT true NOT NULL,
    "conditionalAvailabilityExpression" character varying,
    "isSystemSideEffect" boolean DEFAULT false NOT NULL
);
CREATE TABLE core."pendingWakeUp" (
    "workspaceId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "ownerType" character varying NOT NULL,
    "ownerId" uuid NOT NULL,
    "ownerKey" character varying NOT NULL,
    condition jsonb NOT NULL,
    "eventName" character varying,
    "resumeAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    payload jsonb
);
CREATE TABLE core."permissionFlag" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "workspaceId" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    key character varying NOT NULL,
    label character varying NOT NULL,
    description text,
    icon character varying,
    "permissionType" character varying NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."publicDomain" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    domain character varying NOT NULL,
    "isValidated" boolean DEFAULT false NOT NULL,
    "workspaceId" uuid NOT NULL,
    "applicationId" uuid NOT NULL
);
CREATE TABLE core."relatedRecordPath" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "objectMetadataId" uuid NOT NULL,
    "firstFieldMetadataId" uuid NOT NULL,
    "secondFieldMetadataId" uuid,
    "thirdFieldMetadataId" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core.role (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    label character varying NOT NULL,
    "canUpdateAllSettings" boolean DEFAULT false NOT NULL,
    "canAccessAllTools" boolean DEFAULT false NOT NULL,
    "canReadAllObjectRecords" boolean DEFAULT false NOT NULL,
    "canUpdateAllObjectRecords" boolean DEFAULT false NOT NULL,
    "canSoftDeleteAllObjectRecords" boolean DEFAULT false NOT NULL,
    "canDestroyAllObjectRecords" boolean DEFAULT false NOT NULL,
    description text,
    icon character varying,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "isEditable" boolean DEFAULT true NOT NULL,
    "canBeAssignedToUsers" boolean DEFAULT true NOT NULL,
    "canBeAssignedToAgents" boolean DEFAULT true NOT NULL,
    "canBeAssignedToApiKeys" boolean DEFAULT true NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "canAccessAllAgentChatChannels" boolean DEFAULT false NOT NULL
);
CREATE TABLE core."rolePermissionFlag" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "roleId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "permissionFlagId" uuid NOT NULL
);
CREATE TABLE core."roleTarget" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "workspaceId" uuid NOT NULL,
    "roleId" uuid NOT NULL,
    "userWorkspaceId" uuid,
    "agentId" uuid,
    "apiKeyId" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    CONSTRAINT "CHK_role_target_single_entity" CHECK (((("agentId" IS NOT NULL) AND ("userWorkspaceId" IS NULL) AND ("apiKeyId" IS NULL)) OR (("agentId" IS NULL) AND ("userWorkspaceId" IS NOT NULL) AND ("apiKeyId" IS NULL)) OR (("agentId" IS NULL) AND ("userWorkspaceId" IS NULL) AND ("apiKeyId" IS NOT NULL))))
);
CREATE TABLE core."rowLevelPermissionPredicate" (
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "fieldMetadataId" uuid NOT NULL,
    "objectMetadataId" uuid NOT NULL,
    operand core."rowLevelPermissionPredicate_operand_enum" DEFAULT 'CONTAINS'::core."rowLevelPermissionPredicate_operand_enum" NOT NULL,
    value jsonb,
    "subFieldName" text,
    "workspaceMemberFieldMetadataId" uuid,
    "workspaceMemberSubFieldName" text,
    "rowLevelPermissionPredicateGroupId" uuid,
    "positionInRowLevelPermissionPredicateGroup" double precision,
    "workspaceId" uuid NOT NULL,
    "roleId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone
);
CREATE TABLE core."rowLevelPermissionPredicateGroup" (
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "parentRowLevelPermissionPredicateGroupId" uuid,
    "logicalOperator" core."rowLevelPermissionPredicateGroup_logicaloperator_enum" DEFAULT 'AND'::core."rowLevelPermissionPredicateGroup_logicaloperator_enum" NOT NULL,
    "positionInRowLevelPermissionPredicateGroup" double precision,
    "workspaceId" uuid NOT NULL,
    "roleId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "objectMetadataId" uuid NOT NULL
);
CREATE TABLE core."searchFieldMetadata" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "objectMetadataId" uuid NOT NULL,
    "fieldMetadataId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "position" double precision NOT NULL,
    "tsVectorFieldMetadataId" uuid NOT NULL,
    "isSystemSideEffect" boolean DEFAULT true NOT NULL
);
CREATE TABLE core."settingsMenuItem" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "frontComponentId" uuid NOT NULL,
    title character varying NOT NULL,
    icon character varying,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    scope core."settingsMenuItem_scope_enum" DEFAULT 'WORKSPACE'::core."settingsMenuItem_scope_enum" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core."signingKey" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "publicKey" character varying NOT NULL,
    "privateKey" character varying,
    "isCurrent" boolean DEFAULT false NOT NULL,
    "revokedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "CHK_signingKey_privateKey_encrypted" CHECK ((("privateKey" IS NULL) OR (("privateKey")::text ~~ 'enc:v2:%'::text)))
);
CREATE TABLE core.skill (
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    label character varying NOT NULL,
    icon character varying,
    description text,
    content text NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "isSystem" boolean DEFAULT false NOT NULL,
    overrides jsonb
);
CREATE TABLE core."timelineActivityType" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    label character varying NOT NULL,
    action character varying,
    icon character varying,
    "objectUniversalIdentifier" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "frontComponentUniversalIdentifier" uuid,
    "targetRelationFieldUniversalIdentifier" uuid,
    "triggerFieldUniversalIdentifiers" uuid[],
    "replacesTimelineActivityTypeUniversalIdentifier" uuid,
    overrides jsonb,
    "isActive" boolean DEFAULT true NOT NULL,
    "happensAtFieldUniversalIdentifier" uuid
);
CREATE TABLE core."twoFactorAuthenticationMethod" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "userWorkspaceId" uuid NOT NULL,
    secret text NOT NULL,
    status core."twoFactorAuthenticationMethod_status_enum" NOT NULL,
    strategy core."twoFactorAuthenticationMethod_strategy_enum" NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "workspaceId" uuid NOT NULL,
    CONSTRAINT "CHK_twoFactorAuthenticationMethod_secret_encrypted" CHECK ((secret ~~ 'enc:v2:%'::text))
);
CREATE TABLE core."unsubscribeTopic" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    name character varying,
    description character varying,
    visibility core."unsubscribeTopic_visibility_enum" DEFAULT 'PRIVATE'::core."unsubscribeTopic_visibility_enum" NOT NULL,
    "workspaceId" uuid NOT NULL
);
CREATE TABLE core."upgradeMigration" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    status character varying NOT NULL,
    attempt integer DEFAULT 1 NOT NULL,
    "executedByVersion" character varying NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "workspaceId" uuid,
    "errorMessage" text,
    "isInitial" boolean DEFAULT false NOT NULL
);
CREATE TABLE core."usageLimit" (
    "workspaceId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "resourceType" character varying NOT NULL,
    "operationType" character varying NOT NULL,
    "spenderType" character varying NOT NULL,
    "spenderId" character varying DEFAULT ''::character varying NOT NULL,
    "limitKind" character varying NOT NULL,
    "periodCount" integer NOT NULL,
    "limitValue" bigint NOT NULL,
    "burstValue" bigint,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "periodUnit" character varying NOT NULL,
    "isInstanceOverride" boolean DEFAULT false NOT NULL,
    unit character varying NOT NULL
);
CREATE TABLE core."user" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "firstName" character varying DEFAULT ''::character varying NOT NULL,
    "lastName" character varying DEFAULT ''::character varying NOT NULL,
    email public.citext NOT NULL,
    "isEmailVerified" boolean DEFAULT false NOT NULL,
    disabled boolean DEFAULT false NOT NULL,
    "passwordHash" character varying,
    "canImpersonate" boolean DEFAULT false NOT NULL,
    "canAccessFullAdminPanel" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    locale character varying DEFAULT 'en'::character varying NOT NULL
);
CREATE TABLE core."userApplicationVariableValue" (
    "workspaceId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "applicationVariableId" uuid NOT NULL,
    scope core."applicationVariable_scope_enum" DEFAULT 'USER'::core."applicationVariable_scope_enum" NOT NULL,
    "userWorkspaceId" uuid NOT NULL,
    value text NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "CHK_userApplicationVariableValue_scope_user" CHECK ((scope = 'USER'::core."applicationVariable_scope_enum")),
    CONSTRAINT "CHK_userApplicationVariableValue_value_encrypted" CHECK ((value ~~ 'enc:v2:%'::text))
);
CREATE TABLE core."userSession" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "tokenHash" text NOT NULL,
    "userId" uuid NOT NULL,
    "workspaceId" uuid,
    "userWorkspaceId" uuid,
    "authProvider" text NOT NULL,
    "isImpersonating" boolean DEFAULT false NOT NULL,
    "impersonatorUserWorkspaceId" uuid,
    "impersonatedUserWorkspaceId" uuid,
    "userAgent" text,
    "ipAddress" text,
    "expiresAt" timestamp with time zone NOT NULL,
    "lastActiveAt" timestamp with time zone NOT NULL,
    "revokedAt" timestamp with time zone,
    "revokedReason" text,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    country text,
    region text,
    city text
);
CREATE TABLE core."userWorkspace" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "userId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    "defaultAvatarUrl" character varying,
    locale character varying DEFAULT 'en'::character varying NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone
);
CREATE TABLE core."validationRule" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "objectMetadataId" uuid NOT NULL,
    "errorFieldMetadataId" uuid,
    name character varying NOT NULL,
    description text,
    icon character varying,
    expression text NOT NULL,
    bindings jsonb DEFAULT '{}'::jsonb NOT NULL,
    message text NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE core.view (
    "universalIdentifier" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name text DEFAULT ''::text NOT NULL,
    "objectMetadataId" uuid NOT NULL,
    type core.view_type_enum DEFAULT 'TABLE'::core.view_type_enum NOT NULL,
    key core.view_key_enum,
    icon text NOT NULL,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "isCompact" boolean DEFAULT false NOT NULL,
    "openRecordIn" core.view_openrecordin_enum DEFAULT 'SIDE_PANEL'::core.view_openrecordin_enum NOT NULL,
    "kanbanAggregateOperation" core.view_kanbanaggregateoperation_enum,
    "kanbanAggregateOperationFieldMetadataId" uuid,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "anyFieldFilterValue" text,
    "calendarLayout" core.view_calendarlayout_enum,
    "calendarFieldMetadataId" uuid,
    "applicationId" uuid NOT NULL,
    visibility core.view_visibility_enum DEFAULT 'WORKSPACE'::core.view_visibility_enum NOT NULL,
    "createdByUserWorkspaceId" uuid,
    "mainGroupByFieldMetadataId" uuid,
    "shouldHideEmptyGroups" boolean DEFAULT false NOT NULL,
    overrides jsonb,
    "isActive" boolean DEFAULT true NOT NULL,
    "isSystemSideEffect" boolean DEFAULT false NOT NULL,
    "kanbanColumnWidth" integer,
    "calendarEndFieldMetadataId" uuid,
    "groupLoadLimit" integer DEFAULT 8 NOT NULL,
    CONSTRAINT "CHK_VIEW_CALENDAR_INTEGRITY" CHECK (((type <> ALL (ARRAY['CALENDAR'::core.view_type_enum, 'CALENDAR_WIDGET'::core.view_type_enum])) OR (("calendarLayout" IS NOT NULL) AND ("calendarFieldMetadataId" IS NOT NULL))))
);
CREATE TABLE core."viewField" (
    "universalIdentifier" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "fieldMetadataId" uuid NOT NULL,
    "isVisible" boolean DEFAULT true NOT NULL,
    size integer DEFAULT 0 NOT NULL,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "aggregateOperation" core."viewField_aggregateoperation_enum",
    "viewId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "applicationId" uuid NOT NULL,
    "viewFieldGroupId" uuid,
    overrides jsonb,
    "isActive" boolean DEFAULT true NOT NULL,
    "isSystemSideEffect" boolean DEFAULT false NOT NULL
);
CREATE TABLE core."viewFieldGroup" (
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name text NOT NULL,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "isVisible" boolean DEFAULT true NOT NULL,
    "viewId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    overrides jsonb,
    "isActive" boolean DEFAULT true NOT NULL,
    "isSystemSideEffect" boolean DEFAULT false NOT NULL
);
CREATE TABLE core."viewFilter" (
    "universalIdentifier" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "fieldMetadataId" uuid NOT NULL,
    operand core."viewFilter_operand_enum" DEFAULT 'CONTAINS'::core."viewFilter_operand_enum" NOT NULL,
    value jsonb NOT NULL,
    "viewFilterGroupId" uuid,
    "positionInViewFilterGroup" double precision,
    "subFieldName" text,
    "viewId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "applicationId" uuid NOT NULL,
    "relationTargetFieldMetadataId" uuid
);
CREATE TABLE core."viewFilterGroup" (
    "universalIdentifier" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "parentViewFilterGroupId" uuid,
    "logicalOperator" core."viewFilterGroup_logicaloperator_enum" DEFAULT 'AND'::core."viewFilterGroup_logicaloperator_enum" NOT NULL,
    "positionInViewFilterGroup" double precision,
    "viewId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "applicationId" uuid NOT NULL
);
CREATE TABLE core."viewGroup" (
    "universalIdentifier" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "isVisible" boolean DEFAULT true NOT NULL,
    "fieldValue" text NOT NULL,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "viewId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "applicationId" uuid NOT NULL
);
CREATE TABLE core."viewSort" (
    "universalIdentifier" uuid NOT NULL,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "fieldMetadataId" uuid NOT NULL,
    direction core."viewSort_direction_enum" DEFAULT 'ASC'::core."viewSort_direction_enum" NOT NULL,
    "viewId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "applicationId" uuid NOT NULL,
    "subFieldName" character varying
);
CREATE TABLE core.webhook (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "targetUrl" character varying NOT NULL,
    operations text[] DEFAULT '{*.*}'::text[] NOT NULL,
    description character varying,
    secret character varying NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL
);
CREATE TABLE core.workflow (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name text,
    "lastPublishedVersionId" uuid,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "workspaceWorkflowId" uuid,
    "lastPublishedCoreWorkflowVersionId" uuid,
    visibility character varying DEFAULT 'WORKSPACE'::character varying NOT NULL,
    "createdByUserWorkspaceId" uuid,
    "versionDefinitionHash" text,
    "isSystem" boolean DEFAULT false NOT NULL
);
CREATE TABLE core."workflowVersion" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    triggers jsonb,
    steps jsonb,
    status core."workflowVersion_status_enum" DEFAULT 'DRAFT'::core."workflowVersion_status_enum" NOT NULL,
    "workflowId" uuid,
    "workspaceId" uuid NOT NULL,
    "universalIdentifier" uuid NOT NULL,
    "applicationId" uuid NOT NULL,
    "coreWorkflowId" uuid NOT NULL,
    "workspaceWorkflowVersionId" uuid,
    "isSystemSideEffect" boolean DEFAULT false NOT NULL
);
CREATE TABLE core.workspace (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "displayName" character varying,
    logo character varying,
    "inviteHash" character varying,
    "deletedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "allowImpersonation" boolean DEFAULT true NOT NULL,
    "isPublicInviteLinkEnabled" boolean DEFAULT true NOT NULL,
    "activationStatus" core."workspace_activationStatus_enum" DEFAULT 'INACTIVE'::core."workspace_activationStatus_enum" NOT NULL,
    "metadataVersion" integer DEFAULT 1 NOT NULL,
    "databaseSchema" character varying,
    subdomain character varying NOT NULL,
    "customDomain" character varying,
    "isGoogleAuthEnabled" boolean DEFAULT true NOT NULL,
    "isTwoFactorAuthenticationEnforced" boolean DEFAULT false NOT NULL,
    "isPasswordAuthEnabled" boolean DEFAULT true NOT NULL,
    "isMicrosoftAuthEnabled" boolean DEFAULT true NOT NULL,
    "isCustomDomainEnabled" boolean DEFAULT false NOT NULL,
    "defaultRoleId" uuid,
    "trashRetentionDays" integer DEFAULT 14 NOT NULL,
    "isGoogleAuthBypassEnabled" boolean DEFAULT false NOT NULL,
    "isPasswordAuthBypassEnabled" boolean DEFAULT false NOT NULL,
    "isMicrosoftAuthBypassEnabled" boolean DEFAULT false NOT NULL,
    "workspaceCustomApplicationId" uuid NOT NULL,
    "editableProfileFields" character varying[] DEFAULT '{email,profilePicture,firstName,lastName}'::character varying[],
    "eventLogRetentionDays" integer DEFAULT 3 NOT NULL,
    "suspendedAt" timestamp with time zone,
    "aiAdditionalInstructions" text,
    "logoFileId" uuid,
    "isInternalMessagesImportEnabled" boolean DEFAULT false NOT NULL,
    "workspaceDiscoverability" core.workspace_discoverability_enum DEFAULT 'PUBLIC'::core.workspace_discoverability_enum NOT NULL,
    "aiChatModelTier" character varying DEFAULT 'fast'::character varying NOT NULL,
    "aiAgentModelTier" character varying DEFAULT 'fast'::character varying NOT NULL,
    "isAutoModelSelectionEnabled" boolean DEFAULT true NOT NULL,
    "aiModelIdByTier" jsonb DEFAULT '{}'::jsonb NOT NULL,
    "aiEvaluationModelId" text,
    "allowedIframeOrigins" character varying[] DEFAULT '{}'::character varying[] NOT NULL,
    "isCampaignClickTrackingEnabled" boolean DEFAULT false NOT NULL,
    "isCampaignOpenTrackingEnabled" boolean DEFAULT false NOT NULL,
    "aiChatDirectMessageAssistantMode" character varying DEFAULT 'MENTION_ONLY'::character varying NOT NULL,
    "aiChatInboxAssistantMode" character varying DEFAULT 'AUTOMATIC'::character varying NOT NULL,
    CONSTRAINT onboarded_workspace_requires_default_role CHECK ((("activationStatus" = ANY (ARRAY['PENDING_CREATION'::core."workspace_activationStatus_enum", 'ONGOING_CREATION'::core."workspace_activationStatus_enum"])) OR ("defaultRoleId" IS NOT NULL))),
    CONSTRAINT workspace_requires_database_schema CHECK ((("activationStatus" = ANY (ARRAY['PENDING_CREATION'::core."workspace_activationStatus_enum", 'ONGOING_CREATION'::core."workspace_activationStatus_enum"])) OR (("databaseSchema" IS NOT NULL) AND (("databaseSchema")::text <> ''::text))))
);
CREATE TABLE core."workspaceSSOIdentityProvider" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    status core."workspaceSSOIdentityProvider_status_enum" DEFAULT 'Active'::core."workspaceSSOIdentityProvider_status_enum" NOT NULL,
    "workspaceId" uuid NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    type core."workspaceSSOIdentityProvider_type_enum" DEFAULT 'OIDC'::core."workspaceSSOIdentityProvider_type_enum" NOT NULL,
    issuer character varying NOT NULL,
    "clientID" character varying,
    "clientSecret" character varying,
    "ssoURL" character varying,
    certificate character varying,
    fingerprint character varying
);
ALTER TABLE ONLY core._typeorm_migrations ALTER COLUMN id SET DEFAULT nextval('core._typeorm_migrations_id_seq'::regclass);
INSERT INTO core."upgradeMigration" VALUES
	('97cedf90-32c9-4658-ac2d-8f78675e33ba', '1.21.0_AddViewFieldGroupIdIndexOnViewFieldFastInstanceCommand_1775129420309', 'completed', 1, 'unknown', '2026-12-10 19:39:32.407958+00', NULL, NULL, false),
	('e30438a6-18a6-40cc-a78f-585fea25b671', '1.21.0_MigrateMessagingCalendarToCoreFastInstanceCommand_1775165049548', 'completed', 1, 'unknown', '2026-12-10 19:39:32.439778+00', NULL, NULL, false),
	('13f68591-78e3-4f1a-b5e3-faae93d7eab5', '1.21.0_AddEmailThreadWidgetTypeFastInstanceCommand_1775200000000', 'completed', 1, 'unknown', '2026-12-10 19:39:32.471498+00', NULL, NULL, false),
	('1327f51e-6bcf-4ea9-a7c0-d53dac9bbbd7', '1.22.0_AddPermissionFlagRoleIdIndexFastInstanceCommand_1775749486425', 'completed', 1, 'unknown', '2026-12-10 19:39:32.539704+00', NULL, NULL, false),
	('a5a249d7-01e2-40ca-818c-3091df97f6a8', '1.22.0_AddWorkspaceIdToIndirectEntitiesFastInstanceCommand_1775758621017', 'completed', 1, 'unknown', '2026-12-10 19:39:32.562527+00', NULL, NULL, false),
	('56bc2d64-186a-4dd9-9e71-18f497344164', '1.22.0_AddWorkspaceIdIndexesAndFksFastInstanceCommand_1775761294897', 'completed', 1, 'unknown', '2026-12-10 19:39:32.574912+00', NULL, NULL, false),
	('f226ab4b-f874-4c72-8913-70a1bf077de5', '1.22.0_DropObjectMetadataDataSourceFkFastInstanceCommand_1775804361516', 'completed', 1, 'unknown', '2026-12-10 19:39:32.678033+00', NULL, NULL, false),
	('b5880798-b848-4588-9170-6503a2db073d', '1.22.0_AddCreditBalanceToBillingCustomerFastInstanceCommand_1776078919203', 'completed', 1, 'unknown', '2026-12-10 19:39:32.693755+00', NULL, NULL, false),
	('445d84c3-a174-4482-980c-d0c11ab076da', '1.22.0_BackfillWorkspaceIdOnIndirectEntitiesSlowInstanceCommand_1775758621018', 'completed', 1, 'unknown', '2026-12-10 19:39:32.709951+00', NULL, NULL, false),
	('8a7153c0-84f0-4d1c-8589-4b5f2d4561b2', '1.23.0_AddConditionalAvailabilityExpressionToPageLayoutWidgetFastInstanceCommand_1775654781000', 'completed', 1, 'unknown', '2026-12-10 19:39:32.723991+00', NULL, NULL, false),
	('65898c75-93fb-445e-b70f-1c58ec2b08fc', '1.23.0_AddTableWidgetViewTypeFastInstanceCommand_1775752190522', 'completed', 1, 'unknown', '2026-12-10 19:39:32.735661+00', NULL, NULL, false),
	('d7aa5767-d889-472b-8f8f-85741caa1912', '1.23.0_AddStandalonePageFastInstanceCommand_1775752781995', 'completed', 1, 'unknown', '2026-12-10 19:39:32.747577+00', NULL, NULL, false),
	('c6dafb2e-2c98-4585-98d5-a92acef25515', '1.23.0_AddGlobalObjectContextToCommandMenuItemAvailabilityTypeFastInstanceCommand_1776090711153', 'completed', 1, 'unknown', '2026-12-10 19:39:32.899566+00', NULL, NULL, false),
	('2ae68afe-50ae-4f2a-80bf-dea43fa027ea', '1.23.0_AddPageLayoutIdToCommandMenuItemFastInstanceCommand_1776168404836', 'completed', 1, 'unknown', '2026-12-10 19:39:32.970662+00', NULL, NULL, false),
	('dec16d84-ca0e-4b87-9d44-cb5d714db1ff', '1.23.0_DropWorkspaceVersionColumnFastInstanceCommand_1785000000000', 'completed', 1, 'unknown', '2026-12-10 19:39:32.992789+00', NULL, NULL, false),
	('04e78aad-9ec2-4435-bc61-af8b341da5da', '2.1.0_AddIsPreInstalledToApplicationRegistrationFastInstanceCommand_1776886452831', 'completed', 1, 'unknown', '2026-12-10 19:39:33.004875+00', NULL, NULL, false),
	('afd102e1-4fb4-4593-9454-41e9ddb99cfd', '2.1.0_AddProviderExecutedToAgentMessagePartFastInstanceCommand_1777012800000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.015297+00', NULL, NULL, false),
	('8f40d7f8-9153-4e6b-9daf-5e98e8244b63', '2.1.0_BackfillPageLayoutWidgetPositionSlowInstanceCommand_1795000002000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.025972+00', NULL, NULL, false),
	('8ec98a48-7670-4741-a11b-a6dc0219303d', '2.2.0_AddCacheTokensToAgentChatThreadFastInstanceCommand_1777455269302', 'completed', 1, 'unknown', '2026-12-10 19:39:33.036212+00', NULL, NULL, false),
	('ab3d61d6-7432-4ba5-8c4a-ae68a6d10db0', '2.2.0_AddLogoToApplicationFastInstanceCommand_1777539664664', 'completed', 1, 'unknown', '2026-12-10 19:39:33.047197+00', NULL, NULL, false),
	('5903eb18-25d5-4a5e-b02d-716c152c0752', '2.3.0_AddSubFieldNameToViewSortEarlyFastInstanceCommand_1747234200000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.058055+00', NULL, NULL, false),
	('9c1725b7-6fb9-4f98-864f-1f7a4ddb527c', '2.3.0_AddRelationTargetFieldMetadataIdToViewFilterEarlyFastInstanceCommand_1747234300000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.077699+00', NULL, NULL, false),
	('98241f76-c8e0-4c4a-937f-c7e2444a8eac', '2.3.0_AddUpgradeMigrationWorkspaceIdIndexFastInstanceCommand_1777308014234', 'completed', 1, 'unknown', '2026-12-10 19:39:33.087025+00', NULL, NULL, false),
	('9175f4df-c14e-4228-addd-37be3d8184d9', '2.3.0_AddDeletedAtToAgentChatThreadFastInstanceCommand_1777682000000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.106754+00', NULL, NULL, false),
	('eaf6013c-ee82-4343-ad85-90cb7ae20bfc', '2.3.0_ConnectionProviderSyncableEntityFastInstanceCommand_1777896012579', 'completed', 1, 'unknown', '2026-12-10 19:39:33.127958+00', NULL, NULL, false),
	('c5ec08a5-8e66-4344-9b91-9bda4f779442', '2.3.0_RemoveUserDefaultAvatarUrlFastInstanceCommand_1777915958318', 'completed', 1, 'unknown', '2026-12-10 19:39:33.208287+00', NULL, NULL, false),
	('d1f74dbb-80c9-4c7e-b0ad-36fe03291862', '2.3.0_TransformApplicationVariableToSyncableEntityFastInstanceCommand_1777966965587', 'completed', 1, 'unknown', '2026-12-10 19:39:33.219191+00', NULL, NULL, false),
	('7940dcb2-a998-42aa-aeab-4d235f2fad3d', '2.3.0_AddToolAndWorkflowActionTriggerSettingsFastInstanceCommand_1797000001000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.230767+00', NULL, NULL, false),
	('61819a95-8f4b-4200-a82f-fb6a37beae9f', '2.3.0_BackfillApplicationVariableUniversalIdentifierSlowInstanceCommand_1777966965588', 'completed', 1, 'unknown', '2026-12-10 19:39:33.241925+00', NULL, NULL, false),
	('439d2a18-f0e4-4ec9-ba96-57639bc59e4e', '2.3.0_MigrateToolTriggerSettingsSlowInstanceCommand_1797000002000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.26925+00', NULL, NULL, false),
	('e7f751dc-84ec-455f-8d47-5c1c0a411768', '2.4.0_AddRelationTargetFieldMetadataIdToViewFilterEarly2_4FastInstanceCommand_1747234400000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.27926+00', NULL, NULL, false),
	('827126c5-f25b-414a-9883-7ac9f8f4fdcf', '2.4.0_AddMetadataToBillingPriceFastInstanceCommand_1777100000000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.289537+00', NULL, NULL, false),
	('864198f8-9fa8-4075-ab69-51e6fdc1451f', '2.4.0_AddEmailGroupChannelTypeFastInstanceCommand_1778256809018', 'completed', 1, 'unknown', '2026-12-10 19:39:33.299667+00', NULL, NULL, false),
	('8e074782-dfe0-4c4a-82ac-b8b9268ce7a8', '2.4.0_AddApplicationIdToPublicDomainFastInstanceCommand_1798000003000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.327669+00', NULL, NULL, false),
	('1fe4bf23-bb7d-465e-814f-f4c098e0ad60', '2.5.0_AddRelationTargetFieldMetadataIdToViewFilterEarly2_5FastInstanceCommand_1747234500000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.363563+00', NULL, NULL, false),
	('6eb6783f-bdfe-4216-bf20-0fa745f72adb', '2.5.0_AddSubFieldNameToViewSortFastInstanceCommand_1778502963794', 'completed', 1, 'unknown', '2026-12-10 19:39:33.374141+00', NULL, NULL, false),
	('dfe48952-36eb-42b5-aa1d-5bb8aca164cd', '2.5.0_AddIsInternalMessagesImportEnabledFastInstanceCommand_1778525104406', 'completed', 1, 'unknown', '2026-12-10 19:39:33.392637+00', NULL, NULL, false),
	('e36ca8b5-a0d3-4ff1-995f-7acfb7b9b34b', '2.5.0_CreateSigningKeyTableFastInstanceCommand_1778550000000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.406676+00', NULL, NULL, false),
	('0e51f5a8-84ff-478a-acda-e85cd118da84', '2.5.0_DropPostgresCredentialsTableFastInstanceCommand_1798500000000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.457682+00', NULL, NULL, false),
	('6bfa54b3-6c39-4af4-9929-62bbee9e62ad', '2.5.0_EncryptConnectedAccountTokensSlowInstanceCommand_1798000004000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.472347+00', NULL, NULL, false),
	('b8af6c9a-8b69-4553-b816-c77d74901335', '2.5.0_EncryptApplicationVariableSlowInstanceCommand_1798000005000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.483542+00', NULL, NULL, false),
	('5119ff30-cba3-454b-adb1-1e0b6ac41a09', '2.5.0_EncryptApplicationRegistrationVariableSlowInstanceCommand_1798000006000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.495959+00', NULL, NULL, false),
	('556e0f69-314a-4d02-99da-cfca6c4a5db6', '2.5.0_EncryptSigningKeyPrivateKeysSlowInstanceCommand_1798000007000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.507643+00', NULL, NULL, false),
	('3c7c2a36-ce73-4731-976f-8b05e095df49', '2.5.0_EncryptSensitiveConfigStorageSlowInstanceCommand_1798000008000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.517685+00', NULL, NULL, false),
	('a1401f94-a69c-4dd9-a43d-057e289dbcef', '2.5.0_EncryptTotpSecretsSlowInstanceCommand_1798000009000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.530106+00', NULL, NULL, false),
	('89b0c145-3220-4420-b8ef-2f3f5efe39cb', '2.6.0_RenamePermissionFlagToRolePermissionFlagFastInstanceCommand_1778235340020', 'completed', 1, 'unknown', '2026-12-10 19:39:33.541827+00', NULL, NULL, false),
	('1c401619-1dca-4638-ba1c-8b2f073d9a0d', '2.6.0_PermissionFlagSyncableEntityFastInstanceCommand_1778235340021', 'completed', 1, 'unknown', '2026-12-10 19:39:33.574619+00', NULL, NULL, false),
	('2a9fc7a6-c401-4781-96ff-58d075978373', '2.6.0_LinkRolePermissionFlagToPermissionFlagFastInstanceCommand_1778235340022', 'completed', 1, 'unknown', '2026-12-10 19:39:33.637432+00', NULL, NULL, false),
	('18d9c609-abab-4d7e-a48b-f974e8a321b2', '2.6.0_AddRelationTargetFieldMetadataIdToViewFilterFastInstanceCommand_1798000005000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.668521+00', NULL, NULL, false),
	('ea88649e-985f-41f2-b45e-c0bf24ff40ea', '2.6.0_AddChannelSyncStageIndexesFastInstanceCommand_1798000010000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.692463+00', NULL, NULL, false),
	('32d0e549-4ed3-477d-8e55-c6c4b65e8382', '2.6.0_BackfillRolePermissionFlagPermissionFlagIdSlowInstanceCommand_1778235340023', 'completed', 1, 'unknown', '2026-12-10 19:39:33.724822+00', NULL, NULL, false),
	('3cbbe84e-c1f2-465f-8dc3-c3e7ec77e44b', '2.7.0_FinalizeRolePermissionFlagCutoverFastInstanceCommand_1779600000000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.736533+00', NULL, NULL, false),
	('124f241f-00ab-45ff-92f4-1d4065ccb0d5', '2.7.0_EncryptConnectionParametersSlowInstanceCommand_1798000010000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.748688+00', NULL, NULL, false),
	('2aaec1c0-b5bd-41a2-9eec-bb4c43cb5a8d', '2.8.0_AddSubFieldNameToIndexFieldMetadataFastInstanceCommand_1798200000000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.761429+00', NULL, NULL, false),
	('c3008c92-dc05-49d8-a875-7ee11ed14a31', '2.8.0_DropFieldMetadataIsUniqueColumnFastInstanceCommand_1798300000000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.783254+00', NULL, NULL, false),
	('02766224-54ac-45bc-825e-53ea7c8d4110', '2.9.0_EmailingDomainTenantStatusAndGlobalUniquenessFastInstanceCommand_1799000020000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.794056+00', NULL, NULL, false),
	('c3bfdb64-cac0-43a4-ba6d-c7b1a27db587', '2.9.0_AddLogicFunctionExecutionModeFastInstanceCommand_1799000030000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.815427+00', NULL, NULL, false),
	('87fa6e77-f423-4524-be18-41249b2183d9', '2.9.0_EncryptNonSecretApplicationVariableSlowInstanceCommand_1798400000000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.82641+00', NULL, NULL, false),
	('15fabff8-8603-4067-89f5-bf3b11db6732', '2.9.0_MigrateAiModelPreferencesSlowInstanceCommand_1799000010000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.837252+00', NULL, NULL, false),
	('cc2e55f3-f83c-4b3b-95e1-eadd47585fb8', '2.11.0_DropEmailingDomainDriverColumnFastInstanceCommand_1780926908000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.849153+00', NULL, NULL, false),
	('ea95b954-5409-4c40-97d2-3004da41ccec', '2.12.0_DropIsCustomFromObjectAndFieldMetadataFastInstanceCommand_1780579070012', 'completed', 1, 'unknown', '2026-12-10 19:39:33.86338+00', NULL, NULL, false),
	('c4e9af94-6d86-47dd-a15d-c300c9ab2e3c', '2.12.0_ViewOverridableEntityFastInstanceCommand_1781114009075', 'completed', 1, 'unknown', '2026-12-10 19:39:33.874387+00', NULL, NULL, false),
	('b5fb28c8-1278-4c56-b69e-654c5bf419b9', '2.13.0_AddEmailingDomainUnsubscribeHostFastInstanceCommand_1780088214774', 'completed', 1, 'unknown', '2026-12-10 19:39:33.885534+00', NULL, NULL, false),
	('c501770f-eab2-4ea1-8edd-e8353f9a9844', '2.13.0_AddArchivedAtToConnectedAccountFastInstanceCommand_1781171103000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.898178+00', NULL, NULL, false),
	('cc8892d1-7a8a-4390-b269-d2690702f098', '2.13.0_CreateMessageSuppressionCoreTableFastInstanceCommand_1781250000000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.909056+00', NULL, NULL, false),
	('1a80b12b-ec8e-4c9d-91f9-d7489b1edee6', '2.13.0_CommandMenuItemOverridableEntityFastInstanceCommand_1781253016028', 'completed', 1, 'unknown', '2026-12-10 19:39:33.967879+00', NULL, NULL, false),
	('db6294dd-658b-403a-80a1-2fcd5f53a0b6', '2.13.0_CreateUnsubscribeTopicCoreTableFastInstanceCommand_1781260000000', 'completed', 1, 'unknown', '2026-12-10 19:39:33.979213+00', NULL, NULL, false),
	('3c4e372d-47db-4b6d-a7bc-7a6dee9dc736', '2.13.0_RenameIsUiReadOnlyToIsUiEditableFastInstanceCommand_1781277453604', 'completed', 1, 'unknown', '2026-12-10 19:39:34.019171+00', NULL, NULL, false),
	('60771c08-1977-4c85-b80f-ec06b6bd51c0', '2.13.0_BackfillNonUiCreatableStandardSystemObjectsSlowInstanceCommand_1781277480000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.031343+00', NULL, NULL, false),
	('e15bf21d-e508-47e1-925a-7e2323e82d3b', '2.14.0_SetTableWidgetViewsVisibilityToWorkspaceSlowInstanceCommand_1781515653781', 'completed', 1, 'unknown', '2026-12-10 19:39:34.042119+00', NULL, NULL, false),
	('4b2fd7f8-1c11-4bfd-937e-8cfc9952c2de', '2.15.0_AddHasPaymentMethodToBillingCustomerFastInstanceCommand_1781280240009', 'completed', 1, 'unknown', '2026-12-10 19:39:34.054689+00', NULL, NULL, false),
	('492707a9-7eda-4d8c-be2c-77aaf459b64a', '2.15.0_AddIsSystemSideEffectFastInstanceCommand_1781600000000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.065892+00', NULL, NULL, false),
	('fa580d53-c197-4392-8822-5d937f8a0cd0', '2.15.0_AddFolderImportToMessageFolderPendingSyncActionFastInstanceCommand_1781714499016', 'completed', 1, 'unknown', '2026-12-10 19:39:34.078525+00', NULL, NULL, false),
	('344b28a8-a566-42b9-bb7c-7dd431490c87', '2.15.0_AddViewKanbanColumnWidthFastInstanceCommand_1781900000000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.110844+00', NULL, NULL, false),
	('2aa79f5a-ebd0-46a0-9baa-99c95afcbfb6', '2.15.0_BackfillConnectionSecuritySlowInstanceCommand_1781461753981', 'completed', 1, 'unknown', '2026-12-10 19:39:34.120501+00', NULL, NULL, false),
	('53f362f5-a00d-4a1c-ac5b-6968bc2f5d07', '2.16.0_AddChannelWebhookSubscriptionFieldsFastInstanceCommand_1782152096938', 'completed', 1, 'unknown', '2026-12-10 19:39:34.132657+00', NULL, NULL, false),
	('5e096ee5-a66e-455f-a7b0-69fd0e34e131', '2.16.0_AddUniversalIdentifierAndApplicationIdToSearchFieldMetadataFastInstanceCommand_1782200000000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.144806+00', NULL, NULL, false),
	('063d3996-0ba6-4071-807a-0fb2436e61a7', '2.16.0_AddServerTriggerSettingsToLogicFunctionFastInstanceCommand_1782211913427', 'completed', 1, 'unknown', '2026-12-10 19:39:34.167207+00', NULL, NULL, false),
	('adf23236-9ef6-4d6a-9401-598053a8c2c1', '2.16.0_AddPrimaryPublicDomainToApplicationFastInstanceCommand_1782281874768', 'completed', 1, 'unknown', '2026-12-10 19:39:34.178215+00', NULL, NULL, false),
	('d80570d9-26e8-4d09-8efc-4c7d2ebb568d', '2.16.0_MakePublicDomainApplicationIdNotNullSlowInstanceCommand_1782281874769', 'completed', 1, 'unknown', '2026-12-10 19:39:34.190445+00', NULL, NULL, false),
	('ccafa821-3f4e-4d2c-96b1-c0f1659f44c8', '2.17.0_CreateDpaAgreementCoreTableFastInstanceCommand_1801000020000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.200587+00', NULL, NULL, false),
	('fc7538ae-2f72-4349-9425-faa087f3083c', '2.17.0_CreateApplicationTranslationCoreTableFastInstanceCommand_1801000100000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.240525+00', NULL, NULL, false),
	('5520028f-a85a-48bf-bf3b-a198e0643b5a', '2.18.0_AddTsVectorFieldMetadataIdToSearchFieldMetadataFastInstanceCommand_1810000001000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.299719+00', NULL, NULL, false),
	('8a604fea-c1d3-4790-845b-a9d4563abb90', '2.18.0_BackfillTsVectorFieldMetadataIdOnSearchFieldMetadataSlowInstanceCommand_1810000003000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.314895+00', NULL, NULL, false),
	('f95981a7-19bf-416c-861e-55758fbbc7a1', '2.19.0_AddMetadataOverridesColumnFastInstanceCommand_1782986475000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.326348+00', NULL, NULL, false),
	('197c7394-774a-4c86-98cc-82c1a6c7ebb1', '2.19.0_AddLastStreamErrorToAgentChatThreadFastInstanceCommand_1782996657000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.337469+00', NULL, NULL, false),
	('f46b3003-5849-430d-9de2-c5b31ca91a0a', '2.19.0_AddPendingQuestionMessageIdToAgentChatThreadFastInstanceCommand_1782999138000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.349453+00', NULL, NULL, false),
	('3b3d3220-eebe-4aac-8f78-00c5697628b3', '2.19.0_AddWorkspaceDiscoverabilityToWorkspaceFastInstanceCommand_1783004140000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.362859+00', NULL, NULL, false),
	('be62a65b-0036-4e0c-9fec-8c03a51dae13', '2.19.0_AddLogoFileIdToApplicationFastInstanceCommand_1783062755137', 'completed', 1, 'unknown', '2026-12-10 19:39:34.374236+00', NULL, NULL, false),
	('018d8a33-af98-45c0-9bb9-3fc7638bef7b', '2.19.0_AddTypeAndOptionsToApplicationVariablesFastInstanceCommand_1783065514000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.39616+00', NULL, NULL, false),
	('71c358e8-13a2-4aa9-9153-9b9bb602052f', '2.19.0_AddLogoToApplicationRegistrationFastInstanceCommand_1783069672191', 'completed', 1, 'unknown', '2026-12-10 19:39:34.407558+00', NULL, NULL, false),
	('d06b9f50-91ec-40ee-bcad-ca95f4693632', '2.19.0_AddDisplayFieldsToApplicationRegistrationFastInstanceCommand_1783073776590', 'completed', 1, 'unknown', '2026-12-10 19:39:34.418376+00', NULL, NULL, false),
	('60d38e18-1180-44c9-bdd0-5f34d6bafc2d', '2.19.0_AddStatusToFileFastInstanceCommand_1783082964705', 'completed', 1, 'unknown', '2026-12-10 19:39:34.431433+00', NULL, NULL, false),
	('1e162cad-4269-44e9-afcc-4d0cad37c31f', '2.19.0_AddPendingMimeCheckToFileFastInstanceCommand_1783094691548', 'completed', 1, 'unknown', '2026-12-10 19:39:34.451891+00', NULL, NULL, false),
	('848fbdcb-b108-465c-9010-ed4268378b88', '2.19.0_BackfillMetadataOverridesSlowInstanceCommand_1782986476000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.465344+00', NULL, NULL, false),
	('04642ba0-3f52-4adc-b3df-0d669ab5567f', '2.19.0_BackfillLogoOnApplicationRegistrationSlowInstanceCommand_1783069673191', 'completed', 1, 'unknown', '2026-12-10 19:39:34.476241+00', NULL, NULL, false),
	('0db84a35-53f6-4bc9-8d84-a99ea7ccbbc0', '2.19.0_BackfillDisplayFieldsOnApplicationRegistrationSlowInstanceCommand_1783073776591', 'completed', 1, 'unknown', '2026-12-10 19:39:34.486656+00', NULL, NULL, false),
	('16931b3e-7d99-4c5b-8031-70e3ec0bac61', '2.19.0_BackfillIsFeaturedOnApplicationRegistrationSlowInstanceCommand_1783120000000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.497835+00', NULL, NULL, false),
	('9f16b04a-aa59-462c-9716-48481790b612', '2.20.0_AllowServerScopedFileFastInstanceCommand_1783499671541', 'completed', 1, 'unknown', '2026-12-10 19:39:34.508414+00', NULL, NULL, false),
	('6befea95-c60e-4104-bf4f-81e2d9cdfc8f', '2.20.0_DropMetadataStandardOverridesColumnFastInstanceCommand_1783511477234', 'completed', 1, 'unknown', '2026-12-10 19:39:34.551352+00', NULL, NULL, false),
	('e4e26323-d663-4333-88ce-3346e9695dd7', '2.20.0_CreateWorkflowVersionCoreTableFastInstanceCommand_1783512000000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.563565+00', NULL, NULL, false),
	('e37abe86-dc51-4022-a113-6012c75afad8', '2.20.0_RenameIsFeaturedToIsVettedOnApplicationRegistrationFastInstanceCommand_1783527064000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.61673+00', NULL, NULL, false),
	('9b0fc18c-c9c1-4efa-a1d3-7a09c789b3bd', '2.20.0_AddIsSystemSideEffectToSearchFieldMetadataFastInstanceCommand_1783580127637', 'completed', 1, 'unknown', '2026-12-10 19:39:34.627611+00', NULL, NULL, false),
	('878a42da-fffb-4be4-a20c-caf29712a279', '2.20.0_CreateWorkflowCoreTableFastInstanceCommand_1783603454479', 'completed', 1, 'unknown', '2026-12-10 19:39:34.639066+00', NULL, NULL, false),
	('dc75fe84-2049-4498-a5a0-1fc11a27dcdc', '2.20.0_AddWorkflowVersionSyncableColumnsFastInstanceCommand_1783603454480', 'completed', 1, 'unknown', '2026-12-10 19:39:34.710364+00', NULL, NULL, false),
	('c8e60727-b484-4fdb-b08d-bfb5e179fcf6', '2.20.0_AddGalleryImagesToApplicationRegistrationFastInstanceCommand_1783615890055', 'completed', 1, 'unknown', '2026-12-10 19:39:34.741422+00', NULL, NULL, false),
	('b980b20a-3a6e-4622-b642-78c73b154cd8', '2.20.0_BackfillNameFieldIsSystemSideEffectSlowInstanceCommand_1783529458168', 'completed', 1, 'unknown', '2026-12-10 19:39:34.753398+00', NULL, NULL, false),
	('ff29ce7f-86c8-4a73-b2da-165c3927ca4f', '2.20.0_BackfillGalleryImagesOnApplicationRegistrationSlowInstanceCommand_1783615890056', 'completed', 1, 'unknown', '2026-12-10 19:39:34.763592+00', NULL, NULL, false),
	('82451514-f4d0-46b2-bea9-24194fda8bdf', '2.21.0_AddLogoFileIdToApplicationRegistrationFastInstanceCommand_1783945979243', 'completed', 1, 'unknown', '2026-12-10 19:39:34.774433+00', NULL, NULL, false),
	('dcf84195-8d6a-4271-8431-b326ab2ae680', '2.21.0_BackfillWorkspaceDatabaseSchemaSlowInstanceCommand_1783934147089', 'completed', 1, 'unknown', '2026-12-10 19:39:34.796575+00', NULL, NULL, false),
	('4ebdb41d-5e7b-4975-aea2-e1042cb89132', '2.22.0_AddCalendarEndFieldMetadataIdToViewFastInstanceCommand_1783956795000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.808352+00', NULL, NULL, false),
	('0f088177-8db2-446c-96ab-b7a440ff9945', '2.22.0_AddCreatedWorkspaceActivationStatusSlowInstanceCommand_1784106205000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.829423+00', NULL, NULL, false),
	('ee200344-ff76-4663-b084-8025b45c091f', '2.23.0_AddAutoUpgradeToApplicationFastInstanceCommand_1784297307235', 'completed', 1, 'unknown', '2026-12-10 19:39:34.908652+00', NULL, NULL, false),
	('9b66d48b-28e7-4976-9114-2f9a4ce05c45', '2.23.0_AddKanbanAndCalendarWidgetViewTypesFastInstanceCommand_1784620626405', 'completed', 1, 'unknown', '2026-12-10 19:39:34.919628+00', NULL, NULL, false),
	('f151bae5-8377-40af-9c55-8577ddb780dc', '2.23.0_WidenViewCalendarIntegrityConstraintFastInstanceCommand_1784620626406', 'completed', 1, 'unknown', '2026-12-10 19:39:34.930327+00', NULL, NULL, false),
	('b348d585-6e52-425e-9471-21c5a9cac89d', '2.23.0_AddSdkClientCoreChecksumToApplicationFastInstanceCommand_1784625638000', 'completed', 1, 'unknown', '2026-12-10 19:39:34.941794+00', NULL, NULL, false),
	('18bfec57-021d-4a68-895f-6cb87450e51a', '2.23.0_AddApplicationIdToKeyValuePairFastInstanceCommand_1784659343818', 'completed', 1, 'unknown', '2026-12-10 19:39:34.952491+00', NULL, NULL, false),
	('1dbeea8b-28e2-445d-8337-bd54e4e0cbb4', '2.23.0_AddLogoFileIdToApplicationRegistration2_23FastInstanceCommand_1784823473532', 'completed', 1, 'unknown', '2026-12-10 19:39:35.030999+00', NULL, NULL, false),
	('5b646afb-11af-49f2-a54e-fbaa285f5aea', '2.23.0_BackfillCreatedWorkspaceActivationStatusSlowInstanceCommand_1784286705000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.049857+00', NULL, NULL, false),
	('1c4fa794-176e-4cfd-bb1c-0d59d78cd4ee', '2.23.0_UnlistUnclaimedNpmApplicationRegistrationsSlowInstanceCommand_1784322591746', 'completed', 1, 'unknown', '2026-12-10 19:39:35.061681+00', NULL, NULL, false),
	('65226079-b6dd-4a8f-8a16-8004b1895e93', '2.23.0_AddStatusesToBillingSubscriptionIndexSlowInstanceCommand_1784650048045', 'completed', 1, 'unknown', '2026-12-10 19:39:35.072538+00', NULL, NULL, false),
	('de0d3aa6-3538-43c0-85d9-263789230a7d', '2.24.0_AddOnConnectLogicFunctionToConnectionProviderFastInstanceCommand_1784712843602', 'completed', 1, 'unknown', '2026-12-10 19:39:35.08634+00', NULL, NULL, false),
	('1d87d551-c7aa-41fb-87a0-5be23e3e4d8f', '2.24.0_RepairKeyValuePairApplicationIdFastInstanceCommand_1784897347051', 'completed', 1, 'unknown', '2026-12-10 19:39:35.098376+00', NULL, NULL, false),
	('be2a9715-b339-4342-8d57-fa77114619d2', '2.25.0_AddAgentForeignKeyToRoleTargetFastInstanceCommand_1784820332810', 'completed', 1, 'unknown', '2026-12-10 19:39:35.139183+00', NULL, NULL, false),
	('5f515b43-6de1-4596-828c-20f8203d6e66', '2.25.0_AddPageLayoutCascadeDeleteIndexesFastInstanceCommand_1784904030251', 'completed', 1, 'unknown', '2026-12-10 19:39:35.153475+00', NULL, NULL, false),
	('6e622443-1288-49d6-8fb2-2b6a4561be7d', '2.25.0_AddMessageChannelDisplayNameFastInstanceCommand_1784904030252', 'completed', 1, 'unknown', '2026-12-10 19:39:35.183495+00', NULL, NULL, false),
	('7d1438f0-788c-478f-a31b-ffbf1a8463ca', '2.25.0_AddAppTokenSsoExchangeIndexFastInstanceCommand_1785143586000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.196451+00', NULL, NULL, false),
	('13860e7a-c13a-4860-a5ac-90a40a0d362c', '2.25.0_AddChannelWebhookSubscriptionExternalIdIndexesFastInstanceCommand_1785173910915', 'completed', 1, 'unknown', '2026-12-10 19:39:35.216644+00', NULL, NULL, false),
	('7a083884-a0c7-4a03-b316-243101e569ac', '2.25.0_AddMessageCampaignWidgetTypeFastInstanceCommand_1785229950000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.245611+00', NULL, NULL, false),
	('24ae8ee2-4f0d-40ed-96e8-a3fd649d81eb', '2.25.0_AddIsHiddenToAgentMessageFastInstanceCommand_1785230296000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.320255+00', NULL, NULL, false),
	('4f21a654-814b-4d94-b0ee-c9e8f095c8b4', '2.26.0_AddConnectedAccountHandleProviderIndexFastInstanceCommand_1785420705255', 'completed', 1, 'unknown', '2026-12-10 19:39:35.344831+00', NULL, NULL, false),
	('51b1b167-60ec-4f4b-9a9b-feaa3371ac5c', '2.27.0_AddOpenRecordInToObjectMetadataFastInstanceCommand_1785504900000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.366853+00', NULL, NULL, false),
	('ad308c87-faab-4b3b-9a1b-0e91ccdf628c', '2.27.0_CreateUserSessionCoreTableFastInstanceCommand_1785518325511', 'completed', 1, 'unknown', '2026-12-10 19:39:35.387213+00', NULL, NULL, false),
	('15bc9d62-758f-49b7-aa7f-d783d1f9b5f9', '2.27.0_CreateApplicationAuthorizationCoreTableFastInstanceCommand_1785681272278', 'completed', 1, 'unknown', '2026-12-10 19:39:35.475793+00', NULL, NULL, false),
	('f0c3a63d-0f61-47b4-b0e6-c6f2dcdf460a', '2.27.0_AddOnDisconnectLogicFunctionToConnectionProviderFastInstanceCommand_1785810340935', 'completed', 1, 'unknown', '2026-12-10 19:39:35.549421+00', NULL, NULL, false),
	('178d1ca0-0811-48e6-b167-1e7df645cd9c', '2.29.0_AddCallRecordingWidgetTypesFastInstanceCommand_1786009374684', 'completed', 1, 'unknown', '2026-12-10 19:39:35.567697+00', NULL, NULL, false),
	('467ddbe6-4918-4a80-a1a0-0ea056568f1f', '2.30.0_AddListViewTypeFastInstanceCommand_1785929606728', 'completed', 1, 'unknown', '2026-12-10 19:39:35.642813+00', NULL, NULL, false),
	('a7bf8ef0-1e99-491e-ab5b-b5ffd281da60', '2.30.0_AddListWidgetViewTypeFastInstanceCommand_1786227282471', 'completed', 1, 'unknown', '2026-12-10 19:39:35.653519+00', NULL, NULL, false),
	('d092e8fe-cc45-4da7-8085-c89404a7519a', '2.31.0_AddIsSystemSideEffectToViewFieldGroupFastInstanceCommand_1786437480000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.663923+00', NULL, NULL, false),
	('37571dff-9473-4668-8509-002e28d7d072', '2.31.0_AddFrontComponentSharedDependenciesToApplicationFastInstanceCommand_1786529082690', 'completed', 1, 'unknown', '2026-12-10 19:39:35.674824+00', NULL, NULL, false),
	('cf8cd6d0-79ce-437c-a2b6-716124ce2e38', '2.31.0_CreateBillingCreditGrantTableFastInstanceCommand_1786532184000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.686062+00', NULL, NULL, false),
	('9b825ee2-31ae-4f6b-8699-a3e6fc237066', '2.31.0_AddPreviousPeriodStartToBillingSubscriptionFastInstanceCommand_1786532184002', 'completed', 1, 'unknown', '2026-12-10 19:39:35.697495+00', NULL, NULL, false),
	('756be25a-a8c5-4e28-a854-7ff119cf35e9', '2.31.0_AddIsDeprecatedToApplicationVariablesFastInstanceCommand_1786533439000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.707626+00', NULL, NULL, false),
	('46f08626-0a15-4c74-a96b-55b9aea25c7c', '2.31.0_BackfillCreditBalanceIntoGrantsSlowInstanceCommand_1786532184001', 'completed', 1, 'unknown', '2026-12-10 19:39:35.721907+00', NULL, NULL, false),
	('29bf27bf-2105-4d65-ad0e-7cfe0a2d792f', '2.31.0_EncryptEmptyApplicationVariablesSlowInstanceCommand_1786533438000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.741409+00', NULL, NULL, false),
	('e36cbf29-0d85-409b-bfac-dce6fc8a8516', '2.32.0_AddWritabilityToMetadataFastInstanceCommand_1786713600000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.752635+00', NULL, NULL, false),
	('13dd85bf-d1ec-4299-a655-39b3ec4c721c', '2.32.0_AddUninstallLogicFunctionIdToApplicationFastInstanceCommand_1786959731000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.763768+00', NULL, NULL, false),
	('43d6802c-9022-42d2-b126-fc9a675344d8', '2.32.0_BackfillUninstallLogicFunctionIdOnApplicationSlowInstanceCommand_1786959731001', 'completed', 1, 'unknown', '2026-12-10 19:39:35.775049+00', NULL, NULL, false),
	('3b116931-01c0-4410-b627-c612376b1a39', '2.33.0_AddUninstallHookCompletedForRequestedAtToApplicationFastInstanceCommand_1787151824000', 'completed', 1, 'unknown', '2026-12-10 19:39:35.785153+00', NULL, NULL, false),
	('cf04bb18-3533-4381-8a27-432d185bb111', '2.33.0_AddTimelineActivityTypeTableFastInstanceCommand_1787352088649', 'completed', 1, 'unknown', '2026-12-10 19:39:35.796029+00', NULL, NULL, false),
	('22f51fbc-60a8-4862-88d3-e815b27a4006', '2.34.0_RefactorTimelineActivityTypeRenderingFastInstanceCommand_1787471608312', 'completed', 1, 'unknown', '2026-12-10 19:39:35.85248+00', NULL, NULL, false),
	('b12ff68f-5c2b-4a41-9660-c4a12b80687a', '2.34.0_AddTimelineActivityRoutingFastInstanceCommand_1787471608313', 'completed', 1, 'unknown', '2026-12-10 19:39:35.86337+00', NULL, NULL, false),
	('26217c3e-9bbf-4c27-b848-ebdc0f84847b', '2.34.0_AddTimelineActivityTypeReplacementFastInstanceCommand_1787471608314', 'completed', 1, 'unknown', '2026-12-10 19:39:35.873569+00', NULL, NULL, false),
	('20bce2aa-8826-49de-9d21-99a353d08dc0', '2.34.0_TimelineActivityTypeOverridableEntityFastInstanceCommand_1787471608315', 'completed', 1, 'unknown', '2026-12-10 19:39:35.883298+00', NULL, NULL, false),
	('7721e255-3941-4cbc-9e1e-1496fba64d1a', '2.34.0_EnforceTimelineActivityTypeEmitUniquenessFastInstanceCommand_1787471608316', 'completed', 1, 'unknown', '2026-12-10 19:39:35.893296+00', NULL, NULL, false),
	('85b88e10-e8b2-42ce-a303-6b9f53c50e71', '2.35.0_AddCommandMenuItemTargetObjectMetadataFastInstanceCommand_1787573269955', 'completed', 1, 'unknown', '2026-12-10 19:39:35.923668+00', NULL, NULL, false),
	('950c8232-d33a-4d11-9f0b-b51569dac5d1', '2.35.0_DropTimelineActivityTypeRendererFastInstanceCommand_1787648000001', 'completed', 1, 'unknown', '2026-12-10 19:39:35.943407+00', NULL, NULL, false),
	('c83bbec5-c415-4e7f-8179-82569770f6d1', '2.36.0_AddLabelToApplicationVariableFastInstanceCommand_1787761629092', 'completed', 1, 'unknown', '2026-12-10 19:39:35.964502+00', NULL, NULL, false),
	('816c9401-4779-4e8a-a543-9a01a5d11164', '2.36.0_AddUsageLimitFastInstanceCommand_1787821567133', 'completed', 1, 'unknown', '2026-12-10 19:39:35.98184+00', NULL, NULL, false),
	('2b72f24e-002f-4c28-95b2-bf3b56c4eaad', '2.37.0_MakeUserEmailCaseInsensitiveFastInstanceCommand_1787836741000', 'completed', 1, 'unknown', '2026-12-10 19:39:36.02718+00', NULL, NULL, false),
	('b414cc14-1848-43f3-84ad-ff3882a3183c', '2.37.0_BackfillMissingPageLayoutWidgetPositionsSlowInstanceCommand_1787838153752', 'completed', 1, 'unknown', '2026-12-10 19:39:36.048327+00', NULL, NULL, false),
	('cd96d40c-c5d0-4755-a107-f19d99f39d5f', '2.38.0_DropBillingCustomerCreditBalanceMicroFastInstanceCommand_1787906740818', 'completed', 1, 'unknown', '2026-12-10 19:39:36.058023+00', NULL, NULL, false),
	('6633f9d3-7bba-436e-999d-99c037267327', '2.38.0_DropHasReachedCurrentPeriodCapFastInstanceCommand_1787906740819', 'completed', 1, 'unknown', '2026-12-10 19:39:36.068082+00', NULL, NULL, false),
	('5dc2a901-4286-4643-84f9-ec9137a7ceb2', '2.38.0_AddTimelineActivityHappensAtFieldFastInstanceCommand_1787918663364', 'completed', 1, 'unknown', '2026-12-10 19:39:36.080763+00', NULL, NULL, false),
	('ba46e759-b52a-48a5-9636-1cd8fbfa6a82', '2.38.0_AddRecordFormPageLayoutAndFormFieldWidgetFastInstanceCommand_1787920209300', 'completed', 1, 'unknown', '2026-12-10 19:39:36.091289+00', NULL, NULL, false),
	('fc18e919-9e42-4261-9df9-9bb27adaa42f', '2.38.0_AddPageLayoutIsFirstTabPinnedFastInstanceCommand_1787929843737', 'completed', 1, 'unknown', '2026-12-10 19:39:36.199251+00', NULL, NULL, false),
	('06da0ce4-8490-4266-a307-429545c947d7', '2.38.0_CreateCampaignDeliveryFastInstanceCommand_1788200700000', 'completed', 1, 'unknown', '2026-12-10 19:39:36.210062+00', NULL, NULL, false),
	('f82589eb-88ac-4909-b640-9eacd7c24b63', '2.38.0_AddStateToApplicationFastInstanceCommand_1788260646460', 'completed', 1, 'unknown', '2026-12-10 19:39:36.287221+00', NULL, NULL, false),
	('435ea245-1e18-4509-9d29-b0318e1cce2c', '2.38.0_RenameEmailingDomainPermanentlySuspendedToSandboxFastInstanceCommand_1788272351966', 'completed', 1, 'unknown', '2026-12-10 19:39:36.298214+00', NULL, NULL, false),
	('72ba8a73-7409-4866-8ec7-5008500488cf', '2.38.0_RelaxNavigationPayloadCheckFastInstanceCommand_1788272351970', 'completed', 1, 'unknown', '2026-12-10 19:39:36.310241+00', NULL, NULL, false),
	('3cf6a2b0-6e34-4460-9cbc-d72c0f179214', '2.38.0_AddBillingToApplicationFastInstanceCommand_1788340843000', 'completed', 1, 'unknown', '2026-12-10 19:39:36.323537+00', NULL, NULL, false),
	('2d05878f-5668-4234-8956-3208530768ca', '2.38.0_AddPricingDescriptionToApplicationRegistrationFastInstanceCommand_1788340844000', 'completed', 1, 'unknown', '2026-12-10 19:39:36.334676+00', NULL, NULL, false),
	('8fbb9c0c-b646-410b-8d01-25e12f3e1f33', '2.38.0_ReshapeUsageLimitPeriodFastInstanceCommand_1788367160891', 'completed', 1, 'unknown', '2026-12-10 19:39:36.344558+00', NULL, NULL, false),
	('724f4778-8204-424f-b676-6b92cb2bd388', '2.38.0_EraseObjectNavigationCommandMenuItemPayloadsSlowInstanceCommand_1788272351971', 'completed', 1, 'unknown', '2026-12-10 19:39:36.376335+00', NULL, NULL, false),
	('62a4c3ed-7c0a-48d1-8653-a3a0e35cf316', '2.39.0_AddLogoToConnectionProviderFastInstanceCommand_1788542613404', 'completed', 1, 'unknown', '2026-12-10 19:39:36.386503+00', NULL, NULL, false),
	('3d4c9f4e-cd8b-4ce8-ad1f-33e7bdecd1d5', '2.39.0_AddReadabilityToObjectMetadataFastInstanceCommand_1788548844925', 'completed', 1, 'unknown', '2026-12-10 19:39:36.396813+00', NULL, NULL, false),
	('c4d3f376-f702-4b56-bb0c-c921ca605104', '2.39.0_AddCommandMenuItemConditionalPinnedExpressionFastInstanceCommand_1788701640813', 'completed', 1, 'unknown', '2026-12-10 19:39:36.407192+00', NULL, NULL, false),
	('d86a9d22-e0a5-40e9-86cd-9d18948129dc', '2.39.0_AddCampaignDeliveryClaimTokenIndexFastInstanceCommand_1788767400000', 'completed', 1, 'unknown', '2026-12-10 19:39:36.417981+00', NULL, NULL, false),
	('69ac78c9-c051-4038-bcb5-e21a37f9df3c', '2.40.0_AddAuthFailedReasonToConnectedAccountFastInstanceCommand_1788781233982', 'completed', 1, 'unknown', '2026-12-10 19:39:36.437293+00', NULL, NULL, false),
	('7f71ae94-6409-48f8-bbe5-a9cede07a2ab', '2.40.0_MakeBillingCreditGrantExpiresAtNullableFastInstanceCommand_1788871259040', 'completed', 1, 'unknown', '2026-12-10 19:39:36.448204+00', NULL, NULL, false),
	('13c60f26-2be8-4bd0-98f4-cfa80e5a50e2', '2.40.0_AddIsAuditLoggedToFieldMetadataFastInstanceCommand_1788885873410', 'completed', 1, 'unknown', '2026-12-10 19:39:36.459325+00', NULL, NULL, false),
	('5a2c1403-e7bf-4896-83f3-b8a7038f73bb', '2.40.0_AddCoreWorkflowIdToWorkflowVersionFastInstanceCommand_1788960408161', 'completed', 1, 'unknown', '2026-12-10 19:39:36.478013+00', NULL, NULL, false),
	('0328ac43-e9f0-4ae4-b5ff-af9c29c55e70', '2.40.0_AddAiModelTiersToWorkspaceFastInstanceCommand_1789000000000', 'completed', 1, 'unknown', '2026-12-10 19:39:36.508112+00', NULL, NULL, false),
	('e24dfff5-effe-48a5-8ab1-28031089b1e8', '2.40.0_AddIsSystemToSkillFastInstanceCommand_1789129759228', 'completed', 1, 'unknown', '2026-12-10 19:39:36.532918+00', NULL, NULL, false),
	('6ca39c9e-13aa-42a3-8640-0705d0b9db0d', '2.40.0_ConvertLiveCreditGrantsToNoExpirySlowInstanceCommand_1788877128693', 'completed', 1, 'unknown', '2026-12-10 19:39:36.571324+00', NULL, NULL, false),
	('10e3efc6-ebda-410a-9889-1ddf06cca0bc', '2.40.0_BackfillIsAuditLoggedOnPositionFieldMetadataSlowInstanceCommand_1788885873411', 'completed', 1, 'unknown', '2026-12-10 19:39:36.617679+00', NULL, NULL, false),
	('1dda8930-62e9-4390-80f1-e30fb114ab14', '2.40.0_MigrateWorkspaceModelsToTiersSlowInstanceCommand_1789000000001', 'completed', 1, 'unknown', '2026-12-10 19:39:36.6441+00', NULL, NULL, false),
	('60a15e0d-89a9-4572-af6f-2473f9fc4817', '2.40.0_MigrateCanvasTabsToVerticalListSlowInstanceCommand_1789139070588', 'completed', 1, 'unknown', '2026-12-10 19:39:36.712624+00', NULL, NULL, false),
	('1ca4b0f8-b8ef-4328-88fc-64571c057238', '2.41.0_AddWorkspaceWorkflowIdToWorkflowFastInstanceCommand_1789350000001', 'completed', 1, 'unknown', '2026-12-10 19:39:36.900765+00', NULL, NULL, false),
	('8fddb664-a85d-4416-891b-1eb5e13e3d60', '2.41.0_AddCoreVersionPointersFastInstanceCommand_1789370101008', 'completed', 1, 'unknown', '2026-12-10 19:39:36.920059+00', NULL, NULL, false),
	('a4d578f8-b058-4590-84c9-e33f73f136b1', '2.41.0_AddReadabilityParentFieldsToObjectMetadataFastInstanceCommand_1789373200000', 'completed', 1, 'unknown', '2026-12-10 19:39:37.04963+00', NULL, NULL, false),
	('74fe9d83-78dd-402f-809b-24ee7b7b4bdc', '2.41.0_AddAppMessageChannelTypeFastInstanceCommand_1789395506192', 'completed', 1, 'unknown', '2026-12-10 19:39:37.384291+00', NULL, NULL, false),
	('be96d2f2-979b-4710-b5ef-23337856601f', '2.41.0_AddAppMessageChannelUniqueHandleFastInstanceCommand_1789418882171', 'completed', 1, 'unknown', '2026-12-10 19:39:37.581499+00', NULL, NULL, false),
	('83ff51eb-c21d-4c1e-b083-3c5790b963de', '2.42.0_AddWorkspaceWorkflowVersionIdToWorkflowVersionFastInstanceCommand_1789652804000', 'completed', 1, 'unknown', '2026-12-10 19:39:37.603952+00', NULL, NULL, false),
	('449c8eda-9628-4cb3-8238-4f623bf8c6b8', '2.42.0_AddWorkflowExecutionCompatibilityFastInstanceCommand_1789719131000', 'completed', 1, 'unknown', '2026-12-10 19:39:37.625682+00', NULL, NULL, false),
	('61685beb-6fe7-4111-adb3-fb7fc2932108', '2.42.0_CoreWorkflowCommandMenuItemsFastInstanceCommand_1789730706712', 'completed', 1, 'unknown', '2026-12-10 19:39:37.648893+00', NULL, NULL, false),
	('b8e924f1-cb7b-4e60-ae45-01bb68e59cba', '2.42.0_AddWorkflowVisibilityFastInstanceCommand_1789893300000', 'completed', 1, 'unknown', '2026-12-10 19:39:37.661612+00', NULL, NULL, false),
	('5bd7ed72-99c6-4dff-8814-5d91a4aeff09', '2.42.0_AddAiEvaluationModelToWorkspaceFastInstanceCommand_1789918648347', 'completed', 1, 'unknown', '2026-12-10 19:39:37.683411+00', NULL, NULL, false),
	('5b162b1a-9539-40a7-bdcc-b767696b2923', '2.42.0_AddIsRequiredToApplicationVariablesFastInstanceCommand_1789920900000', 'completed', 1, 'unknown', '2026-12-10 19:39:37.695183+00', NULL, NULL, false),
	('71456577-81c4-4c57-a250-d85e821ae7e6', '2.42.0_AddDeferredWorkspaceMigrationActionTableFastInstanceCommand_1790085198967', 'completed', 1, 'unknown', '2026-12-10 19:39:37.708126+00', NULL, NULL, false),
	('ff1cea99-220a-46e7-b0ec-cc73bcaa85b8', '2.42.0_AddHealthCheckToApplicationFastInstanceCommand_1790088275000', 'completed', 1, 'unknown', '2026-12-10 19:39:37.769627+00', NULL, NULL, false),
	('bd4fd8bc-6ff5-4f93-9d1e-232e2b616811', '2.42.0_AddApplicationGrantedCapabilitiesFastInstanceCommand_1790088525621', 'completed', 1, 'unknown', '2026-12-10 19:39:37.781962+00', NULL, NULL, false),
	('4310d35e-0392-42ac-9a7e-c756be3ba76b', '2.42.0_AddViewGroupLoadLimitFastInstanceCommand_1790088647379', 'completed', 1, 'unknown', '2026-12-10 19:39:37.79468+00', NULL, NULL, false),
	('52c17f20-177b-45ba-8200-f83907340c22', '2.42.0_AddSettingsMenuItemFastInstanceCommand_1790165860000', 'completed', 1, 'unknown', '2026-12-10 19:39:37.81086+00', NULL, NULL, false),
	('414c595e-40b9-42b8-b56c-e1aef25aa3c8', '2.42.0_BackfillSettingsMenuItemSlowInstanceCommand_1790165870000', 'completed', 1, 'unknown', '2026-12-10 19:39:37.879212+00', NULL, NULL, false),
	('6337a3c7-c88b-4ded-b54f-294c334d1c76', '2.43.0_AddChatMessageSenderFastInstanceCommand_1790171503074', 'completed', 1, 'unknown', '2026-12-10 19:39:37.891709+00', NULL, NULL, false),
	('2a44feb1-4fc8-49cf-8dbc-58b0ef7b88d8', '2.43.0_AddWorkspaceAllowedIframeOriginsFastInstanceCommand_1790232481570', 'completed', 1, 'unknown', '2026-12-10 19:39:37.905997+00', NULL, NULL, false),
	('fe91b8f0-e07f-4c07-95d4-1ef4dd44f056', '2.43.0_AddUsageLimitInstanceOverrideFastInstanceCommand_1790245573467', 'completed', 1, 'unknown', '2026-12-10 19:39:37.918704+00', NULL, NULL, false),
	('f050364e-3d64-4f53-8d51-415992bd843d', '2.43.0_RenameDeferredWorkspaceMigrationActionNameFastInstanceCommand_1790255000000', 'completed', 1, 'unknown', '2026-12-10 19:39:37.931012+00', NULL, NULL, false),
	('0f340342-8786-4c8d-b9b3-bafa19c297cf', '2.43.0_EnforceWorkflowVersionCoreParentSlowInstanceCommand_1790323148754', 'completed', 1, 'unknown', '2026-12-10 19:39:37.944856+00', NULL, NULL, false),
	('8465cf1b-8bbe-41db-a60f-b4c61db370c1', '2.43.0_AddCoreForeignKeyIndexesSlowInstanceCommand_1790343790126', 'completed', 1, 'unknown', '2026-12-10 19:39:37.967705+00', NULL, NULL, false),
	('e8665115-9620-454b-8e3f-546f9beb9632', '2.44.0_AddCampaignTrackingFlagsFastInstanceCommand_1790615265539', 'completed', 1, 'unknown', '2026-12-10 19:39:38.770895+00', NULL, NULL, false),
	('9ff7a82d-e768-4c4f-8f7c-59138551b100', '2.44.0_AddChatThreadsWidgetTypeFastInstanceCommand_1790621229217', 'completed', 1, 'unknown', '2026-12-10 19:39:38.788634+00', NULL, NULL, false),
	('ecad1cb2-cedf-4fd5-b8a1-9b4cc8e95e8f', '2.44.0_AddValidationRuleTableFastInstanceCommand_1790624264147', 'completed', 1, 'unknown', '2026-12-10 19:39:38.800807+00', NULL, NULL, false),
	('54c58886-989e-43e0-9add-bf69d844aaed', '2.44.0_ReapplyUsageLimitPeriodReshapeFastInstanceCommand_1790755883509', 'completed', 1, 'unknown', '2026-12-10 19:39:38.864512+00', NULL, NULL, false),
	('d1d503e9-d5c2-49da-9ddc-2958265539d5', '2.44.0_AddChatWidgetTypeFastInstanceCommand_1790756560653', 'completed', 1, 'unknown', '2026-12-10 19:39:38.876242+00', NULL, NULL, false),
	('4dd26a81-d55d-4cab-a89c-8a185377c499', '2.45.0_DropLegacyCampaignSendingCoreTablesFastInstanceCommand_1790842027068', 'completed', 1, 'unknown', '2026-12-10 19:39:38.887167+00', NULL, NULL, false),
	('59b1c992-1b57-49fb-979e-edd2b3a85685', '2.45.0_AddApplicationWorkflowSideEffectsFastInstanceCommand_1790853315722', 'completed', 1, 'unknown', '2026-12-10 19:39:38.901027+00', NULL, NULL, false),
	('229e637c-9168-4ade-92a7-0baf8d7319d1', '2.45.0_AddSharingReachToObjectMetadataFastInstanceCommand_1790876699146', 'completed', 1, 'unknown', '2026-12-10 19:39:38.913995+00', NULL, NULL, false),
	('998ee644-4a28-45b4-9d93-cfd591d61d6f', '2.46.0_AddIsSystemToAgentAndWorkflowFastInstanceCommand_1791130291063', 'completed', 1, 'unknown', '2026-12-10 19:39:38.925542+00', NULL, NULL, false),
	('5567f2a0-da9a-443f-a1ab-e184203324db', '2.46.0_RenameUsageLimitMeterToUnitFastInstanceCommand_1791186790123', 'completed', 1, 'unknown', '2026-12-10 19:39:38.93846+00', NULL, NULL, false),
	('710c4ea7-359c-402b-aa99-1109216f6720', '2.46.0_AddUpgradeMigrationWorkspaceIdCreatedAtIndexFastInstanceCommand_1791215192958', 'completed', 1, 'unknown', '2026-12-10 19:39:38.998844+00', NULL, NULL, false),
	('28e0061d-6f89-4c0f-ad7f-60ebd1cfb050', '2.46.0_DropAgentEvaluationInputsFastInstanceCommand_1791216099453', 'completed', 1, 'unknown', '2026-12-10 19:39:39.010582+00', NULL, NULL, false),
	('1a3fc778-6090-49fb-9acb-02b321868a9e', '2.46.0_AddTriggersToAgentFastInstanceCommand_1791219100450', 'completed', 1, 'unknown', '2026-12-10 19:39:39.02093+00', NULL, NULL, false),
	('25275213-a6df-4ba1-9bff-46aa4d67e447', '2.46.0_AddScopeAndDefaultValueToApplicationVariablesFastInstanceCommand_1791274238040', 'completed', 1, 'unknown', '2026-12-10 19:39:39.032524+00', NULL, NULL, false),
	('586eb8ba-5912-47b4-b764-cb654e32fcfd', '2.46.0_CreatePendingWakeUpTableFastInstanceCommand_1791299810581', 'completed', 1, 'unknown', '2026-12-10 19:39:39.0441+00', NULL, NULL, false),
	('0640adfb-5b06-4ba6-a3b6-1fba7d453881', '2.46.0_CreateAgentRunSuspensionTableFastInstanceCommand_1791301683545', 'completed', 1, 'unknown', '2026-12-10 19:39:39.103455+00', NULL, NULL, false),
	('e50d35bd-8d2c-49db-97ce-bb65b973b1a7', '2.46.0_AddUserApplicationVariableValueFastInstanceCommand_1791328043361', 'completed', 1, 'unknown', '2026-12-10 19:39:39.142325+00', NULL, NULL, false),
	('aaeb5d68-9da0-4590-8cd0-88d581972f5e', '2.46.0_AddTwoFactorAuthenticationRecoveryCodeIndexFastInstanceCommand_1791375726691', 'completed', 1, 'unknown', '2026-12-10 19:39:39.222476+00', NULL, NULL, false),
	('d721349b-b3d1-4140-8f41-2fcad06d9aff', '2.46.0_AddPayloadToPendingWakeUpFastInstanceCommand_1791438611736', 'completed', 1, 'unknown', '2026-12-10 19:39:39.232412+00', NULL, NULL, false),
	('00f1ea81-1cb2-48fb-9e0d-5409cda5284f', '2.46.0_RestoreAgentEvaluationInputsFastInstanceCommand_1791464994704', 'completed', 1, 'unknown', '2026-12-10 19:39:39.2431+00', NULL, NULL, false),
	('f0638487-71fd-4a30-96e5-711b4c45d60e', '2.46.0_AddPurchaseToBillingCreditGrantTypeFastInstanceCommand_1791470452911', 'completed', 1, 'unknown', '2026-12-10 19:39:39.256257+00', NULL, NULL, false),
	('e5df2d6b-442a-4a52-b953-a62386aea281', '2.46.0_RestoreUsageLimitMeterCompatibilityFastInstanceCommand_1791538680877', 'completed', 1, 'unknown', '2026-12-10 19:39:39.27274+00', NULL, NULL, false),
	('16f4522f-f935-4ecc-b45d-09557e3a5985', '2.46.0_AddTwoFactorAuthenticationRecoveryCodeIndexConcurrentlySlowInstanceCommand_1791401524804', 'completed', 1, 'unknown', '2026-12-10 19:39:39.288006+00', NULL, NULL, false),
	('f674d765-f6aa-49d7-8bca-7f4a64aa1e92', '2.46.0_AddUpgradeMigrationWorkspaceIdCreatedAtIndexConcurrentlySlowInstanceCommand_1791401524805', 'completed', 1, 'unknown', '2026-12-10 19:39:39.313369+00', NULL, NULL, false),
	('6e959ed4-732b-425e-9e40-6647e56bb1ea', '2.46.0_MoveAgentRunSuspensionsToPendingWakeUpsSlowInstanceCommand_1791438611737', 'completed', 1, 'unknown', '2026-12-10 19:39:39.344207+00', NULL, NULL, false),
	('6f7f8181-a8c8-4107-b8a0-0574c904eff9', '2.47.0_DropCoreAgentHistoryTablesFastInstanceCommand_1791094130961', 'completed', 1, 'unknown', '2026-12-10 19:39:39.359149+00', NULL, NULL, false),
	('c97686f1-5acd-4861-9379-900b56468305', '2.47.0_DropAgentEvaluationInputsDeferredFastInstanceCommand_1791401524803', 'completed', 1, 'unknown', '2026-12-10 19:39:39.375887+00', NULL, NULL, false),
	('0e35b5ff-5ddb-4d3d-974c-2f916ae2c6f2', '2.47.0_DropUsageLimitMeterFastInstanceCommand_1791720497488', 'completed', 1, 'unknown', '2026-12-10 19:39:39.390937+00', NULL, NULL, false),
	('dc304cb5-2c93-47a1-8f8c-e3c5a32e3776', '2.47.0_SetWorkspaceEventLogRetentionDefaultFastInstanceCommand_1791790299002', 'completed', 1, 'unknown', '2026-12-10 19:39:39.40259+00', NULL, NULL, false),
	('2cbf8efa-3db6-4077-b25a-55948d972bf0', '2.47.0_AddWidgetAvailabilityToFrontComponentFastInstanceCommand_1791898075681', 'completed', 1, 'unknown', '2026-12-10 19:39:39.413401+00', NULL, NULL, false),
	('93f2c1d5-ed96-4340-b57f-cc5f583bcee3', '2.48.0_AddIdentifyAccountLogicFunctionAndExternalAccountIdFastInstanceCommand_1791975194413', 'completed', 1, 'unknown', '2026-12-10 19:39:39.424479+00', NULL, NULL, false),
	('ac6c99b1-ac18-4ba9-872c-b59f1757618b', '2.48.0_AddApplicationRegistrationVersionsFastInstanceCommand_1792077317736', 'completed', 1, 'unknown', '2026-12-10 19:39:39.438688+00', NULL, NULL, false),
	('7cb8cc8b-670a-4b18-bc51-6b9963a8bf33', '2.48.0_BackfillApplicationRegistrationVersionsSlowInstanceCommand_1792077361238', 'completed', 1, 'unknown', '2026-12-10 19:39:39.520904+00', NULL, NULL, false),
	('b9a67dc4-37a9-482e-9c75-d97cca7fd61c', '2.49.0_AddUserCreditsFallbackToBillingCustomerFastInstanceCommand_1792154197828', 'completed', 1, 'unknown', '2026-12-10 19:39:39.536586+00', NULL, NULL, false),
	('f6c3fadc-8cc4-4c12-8041-622918046313', '2.49.0_AddConnectionProviderScopeFastInstanceCommand_1792162723868', 'completed', 1, 'unknown', '2026-12-10 19:39:39.547792+00', NULL, NULL, false),
	('b100fb39-4e9a-405c-9549-a1a76debaab6', '2.49.0_AddConnectedAccountScopeFastInstanceCommand_1792170228100', 'completed', 1, 'unknown', '2026-12-10 19:39:39.561492+00', NULL, NULL, false),
	('8f7b0f46-96b4-4e00-99c4-70cab2fa007b', '2.49.0_AddExcludePrivateEventsToCalendarChannelFastInstanceCommand_1792319637000', 'completed', 1, 'unknown', '2026-12-10 19:39:39.630828+00', NULL, NULL, false),
	('c0d1e192-02b9-47f0-a63a-dd54df7f39c4', '2.50.0_AddPeriodMaxSeatsToBillingSubscriptionFastInstanceCommand_1792410699010', 'completed', 1, 'unknown', '2026-12-10 19:39:39.645789+00', NULL, NULL, false),
	('912a5725-5f61-4559-91a1-4b1f8947eab7', '2.50.0_DropBillingMeterTableFastInstanceCommand_1792480059403', 'completed', 1, 'unknown', '2026-12-10 19:39:39.661563+00', NULL, NULL, false),
	('0a1e447c-de5f-499b-b337-72eace59112e', '2.51.0_AddContentSha256ToFileFastInstanceCommand_1792581115000', 'completed', 1, 'unknown', '2026-12-10 19:39:39.684058+00', NULL, NULL, false),
	('b147a16f-21cb-4689-a0b1-d7d8a6472368', '2.51.0_RepairApplicationRegistrationVersionsFastInstanceCommand_1792655604265', 'completed', 1, 'unknown', '2026-12-10 19:39:39.699156+00', NULL, NULL, false),
	('c1b0707a-c077-4e19-8a33-e9e277906e95', '2.51.0_AddAgentChatChannelFastInstanceCommand_1792686569823', 'completed', 1, 'unknown', '2026-12-10 19:39:39.71725+00', NULL, NULL, false),
	('d4fb89c0-4a9f-4742-9329-c0ff4bd11e5c', '2.51.0_AddAgentChatChannelNavigationMenuItemFastInstanceCommand_1792686749823', 'completed', 1, 'unknown', '2026-12-10 19:39:39.951375+00', NULL, NULL, false),
	('67c45fec-e93d-4164-9b00-a7c80aa39402', '2.51.0_RepairBackfillApplicationRegistrationVersionsSlowInstanceCommand_1792655604266', 'completed', 1, 'unknown', '2026-12-10 19:39:40.165643+00', NULL, NULL, false),
	('5aa480cc-5ad8-47bc-b988-fb9b6ca57cf0', '2.51.0_BackfillRoleAgentChatChannelAccessSlowInstanceCommand_1792686689823', 'completed', 1, 'unknown', '2026-12-10 19:39:40.183101+00', NULL, NULL, false),
	('ecd41785-ceb3-46b3-892b-2fbda8f620a3', '2.52.0_AddParticipantHandleFieldToMessageChannelFastInstanceCommand_1792907887530', 'completed', 1, 'unknown', '2026-12-10 19:39:40.202729+00', NULL, NULL, false),
	('0cce069e-55e0-46f3-9291-2c2a71c7e09d', '2.52.0_AddCustomConfigToConnectionProviderFastInstanceCommand_1793032438836', 'completed', 1, 'unknown', '2026-12-10 19:39:40.222001+00', NULL, NULL, false),
	('7482de54-d25c-4909-9ef9-893496bc8c2b', '2.52.0_AddMessagingProviderFastInstanceCommand_1793032438837', 'completed', 1, 'unknown', '2026-12-10 19:39:40.238654+00', NULL, NULL, false),
	('36c2085a-2dd2-4374-88cf-456c21661718', '2.53.0_AddObjectMetadataDisabledObjectPermissionActionsFastInstanceCommand_1793111477950', 'completed', 1, 'unknown', '2026-12-10 19:39:40.377474+00', NULL, NULL, false),
	('d6a03b07-b22c-4a07-95da-2796c98040af', '2.53.0_AddMcpServerFastInstanceCommand_1793150000000', 'completed', 1, 'unknown', '2026-12-10 19:39:40.395437+00', NULL, NULL, false),
	('10ddcbe3-e12f-4c7c-8418-e27ebd43b433', '2.53.0_AgentAndSkillOverridableEntityFastInstanceCommand_1793203146887', 'completed', 1, 'unknown', '2026-12-10 19:39:40.501986+00', NULL, NULL, false),
	('f7fc5f82-2a9a-4bc3-80ba-56ef98e59fb0', '2.53.0_AddFieldMetadataDisabledFieldPermissionActionsFastInstanceCommand_1793205123217', 'completed', 1, 'unknown', '2026-12-10 19:39:40.519117+00', NULL, NULL, false),
	('a1e2a79b-30be-4342-931e-cda0eba1dc52', '2.53.0_BackfillApplicationAutoUpgradeSlowInstanceCommand_1793170402367', 'completed', 1, 'unknown', '2026-12-10 19:39:40.534939+00', NULL, NULL, false),
	('3cb1b34f-a6b0-44f0-8d2c-c13eced56c1b', '2.54.0_DropIsCustomFromAgentSkillViewIndexAndAgentChatChannelFastInstanceCommand_1793139794914', 'completed', 1, 'unknown', '2026-12-10 19:39:40.545815+00', NULL, NULL, false),
	('d0be6384-5816-4ab5-b826-0b1ebd379a95', '2.54.0_AddGeolocationToUserSessionFastInstanceCommand_1793274494191', 'completed', 1, 'unknown', '2026-12-10 19:39:40.566081+00', NULL, NULL, false),
	('014b48f5-6fe1-4f7e-8a3d-c4cb78f1d06b', '2.54.0_AddWorkspaceChatAssistantModesFastInstanceCommand_1793280483473', 'completed', 1, 'unknown', '2026-12-10 19:39:40.583509+00', NULL, NULL, false),
	('4ea5bccb-f6a0-4c4d-a723-982cc8578ed9', '2.54.0_AddRelatedRecordPathTableFastInstanceCommand_1793291361887', 'completed', 1, 'unknown', '2026-12-10 19:39:40.605854+00', NULL, NULL, false),
	('ad1fe207-3c2b-4684-9a7b-be5de5ca1708', '2.54.0_AddAccessTokenExpiresAtToConnectedAccountFastInstanceCommand_1793357800472', 'completed', 1, 'unknown', '2026-12-10 19:39:40.795358+00', NULL, NULL, false),
	('d7393e6c-00e4-4c90-868d-34121b5250b4', '2.54.0_PurgeSoftDeletedAgentsSlowInstanceCommand_1793272266091', 'completed', 1, 'unknown', '2026-12-10 19:39:40.806495+00', NULL, NULL, false),
	('859a5b19-84e1-4a45-a57c-4b913cb9fc9e', '2.54.0_UnlistUnreviewedApplicationRegistrationsSlowInstanceCommand_1793278636737', 'completed', 1, 'unknown', '2026-12-10 19:39:40.833372+00', NULL, NULL, false);
SELECT pg_catalog.setval('core._typeorm_migrations_id_seq', 182, true);
ALTER TABLE core.file
    ADD CONSTRAINT "CHK_FILE_PENDING_MIME_OCTET_STREAM" CHECK (((status <> 'PENDING'::core.file_status_enum) OR (("mimeType")::text = 'application/octet-stream'::text))) NOT VALID;
ALTER TABLE ONLY core."agentChatChannelRole"
    ADD CONSTRAINT "IDX_AGENT_CHAT_CHANNEL_ROLE_CHANNEL_ID_ROLE_ID_UNIQUE" UNIQUE ("channelId", "roleId");
ALTER TABLE ONLY core."applicationVariable"
    ADD CONSTRAINT "IDX_APPLICATION_VARIABLE_ID_SCOPE_UNIQUE" UNIQUE (id, scope);
ALTER TABLE ONLY core."approvedAccessDomain"
    ADD CONSTRAINT "IDX_APPROVED_ACCESS_DOMAIN_DOMAIN_WORKSPACE_ID_UNIQUE" UNIQUE (domain, "workspaceId");
ALTER TABLE ONLY core."applicationRegistrationVariable"
    ADD CONSTRAINT "IDX_APP_REG_VAR_KEY_APP_REGISTRATION_ID_UNIQUE" UNIQUE (key, "applicationRegistrationId");
ALTER TABLE ONLY core."applicationRegistrationVersion"
    ADD CONSTRAINT "IDX_APP_REG_VERSION_APP_REGISTRATION_ID_VERSION_UNIQUE" UNIQUE ("applicationRegistrationId", version);
ALTER TABLE ONLY core."connectionProvider"
    ADD CONSTRAINT "IDX_CONNECTION_PROVIDER_NAME_APPLICATION_UNIQUE" UNIQUE (name, "applicationId");
ALTER TABLE ONLY core."emailingDomain"
    ADD CONSTRAINT "IDX_EMAILING_DOMAIN_DOMAIN_UNIQUE" UNIQUE (domain);
ALTER TABLE ONLY core."featureFlag"
    ADD CONSTRAINT "IDX_FEATURE_FLAG_KEY_WORKSPACE_ID_UNIQUE" UNIQUE (key, "workspaceId");
ALTER TABLE ONLY core."fieldMetadata"
    ADD CONSTRAINT "IDX_FIELD_METADATA_NAME_OBJECT_METADATA_ID_WORKSPACE_ID_UNIQUE" UNIQUE (name, "objectMetadataId", "workspaceId");
ALTER TABLE ONLY core."fieldPermission"
    ADD CONSTRAINT "IDX_FIELD_PERMISSION_FIELD_METADATA_ID_ROLE_ID_UNIQUE" UNIQUE ("fieldMetadataId", "roleId");
ALTER TABLE ONLY core.file
    ADD CONSTRAINT "IDX_FILE_APPLICATION_ID_WORKSPACE_ID_PATH_UNIQUE" UNIQUE ("applicationId", "workspaceId", path);
ALTER TABLE ONLY core.file
    ADD CONSTRAINT "IDX_FILE_APPLICATION_REGISTRATION_ID_PATH_UNIQUE" UNIQUE ("applicationRegistrationId", path);
ALTER TABLE ONLY core."indexMetadata"
    ADD CONSTRAINT "IDX_INDEX_METADATA_NAME_WORKSPACE_ID_OBJECT_METADATA_ID_UNIQUE" UNIQUE (name, "workspaceId", "objectMetadataId");
ALTER TABLE ONLY core."keyValuePair"
    ADD CONSTRAINT "IDX_KEY_VALUE_PAIR_KEY_USER_ID_WORKSPACE_ID_UNIQUE" UNIQUE (key, "userId", "workspaceId");
ALTER TABLE ONLY core."messagingProvider"
    ADD CONSTRAINT "IDX_MESSAGING_PROVIDER_NAME_APPLICATION_UNIQUE" UNIQUE (name, "applicationId");
ALTER TABLE ONLY core."objectMetadata"
    ADD CONSTRAINT "IDX_OBJECT_METADATA_NAME_PLURAL_WORKSPACE_ID_UNIQUE" UNIQUE ("namePlural", "workspaceId");
ALTER TABLE ONLY core."objectMetadata"
    ADD CONSTRAINT "IDX_OBJECT_METADATA_NAME_SINGULAR_WORKSPACE_ID_UNIQUE" UNIQUE ("nameSingular", "workspaceId");
ALTER TABLE ONLY core."objectPermission"
    ADD CONSTRAINT "IDX_OBJECT_PERMISSION_OBJECT_METADATA_ID_ROLE_ID_UNIQUE" UNIQUE ("objectMetadataId", "roleId");
ALTER TABLE ONLY core."permissionFlag"
    ADD CONSTRAINT "IDX_PERMISSION_FLAG_KEY_WORKSPACE_ID_UNIQUE" UNIQUE (key, "workspaceId");
ALTER TABLE ONLY core.role
    ADD CONSTRAINT "IDX_ROLE_LABEL_WORKSPACE_ID_UNIQUE" UNIQUE (label, "workspaceId");
ALTER TABLE ONLY core."rolePermissionFlag"
    ADD CONSTRAINT "IDX_ROLE_PERMISSION_FLAG_PERMISSION_FLAG_ID_ROLE_ID_UNIQUE" UNIQUE ("permissionFlagId", "roleId");
ALTER TABLE ONLY core."roleTarget"
    ADD CONSTRAINT "IDX_ROLE_TARGET_UNIQUE_AGENT" UNIQUE ("workspaceId", "agentId");
ALTER TABLE ONLY core."roleTarget"
    ADD CONSTRAINT "IDX_ROLE_TARGET_UNIQUE_API_KEY" UNIQUE ("workspaceId", "apiKeyId");
ALTER TABLE ONLY core."roleTarget"
    ADD CONSTRAINT "IDX_ROLE_TARGET_UNIQUE_USER_WORKSPACE" UNIQUE ("workspaceId", "userWorkspaceId");
ALTER TABLE ONLY core."searchFieldMetadata"
    ADD CONSTRAINT "IDX_SEARCH_FIELD_METADATA_FIELD_OBJECT_UNIQUE" UNIQUE ("fieldMetadataId", "objectMetadataId");
ALTER TABLE ONLY core."timelineActivityType"
    ADD CONSTRAINT "IDX_TIMELINE_ACTIVITY_TYPE_APPLICATION_WORKSPACE_NAME_UNIQUE" UNIQUE ("applicationId", "workspaceId", name);
ALTER TABLE ONLY core."userApplicationVariableValue"
    ADD CONSTRAINT "IDX_USER_APPLICATION_VARIABLE_VALUE_VARIABLE_USER_UNIQUE" UNIQUE ("applicationVariableId", "userWorkspaceId");
ALTER TABLE ONLY core."viewFieldGroup"
    ADD CONSTRAINT "PK_006f1cb78ab9eeef56c3e305009" PRIMARY KEY (id);
ALTER TABLE ONLY core."searchFieldMetadata"
    ADD CONSTRAINT "PK_085190eb7531f4aeb8ccab3f42c" PRIMARY KEY (id);
ALTER TABLE ONLY core."viewFilter"
    ADD CONSTRAINT "PK_09f9ffa2f66263b9eb301460137" PRIMARY KEY (id);
ALTER TABLE ONLY core."roleTarget"
    ADD CONSTRAINT "PK_0fe0b3be0a4a966e76c00f44df9" PRIMARY KEY (id);
ALTER TABLE ONLY core.agent
    ADD CONSTRAINT "PK_1000e989398c5d4ed585cf9a46f" PRIMARY KEY (id);
ALTER TABLE ONLY core."agentChatChannelRole"
    ADD CONSTRAINT "PK_121b99ba798cf59c70481400d47" PRIMARY KEY (id);
ALTER TABLE ONLY core."appToken"
    ADD CONSTRAINT "PK_143bfe36c6284c6d3a52c94741f" PRIMARY KEY (id);
ALTER TABLE ONLY core."viewFilterGroup"
    ADD CONSTRAINT "PK_16f55359d609168b826405ed307" PRIMARY KEY (id);
ALTER TABLE ONLY core."userWorkspace"
    ADD CONSTRAINT "PK_222871f3641385e36e0b9f82aeb" PRIMARY KEY (id);
ALTER TABLE ONLY core."objectPermission"
    ADD CONSTRAINT "PK_23a4033c1aa380d0d1431731add" PRIMARY KEY (id);
ALTER TABLE ONLY core."validationRule"
    ADD CONSTRAINT "PK_293a30050cd51815f8ed80780e4" PRIMARY KEY (id);
ALTER TABLE ONLY core."apiKey"
    ADD CONSTRAINT "PK_2ae3a5e8e04fb402b2dc8d6ce4b" PRIMARY KEY (id);
ALTER TABLE ONLY core."pageLayoutWidget"
    ADD CONSTRAINT "PK_2f997489b8b15cb26a0b9d4220b" PRIMARY KEY (id);
ALTER TABLE ONLY core.file
    ADD CONSTRAINT "PK_36b46d232307066b3a2c9ea3a1d" PRIMARY KEY (id);
ALTER TABLE ONLY core."messageChannel"
    ADD CONSTRAINT "PK_438b9412475f39712ed065f77af" PRIMARY KEY (id);
ALTER TABLE ONLY core."mcpServer"
    ADD CONSTRAINT "PK_467ff520c3aef4efa94e2b6afe6" PRIMARY KEY (id);
ALTER TABLE ONLY core."logicFunction"
    ADD CONSTRAINT "PK_49bfacee064bee9d0d486483b60" PRIMARY KEY (id);
ALTER TABLE ONLY core."pageLayout"
    ADD CONSTRAINT "PK_5028ccb46ffa0c945d2f9246dfa" PRIMARY KEY (id);
ALTER TABLE ONLY core."rowLevelPermissionPredicateGroup"
    ADD CONSTRAINT "PK_5084d63eb632c38d70b974841f3" PRIMARY KEY (id);
ALTER TABLE ONLY core."relatedRecordPath"
    ADD CONSTRAINT "PK_5105d98eee85b6a1e674109ba3d" PRIMARY KEY (id);
ALTER TABLE ONLY core."userApplicationVariableValue"
    ADD CONSTRAINT "PK_51df8f8b24eb8c05e07a3542f92" PRIMARY KEY (id);
ALTER TABLE ONLY core."approvedAccessDomain"
    ADD CONSTRAINT "PK_523281ce57c84e1a039f4538c19" PRIMARY KEY (id);
ALTER TABLE ONLY core.application
    ADD CONSTRAINT "PK_569e0c3e863ebdf5f2408ee1670" PRIMARY KEY (id);
ALTER TABLE ONLY core."indexFieldMetadata"
    ADD CONSTRAINT "PK_5928f67e43eff7d95aa79fd96fd" PRIMARY KEY (id);
ALTER TABLE ONLY core."applicationVariable"
    ADD CONSTRAINT "PK_62f7823eb5f1e416c9d60614dfb" PRIMARY KEY (id);
ALTER TABLE ONLY core."timelineActivityType"
    ADD CONSTRAINT "PK_65c4ac97169ca5241f0f17b5a44" PRIMARY KEY (id);
ALTER TABLE ONLY core."dataSource"
    ADD CONSTRAINT "PK_6d01ae6c0f47baf4f8e37342268" PRIMARY KEY (id);
ALTER TABLE ONLY core."rolePermissionFlag"
    ADD CONSTRAINT "PK_76591adc8035c2e7b0cd6115136" PRIMARY KEY (id);
ALTER TABLE ONLY core."calendarChannel"
    ADD CONSTRAINT "PK_796d701c0c35518517d0f3e0e0b" PRIMARY KEY (id);
ALTER TABLE ONLY core."settingsMenuItem"
    ADD CONSTRAINT "PK_7e404463b7409f267826d27cecd" PRIMARY KEY (id);
ALTER TABLE ONLY core."objectMetadata"
    ADD CONSTRAINT "PK_81fb7f4f4244211cfbd188af1e8" PRIMARY KEY (id);
ALTER TABLE ONLY core."frontComponent"
    ADD CONSTRAINT "PK_843479d93ef40e58dc4587339aa" PRIMARY KEY (id);
ALTER TABLE ONLY core."messageFolder"
    ADD CONSTRAINT "PK_85cb5a339d9f7f1106dde9e4db8" PRIMARY KEY (id);
ALTER TABLE ONLY core.view
    ADD CONSTRAINT "PK_86cfb9e426c77d60b900fe2b543" PRIMARY KEY (id);
ALTER TABLE ONLY core."featureFlag"
    ADD CONSTRAINT "PK_894efa1b1822de801f3b9e04069" PRIMARY KEY (id);
ALTER TABLE ONLY core."connectedAccount"
    ADD CONSTRAINT "PK_8e7a0a0bbc2e06ac2acf89b7f3a" PRIMARY KEY (id);
ALTER TABLE ONLY core."permissionFlag"
    ADD CONSTRAINT "PK_a02789db60620a1e9f90147b50f" PRIMARY KEY (id);
ALTER TABLE ONLY core."logicFunctionLayer"
    ADD CONSTRAINT "PK_a1077708d1b19463ab2eda7c246" PRIMARY KEY (id);
ALTER TABLE ONLY core."upgradeMigration"
    ADD CONSTRAINT "PK_a43ea44de07f51fdc55b88af2ad" PRIMARY KEY (id);
ALTER TABLE ONLY core."workspaceSSOIdentityProvider"
    ADD CONSTRAINT "PK_a4e3928eb641e7cd612042b628b" PRIMARY KEY (id);
ALTER TABLE ONLY core.skill
    ADD CONSTRAINT "PK_a5167c44f4d4e61423f7f5e43bf" PRIMARY KEY (id);
ALTER TABLE ONLY core._typeorm_migrations
    ADD CONSTRAINT "PK_a6ff2a8e8bb563f3d15635efd01" PRIMARY KEY (id);
ALTER TABLE ONLY core."usageLimit"
    ADD CONSTRAINT "PK_aa789af8757d2ef28a0416df290" PRIMARY KEY (id);
ALTER TABLE ONLY core."applicationAuthorization"
    ADD CONSTRAINT "PK_applicationAuthorization_id" PRIMARY KEY (id);
ALTER TABLE ONLY core."applicationTranslation"
    ADD CONSTRAINT "PK_applicationTranslation_id" PRIMARY KEY (id);
ALTER TABLE ONLY core."applicationRegistration"
    ADD CONSTRAINT "PK_application_registration" PRIMARY KEY (id);
ALTER TABLE ONLY core."applicationRegistrationVariable"
    ADD CONSTRAINT "PK_application_registration_variable" PRIMARY KEY (id);
ALTER TABLE ONLY core.role
    ADD CONSTRAINT "PK_b36bcfe02fc8de3c57a8b2391c2" PRIMARY KEY (id);
ALTER TABLE ONLY core."viewField"
    ADD CONSTRAINT "PK_ba2a5aa5f0bd7ac82788fae921e" PRIMARY KEY (id);
ALTER TABLE ONLY core."applicationRegistrationVersion"
    ADD CONSTRAINT "PK_bfa9041162e158e878354984852" PRIMARY KEY (id);
ALTER TABLE ONLY core."twoFactorAuthenticationMethod"
    ADD CONSTRAINT "PK_c455f6a499e7110fc95e4bea540" PRIMARY KEY (id);
ALTER TABLE ONLY core."keyValuePair"
    ADD CONSTRAINT "PK_c5a1ca828435d3eaf8f9361ed4b" PRIMARY KEY (id);
ALTER TABLE ONLY core.workspace
    ADD CONSTRAINT "PK_ca86b6f9b3be5fe26d307d09b49" PRIMARY KEY (id);
ALTER TABLE ONLY core."user"
    ADD CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY (id);
ALTER TABLE ONLY core."pendingWakeUp"
    ADD CONSTRAINT "PK_cbc9e34921b29ba23534bc3a2e5" PRIMARY KEY (id);
ALTER TABLE ONLY core."messagingProvider"
    ADD CONSTRAINT "PK_cf0b52a057bbef9c4975ab083e0" PRIMARY KEY (id);
ALTER TABLE ONLY core."connectionProvider"
    ADD CONSTRAINT "PK_connectionProvider_id" PRIMARY KEY (id);
ALTER TABLE ONLY core."fieldMetadata"
    ADD CONSTRAINT "PK_d046b1c7cea325ebc4cdc25e7a9" PRIMARY KEY (id);
ALTER TABLE ONLY core."viewGroup"
    ADD CONSTRAINT "PK_d2aa8cad01e9d5e99c23f9ccec3" PRIMARY KEY (id);
ALTER TABLE ONLY core."agentChatChannel"
    ADD CONSTRAINT "PK_d74b9453b964418b53ca23f4d32" PRIMARY KEY (id);
ALTER TABLE ONLY core."fieldPermission"
    ADD CONSTRAINT "PK_d7bb911e4f9b1b5e3bfcfdd1c4b" PRIMARY KEY (id);
ALTER TABLE ONLY core."navigationMenuItem"
    ADD CONSTRAINT "PK_d8689756f55769faea7dc0ae968" PRIMARY KEY (id);
ALTER TABLE ONLY core."emailingDomain"
    ADD CONSTRAINT "PK_dca7032537b5d307f8cc6d74f1d" PRIMARY KEY (id);
ALTER TABLE ONLY core."dpaAgreement"
    ADD CONSTRAINT "PK_dpaAgreement_id" PRIMARY KEY (id);
ALTER TABLE ONLY core.webhook
    ADD CONSTRAINT "PK_e6765510c2d078db49632b59020" PRIMARY KEY (id);
ALTER TABLE ONLY core."rowLevelPermissionPredicate"
    ADD CONSTRAINT "PK_e7ac2b75856fc7f300b5feb0e39" PRIMARY KEY (id);
ALTER TABLE ONLY core.workflow
    ADD CONSTRAINT "PK_eb5e4cc1a9ef2e94805b676751b" PRIMARY KEY (id);
ALTER TABLE ONLY core."deferredWorkspaceMigrationAction"
    ADD CONSTRAINT "PK_eb96f18b805c453f3375b9d1aea" PRIMARY KEY (id);
ALTER TABLE ONLY core."viewSort"
    ADD CONSTRAINT "PK_eceb74d297f926313af6463d496" PRIMARY KEY (id);
ALTER TABLE ONLY core."pageLayoutTab"
    ADD CONSTRAINT "PK_f1327f6ea950cdc59fe17569c5c" PRIMARY KEY (id);
ALTER TABLE ONLY core."indexMetadata"
    ADD CONSTRAINT "PK_f73bb3c3678aee204e341f0ca4e" PRIMARY KEY (id);
ALTER TABLE ONLY core."commandMenuItem"
    ADD CONSTRAINT "PK_fd076dc869e721593133fe8a007" PRIMARY KEY (id);
ALTER TABLE ONLY core."publicDomain"
    ADD CONSTRAINT "PK_ff55a0f1bc3b6e2c32feff734b1" PRIMARY KEY (id);
ALTER TABLE ONLY core."signingKey"
    ADD CONSTRAINT "PK_signingKey_id" PRIMARY KEY (id);
ALTER TABLE ONLY core."unsubscribeTopic"
    ADD CONSTRAINT "PK_unsubscribeTopic_id" PRIMARY KEY (id);
ALTER TABLE ONLY core."userSession"
    ADD CONSTRAINT "PK_userSession_id" PRIMARY KEY (id);
ALTER TABLE ONLY core."workflowVersion"
    ADD CONSTRAINT "PK_workflowVersion_id" PRIMARY KEY (id);
ALTER TABLE ONLY core."applicationRegistration"
    ADD CONSTRAINT "REL_36715821de396df9536fd4afc8" UNIQUE ("tarballFileId");
ALTER TABLE ONLY core."fieldMetadata"
    ADD CONSTRAINT "REL_47a6c57e1652b6475f8248cff7" UNIQUE ("relationTargetFieldMetadataId");
ALTER TABLE ONLY core."publicDomain"
    ADD CONSTRAINT "UQ_1311e24fbd049c561c53a274f2a" UNIQUE (domain);
ALTER TABLE ONLY core.workspace
    ADD CONSTRAINT "UQ_282123b2f32e927b6003311e33a" UNIQUE ("logoFileId");
ALTER TABLE ONLY core.application
    ADD CONSTRAINT "UQ_28f20711184b3c3318a8e44d117" UNIQUE ("yarnLockFileId");
ALTER TABLE ONLY core.application
    ADD CONSTRAINT "UQ_3818380258798f9ffa9963b6dc4" UNIQUE ("packageJsonFileId");
ALTER TABLE ONLY core.application
    ADD CONSTRAINT "UQ_3d6ee2b75b81933c1708918f647" UNIQUE ("logoFileId");
ALTER TABLE ONLY core."applicationRegistration"
    ADD CONSTRAINT "UQ_796819fb23559c233e6ebd49f34" UNIQUE ("logoFileId");
ALTER TABLE ONLY core.workspace
    ADD CONSTRAINT "UQ_900f0a3eb789159c26c8bcb39cd" UNIQUE ("customDomain");
ALTER TABLE ONLY core."pendingWakeUp"
    ADD CONSTRAINT "UQ_PENDING_WAKE_UP_OWNER" UNIQUE ("ownerType", "ownerId", "ownerKey");
ALTER TABLE ONLY core."usageLimit"
    ADD CONSTRAINT "UQ_USAGE_LIMIT_SCOPE" UNIQUE ("workspaceId", "resourceType", "operationType", "spenderType", "spenderId", "limitKind", "periodCount", "periodUnit", unit);
ALTER TABLE ONLY core.workspace
    ADD CONSTRAINT "UQ_cba6255a24deb1fff07dd7351b8" UNIQUE (subdomain);
CREATE UNIQUE INDEX "IDX_0082568653b80c15903c5a2ba9" ON core."roleTarget" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_054f9c52cf0e890640683d0a4a" ON core."relatedRecordPath" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_0cc4d03dbcc269e77ba4d297fb" ON core.agent USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_0dedb90c717e179ef653c512b9" ON core."fieldPermission" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_19cf74c0bcf8386bbf43e11e22" ON core."agentChatChannel" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_256fabec226411154baba649df" ON core."pageLayout" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_2909f5139c479e4632df03fd5e" ON core."twoFactorAuthenticationMethod" USING btree ("userWorkspaceId", strategy);
CREATE UNIQUE INDEX "IDX_2a33a0e7e44c393ca7bb578dae" ON core."pageLayoutWidget" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_2cabff7ba187115afcdd1cf6ba" ON core."timelineActivityType" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_2f0fd3da807fb993701619d0ac" ON core."logicFunction" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_3763c4e8f942ff1e24040a13a9" ON core."pageLayoutTab" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_38232fc0c6567ed029c2b1a12c" ON core."viewSort" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_3a00d35710f4227ded320fd96d" ON core."objectMetadata" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_3b7ff27925c0959777682c1adc" ON core.role USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_44a4fc17a91603c38daabfd4d8" ON core."connectionProvider" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_44ecebdf70cbed17f89527b36b" ON core."applicationVariable" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_4d8beaebdfcd5d82ebe6e8b58f" ON core."navigationMenuItem" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_552aa6908966e980099b3e5ebf" ON core.view USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_8ef15993c0e4bb37d1ceb9b87d" ON core.workflow USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_AGENT_CHAT_CHANNEL_NAME_WORKSPACE_ID_UNIQUE" ON core."agentChatChannel" USING btree (name, "workspaceId");
CREATE INDEX "IDX_AGENT_CHAT_CHANNEL_ROLE_WORKSPACE_ID_ROLE_ID" ON core."agentChatChannelRole" USING btree ("workspaceId", "roleId");
CREATE INDEX "IDX_AGENT_CHAT_CHANNEL_WORKSPACE_ID_APPLICATION_ID" ON core."agentChatChannel" USING btree ("workspaceId", "applicationId");
CREATE INDEX "IDX_AGENT_ID_DELETED_AT" ON core.agent USING btree (id, "deletedAt");
CREATE UNIQUE INDEX "IDX_AGENT_NAME_WORKSPACE_ID_UNIQUE" ON core.agent USING btree (name, "workspaceId") WHERE ("deletedAt" IS NULL);
CREATE INDEX "IDX_API_KEY_WORKSPACE_ID" ON core."apiKey" USING btree ("workspaceId");
CREATE INDEX "IDX_APPLICATION_AUTHORIZATION_APPLICATION_ID" ON core."applicationAuthorization" USING btree ("applicationId");
CREATE UNIQUE INDEX "IDX_APPLICATION_AUTHORIZATION_USER_APPLICATION_UNIQUE" ON core."applicationAuthorization" USING btree ("userId", "applicationId");
CREATE INDEX "IDX_APPLICATION_AUTHORIZATION_USER_WORKSPACE_ID" ON core."applicationAuthorization" USING btree ("userWorkspaceId");
CREATE INDEX "IDX_APPLICATION_AUTHORIZATION_WORKSPACE_ID" ON core."applicationAuthorization" USING btree ("workspaceId");
CREATE INDEX "IDX_APPLICATION_REGISTRATION_CREATED_BY_USER_ID" ON core."applicationRegistration" USING btree ("createdByUserId");
CREATE UNIQUE INDEX "IDX_APPLICATION_REGISTRATION_OAUTH_CLIENT_ID_UNIQUE" ON core."applicationRegistration" USING btree ("oAuthClientId") WHERE ("deletedAt" IS NULL);
CREATE UNIQUE INDEX "IDX_APPLICATION_REGISTRATION_UNIVERSAL_IDENTIFIER_UNIQUE" ON core."applicationRegistration" USING btree ("universalIdentifier") WHERE ("deletedAt" IS NULL);
CREATE INDEX "IDX_APPLICATION_REGISTRATION_WORKSPACE_ID" ON core."applicationRegistration" USING btree ("workspaceId");
CREATE UNIQUE INDEX "IDX_APPLICATION_TRANSLATION_REGISTRATION_LOCALE_UNIQUE" ON core."applicationTranslation" USING btree ("applicationRegistrationId", locale) WHERE ("deletedAt" IS NULL);
CREATE UNIQUE INDEX "IDX_APPLICATION_TRANSLATION_STANDARD_LOCALE_UNIQUE" ON core."applicationTranslation" USING btree (locale) WHERE (("deletedAt" IS NULL) AND ("applicationRegistrationId" IS NULL));
CREATE UNIQUE INDEX "IDX_APPLICATION_UNIVERSAL_IDENTIFIER_WORKSPACE_ID_UNIQUE" ON core.application USING btree ("universalIdentifier", "workspaceId") WHERE (("deletedAt" IS NULL) AND ("universalIdentifier" IS NOT NULL));
CREATE INDEX "IDX_APPLICATION_WORKSPACE_ID" ON core.application USING btree ("workspaceId");
CREATE INDEX "IDX_APP_REG_VAR_APP_REGISTRATION_ID" ON core."applicationRegistrationVariable" USING btree ("applicationRegistrationId");
CREATE INDEX "IDX_APP_REG_VERSION_TARBALL_FILE_ID" ON core."applicationRegistrationVersion" USING btree ("tarballFileId");
CREATE UNIQUE INDEX "IDX_APP_TOKEN_RECOVERY_CODE_PENDING_UNIQUE" ON core."appToken" USING btree ("userId", "workspaceId") WHERE ((type = 'TWO_FACTOR_AUTHENTICATION_RECOVERY_CODE'::text) AND ("deletedAt" IS NULL) AND ("revokedAt" IS NULL));
CREATE UNIQUE INDEX "IDX_APP_TOKEN_TYPE_VALUE_SSO_EXCHANGE_UNIQUE" ON core."appToken" USING btree (type, value) WHERE ((type = 'SSO_EXCHANGE_TOKEN'::text) AND ("deletedAt" IS NULL) AND ("revokedAt" IS NULL));
CREATE INDEX "IDX_APP_TOKEN_USER_ID" ON core."appToken" USING btree ("userId") WHERE ("userId" IS NOT NULL);
CREATE INDEX "IDX_APP_TOKEN_WORKSPACE_ID" ON core."appToken" USING btree ("workspaceId") WHERE ("workspaceId" IS NOT NULL);
CREATE INDEX "IDX_CALENDAR_CHANNEL_WEBHOOK_SUBSCRIPTION_EXTERNAL_ID" ON core."calendarChannel" USING btree ("webhookSubscriptionExternalId") WHERE ("webhookSubscriptionExternalId" IS NOT NULL);
CREATE INDEX "IDX_CALENDAR_CHANNEL_WORKSPACE_ID_SYNC_ENABLED_SYNC_STAGE" ON core."calendarChannel" USING btree ("workspaceId", "isSyncEnabled", "syncStage");
CREATE INDEX "IDX_COMMAND_MENU_ITEM_APPLICATION_ID" ON core."commandMenuItem" USING btree ("applicationId");
CREATE INDEX "IDX_COMMAND_MENU_ITEM_AVAILABILITY_OBJECT_METADATA_ID" ON core."commandMenuItem" USING btree ("availabilityObjectMetadataId");
CREATE INDEX "IDX_COMMAND_MENU_ITEM_FRONT_COMPONENT_ID_WORKSPACE_ID" ON core."commandMenuItem" USING btree ("frontComponentId", "workspaceId");
CREATE INDEX "IDX_COMMAND_MENU_ITEM_NAVIGATION_TARGET_OBJECT_METADATA_ID" ON core."commandMenuItem" USING btree ("navigationTargetObjectMetadataId");
CREATE INDEX "IDX_COMMAND_MENU_ITEM_PAGE_LAYOUT_ID_WORKSPACE_ID" ON core."commandMenuItem" USING btree ("pageLayoutId", "workspaceId");
CREATE INDEX "IDX_COMMAND_MENU_ITEM_WORKFLOW_VERSION_ID_WORKSPACE_ID" ON core."commandMenuItem" USING btree ("workflowVersionId", "workspaceId");
CREATE INDEX "IDX_CONNECTED_ACCOUNT_APPLICATION_ID" ON core."connectedAccount" USING btree ("applicationId");
CREATE INDEX "IDX_CONNECTED_ACCOUNT_CONNECTION_PROVIDER_ID" ON core."connectedAccount" USING btree ("connectionProviderId");
CREATE INDEX "IDX_CONNECTED_ACCOUNT_HANDLE_PROVIDER" ON core."connectedAccount" USING btree (handle, provider);
CREATE INDEX "IDX_CONNECTION_PROVIDER_APPLICATION_ID" ON core."connectionProvider" USING btree ("applicationId");
CREATE INDEX "IDX_DATA_SOURCE_WORKSPACE_ID_CREATED_AT" ON core."dataSource" USING btree ("workspaceId", "createdAt");
CREATE INDEX "IDX_DEFERRED_WORKSPACE_MIGRATION_ACTION_WORKSPACE_ID_STATUS" ON core."deferredWorkspaceMigrationAction" USING btree ("workspaceId", status);
CREATE INDEX "IDX_DPA_AGREEMENT_WORKSPACE_ID" ON core."dpaAgreement" USING btree ("workspaceId");
CREATE INDEX "IDX_FIELD_METADATA_APPLICATION_ID" ON core."fieldMetadata" USING btree ("applicationId");
CREATE INDEX "IDX_FIELD_METADATA_OBJECT_METADATA_ID_WORKSPACE_ID" ON core."fieldMetadata" USING btree ("objectMetadataId", "workspaceId");
CREATE INDEX "IDX_FIELD_METADATA_RELATION_TARGET_FIELD_METADATA_ID" ON core."fieldMetadata" USING btree ("relationTargetFieldMetadataId");
CREATE INDEX "IDX_FIELD_METADATA_RELATION_TARGET_OBJECT_METADATA_ID" ON core."fieldMetadata" USING btree ("relationTargetObjectMetadataId");
CREATE INDEX "IDX_FIELD_PERMISSION_WORKSPACE_ID_ROLE_ID" ON core."fieldPermission" USING btree ("workspaceId", "roleId");
CREATE INDEX "IDX_FILE_STATUS" ON core.file USING btree (status);
CREATE INDEX "IDX_FILE_WORKSPACE_ID" ON core.file USING btree ("workspaceId");
CREATE INDEX "IDX_INDEX_FIELD_METADATA_FIELD_METADATA_ID" ON core."indexFieldMetadata" USING btree ("fieldMetadataId");
CREATE INDEX "IDX_INDEX_FIELD_METADATA_INDEX_METADATA_ID" ON core."indexFieldMetadata" USING btree ("indexMetadataId");
CREATE INDEX "IDX_INDEX_METADATA_APPLICATION_ID" ON core."indexMetadata" USING btree ("applicationId");
CREATE INDEX "IDX_INDEX_METADATA_OBJECT_METADATA_ID_WORKSPACE_ID" ON core."indexMetadata" USING btree ("objectMetadataId", "workspaceId");
CREATE INDEX "IDX_KEY_VALUE_PAIR_APPLICATION_ID" ON core."keyValuePair" USING btree ("applicationId");
CREATE UNIQUE INDEX "IDX_KEY_VALUE_PAIR_KEY_APPLICATION_ID_GLOBAL_UNIQUE" ON core."keyValuePair" USING btree (key, "applicationId") WHERE (("applicationId" IS NOT NULL) AND ("workspaceId" IS NULL));
CREATE UNIQUE INDEX "IDX_KEY_VALUE_PAIR_KEY_APPLICATION_ID_WORKSPACE_UNIQUE" ON core."keyValuePair" USING btree (key, "applicationId") WHERE (("applicationId" IS NOT NULL) AND ("workspaceId" IS NOT NULL));
CREATE UNIQUE INDEX "IDX_KEY_VALUE_PAIR_KEY_NULL_USER_ID_NULL_WORKSPACE_ID_UNIQUE" ON core."keyValuePair" USING btree (key) WHERE (("userId" IS NULL) AND ("workspaceId" IS NULL) AND ("applicationId" IS NULL));
CREATE UNIQUE INDEX "IDX_KEY_VALUE_PAIR_KEY_USER_ID_NULL_WORKSPACE_ID_UNIQUE" ON core."keyValuePair" USING btree (key, "userId") WHERE ("workspaceId" IS NULL);
CREATE UNIQUE INDEX "IDX_KEY_VALUE_PAIR_KEY_WORKSPACE_ID_NULL_USER_ID_UNIQUE" ON core."keyValuePair" USING btree (key, "workspaceId") WHERE (("userId" IS NULL) AND ("applicationId" IS NULL));
CREATE INDEX "IDX_LOGIC_FUNCTION_APPLICATION_ID" ON core."logicFunction" USING btree ("applicationId");
CREATE INDEX "IDX_LOGIC_FUNCTION_ID_DELETED_AT" ON core."logicFunction" USING btree (id, "deletedAt");
CREATE INDEX "IDX_MCP_SERVER_CONNECTION_PROVIDER_ID" ON core."mcpServer" USING btree ("connectionProviderId");
CREATE UNIQUE INDEX "IDX_MCP_SERVER_WORKSPACE_ID_NAME_UNIQUE" ON core."mcpServer" USING btree ("workspaceId", name);
CREATE UNIQUE INDEX "IDX_MESSAGE_CHANNEL_APP_CONNECTED_ACCOUNT_HANDLE_UNIQUE" ON core."messageChannel" USING btree ("workspaceId", "connectedAccountId", handle) WHERE (type = 'APP'::core."messageChannel_type_enum");
CREATE INDEX "IDX_MESSAGE_CHANNEL_WEBHOOK_SUBSCRIPTION_EXTERNAL_ID" ON core."messageChannel" USING btree ("webhookSubscriptionExternalId") WHERE ("webhookSubscriptionExternalId" IS NOT NULL);
CREATE INDEX "IDX_MESSAGE_CHANNEL_WORKSPACE_ID_SYNC_ENABLED_SYNC_STAGE" ON core."messageChannel" USING btree ("workspaceId", "isSyncEnabled", "syncStage");
CREATE INDEX "IDX_MESSAGE_FOLDER_MESSAGE_CHANNEL_ID" ON core."messageFolder" USING btree ("messageChannelId");
CREATE INDEX "IDX_MESSAGE_FOLDER_WORKSPACE_ID" ON core."messageFolder" USING btree ("workspaceId");
CREATE INDEX "IDX_MESSAGING_PROVIDER_APPLICATION_ID" ON core."messagingProvider" USING btree ("applicationId");
CREATE INDEX "IDX_NAVIGATION_MENU_ITEM_AGENT_CHAT_CHANNEL_ID_WORKSPACE_ID" ON core."navigationMenuItem" USING btree ("agentChatChannelId", "workspaceId");
CREATE INDEX "IDX_NAVIGATION_MENU_ITEM_APPLICATION_ID" ON core."navigationMenuItem" USING btree ("applicationId");
CREATE INDEX "IDX_NAVIGATION_MENU_ITEM_FOLDER_ID_WORKSPACE_ID" ON core."navigationMenuItem" USING btree ("folderId", "workspaceId");
CREATE INDEX "IDX_NAVIGATION_MENU_ITEM_PAGE_LAYOUT_ID_WORKSPACE_ID" ON core."navigationMenuItem" USING btree ("pageLayoutId", "workspaceId");
CREATE INDEX "IDX_NAVIGATION_MENU_ITEM_TARGET_OBJECT_METADATA_ID" ON core."navigationMenuItem" USING btree ("targetObjectMetadataId") WHERE ("targetObjectMetadataId" IS NOT NULL);
CREATE INDEX "IDX_NAVIGATION_MENU_ITEM_TARGET_RECORD_OBJ_METADATA_WS_ID" ON core."navigationMenuItem" USING btree ("targetRecordId", "targetObjectMetadataId", "workspaceId");
CREATE INDEX "IDX_NAVIGATION_MENU_ITEM_USER_WORKSPACE_ID_WORKSPACE_ID" ON core."navigationMenuItem" USING btree ("userWorkspaceId", "workspaceId");
CREATE INDEX "IDX_NAVIGATION_MENU_ITEM_VIEW_ID_WORKSPACE_ID" ON core."navigationMenuItem" USING btree ("viewId", "workspaceId");
CREATE INDEX "IDX_OBJECT_METADATA_APPLICATION_ID" ON core."objectMetadata" USING btree ("applicationId");
CREATE INDEX "IDX_OBJECT_PERMISSION_WORKSPACE_ID_ROLE_ID" ON core."objectPermission" USING btree ("workspaceId", "roleId");
CREATE INDEX "IDX_PAGE_LAYOUT_APPLICATION_ID" ON core."pageLayout" USING btree ("applicationId");
CREATE INDEX "IDX_PAGE_LAYOUT_DEFAULT_TAB_TO_FOCUS_ID" ON core."pageLayout" USING btree ("defaultTabToFocusOnMobileAndSidePanelId") WHERE ("defaultTabToFocusOnMobileAndSidePanelId" IS NOT NULL);
CREATE INDEX "IDX_PAGE_LAYOUT_OBJECT_METADATA_ID_WORKSPACE_ID" ON core."pageLayout" USING btree ("objectMetadataId", "workspaceId") WHERE ("objectMetadataId" IS NOT NULL);
CREATE INDEX "IDX_PAGE_LAYOUT_TAB_APPLICATION_ID" ON core."pageLayoutTab" USING btree ("applicationId");
CREATE INDEX "IDX_PAGE_LAYOUT_TAB_PAGE_LAYOUT_ID" ON core."pageLayoutTab" USING btree ("pageLayoutId");
CREATE INDEX "IDX_PAGE_LAYOUT_TAB_WORKSPACE_ID_PAGE_LAYOUT_ID" ON core."pageLayoutTab" USING btree ("workspaceId", "pageLayoutId") WHERE ("deletedAt" IS NULL);
CREATE INDEX "IDX_PAGE_LAYOUT_WIDGET_APPLICATION_ID" ON core."pageLayoutWidget" USING btree ("applicationId");
CREATE INDEX "IDX_PAGE_LAYOUT_WIDGET_OBJECT_METADATA_ID" ON core."pageLayoutWidget" USING btree ("objectMetadataId");
CREATE INDEX "IDX_PAGE_LAYOUT_WIDGET_PAGE_LAYOUT_TAB_ID" ON core."pageLayoutWidget" USING btree ("pageLayoutTabId");
CREATE INDEX "IDX_PAGE_LAYOUT_WIDGET_WORKSPACE_ID_PAGE_LAYOUT_TAB_ID" ON core."pageLayoutWidget" USING btree ("workspaceId", "pageLayoutTabId") WHERE ("deletedAt" IS NULL);
CREATE INDEX "IDX_PENDING_WAKE_UP_RESUME_AT" ON core."pendingWakeUp" USING btree ("resumeAt");
CREATE INDEX "IDX_PENDING_WAKE_UP_WORKSPACE_EVENT_NAME" ON core."pendingWakeUp" USING btree ("workspaceId", "eventName");
CREATE INDEX "IDX_PERMISSION_FLAG_APPLICATION_ID" ON core."permissionFlag" USING btree ("applicationId");
CREATE INDEX "IDX_PUBLIC_DOMAIN_APPLICATION_ID" ON core."publicDomain" USING btree ("applicationId");
CREATE INDEX "IDX_RELATED_RECORD_PATH_APPLICATION_ID" ON core."relatedRecordPath" USING btree ("applicationId");
CREATE INDEX "IDX_RELATED_RECORD_PATH_FIRST_FIELD_METADATA_ID" ON core."relatedRecordPath" USING btree ("firstFieldMetadataId");
CREATE INDEX "IDX_RELATED_RECORD_PATH_OBJECT_METADATA_ID" ON core."relatedRecordPath" USING btree ("objectMetadataId");
CREATE INDEX "IDX_RELATED_RECORD_PATH_SECOND_FIELD_METADATA_ID" ON core."relatedRecordPath" USING btree ("secondFieldMetadataId");
CREATE INDEX "IDX_RELATED_RECORD_PATH_THIRD_FIELD_METADATA_ID" ON core."relatedRecordPath" USING btree ("thirdFieldMetadataId");
CREATE UNIQUE INDEX "IDX_RELATED_RECORD_PATH_UNIQUE_ONE_HOP" ON core."relatedRecordPath" USING btree ("firstFieldMetadataId") WHERE ("secondFieldMetadataId" IS NULL);
CREATE UNIQUE INDEX "IDX_RELATED_RECORD_PATH_UNIQUE_THREE_HOPS" ON core."relatedRecordPath" USING btree ("firstFieldMetadataId", "secondFieldMetadataId", "thirdFieldMetadataId") WHERE ("thirdFieldMetadataId" IS NOT NULL);
CREATE UNIQUE INDEX "IDX_RELATED_RECORD_PATH_UNIQUE_TWO_HOPS" ON core."relatedRecordPath" USING btree ("firstFieldMetadataId", "secondFieldMetadataId") WHERE (("secondFieldMetadataId" IS NOT NULL) AND ("thirdFieldMetadataId" IS NULL));
CREATE INDEX "IDX_RLPPG_PARENT_GROUP_ID" ON core."rowLevelPermissionPredicateGroup" USING btree ("parentRowLevelPermissionPredicateGroupId");
CREATE INDEX "IDX_RLPPG_WORKSPACE_ID_ROLE_ID_OBJECT_METADATA_ID" ON core."rowLevelPermissionPredicateGroup" USING btree ("workspaceId", "roleId", "objectMetadataId");
CREATE INDEX "IDX_RLPP_FIELD_METADATA_ID" ON core."rowLevelPermissionPredicate" USING btree ("fieldMetadataId");
CREATE INDEX "IDX_RLPP_GROUP_ID" ON core."rowLevelPermissionPredicate" USING btree ("rowLevelPermissionPredicateGroupId");
CREATE INDEX "IDX_RLPP_WORKSPACE_ID_ROLE_ID_OBJECT_METADATA_ID" ON core."rowLevelPermissionPredicate" USING btree ("workspaceId", "roleId", "objectMetadataId");
CREATE INDEX "IDX_RLPP_WORKSPACE_MEMBER_FIELD_METADATA_ID" ON core."rowLevelPermissionPredicate" USING btree ("workspaceMemberFieldMetadataId");
CREATE INDEX "IDX_ROLE_PERMISSION_FLAG_PERMISSION_FLAG_ID" ON core."rolePermissionFlag" USING btree ("permissionFlagId");
CREATE INDEX "IDX_ROLE_PERMISSION_FLAG_ROLE_ID" ON core."rolePermissionFlag" USING btree ("roleId");
CREATE INDEX "IDX_ROLE_TARGET_AGENT_ID" ON core."roleTarget" USING btree ("agentId");
CREATE INDEX "IDX_ROLE_TARGET_API_KEY_ID" ON core."roleTarget" USING btree ("apiKeyId");
CREATE INDEX "IDX_ROLE_TARGET_ROLE_ID" ON core."roleTarget" USING btree ("roleId");
CREATE INDEX "IDX_ROLE_TARGET_WORKSPACE_ID" ON core."roleTarget" USING btree ("userWorkspaceId", "workspaceId");
CREATE INDEX "IDX_SEARCH_FIELD_METADATA_APPLICATION_ID" ON core."searchFieldMetadata" USING btree ("applicationId");
CREATE INDEX "IDX_SEARCH_FIELD_METADATA_OBJECT_METADATA_ID" ON core."searchFieldMetadata" USING btree ("objectMetadataId");
CREATE INDEX "IDX_SEARCH_FIELD_METADATA_TS_VECTOR_FIELD_METADATA_ID" ON core."searchFieldMetadata" USING btree ("tsVectorFieldMetadataId");
CREATE INDEX "IDX_SETTINGS_MENU_ITEM_FRONT_COMPONENT_ID" ON core."settingsMenuItem" USING btree ("frontComponentId");
CREATE INDEX "IDX_SETTINGS_MENU_ITEM_WORKSPACE_ID_APPLICATION_ID" ON core."settingsMenuItem" USING btree ("workspaceId", "applicationId");
CREATE UNIQUE INDEX "IDX_SIGNING_KEY_IS_CURRENT_UNIQUE" ON core."signingKey" USING btree ("isCurrent") WHERE ("isCurrent" = true);
CREATE INDEX "IDX_SKILL_APPLICATION_ID" ON core.skill USING btree ("applicationId");
CREATE INDEX "IDX_SKILL_ID_IS_ACTIVE" ON core.skill USING btree (id, "isActive");
CREATE UNIQUE INDEX "IDX_SKILL_NAME_WORKSPACE_ID_UNIQUE" ON core.skill USING btree (name, "workspaceId") WHERE ("isActive" = true);
CREATE UNIQUE INDEX "IDX_TIMELINE_ACTIVITY_TYPE_BASE_EMIT_SLOT_UNIQUE" ON core."timelineActivityType" USING btree ("workspaceId", action, "objectUniversalIdentifier", "targetRelationFieldUniversalIdentifier") NULLS NOT DISTINCT WHERE ((action IS NOT NULL) AND ("replacesTimelineActivityTypeUniversalIdentifier" IS NULL));
CREATE UNIQUE INDEX "IDX_TIMELINE_ACTIVITY_TYPE_OVERRIDE_EMIT_SLOT_UNIQUE" ON core."timelineActivityType" USING btree ("workspaceId", action, "objectUniversalIdentifier", "targetRelationFieldUniversalIdentifier") NULLS NOT DISTINCT WHERE ((action IS NOT NULL) AND ("replacesTimelineActivityTypeUniversalIdentifier" IS NOT NULL));
CREATE INDEX "IDX_UNSUBSCRIBE_TOPIC_WORKSPACE_ID" ON core."unsubscribeTopic" USING btree ("workspaceId");
CREATE INDEX "IDX_UPGRADE_MIGRATION_WORKSPACE_ID_CREATED_AT" ON core."upgradeMigration" USING btree ("workspaceId", "createdAt") WHERE ("workspaceId" IS NOT NULL);
CREATE INDEX "IDX_UPGRADE_MIGRATION_WORKSPACE_ID_NAME_ATTEMPT" ON core."upgradeMigration" USING btree ("workspaceId", name, attempt) WHERE ("workspaceId" IS NOT NULL);
CREATE INDEX "IDX_USER_APPLICATION_VARIABLE_VALUE_USER_WORKSPACE_ID" ON core."userApplicationVariableValue" USING btree ("userWorkspaceId");
CREATE INDEX "IDX_USER_APPLICATION_VARIABLE_VALUE_WORKSPACE_ID" ON core."userApplicationVariableValue" USING btree ("workspaceId");
CREATE INDEX "IDX_USER_SESSION_EXPIRES_AT" ON core."userSession" USING btree ("expiresAt");
CREATE INDEX "IDX_USER_SESSION_REVOKED_AT" ON core."userSession" USING btree ("revokedAt");
CREATE UNIQUE INDEX "IDX_USER_SESSION_TOKEN_HASH_UNIQUE" ON core."userSession" USING btree ("tokenHash");
CREATE INDEX "IDX_USER_SESSION_USER_ID" ON core."userSession" USING btree ("userId");
CREATE INDEX "IDX_USER_SESSION_USER_WORKSPACE_ID" ON core."userSession" USING btree ("userWorkspaceId");
CREATE INDEX "IDX_USER_SESSION_WORKSPACE_ID" ON core."userSession" USING btree ("workspaceId");
CREATE INDEX "IDX_USER_WORKSPACE_USER_ID" ON core."userWorkspace" USING btree ("userId");
CREATE UNIQUE INDEX "IDX_USER_WORKSPACE_USER_ID_WORKSPACE_ID_UNIQUE" ON core."userWorkspace" USING btree ("userId", "workspaceId") WHERE ("deletedAt" IS NULL);
CREATE INDEX "IDX_USER_WORKSPACE_WORKSPACE_ID" ON core."userWorkspace" USING btree ("workspaceId");
CREATE INDEX "IDX_VALIDATION_RULE_ERROR_FIELD_METADATA_ID" ON core."validationRule" USING btree ("errorFieldMetadataId");
CREATE INDEX "IDX_VALIDATION_RULE_WORKSPACE_ID_OBJECT_METADATA_ID" ON core."validationRule" USING btree ("workspaceId", "objectMetadataId");
CREATE INDEX "IDX_VIEW_APPLICATION_ID" ON core.view USING btree ("applicationId");
CREATE INDEX "IDX_VIEW_CALENDAR_END_FIELD_METADATA" ON core.view USING btree ("calendarEndFieldMetadataId");
CREATE INDEX "IDX_VIEW_CALENDAR_FIELD_METADATA" ON core.view USING btree ("calendarFieldMetadataId");
CREATE INDEX "IDX_VIEW_CREATED_BY_USER_WORKSPACE" ON core.view USING btree ("createdByUserWorkspaceId");
CREATE INDEX "IDX_VIEW_FIELD_APPLICATION_ID" ON core."viewField" USING btree ("applicationId");
CREATE INDEX "IDX_VIEW_FIELD_FIELD_METADATA_ID" ON core."viewField" USING btree ("fieldMetadataId");
CREATE UNIQUE INDEX "IDX_VIEW_FIELD_FIELD_METADATA_ID_VIEW_ID_UNIQUE" ON core."viewField" USING btree ("fieldMetadataId", "viewId") WHERE ("deletedAt" IS NULL);
CREATE INDEX "IDX_VIEW_FIELD_GROUP_APPLICATION_ID" ON core."viewFieldGroup" USING btree ("applicationId");
CREATE INDEX "IDX_VIEW_FIELD_GROUP_VIEW_ID" ON core."viewFieldGroup" USING btree ("viewId");
CREATE INDEX "IDX_VIEW_FIELD_GROUP_WORKSPACE_ID_VIEW_ID" ON core."viewFieldGroup" USING btree ("workspaceId", "viewId");
CREATE INDEX "IDX_VIEW_FIELD_VIEW_FIELD_GROUP_ID" ON core."viewField" USING btree ("viewFieldGroupId");
CREATE INDEX "IDX_VIEW_FIELD_VIEW_ID" ON core."viewField" USING btree ("viewId");
CREATE INDEX "IDX_VIEW_FIELD_WORKSPACE_ID_VIEW_ID" ON core."viewField" USING btree ("workspaceId", "viewId");
CREATE INDEX "IDX_VIEW_FILTER_FIELD_METADATA_ID" ON core."viewFilter" USING btree ("fieldMetadataId");
CREATE INDEX "IDX_VIEW_FILTER_GROUP_PARENT_ID" ON core."viewFilterGroup" USING btree ("parentViewFilterGroupId");
CREATE INDEX "IDX_VIEW_FILTER_GROUP_VIEW_ID" ON core."viewFilterGroup" USING btree ("viewId");
CREATE INDEX "IDX_VIEW_FILTER_GROUP_WORKSPACE_ID_VIEW_ID" ON core."viewFilterGroup" USING btree ("workspaceId", "viewId");
CREATE INDEX "IDX_VIEW_FILTER_RELATION_TARGET_FIELD_METADATA_ID" ON core."viewFilter" USING btree ("relationTargetFieldMetadataId") WHERE ("relationTargetFieldMetadataId" IS NOT NULL);
CREATE INDEX "IDX_VIEW_FILTER_VIEW_ID" ON core."viewFilter" USING btree ("viewId");
CREATE INDEX "IDX_VIEW_FILTER_WORKSPACE_ID_VIEW_ID" ON core."viewFilter" USING btree ("workspaceId", "viewId");
CREATE INDEX "IDX_VIEW_GROUP_APPLICATION_ID" ON core."viewGroup" USING btree ("applicationId");
CREATE INDEX "IDX_VIEW_GROUP_VIEW_ID" ON core."viewGroup" USING btree ("viewId");
CREATE INDEX "IDX_VIEW_GROUP_WORKSPACE_ID_VIEW_ID" ON core."viewGroup" USING btree ("workspaceId", "viewId");
CREATE INDEX "IDX_VIEW_KANBAN_FIELD_METADATA" ON core.view USING btree ("kanbanAggregateOperationFieldMetadataId");
CREATE INDEX "IDX_VIEW_MAIN_GROUP_BY_FIELD_METADATA" ON core.view USING btree ("mainGroupByFieldMetadataId");
CREATE INDEX "IDX_VIEW_OBJECT_METADATA_ID_WORKSPACE_ID" ON core.view USING btree ("objectMetadataId", "workspaceId");
CREATE INDEX "IDX_VIEW_SORT_FIELD_METADATA_ID" ON core."viewSort" USING btree ("fieldMetadataId");
CREATE UNIQUE INDEX "IDX_VIEW_SORT_FIELD_METADATA_ID_VIEW_ID_UNIQUE" ON core."viewSort" USING btree ("fieldMetadataId", "viewId") WHERE ("deletedAt" IS NULL);
CREATE INDEX "IDX_VIEW_SORT_VIEW_ID" ON core."viewSort" USING btree ("viewId");
CREATE INDEX "IDX_VIEW_SORT_WORKSPACE_ID_VIEW_ID" ON core."viewSort" USING btree ("workspaceId", "viewId");
CREATE INDEX "IDX_VIEW_VISIBILITY" ON core.view USING btree (visibility);
CREATE INDEX "IDX_WEBHOOK_WORKSPACE_ID" ON core.webhook USING btree ("workspaceId");
CREATE INDEX "IDX_WORKFLOW_APPLICATION_ID" ON core.workflow USING btree ("applicationId");
CREATE INDEX "IDX_WORKFLOW_VERSION_APPLICATION_ID" ON core."workflowVersion" USING btree ("applicationId");
CREATE UNIQUE INDEX "IDX_WORKFLOW_VERSION_ONE_ACTIVE_PER_WORKFLOW" ON core."workflowVersion" USING btree ("workspaceId", "coreWorkflowId") WHERE (status = 'ACTIVE'::core."workflowVersion_status_enum");
CREATE INDEX "IDX_WORKFLOW_VERSION_WORKSPACE_ID" ON core."workflowVersion" USING btree ("workspaceId");
CREATE UNIQUE INDEX "IDX_WORKFLOW_VERSION_WORKSPACE_VERSION_ID" ON core."workflowVersion" USING btree ("workspaceId", "workspaceWorkflowVersionId") WHERE ("workspaceWorkflowVersionId" IS NOT NULL);
CREATE INDEX "IDX_WORKFLOW_VISIBILITY_CREATED_BY" ON core.workflow USING btree ("workspaceId", visibility, "createdByUserWorkspaceId");
CREATE INDEX "IDX_WORKFLOW_WORKSPACE_ID" ON core.workflow USING btree ("workspaceId");
CREATE INDEX "IDX_WORKSPACE_ACTIVATION_STATUS" ON core.workspace USING btree ("activationStatus");
CREATE UNIQUE INDEX "IDX_a1413f7f0e71cb5825ac40c4fa" ON core."frontComponent" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_a14b5665091e86d461fb585924" ON core."rowLevelPermissionPredicateGroup" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_a3a5976e1b580ba1086c595802" ON core."commandMenuItem" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_a44e3b03f0eca32d0504d5ef73" ON core."viewGroup" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_b27c681286ac581f81498c5d4b" ON core."indexMetadata" USING btree ("workspaceId", "universalIdentifier");
CREATE INDEX "IDX_b8282d1e10fbb7856950f86c61" ON core."twoFactorAuthenticationMethod" USING btree ("workspaceId");
CREATE UNIQUE INDEX "IDX_b86af4ea24cae518dee8eae996" ON core."viewField" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_c28134c55ca1acff4e9d53d46e" ON core."settingsMenuItem" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_c2e441c901b45221a70d325349" ON core."searchFieldMetadata" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_c5ea53618b32558fe24e495f21" ON core."objectPermission" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_c67a90cc29887078286205457e" ON core."workflowVersion" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_cc6e86ea81701c6d48ae239ea0" ON core."messagingProvider" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_cd4588bfc9ad73345b3953a039" ON core."viewFilter" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_d48d713d01cc3c81bad1f39795" ON core.webhook USING btree ("workspaceId", "universalIdentifier");
CREATE INDEX "IDX_d8cf7f15cf6466ac0e3b443b3d" ON core."indexFieldMetadata" USING btree ("workspaceId");
CREATE UNIQUE INDEX "IDX_da8ffd3c24b4a819430a861067" ON core."permissionFlag" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_e4559ae0dba56e53714137c704" ON core."rolePermissionFlag" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_e46f3e01227f1c8ee0c8041821" ON core."rowLevelPermissionPredicate" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_e6398c21e6bb31b525272fac84" ON core.skill USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_e6ed40a61e4584e98584019a47" ON core."viewFilterGroup" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_e88d35604c4445b16e682edb30" ON core."viewFieldGroup" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_e92c299771228b9f31a092e64c" ON core."validationRule" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_f1c88fdfc3ad8910b17fc1fd73" ON core."fieldMetadata" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_f4a467e03f28dfc5578531295e" ON core."mcpServer" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "IDX_f8ef066c77d63992fa0d3bf65b" ON core."agentChatChannelRole" USING btree ("workspaceId", "universalIdentifier");
CREATE UNIQUE INDEX "UQ_USER_EMAIL" ON core."user" USING btree (email) WHERE ("deletedAt" IS NULL);
CREATE UNIQUE INDEX "UQ_upgrade_migration_instance" ON core."upgradeMigration" USING btree (name, attempt) WHERE ("workspaceId" IS NULL);
CREATE UNIQUE INDEX "UQ_upgrade_migration_workspace" ON core."upgradeMigration" USING btree (name, attempt, "workspaceId") WHERE ("workspaceId" IS NOT NULL);
CREATE TRIGGER "syncConnectedAccountScopeAndVisibility" BEFORE INSERT OR UPDATE ON core."connectedAccount" FOR EACH ROW EXECUTE FUNCTION core."syncConnectedAccountScopeAndVisibility"();
ALTER TABLE ONLY core."pageLayoutTab"
    ADD CONSTRAINT "FK_0177b1574efe6e6f24651977340" FOREIGN KEY ("pageLayoutId") REFERENCES core."pageLayout"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationRegistrationVersion"
    ADD CONSTRAINT "FK_02169996cebff7ce601ef1a8856" FOREIGN KEY ("applicationRegistrationId") REFERENCES core."applicationRegistration"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."navigationMenuItem"
    ADD CONSTRAINT "FK_03c63a0b00ddc3ade21ed0b1a80" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."indexMetadata"
    ADD CONSTRAINT "FK_051487e9b745cb175950130b63f" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."agentChatChannelRole"
    ADD CONSTRAINT "FK_05411d9312a897a828ad3e749ce" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."fieldMetadata"
    ADD CONSTRAINT "FK_05453a954e458e3d91f2ff5043f" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."indexMetadata"
    ADD CONSTRAINT "FK_056363e1599f5b9a0e33323d9da" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."navigationMenuItem"
    ADD CONSTRAINT "FK_0626442171559be7dca10652215" FOREIGN KEY ("agentChatChannelId") REFERENCES core."agentChatChannel"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pageLayoutWidget"
    ADD CONSTRAINT "FK_0659a4d171c93f5c046f18d24cd" FOREIGN KEY ("pageLayoutTabId") REFERENCES core."pageLayoutTab"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."settingsMenuItem"
    ADD CONSTRAINT "FK_06777107034316d88f8f9deb058" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationRegistrationVariable"
    ADD CONSTRAINT "FK_067a6267789011853178a6ab57a" FOREIGN KEY ("applicationRegistrationId") REFERENCES core."applicationRegistration"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFilter"
    ADD CONSTRAINT "FK_06858adf0fb54ec88fa602198ca" FOREIGN KEY ("viewId") REFERENCES core.view(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."agentChatChannel"
    ADD CONSTRAINT "FK_06abd1f6b49da7e9d621edbb34d" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.application
    ADD CONSTRAINT "FK_08d1d5e33c2a3ce7c140e9b335b" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core."logicFunctionLayer"
    ADD CONSTRAINT "FK_0a2947ca6a9adefa41eb62b2322" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewField"
    ADD CONSTRAINT "FK_0a48a0b66daedac1314437be5eb" FOREIGN KEY ("fieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."keyValuePair"
    ADD CONSTRAINT "FK_0dae35d1c0fbdda6495be4ae71a" FOREIGN KEY ("userId") REFERENCES core."user"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."settingsMenuItem"
    ADD CONSTRAINT "FK_110a68950a78f6b30316cad894f" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFieldGroup"
    ADD CONSTRAINT "FK_118208b32ebf53be5aaede9c9cf" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicate"
    ADD CONSTRAINT "FK_15199deab40d48dd1480a2faf85" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pendingWakeUp"
    ADD CONSTRAINT "FK_15bba3e321919925d62262a14a2" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFieldGroup"
    ADD CONSTRAINT "FK_15c7197294c08e6e780d9734c99" FOREIGN KEY ("viewId") REFERENCES core.view(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."roleTarget"
    ADD CONSTRAINT "FK_16433a32ab13a294569e52a10e0" FOREIGN KEY ("agentId") REFERENCES core.agent(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."unsubscribeTopic"
    ADD CONSTRAINT "FK_16d7bf6f90fac4745c89e1e8d56" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."connectionProvider"
    ADD CONSTRAINT "FK_16d8e4d029dd986268d759a2257" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."navigationMenuItem"
    ADD CONSTRAINT "FK_175fc64110c36793eaf9765d1c6" FOREIGN KEY ("folderId") REFERENCES core."navigationMenuItem"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core."viewFilter"
    ADD CONSTRAINT "FK_193548db5abc45713087f7d1af6" FOREIGN KEY ("fieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."searchFieldMetadata"
    ADD CONSTRAINT "FK_1b78544eb06f82059a2a01013a3" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core."connectedAccount"
    ADD CONSTRAINT "FK_1c7af038a011e99c27044793c6a" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicateGroup"
    ADD CONSTRAINT "FK_1e82563accb67114f65a3993b86" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."connectedAccount"
    ADD CONSTRAINT "FK_21b8e7d3a21ff5712c4dd4875ac" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."messageChannel"
    ADD CONSTRAINT "FK_22d9a21a23fdd99295dc0efc177" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."userWorkspace"
    ADD CONSTRAINT "FK_22f5e76f493c3fb20237cfc48b0" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicate"
    ADD CONSTRAINT "FK_23b36d07d363f81200654fa1334" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pageLayoutTab"
    ADD CONSTRAINT "FK_2528e67c8c0c953d8303172989e" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.agent
    ADD CONSTRAINT "FK_259c48f99f625708723414adb5d" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicateGroup"
    ADD CONSTRAINT "FK_25bbd97a29478e18061cb58950f" FOREIGN KEY ("parentRowLevelPermissionPredicateGroupId") REFERENCES core."rowLevelPermissionPredicateGroup"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."usageLimit"
    ADD CONSTRAINT "FK_262e7eabfa66b9724f7bf45628e" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."fieldPermission"
    ADD CONSTRAINT "FK_2763aee5614b54019d692333fe1" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.workspace
    ADD CONSTRAINT "FK_282123b2f32e927b6003311e33a" FOREIGN KEY ("logoFileId") REFERENCES core.file(id) ON DELETE SET NULL;
ALTER TABLE ONLY core.application
    ADD CONSTRAINT "FK_28f20711184b3c3318a8e44d117" FOREIGN KEY ("yarnLockFileId") REFERENCES core.file(id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core."commandMenuItem"
    ADD CONSTRAINT "FK_29d15e273efc5804c653dc5ab93" FOREIGN KEY ("navigationTargetObjectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."workflowVersion"
    ADD CONSTRAINT "FK_29f62766c5b109981244b97060d" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewSort"
    ADD CONSTRAINT "FK_2b36c6adea4542b4844d9fb1806" FOREIGN KEY ("viewId") REFERENCES core.view(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."timelineActivityType"
    ADD CONSTRAINT "FK_2c7b4a18f54e8da1956a7a7dd60" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewGroup"
    ADD CONSTRAINT "FK_2d7cfc4748058a0ca648835d046" FOREIGN KEY ("viewId") REFERENCES core.view(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."messageChannel"
    ADD CONSTRAINT "FK_2e966cbb240771c67630d52895c" FOREIGN KEY ("connectedAccountId") REFERENCES core."connectedAccount"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."searchFieldMetadata"
    ADD CONSTRAINT "FK_31102b31f7338b6a298fc22996a" FOREIGN KEY ("tsVectorFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core."agentChatChannelRole"
    ADD CONSTRAINT "FK_312b5b71997bc0556d4f8c489c6" FOREIGN KEY ("channelId") REFERENCES core."agentChatChannel"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFilter"
    ADD CONSTRAINT "FK_32cabc67e40d24acab541c469a8" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."commandMenuItem"
    ADD CONSTRAINT "FK_342086f37d44e726a359ed6fd7d" FOREIGN KEY ("frontComponentId") REFERENCES core."frontComponent"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.view
    ADD CONSTRAINT "FK_348e25d584c7e51417f4e097941" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationRegistration"
    ADD CONSTRAINT "FK_36715821de396df9536fd4afc81" FOREIGN KEY ("tarballFileId") REFERENCES core.file(id) ON DELETE SET NULL;
ALTER TABLE ONLY core.application
    ADD CONSTRAINT "FK_3818380258798f9ffa9963b6dc4" FOREIGN KEY ("packageJsonFileId") REFERENCES core.file(id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core."rolePermissionFlag"
    ADD CONSTRAINT "FK_3835ecc1019327566d35728c8ba" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.application
    ADD CONSTRAINT "FK_38ac5dccee353ca07862a5a94bf" FOREIGN KEY ("primaryPublicDomainId") REFERENCES core."publicDomain"(id) ON DELETE SET NULL;
ALTER TABLE ONLY core."viewFieldGroup"
    ADD CONSTRAINT "FK_38ec9201914a42386e5cdaa6521" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.view
    ADD CONSTRAINT "FK_394132f681ecbffa8ac912d1e5f" FOREIGN KEY ("createdByUserWorkspaceId") REFERENCES core."userWorkspace"(id) ON DELETE SET NULL;
ALTER TABLE ONLY core."publicDomain"
    ADD CONSTRAINT "FK_39f1ad35993f3994cd5400e81a0" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.workspace
    ADD CONSTRAINT "FK_3b1acb13a5dac9956d1a4b32755" FOREIGN KEY ("workspaceCustomApplicationId") REFERENCES core.application(id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core.application
    ADD CONSTRAINT "FK_3d6ee2b75b81933c1708918f647" FOREIGN KEY ("logoFileId") REFERENCES core.file(id) ON DELETE SET NULL;
ALTER TABLE ONLY core.view
    ADD CONSTRAINT "FK_3e5ea41c239ef1b75b0d42bef99" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicateGroup"
    ADD CONSTRAINT "FK_3f1abc7557a4e9f4334d41b07d7" FOREIGN KEY ("roleId") REFERENCES core.role(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."connectedAccount"
    ADD CONSTRAINT "FK_40de45e67a285dafb84e510cdc6" FOREIGN KEY ("connectionProviderId") REFERENCES core."connectionProvider"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.file
    ADD CONSTRAINT "FK_413aaaf293284c3c0266d0bab3a" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE RESTRICT;
ALTER TABLE ONLY core."messageFolder"
    ADD CONSTRAINT "FK_4237a2fe8a6583354f807c2f8fe" FOREIGN KEY ("messageChannelId") REFERENCES core."messageChannel"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."workflowVersion"
    ADD CONSTRAINT "FK_4316468725741b8e11e02b144f3" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pageLayoutTab"
    ADD CONSTRAINT "FK_4493447c2e4029aa26cabf30460" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.skill
    ADD CONSTRAINT "FK_46f69b93b58666bb388c5c7785a" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."fieldMetadata"
    ADD CONSTRAINT "FK_47a6c57e1652b6475f8248cff78" FOREIGN KEY ("relationTargetFieldMetadataId") REFERENCES core."fieldMetadata"(id) DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core."relatedRecordPath"
    ADD CONSTRAINT "FK_49d185010a658fe0c23d90ee658" FOREIGN KEY ("firstFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."roleTarget"
    ADD CONSTRAINT "FK_4b3865868c7da0747ee8e480851" FOREIGN KEY ("apiKeyId") REFERENCES core."apiKey"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."navigationMenuItem"
    ADD CONSTRAINT "FK_4ba3e5e988c4c5f159ec8753ee3" FOREIGN KEY ("pageLayoutId") REFERENCES core."pageLayout"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rolePermissionFlag"
    ADD CONSTRAINT "FK_4c6ea38698de230b0ec18fa2110" FOREIGN KEY ("roleId") REFERENCES core.role(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationVariable"
    ADD CONSTRAINT "FK_51adb49e7f8df35dd23e01c4830" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pageLayoutWidget"
    ADD CONSTRAINT "FK_555948f84165dce1fe1f5f955ce" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.view
    ADD CONSTRAINT "FK_580dad12c8b92f3a3c307c4e66d" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.webhook
    ADD CONSTRAINT "FK_597ab5e7de76f1836b8fd80d6b9" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."agentChatChannelRole"
    ADD CONSTRAINT "FK_5acd9b776da2f6cc9813d416c23" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewGroup"
    ADD CONSTRAINT "FK_5aff384532c78fa8a42ceeae282" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."userApplicationVariableValue"
    ADD CONSTRAINT "FK_5b5a27417740e6bb8f1cb4b8fce" FOREIGN KEY ("userWorkspaceId") REFERENCES core."userWorkspace"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.view
    ADD CONSTRAINT "FK_5c0d21d6b8d5544a24ab9787114" FOREIGN KEY ("calendarFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."indexMetadata"
    ADD CONSTRAINT "FK_5c988136a6d6f25a100c1064789" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pageLayout"
    ADD CONSTRAINT "FK_5e7f19b88c0864db19e2bad0fc5" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."relatedRecordPath"
    ADD CONSTRAINT "FK_5edcdacfe9a320166f833bd951d" FOREIGN KEY ("thirdFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."searchFieldMetadata"
    ADD CONSTRAINT "FK_5f10e00da471e19f52513f47d8b" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewSort"
    ADD CONSTRAINT "FK_5f3278d6791aa4c58423e556ae6" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicate"
    ADD CONSTRAINT "FK_5fb4b0cebaf1b6418412bf65170" FOREIGN KEY ("roleId") REFERENCES core.role(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."agentChatChannel"
    ADD CONSTRAINT "FK_60b86d8db38bff7ebf4b4e3167d" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewGroup"
    ADD CONSTRAINT "FK_61053f5509cc31e5d7139fba1cb" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."relatedRecordPath"
    ADD CONSTRAINT "FK_623b51b39f35e8166ab756cf516" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."navigationMenuItem"
    ADD CONSTRAINT "FK_62d47d14b50b67a03f832481de7" FOREIGN KEY ("targetObjectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationTranslation"
    ADD CONSTRAINT "FK_62da06a264eae9a1e84f6c611bd" FOREIGN KEY ("applicationRegistrationId") REFERENCES core."applicationRegistration"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."frontComponent"
    ADD CONSTRAINT "FK_63e430d5f8e554c4282e7b48876" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicate"
    ADD CONSTRAINT "FK_67519abd77fc637444720192737" FOREIGN KEY ("rowLevelPermissionPredicateGroupId") REFERENCES core."rowLevelPermissionPredicateGroup"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.workflow
    ADD CONSTRAINT "FK_6819d862ed54fbf00cecaa0da4b" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."messagingProvider"
    ADD CONSTRAINT "FK_6a936124386fc95f14ba5959ff0" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFilterGroup"
    ADD CONSTRAINT "FK_6aa17342705ae5526de377bf7ed" FOREIGN KEY ("parentViewFilterGroupId") REFERENCES core."viewFilterGroup"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core."validationRule"
    ADD CONSTRAINT "FK_6b3d85b4b9f0529f24e43649d4c" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."featureFlag"
    ADD CONSTRAINT "FK_6be7761fa8453f3a498aab6e72b" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."searchFieldMetadata"
    ADD CONSTRAINT "FK_6d5c6922bfd1578b1eff2abb9d6" FOREIGN KEY ("fieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core."commandMenuItem"
    ADD CONSTRAINT "FK_6e050fb56a8385718123a4f8bc6" FOREIGN KEY ("availabilityObjectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."validationRule"
    ADD CONSTRAINT "FK_6eed71e19346f9e09f1fa94ed76" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."fieldMetadata"
    ADD CONSTRAINT "FK_6f6c87ec32cca956d8be321071c" FOREIGN KEY ("relationTargetObjectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."navigationMenuItem"
    ADD CONSTRAINT "FK_6fd84a774fe4ea4daa9aeeee5ed" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."userApplicationVariableValue"
    ADD CONSTRAINT "FK_71281400f08a8466962c3f067e0" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."objectMetadata"
    ADD CONSTRAINT "FK_71a7af5a5c916f0b96f358f25f7" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."fieldPermission"
    ADD CONSTRAINT "FK_71cc60c4a1c9f8a7c434d91d38c" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."approvedAccessDomain"
    ADD CONSTRAINT "FK_73d3e340b6ce0716a25a86361fc" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pageLayout"
    ADD CONSTRAINT "FK_747fbc25827bdcb9e35cc68a990" FOREIGN KEY ("defaultTabToFocusOnMobileAndSidePanelId") REFERENCES core."pageLayoutTab"(id) ON DELETE SET NULL DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE ONLY core."mcpServer"
    ADD CONSTRAINT "FK_756acd9aa1352b9c60128bec232" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pageLayout"
    ADD CONSTRAINT "FK_760ec8b78721991220b76accd55" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."upgradeMigration"
    ADD CONSTRAINT "FK_77f64a697c55f8802592bd7eeba" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationVariable"
    ADD CONSTRAINT "FK_78ae6cfe5f49a76c4bf842ad58b" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."emailingDomain"
    ADD CONSTRAINT "FK_793a938bef2aae0a2129f78951f" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationRegistration"
    ADD CONSTRAINT "FK_796819fb23559c233e6ebd49f34" FOREIGN KEY ("logoFileId") REFERENCES core.file(id) ON DELETE SET NULL;
ALTER TABLE ONLY core."publicDomain"
    ADD CONSTRAINT "FK_7e9ca5fd7aa30b8396ea3d1d6be" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.role
    ADD CONSTRAINT "FK_7f3b96f15aaf5a27549288d264b" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewSort"
    ADD CONSTRAINT "FK_818522b962a9b756accb5b3149d" FOREIGN KEY ("fieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."objectPermission"
    ADD CONSTRAINT "FK_826052747c82e59f0a006204256" FOREIGN KEY ("roleId") REFERENCES core.role(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."permissionFlag"
    ADD CONSTRAINT "FK_835bc9f7ef959debfc5cd268049" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."roleTarget"
    ADD CONSTRAINT "FK_83ea4a0433da5007a198db7667e" FOREIGN KEY ("roleId") REFERENCES core.role(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."settingsMenuItem"
    ADD CONSTRAINT "FK_8464a234a1389b2c9783408d210" FOREIGN KEY ("frontComponentId") REFERENCES core."frontComponent"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."commandMenuItem"
    ADD CONSTRAINT "FK_8577be6253969364b6725b807b4" FOREIGN KEY ("pageLayoutId") REFERENCES core."pageLayout"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rolePermissionFlag"
    ADD CONSTRAINT "FK_8724e63323f1331591a3e91b0b3" FOREIGN KEY ("permissionFlagId") REFERENCES core."permissionFlag"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."messagingProvider"
    ADD CONSTRAINT "FK_877a5039c291fe9b340d79c84fa" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFilterGroup"
    ADD CONSTRAINT "FK_8919a390f4022ab1e40182a5ac3" FOREIGN KEY ("viewId") REFERENCES core.view(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."relatedRecordPath"
    ADD CONSTRAINT "FK_8c0230764deef4970404480a259" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."appToken"
    ADD CONSTRAINT "FK_8cd4819144baf069777b5729136" FOREIGN KEY ("userId") REFERENCES core."user"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."searchFieldMetadata"
    ADD CONSTRAINT "FK_927b6101a5d9562a558a18ed412" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."commandMenuItem"
    ADD CONSTRAINT "FK_94947770f00413f134a1ec01dd7" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationRegistration"
    ADD CONSTRAINT "FK_94ab20372e448d45088357f884e" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE SET NULL;
ALTER TABLE ONLY core."viewField"
    ADD CONSTRAINT "FK_96158de54c78944b5340b6f708e" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."relatedRecordPath"
    ADD CONSTRAINT "FK_9caff61edf6734e6ec7e08d7863" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."fieldMetadata"
    ADD CONSTRAINT "FK_9ce5ba7878f498bcf79e447a9a6" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."timelineActivityType"
    ADD CONSTRAINT "FK_9dff241d7d796da9f63a8ae4bc6" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."navigationMenuItem"
    ADD CONSTRAINT "FK_9ec9d8bc9bb4197be12d4efcaf3" FOREIGN KEY ("viewId") REFERENCES core.view(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationAuthorization"
    ADD CONSTRAINT "FK_APPLICATION_AUTHORIZATION_APPLICATION_ID" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationAuthorization"
    ADD CONSTRAINT "FK_APPLICATION_AUTHORIZATION_USER_ID" FOREIGN KEY ("userId") REFERENCES core."user"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationAuthorization"
    ADD CONSTRAINT "FK_APPLICATION_AUTHORIZATION_USER_WORKSPACE_ID" FOREIGN KEY ("userWorkspaceId") REFERENCES core."userWorkspace"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationAuthorization"
    ADD CONSTRAINT "FK_APPLICATION_AUTHORIZATION_WORKSPACE_ID" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."userSession"
    ADD CONSTRAINT "FK_USER_SESSION_USER_ID" FOREIGN KEY ("userId") REFERENCES core."user"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."userSession"
    ADD CONSTRAINT "FK_USER_SESSION_USER_WORKSPACE_ID" FOREIGN KEY ("userWorkspaceId") REFERENCES core."userWorkspace"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."userSession"
    ADD CONSTRAINT "FK_USER_SESSION_WORKSPACE_ID" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.workflow
    ADD CONSTRAINT "FK_WORKFLOW_CREATED_BY_USER_WORKSPACE" FOREIGN KEY ("createdByUserWorkspaceId") REFERENCES core."userWorkspace"(id) ON DELETE SET NULL;
ALTER TABLE ONLY core."connectionProvider"
    ADD CONSTRAINT "FK_a2553b431536a5b93211012f984" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."userWorkspace"
    ADD CONSTRAINT "FK_a2da2ea7d6cd1e5a4c5cb1791f8" FOREIGN KEY ("userId") REFERENCES core."user"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicateGroup"
    ADD CONSTRAINT "FK_a41b6a06e3a7ded2204b0fc815d" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."logicFunction"
    ADD CONSTRAINT "FK_a6ff4745db9bbe5a9616cfdfd5b" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."roleTarget"
    ADD CONSTRAINT "FK_a86894bed7b7e1cc8b3f1d6186f" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."dpaAgreement"
    ADD CONSTRAINT "FK_abba2f6707bd2bc18bbd52f3c3e" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."commandMenuItem"
    ADD CONSTRAINT "FK_ad42dd64b117491a38120466d65" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."twoFactorAuthenticationMethod"
    ADD CONSTRAINT "FK_b0f44ffd7c794beb48cb1e1b1a9" FOREIGN KEY ("userWorkspaceId") REFERENCES core."userWorkspace"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."roleTarget"
    ADD CONSTRAINT "FK_b1db027b64f44029389ace305ac" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."indexFieldMetadata"
    ADD CONSTRAINT "FK_b20192c432612eb710801dd5664" FOREIGN KEY ("indexMetadataId") REFERENCES core."indexMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."permissionFlag"
    ADD CONSTRAINT "FK_b26a9d39a88d0e72373c677c6c5" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."navigationMenuItem"
    ADD CONSTRAINT "FK_b2e02050a5faa58ed3e08624659" FOREIGN KEY ("userWorkspaceId") REFERENCES core."userWorkspace"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.view
    ADD CONSTRAINT "FK_b3cc95732479f7a1337350c398f" FOREIGN KEY ("kanbanAggregateOperationFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFilter"
    ADD CONSTRAINT "FK_b518bd61175e0963370e09ef15e" FOREIGN KEY ("viewFilterGroupId") REFERENCES core."viewFilterGroup"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewField"
    ADD CONSTRAINT "FK_b560ea62a958deff0c6059caa45" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicate"
    ADD CONSTRAINT "FK_b575e84d5ba7f183079c5c8c421" FOREIGN KEY ("workspaceMemberFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE SET NULL;
ALTER TABLE ONLY core."frontComponent"
    ADD CONSTRAINT "FK_b5e4eea33659f066e865ab6afe0" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."mcpServer"
    ADD CONSTRAINT "FK_b5eae743ed1d0658b26a73a79c6" FOREIGN KEY ("connectionProviderId") REFERENCES core."connectionProvider"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."twoFactorAuthenticationMethod"
    ADD CONSTRAINT "FK_b8282d1e10fbb7856950f86c616" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.skill
    ADD CONSTRAINT "FK_b832ffda9048fae83e52fbe48a7" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."calendarChannel"
    ADD CONSTRAINT "FK_bb5ebadf91b73c8050fb0a092fa" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."fieldPermission"
    ADD CONSTRAINT "FK_bbf16a91f5a10199e5b18c019ba" FOREIGN KEY ("roleId") REFERENCES core.role(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."workspaceSSOIdentityProvider"
    ADD CONSTRAINT "FK_bc8d8855198de1fbc32fba8df93" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."indexFieldMetadata"
    ADD CONSTRAINT "FK_be0950612a54b58c72bd62d629e" FOREIGN KEY ("fieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFilterGroup"
    ADD CONSTRAINT "FK_bfc3498b964ef1bfc89b1f2bee3" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."mcpServer"
    ADD CONSTRAINT "FK_c0b38408081e8b6d0f661cd51fb" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."keyValuePair"
    ADD CONSTRAINT "FK_c137e3d8b3980901e114941daa2" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."relatedRecordPath"
    ADD CONSTRAINT "FK_c15bed1409e7a69ac2dfbbd6ea4" FOREIGN KEY ("secondFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."deferredWorkspaceMigrationAction"
    ADD CONSTRAINT "FK_c3810cd3a6109f5e1bf6f84c60f" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.agent
    ADD CONSTRAINT "FK_c4cb56621768a4a325dd772bbe1" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pageLayoutWidget"
    ADD CONSTRAINT "FK_c4dc95034f53a12601e623d9171" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewField"
    ADD CONSTRAINT "FK_c5ab40cd4debb51d588752a4857" FOREIGN KEY ("viewId") REFERENCES core.view(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."calendarChannel"
    ADD CONSTRAINT "FK_c7bc368c97a18a072413d67cf45" FOREIGN KEY ("connectedAccountId") REFERENCES core."connectedAccount"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."apiKey"
    ADD CONSTRAINT "FK_c8b3efa54a29aa873043e72fb1d" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicateGroup"
    ADD CONSTRAINT "FK_ca604fd5ee245bca9f32ed67b9b" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.application
    ADD CONSTRAINT "FK_ca635da088fa8d5379ed268b55e" FOREIGN KEY ("applicationRegistrationId") REFERENCES core."applicationRegistration"(id) ON DELETE SET NULL;
ALTER TABLE ONLY core."applicationRegistrationVersion"
    ADD CONSTRAINT "FK_d0a422e76f4d8289dd6c18c538c" FOREIGN KEY ("tarballFileId") REFERENCES core.file(id) ON DELETE SET NULL;
ALTER TABLE ONLY core.view
    ADD CONSTRAINT "FK_d1fa625016e36ec6f79fb13e824" FOREIGN KEY ("mainGroupByFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.role
    ADD CONSTRAINT "FK_d2532f520d84f8c22ee45681c5a" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rolePermissionFlag"
    ADD CONSTRAINT "FK_d47b1ebee75d98daa0c870c26e3" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFilter"
    ADD CONSTRAINT "FK_d5651cf33fa56a47cd262a3fb2c" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."applicationRegistration"
    ADD CONSTRAINT "FK_d5aa70ce34f5b8e51e5b0deafc2" FOREIGN KEY ("createdByUserId") REFERENCES core."user"(id) ON DELETE SET NULL;
ALTER TABLE ONLY core."fieldPermission"
    ADD CONSTRAINT "FK_d5c47a26fe71648894d05da3d3a" FOREIGN KEY ("fieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicate"
    ADD CONSTRAINT "FK_d5ee96a9a03761f2c328a29523c" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."appToken"
    ADD CONSTRAINT "FK_d6ae19a7aa2bbd4919053257772" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewField"
    ADD CONSTRAINT "FK_d6f7c88260b1d4eaa8ad0f13c26" FOREIGN KEY ("viewFieldGroupId") REFERENCES core."viewFieldGroup"(id) ON DELETE SET NULL;
ALTER TABLE ONLY core."objectMetadata"
    ADD CONSTRAINT "FK_d82a05a204136c01388ea80bc7a" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."indexFieldMetadata"
    ADD CONSTRAINT "FK_d8cf7f15cf6466ac0e3b443b3d2" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."logicFunction"
    ADD CONSTRAINT "FK_daed3cd4d8048fbe85646874615" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFilter"
    ADD CONSTRAINT "FK_dbe259395cbd9a54c1c17d12b0b" FOREIGN KEY ("relationTargetFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."fieldPermission"
    ADD CONSTRAINT "FK_dc8e552397f5e44d175fedf752a" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewFilterGroup"
    ADD CONSTRAINT "FK_dce74ab06fa7a2effcbf1b98dff" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pageLayout"
    ADD CONSTRAINT "FK_dd63ca42614bacf58971aabdcbb" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."fieldMetadata"
    ADD CONSTRAINT "FK_de2a09b9e3e690440480d2dee26" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.file
    ADD CONSTRAINT "FK_de468b3d8dcf7e94f7074220929" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."agentChatChannelRole"
    ADD CONSTRAINT "FK_e01d14cd9ae854f33c70a6385da" FOREIGN KEY ("roleId") REFERENCES core.role(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."dataSource"
    ADD CONSTRAINT "FK_e1914827ee8b22fba4254578311" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.view
    ADD CONSTRAINT "FK_e1d69dd7402cd7df3b03ce11311" FOREIGN KEY ("calendarEndFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE SET NULL;
ALTER TABLE ONLY core."keyValuePair"
    ADD CONSTRAINT "FK_e31d245e30cd82307e5416450fc" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."validationRule"
    ADD CONSTRAINT "FK_e640b1e4b64ac470c2fa0f29830" FOREIGN KEY ("errorFieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE SET NULL;
ALTER TABLE ONLY core.webhook
    ADD CONSTRAINT "FK_e755f49a9ef74b36e27932f7a6c" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."messageFolder"
    ADD CONSTRAINT "FK_e7fb85af997d06d8f7cc7512801" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."rowLevelPermissionPredicate"
    ADD CONSTRAINT "FK_eadcbbb92b6d58c6785a780b5b7" FOREIGN KEY ("fieldMetadataId") REFERENCES core."fieldMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."objectPermission"
    ADD CONSTRAINT "FK_edcd87df18d3284141757bf6e16" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."userApplicationVariableValue"
    ADD CONSTRAINT "FK_ef9ee4ba7549728c956374e77eb" FOREIGN KEY ("applicationVariableId", scope) REFERENCES core."applicationVariable"(id, scope) ON DELETE CASCADE;
ALTER TABLE ONLY core."objectPermission"
    ADD CONSTRAINT "FK_efbcf3528718de2b5c45c0a8a83" FOREIGN KEY ("objectMetadataId") REFERENCES core."objectMetadata"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."objectPermission"
    ADD CONSTRAINT "FK_f2ecee1066fd43800dbc85f87e4" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."validationRule"
    ADD CONSTRAINT "FK_f664e9abe4db4c6104554529d94" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."pageLayoutWidget"
    ADD CONSTRAINT "FK_fb84d310b4cfe5916ced6fc3e2a" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.workflow
    ADD CONSTRAINT "FK_fbce9a986a577698821a7e301b6" FOREIGN KEY ("workspaceId") REFERENCES core.workspace(id) ON DELETE CASCADE;
ALTER TABLE ONLY core.file
    ADD CONSTRAINT "FK_feffd2addf9467be6d7cd51db76" FOREIGN KEY ("applicationRegistrationId") REFERENCES core."applicationRegistration"(id) ON DELETE CASCADE;
ALTER TABLE ONLY core."viewSort"
    ADD CONSTRAINT "FK_ff8cbebe1704954120df82bf393" FOREIGN KEY ("applicationId") REFERENCES core.application(id) ON DELETE CASCADE;
