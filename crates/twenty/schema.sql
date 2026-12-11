
SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

CREATE SCHEMA core;

CREATE SCHEMA workspace_snapshot;

CREATE EXTENSION IF NOT EXISTS citext WITH SCHEMA public;

CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA public;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;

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

CREATE TYPE workspace_snapshot."_scopeProbe_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."_scopeProbe_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."agentChatThread_conversationType_enum" AS ENUM (
    'STANDARD',
    'DIRECT_MESSAGE'
);

CREATE TYPE workspace_snapshot."agentTurn_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."attachment_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."attachment_fileCategory_enum" AS ENUM (
    'ARCHIVE',
    'AUDIO',
    'IMAGE',
    'PRESENTATION',
    'SPREADSHEET',
    'TEXT_DOCUMENT',
    'VIDEO',
    'OTHER'
);

CREATE TYPE workspace_snapshot."attachment_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."blocklist_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot.blocklist_scope_enum AS ENUM (
    'WORKSPACE_MEMBER',
    'WORKSPACE'
);

CREATE TYPE workspace_snapshot."blocklist_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."calendarChannelEventAssociation_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."calendarChannelEventAssociation_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."calendarEventParticipant_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."calendarEventParticipant_responseStatus_enum" AS ENUM (
    'NEEDS_ACTION',
    'DECLINED',
    'TENTATIVE',
    'ACCEPTED'
);

CREATE TYPE workspace_snapshot."calendarEventParticipant_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."calendarEventTarget_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."calendarEventTarget_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."calendarEvent_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."calendarEvent_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."callRecording_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."callRecording_recordingRequestStatus_enum" AS ENUM (
    'REQUESTED',
    'CANCELED'
);

CREATE TYPE workspace_snapshot."callRecording_status_enum" AS ENUM (
    'SCHEDULED',
    'JOINING',
    'RECORDING',
    'PROCESSING',
    'COMPLETED',
    'FAILED',
    'NOT_RECORDED'
);

CREATE TYPE workspace_snapshot."callRecording_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."company_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."company_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."dashboard_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."dashboard_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageCampaign_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageCampaign_status_enum" AS ENUM (
    'DRAFT',
    'SCHEDULED',
    'SENDING',
    'SENT',
    'SENT_WITH_ERRORS',
    'CANCELED'
);

CREATE TYPE workspace_snapshot."messageCampaign_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageChannelMessageAssociationMessageFolder_createdBySource_e" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageChannelMessageAssociationMessageFolder_updatedBySource_e" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageChannelMessageAssociation_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageChannelMessageAssociation_direction_enum" AS ENUM (
    'INCOMING',
    'OUTGOING'
);

CREATE TYPE workspace_snapshot."messageChannelMessageAssociation_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageListMember_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageListMember_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageList_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageList_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageParticipant_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageParticipant_role_enum" AS ENUM (
    'FROM',
    'TO',
    'CC',
    'BCC',
    'REPLY_TO'
);

CREATE TYPE workspace_snapshot."messageParticipant_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageThreadTarget_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageThreadTarget_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageThread_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."messageThread_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."message_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."message_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."noteTarget_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."noteTarget_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."note_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."note_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."opportunity_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot.opportunity_stage_enum AS ENUM (
    'NEW',
    'SCREENING',
    'MEETING',
    'PROPOSAL',
    'CUSTOMER'
);

CREATE TYPE workspace_snapshot."opportunity_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."person_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."person_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."recordShare_accessLevel_enum" AS ENUM (
    'READ',
    'READ_WRITE',
    'FULL',
    'NONE'
);

CREATE TYPE workspace_snapshot."recordShare_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."recordShare_principalType_enum" AS ENUM (
    'EVERYONE',
    'WORKSPACE_MEMBER',
    'ROLE'
);

CREATE TYPE workspace_snapshot."recordShare_rowCause_enum" AS ENUM (
    'OWNER',
    'MANUAL',
    'RULE',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."recordShare_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."shortLink_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."shortLink_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."taskTarget_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."taskTarget_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."task_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot.task_status_enum AS ENUM (
    'TODO',
    'IN_PROGRESS',
    'DONE'
);

CREATE TYPE workspace_snapshot."task_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."timelineActivity_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."timelineActivity_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."workflowAutomatedTrigger_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."workflowAutomatedTrigger_type_enum" AS ENUM (
    'DATABASE_EVENT',
    'CRON'
);

CREATE TYPE workspace_snapshot."workflowAutomatedTrigger_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."workflowRun_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."workflowRun_status_enum" AS ENUM (
    'NOT_STARTED',
    'RUNNING',
    'COMPLETED',
    'FAILED',
    'ENQUEUED',
    'STOPPING',
    'STOPPED'
);

CREATE TYPE workspace_snapshot."workflowRun_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."workflowVersion_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."workflowVersion_status_enum" AS ENUM (
    'DRAFT',
    'ACTIVE',
    'DEACTIVATED',
    'ARCHIVED'
);

CREATE TYPE workspace_snapshot."workflowVersion_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."workflow_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot.workflow_statuses_enum AS ENUM (
    'DRAFT',
    'ACTIVE',
    'DEACTIVATED'
);

CREATE TYPE workspace_snapshot."workflow_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."workspaceMember_createdBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
);

CREATE TYPE workspace_snapshot."workspaceMember_dateFormat_enum" AS ENUM (
    'SYSTEM',
    'MONTH_FIRST',
    'DAY_FIRST',
    'YEAR_FIRST'
);

CREATE TYPE workspace_snapshot."workspaceMember_numberFormat_enum" AS ENUM (
    'SYSTEM',
    'COMMAS_AND_DOT',
    'SPACES_AND_COMMA',
    'DOTS_AND_COMMA',
    'APOSTROPHE_AND_DOT'
);

CREATE TYPE workspace_snapshot."workspaceMember_timeFormat_enum" AS ENUM (
    'SYSTEM',
    'HOUR_24',
    'HOUR_12'
);

CREATE TYPE workspace_snapshot."workspaceMember_updatedBySource_enum" AS ENUM (
    'EMAIL',
    'CALENDAR',
    'WORKFLOW',
    'AGENT',
    'API',
    'IMPORT',
    'MANUAL',
    'SYSTEM',
    'WEBHOOK',
    'APPLICATION'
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

CREATE FUNCTION public.unaccent_immutable(input text) RETURNS text
    LANGUAGE sql IMMUTABLE
    AS $$
SELECT public.unaccent('public.unaccent'::regdictionary, input)
$$;

SET default_tablespace = '';

SET default_table_access_method = heap;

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
    CONSTRAINT "CHK_CMD_MENU_ITEM_ENGINE_KEY_COHERENCE" CHECK ((((("engineComponentKey")::text = 'TRIGGER_WORKFLOW_VERSION'::text) AND (("workflowVersionId" IS NOT NULL) OR ("coreWorkflowVersionId" IS NOT NULL)) AND ("frontComponentId" IS NULL) AND (payload IS NULL) AND ("navigationTargetObjectMetadataId" IS NULL)) OR ((("engineComponentKey")::text = 'FRONT_COMPONENT_RENDERER'::text) AND ("frontComponentId" IS NOT NULL) AND ("workflowVersionId" IS NULL) AND ("coreWorkflowVersionId" IS NULL) AND (payload IS NULL) AND ("navigationTargetObjectMetadataId" IS NULL)) OR ((("engineComponentKey")::text = 'NAVIGATION'::text) AND (((payload IS NOT NULL) AND ("navigationTargetObjectMetadataId" IS NULL)) OR ((payload IS NULL) AND ("navigationTargetObjectMetadataId" IS NOT NULL))) AND ("workflowVersionId" IS NULL) AND ("coreWorkflowVersionId" IS NULL) AND ("frontComponentId" IS NULL)) OR ((("engineComponentKey")::text <> ALL (ARRAY[('TRIGGER_WORKFLOW_VERSION'::character varying)::text, ('FRONT_COMPONENT_RENDERER'::character varying)::text, ('NAVIGATION'::character varying)::text])) AND ("workflowVersionId" IS NULL) AND ("coreWorkflowVersionId" IS NULL) AND ("frontComponentId" IS NULL) AND (payload IS NULL) AND ("navigationTargetObjectMetadataId" IS NULL))))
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

CREATE TABLE workspace_snapshot."_scopeProbe" (
    name text,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "createdBySource" workspace_snapshot."_scopeProbe_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."_scopeProbe_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text NOT NULL,
    "createdByContext" jsonb,
    "deletedAt" timestamp with time zone,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedBySource" workspace_snapshot."_scopeProbe_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."_scopeProbe_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text NOT NULL,
    "updatedByContext" jsonb,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(name), ''::text))) STORED,
    "personId" uuid
);

CREATE TABLE workspace_snapshot."agentChatThread" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    title text,
    "conversationType" workspace_snapshot."agentChatThread_conversationType_enum" DEFAULT 'STANDARD'::workspace_snapshot."agentChatThread_conversationType_enum" NOT NULL,
    "isAssistantParticipant" boolean DEFAULT true NOT NULL,
    "totalInputTokens" double precision DEFAULT '0'::double precision NOT NULL,
    "totalOutputTokens" double precision DEFAULT '0'::double precision NOT NULL,
    "contextWindowTokens" double precision,
    "conversationSize" double precision DEFAULT '0'::double precision NOT NULL,
    "totalInputCredits" numeric DEFAULT '0'::numeric NOT NULL,
    "totalOutputCredits" numeric DEFAULT '0'::numeric NOT NULL,
    "totalCacheReadTokens" numeric DEFAULT '0'::numeric NOT NULL,
    "totalCacheCreationTokens" numeric DEFAULT '0'::numeric NOT NULL,
    "activeStreamId" text,
    "pendingQuestionMessageId" uuid,
    "deletedAt" timestamp with time zone,
    "archivedAt" timestamp with time zone,
    "lastActivityAt" timestamp with time zone,
    "lastMessageText" text,
    "lastMessageSenderWorkspaceMemberId" uuid,
    "writerWorkspaceMemberIds" text[],
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "channelId" uuid,
    "channelArchivedAt" timestamp with time zone,
    "channelSnoozedUntil" timestamp with time zone,
    "workspaceMemberId" uuid,
    "assigneeId" uuid
);

CREATE TABLE workspace_snapshot."agentChatThreadParticipant" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "lastReadAt" timestamp with time zone,
    "archivedAt" timestamp with time zone,
    "snoozedUntil" timestamp with time zone,
    "isSubscribed" boolean DEFAULT true NOT NULL,
    "lastMentionedAt" timestamp with time zone,
    "mentionsResolvedAt" timestamp with time zone,
    "threadId" uuid,
    "workspaceMemberId" uuid
);

CREATE TABLE workspace_snapshot."agentChatThreadTarget" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "threadId" uuid,
    "targetPersonId" uuid,
    "targetCompanyId" uuid,
    "targetOpportunityId" uuid,
    "targetScopeProbeId" uuid
);

CREATE TABLE workspace_snapshot."agentMessage" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "agentId" uuid,
    "senderApplicationId" uuid,
    role text NOT NULL,
    status text DEFAULT 'sent'::text NOT NULL,
    "processedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "senderWorkspaceMemberId" uuid,
    "threadId" uuid,
    "turnId" uuid
);

CREATE TABLE workspace_snapshot."agentMessagePart" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "orderIndex" double precision NOT NULL,
    type text NOT NULL,
    "textContent" text,
    "reasoningContent" text,
    "toolName" text,
    "toolCallId" text,
    "toolInput" jsonb,
    "toolOutput" jsonb,
    state text,
    "providerExecuted" boolean,
    "errorMessage" text,
    "errorDetails" jsonb,
    "sourceUrlSourceId" text,
    "sourceUrlUrl" text,
    "sourceUrlTitle" text,
    "sourceDocumentSourceId" text,
    "sourceDocumentMediaType" text,
    "sourceDocumentTitle" text,
    "sourceDocumentFilename" text,
    "fileFilename" text,
    "fileId" uuid,
    "providerMetadata" jsonb,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "messageId" uuid
);

CREATE TABLE workspace_snapshot."agentMessageReaction" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "agentId" uuid,
    emoji text NOT NULL,
    "messageId" uuid,
    "workspaceMemberId" uuid
);

CREATE TABLE workspace_snapshot."agentTurn" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "agentId" uuid,
    status text DEFAULT 'completed'::text NOT NULL,
    error jsonb,
    "startedAt" timestamp with time zone,
    "endedAt" timestamp with time zone,
    "modelId" text,
    "inputTokens" double precision,
    "outputTokens" double precision,
    "cacheReadTokens" numeric,
    "cacheCreationTokens" numeric,
    "inputCredits" numeric,
    "outputCredits" numeric,
    "createdBySource" workspace_snapshot."agentTurn_createdBySource_enum" DEFAULT 'SYSTEM'::workspace_snapshot."agentTurn_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "threadId" uuid
);

CREATE TABLE workspace_snapshot.attachment (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    name text,
    file jsonb,
    "fullPath" text,
    "fileCategory" workspace_snapshot."attachment_fileCategory_enum" DEFAULT 'OTHER'::workspace_snapshot."attachment_fileCategory_enum" NOT NULL,
    "createdBySource" workspace_snapshot."attachment_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."attachment_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."attachment_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."attachment_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(name), ''::text))) STORED,
    "targetAgentChatThreadId" uuid,
    "targetTaskId" uuid,
    "targetNoteId" uuid,
    "targetPersonId" uuid,
    "targetCompanyId" uuid,
    "targetOpportunityId" uuid,
    "targetDashboardId" uuid,
    "targetWorkflowId" uuid,
    "targetScopeProbeId" uuid
);

CREATE TABLE workspace_snapshot.blocklist (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."blocklist_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."blocklist_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."blocklist_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."blocklist_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(handle), ''::text))) STORED,
    handle text,
    scope workspace_snapshot.blocklist_scope_enum DEFAULT 'WORKSPACE_MEMBER'::workspace_snapshot.blocklist_scope_enum NOT NULL,
    "workspaceMemberId" uuid
);

CREATE TABLE workspace_snapshot."calendarChannelEventAssociation" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."calendarChannelEventAssociation_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."calendarChannelEventAssociation_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."calendarChannelEventAssociation_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."calendarChannelEventAssociation_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable("eventExternalId"), ''::text))) STORED,
    "eventExternalId" text,
    "recurringEventExternalId" text,
    "calendarChannelId" uuid NOT NULL,
    "calendarEventId" uuid
);

CREATE TABLE workspace_snapshot."calendarEvent" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."calendarEvent_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."calendarEvent_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."calendarEvent_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."calendarEvent_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(title), ''::text))) STORED,
    title text,
    "isCanceled" boolean DEFAULT false NOT NULL,
    "isFullDay" boolean DEFAULT false NOT NULL,
    "startsAt" timestamp with time zone,
    "endsAt" timestamp with time zone,
    "externalCreatedAt" timestamp with time zone,
    "externalUpdatedAt" timestamp with time zone,
    description text,
    location text,
    "iCalUid" text,
    "conferenceSolution" text,
    "conferenceLinkPrimaryLinkLabel" text,
    "conferenceLinkPrimaryLinkUrl" text,
    "conferenceLinkSecondaryLinks" jsonb
);

CREATE TABLE workspace_snapshot."calendarEventParticipant" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."calendarEventParticipant_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."calendarEventParticipant_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."calendarEventParticipant_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."calendarEventParticipant_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(handle), ''::text))) STORED,
    handle text,
    "displayName" text,
    "isOrganizer" boolean DEFAULT false NOT NULL,
    "responseStatus" workspace_snapshot."calendarEventParticipant_responseStatus_enum" DEFAULT 'NEEDS_ACTION'::workspace_snapshot."calendarEventParticipant_responseStatus_enum" NOT NULL,
    "calendarEventId" uuid,
    "personId" uuid,
    "workspaceMemberId" uuid
);

CREATE TABLE workspace_snapshot."calendarEventTarget" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."calendarEventTarget_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."calendarEventTarget_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."calendarEventTarget_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."calendarEventTarget_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE((id)::text, ''::text))) STORED,
    "isAutomaticallyAssigned" boolean DEFAULT false NOT NULL,
    "isManuallyAssigned" boolean DEFAULT true NOT NULL,
    "calendarEventId" uuid,
    "targetPersonId" uuid,
    "targetCompanyId" uuid,
    "targetOpportunityId" uuid
);

CREATE TABLE workspace_snapshot."callRecording" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    title text,
    status workspace_snapshot."callRecording_status_enum" DEFAULT 'SCHEDULED'::workspace_snapshot."callRecording_status_enum" NOT NULL,
    "recordingRequestStatus" workspace_snapshot."callRecording_recordingRequestStatus_enum" DEFAULT 'REQUESTED'::workspace_snapshot."callRecording_recordingRequestStatus_enum" NOT NULL,
    "applicationId" uuid,
    "externalBotId" text,
    "externalRecordingId" text,
    "startedAt" timestamp with time zone,
    "endedAt" timestamp with time zone,
    video jsonb,
    audio jsonb,
    transcript jsonb,
    "summaryBlocknote" text,
    "summaryMarkdown" text,
    "summaryTiptap" text,
    "createdBySource" workspace_snapshot."callRecording_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."callRecording_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."callRecording_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."callRecording_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(title), ''::text))) STORED,
    "calendarEventId" uuid
);

CREATE TABLE workspace_snapshot."campaignDelivery" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "campaignId" uuid NOT NULL,
    "personId" uuid NOT NULL,
    "recipientEmail" text NOT NULL,
    state text DEFAULT 'QUEUED'::text NOT NULL,
    "skipReason" text,
    "failureReason" text,
    "claimToken" uuid,
    "claimExpiresAt" timestamp with time zone,
    "providerMessageId" text,
    "sentAt" timestamp with time zone,
    "deliveredAt" timestamp with time zone,
    "bouncedAt" timestamp with time zone,
    "complainedAt" timestamp with time zone,
    "rejectedAt" timestamp with time zone,
    "renderingFailedAt" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone
);

CREATE TABLE workspace_snapshot.company (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    name text,
    "domainNamePrimaryLinkLabel" text,
    "domainNamePrimaryLinkUrl" text,
    "domainNameSecondaryLinks" jsonb,
    "addressAddressStreet1" text,
    "addressAddressStreet2" text,
    "addressAddressCity" text,
    "addressAddressPostcode" text,
    "addressAddressState" text,
    "addressAddressCountry" text,
    "addressAddressLat" numeric,
    "addressAddressLng" numeric,
    "linkedinLinkPrimaryLinkLabel" text,
    "linkedinLinkPrimaryLinkUrl" text,
    "linkedinLinkSecondaryLinks" jsonb,
    "annualRevenueAmountMicros" numeric,
    "annualRevenueCurrencyCode" text,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "createdBySource" workspace_snapshot."company_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."company_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."company_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."company_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, ((((((COALESCE(public.unaccent_immutable(name), ''::text) || ' '::text) || COALESCE(public.unaccent_immutable("domainNamePrimaryLinkLabel"), ''::text)) || ' '::text) || COALESCE(public.unaccent_immutable("domainNamePrimaryLinkUrl"), ''::text)) || ' '::text) || COALESCE(public.unaccent_immutable(translate(regexp_replace(("domainNameSecondaryLinks")::text, '"(label|url)"\s*:\s*'::text, ''::text, 'g'::text), '[]{}",:'::text, '        '::text)), ''::text)))) STORED,
    "accountOwnerId" uuid
);

CREATE TABLE workspace_snapshot.dashboard (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    title text,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "pageLayoutId" uuid,
    "createdBySource" workspace_snapshot."dashboard_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."dashboard_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."dashboard_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."dashboard_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(title), ''::text))) STORED
);

CREATE TABLE workspace_snapshot.message (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."message_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."message_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."message_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."message_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(subject), ''::text))) STORED,
    "headerMessageId" text,
    subject text,
    text text,
    "receivedAt" timestamp with time zone,
    "isDraft" boolean DEFAULT false NOT NULL,
    "messageCampaignId" uuid,
    "messageThreadId" uuid
);

CREATE TABLE workspace_snapshot."messageCampaign" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."messageCampaign_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageCampaign_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."messageCampaign_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageCampaign_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, ((COALESCE(public.unaccent_immutable(name), ''::text) || ' '::text) || COALESCE(public.unaccent_immutable(subject), ''::text)))) STORED,
    name text DEFAULT ''::text NOT NULL,
    subject text,
    "bodyTemplate" text,
    "fromAddressPrimaryEmail" text,
    "fromAddressAdditionalEmails" jsonb,
    status workspace_snapshot."messageCampaign_status_enum" DEFAULT 'DRAFT'::workspace_snapshot."messageCampaign_status_enum" NOT NULL,
    "scheduledAt" timestamp with time zone,
    "sentAt" timestamp with time zone,
    "sentCount" double precision DEFAULT '0'::double precision NOT NULL,
    "deliveredCount" double precision DEFAULT '0'::double precision NOT NULL,
    "failedCount" double precision DEFAULT '0'::double precision NOT NULL,
    "bouncedCount" double precision DEFAULT '0'::double precision NOT NULL,
    "complainedCount" double precision DEFAULT '0'::double precision NOT NULL,
    "skippedCount" double precision DEFAULT '0'::double precision NOT NULL,
    "uniqueClickCount" double precision DEFAULT '0'::double precision NOT NULL,
    "clickRate" double precision DEFAULT '0'::double precision NOT NULL,
    "uniqueOpenCount" double precision DEFAULT '0'::double precision NOT NULL,
    "openRate" double precision DEFAULT '0'::double precision NOT NULL,
    "unsubscribeTopicId" uuid,
    "listId" uuid
);

CREATE TABLE workspace_snapshot."messageChannelMessageAssociation" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."messageChannelMessageAssociation_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageChannelMessageAssociation_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."messageChannelMessageAssociation_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageChannelMessageAssociation_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable("messageExternalId"), ''::text))) STORED,
    "messageExternalId" text,
    "messageThreadExternalId" text,
    direction workspace_snapshot."messageChannelMessageAssociation_direction_enum" DEFAULT 'INCOMING'::workspace_snapshot."messageChannelMessageAssociation_direction_enum" NOT NULL,
    "messageChannelId" uuid,
    "messageId" uuid,
    "messageThreadId" uuid
);

CREATE TABLE workspace_snapshot."messageChannelMessageAssociationMessageFolder" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."messageChannelMessageAssociationMessageFolder_createdBySource_e" DEFAULT 'MANUAL'::workspace_snapshot."messageChannelMessageAssociationMessageFolder_createdBySource_e" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."messageChannelMessageAssociationMessageFolder_updatedBySource_e" DEFAULT 'MANUAL'::workspace_snapshot."messageChannelMessageAssociationMessageFolder_updatedBySource_e" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, NULL::text)) STORED,
    "messageFolderId" uuid NOT NULL,
    "messageChannelMessageAssociationId" uuid
);

CREATE TABLE workspace_snapshot."messageList" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."messageList_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageList_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."messageList_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageList_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    name text,
    description text,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(name), ''::text))) STORED
);

CREATE TABLE workspace_snapshot."messageListMember" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."messageListMember_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageListMember_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."messageListMember_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageListMember_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE((id)::text, ''::text))) STORED,
    "listId" uuid,
    "personId" uuid
);

CREATE TABLE workspace_snapshot."messageParticipant" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."messageParticipant_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageParticipant_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."messageParticipant_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageParticipant_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(handle), ''::text))) STORED,
    role workspace_snapshot."messageParticipant_role_enum" DEFAULT 'FROM'::workspace_snapshot."messageParticipant_role_enum" NOT NULL,
    handle text,
    "displayName" text,
    "messageCampaignId" uuid,
    "messageId" uuid,
    "personId" uuid,
    "workspaceMemberId" uuid
);

CREATE TABLE workspace_snapshot."messageSuppression" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "emailAddress" text NOT NULL,
    reason text NOT NULL,
    source text NOT NULL,
    "providerEventId" text,
    "unsubscribeTopicId" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone
);

CREATE TABLE workspace_snapshot."messageThread" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."messageThread_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageThread_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."messageThread_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageThread_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(subject), ''::text))) STORED,
    subject text
);

CREATE TABLE workspace_snapshot."messageThreadTarget" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."messageThreadTarget_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageThreadTarget_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."messageThreadTarget_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."messageThreadTarget_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE((id)::text, ''::text))) STORED,
    "isAutomaticallyAssigned" boolean DEFAULT false NOT NULL,
    "isManuallyAssigned" boolean DEFAULT true NOT NULL,
    "targetCompanyId" uuid,
    "messageThreadId" uuid,
    "targetPersonId" uuid,
    "targetOpportunityId" uuid
);

CREATE TABLE workspace_snapshot.note (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    title text,
    "bodyV2Blocknote" text,
    "bodyV2Markdown" text,
    "bodyV2Tiptap" text,
    "createdBySource" workspace_snapshot."note_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."note_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."note_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."note_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, ((COALESCE(public.unaccent_immutable(title), ''::text) || ' '::text) || COALESCE(public.unaccent_immutable("bodyV2Markdown"), ''::text)))) STORED
);

CREATE TABLE workspace_snapshot."noteTarget" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."noteTarget_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."noteTarget_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."noteTarget_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."noteTarget_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE((id)::text, ''::text))) STORED,
    "targetCompanyId" uuid,
    "noteId" uuid,
    "targetPersonId" uuid,
    "targetOpportunityId" uuid,
    "targetScopeProbeId" uuid
);

CREATE TABLE workspace_snapshot.opportunity (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    name text,
    "amountAmountMicros" numeric,
    "amountCurrencyCode" text,
    "closeDate" timestamp with time zone,
    stage workspace_snapshot.opportunity_stage_enum DEFAULT 'NEW'::workspace_snapshot.opportunity_stage_enum NOT NULL,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "createdBySource" workspace_snapshot."opportunity_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."opportunity_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."opportunity_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."opportunity_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(name), ''::text))) STORED,
    "companyId" uuid,
    "pointOfContactId" uuid,
    "ownerId" uuid
);

CREATE TABLE workspace_snapshot.person (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "nameFirstName" text,
    "nameLastName" text,
    "emailsPrimaryEmail" text,
    "emailsAdditionalEmails" jsonb,
    "linkedinLinkPrimaryLinkLabel" text,
    "linkedinLinkPrimaryLinkUrl" text,
    "linkedinLinkSecondaryLinks" jsonb,
    "jobTitle" text,
    "phonesPrimaryPhoneNumber" text,
    "phonesPrimaryPhoneCountryCode" text,
    "phonesPrimaryPhoneCallingCode" text,
    "phonesAdditionalPhones" jsonb,
    "avatarUrl" text,
    "avatarFile" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "createdBySource" workspace_snapshot."person_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."person_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."person_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."person_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, ((((((((((((((((((((((((COALESCE(public.unaccent_immutable("nameFirstName"), ''::text) || ' '::text) || COALESCE(public.unaccent_immutable("nameLastName"), ''::text)) || ' '::text) || COALESCE(public.unaccent_immutable("emailsPrimaryEmail"), ''::text)) || ' '::text) || COALESCE(public.unaccent_immutable(split_part("emailsPrimaryEmail", '@'::text, 2)), ''::text)) || ' '::text) || COALESCE(public.unaccent_immutable(translate(("emailsAdditionalEmails")::text, '[]",'::text, '    '::text)), ''::text)) || ' '::text) || COALESCE(public.unaccent_immutable(translate(replace(("emailsAdditionalEmails")::text, '@'::text, ' '::text), '[]",'::text, '    '::text)), ''::text)) || ' '::text) || COALESCE("phonesPrimaryPhoneNumber", ''::text)) || ' '::text) || COALESCE("phonesPrimaryPhoneCallingCode", ''::text)) || ' '::text) || COALESCE(("phonesPrimaryPhoneCallingCode" || "phonesPrimaryPhoneNumber"), ''::text)) || ' '::text) || COALESCE((replace("phonesPrimaryPhoneCallingCode", '+'::text, ''::text) || "phonesPrimaryPhoneNumber"), ''::text)) || ' '::text) || COALESCE(('0'::text || "phonesPrimaryPhoneNumber"), ''::text)) || ' '::text) || COALESCE(translate(regexp_replace(("phonesAdditionalPhones")::text, '"(number|countryCode|callingCode)"\s*:\s*'::text, ''::text, 'g'::text), '[]{}",:'::text, '        '::text), ''::text)) || ' '::text) || COALESCE(public.unaccent_immutable("jobTitle"), ''::text)))) STORED,
    "companyId" uuid,
    "captureNote" text
);

CREATE TABLE workspace_snapshot."recordShare" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "recordId" uuid NOT NULL,
    "objectMetadataId" uuid NOT NULL,
    "principalId" uuid NOT NULL,
    "principalType" workspace_snapshot."recordShare_principalType_enum" NOT NULL,
    "accessLevel" workspace_snapshot."recordShare_accessLevel_enum" DEFAULT 'READ'::workspace_snapshot."recordShare_accessLevel_enum" NOT NULL,
    "rowCause" workspace_snapshot."recordShare_rowCause_enum" NOT NULL,
    "sourceId" uuid NOT NULL,
    "createdBySource" workspace_snapshot."recordShare_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."recordShare_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."recordShare_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."recordShare_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, NULL::text)) STORED
);

CREATE TABLE workspace_snapshot."shortLink" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."shortLink_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."shortLink_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."shortLink_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."shortLink_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, NULL::text)) STORED,
    "authoredTemplateUrl" text NOT NULL,
    "resolvedDestinationUrl" text NOT NULL,
    "templateAndResolvedUrlHash" text NOT NULL
);

CREATE TABLE workspace_snapshot.task (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    title text,
    "bodyV2Blocknote" text,
    "bodyV2Markdown" text,
    "bodyV2Tiptap" text,
    "dueAt" timestamp with time zone,
    status workspace_snapshot.task_status_enum DEFAULT 'TODO'::workspace_snapshot.task_status_enum,
    "createdBySource" workspace_snapshot."task_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."task_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."task_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."task_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, ((COALESCE(public.unaccent_immutable(title), ''::text) || ' '::text) || COALESCE(public.unaccent_immutable("bodyV2Markdown"), ''::text)))) STORED,
    "assigneeId" uuid
);

CREATE TABLE workspace_snapshot."taskTarget" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."taskTarget_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."taskTarget_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."taskTarget_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."taskTarget_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE((id)::text, ''::text))) STORED,
    "targetCompanyId" uuid,
    "targetOpportunityId" uuid,
    "targetPersonId" uuid,
    "taskId" uuid,
    "targetScopeProbeId" uuid
);

CREATE TABLE workspace_snapshot."timelineActivity" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."timelineActivity_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."timelineActivity_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."timelineActivity_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."timelineActivity_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "happensAt" timestamp with time zone DEFAULT now() NOT NULL,
    "timelineActivityTypeId" uuid,
    "timelineActivityTypeSnapshot" jsonb,
    properties jsonb,
    "linkedRecordCachedName" text,
    "linkedRecordId" uuid,
    "linkedObjectMetadataId" uuid,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable("linkedRecordCachedName"), ''::text))) STORED,
    "targetCompanyId" uuid,
    "targetDashboardId" uuid,
    "targetMessageCampaignId" uuid,
    "targetMessageListId" uuid,
    "targetNoteId" uuid,
    "targetOpportunityId" uuid,
    "targetPersonId" uuid,
    "targetTaskId" uuid,
    "workspaceMemberId" uuid,
    "targetWorkflowId" uuid,
    "targetWorkflowVersionId" uuid,
    "targetWorkflowRunId" uuid,
    "targetScopeProbeId" uuid
);

CREATE TABLE workspace_snapshot.workflow (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    name text,
    "lastPublishedVersionId" text,
    "coreWorkflowId" uuid,
    statuses workspace_snapshot.workflow_statuses_enum[],
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "createdBySource" workspace_snapshot."workflow_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."workflow_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."workflow_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."workflow_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(name), ''::text))) STORED
);

CREATE TABLE workspace_snapshot."workflowAutomatedTrigger" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."workflowAutomatedTrigger_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."workflowAutomatedTrigger_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."workflowAutomatedTrigger_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."workflowAutomatedTrigger_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE((id)::text, ''::text))) STORED,
    type workspace_snapshot."workflowAutomatedTrigger_type_enum" DEFAULT 'DATABASE_EVENT'::workspace_snapshot."workflowAutomatedTrigger_type_enum" NOT NULL,
    settings jsonb NOT NULL,
    "workflowId" uuid
);

CREATE TABLE workspace_snapshot."workflowRun" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    name text,
    "enqueuedAt" timestamp with time zone,
    "startedAt" timestamp with time zone,
    "endedAt" timestamp with time zone,
    status workspace_snapshot."workflowRun_status_enum" DEFAULT 'NOT_STARTED'::workspace_snapshot."workflowRun_status_enum" NOT NULL,
    "createdBySource" workspace_snapshot."workflowRun_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."workflowRun_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."workflowRun_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."workflowRun_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    state jsonb NOT NULL,
    "stepLogs" jsonb,
    "coreWorkflowId" uuid,
    "coreWorkflowVersionId" uuid,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(name), ''::text))) STORED,
    "workflowId" uuid,
    "workflowVersionId" uuid
);

CREATE TABLE workspace_snapshot."workflowVersion" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBySource" workspace_snapshot."workflowVersion_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."workflowVersion_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."workflowVersion_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."workflowVersion_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb,
    name text,
    trigger jsonb,
    steps jsonb,
    "coreWorkflowVersionId" uuid,
    status workspace_snapshot."workflowVersion_status_enum" DEFAULT 'DRAFT'::workspace_snapshot."workflowVersion_status_enum" NOT NULL,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, COALESCE(public.unaccent_immutable(name), ''::text))) STORED,
    "workflowId" uuid
);

CREATE TABLE workspace_snapshot."workspaceMember" (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "position" double precision DEFAULT '0'::double precision NOT NULL,
    "nameFirstName" text,
    "nameLastName" text,
    "colorScheme" text DEFAULT 'System'::text NOT NULL,
    "uiScale" text DEFAULT 'Default'::text NOT NULL,
    "openRecordIn" text DEFAULT 'SIDE_PANEL'::text NOT NULL,
    locale text DEFAULT 'en'::text NOT NULL,
    "avatarUrl" text,
    "userEmail" text,
    "jobTitle" text,
    "calendarStartDay" double precision DEFAULT '7'::double precision NOT NULL,
    "userId" uuid NOT NULL,
    "timeZone" text DEFAULT 'system'::text NOT NULL,
    "dateFormat" workspace_snapshot."workspaceMember_dateFormat_enum" DEFAULT 'SYSTEM'::workspace_snapshot."workspaceMember_dateFormat_enum" NOT NULL,
    "timeFormat" workspace_snapshot."workspaceMember_timeFormat_enum" DEFAULT 'SYSTEM'::workspace_snapshot."workspaceMember_timeFormat_enum" NOT NULL,
    "numberFormat" workspace_snapshot."workspaceMember_numberFormat_enum" DEFAULT 'SYSTEM'::workspace_snapshot."workspaceMember_numberFormat_enum" NOT NULL,
    "searchVector" tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, ((((COALESCE(public.unaccent_immutable("nameFirstName"), ''::text) || ' '::text) || COALESCE(public.unaccent_immutable("nameLastName"), ''::text)) || ' '::text) || COALESCE(public.unaccent_immutable("userEmail"), ''::text)))) STORED,
    "createdBySource" workspace_snapshot."workspaceMember_createdBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."workspaceMember_createdBySource_enum" NOT NULL,
    "createdByWorkspaceMemberId" uuid,
    "createdByName" text DEFAULT 'System'::text NOT NULL,
    "createdByContext" jsonb,
    "updatedBySource" workspace_snapshot."workspaceMember_updatedBySource_enum" DEFAULT 'MANUAL'::workspace_snapshot."workspaceMember_updatedBySource_enum" NOT NULL,
    "updatedByWorkspaceMemberId" uuid,
    "updatedByName" text DEFAULT 'System'::text NOT NULL,
    "updatedByContext" jsonb
);

ALTER TABLE ONLY core._typeorm_migrations ALTER COLUMN id SET DEFAULT nextval('core._typeorm_migrations_id_seq'::regclass);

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

ALTER TABLE ONLY workspace_snapshot."_scopeProbe"
    ADD CONSTRAINT "_scopeProbe_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."agentChatThreadParticipant"
    ADD CONSTRAINT "agentChatThreadParticipant_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."agentChatThreadTarget"
    ADD CONSTRAINT "agentChatThreadTarget_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."agentChatThread"
    ADD CONSTRAINT "agentChatThread_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."agentMessagePart"
    ADD CONSTRAINT "agentMessagePart_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."agentMessageReaction"
    ADD CONSTRAINT "agentMessageReaction_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."agentMessage"
    ADD CONSTRAINT "agentMessage_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."agentTurn"
    ADD CONSTRAINT "agentTurn_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot.attachment
    ADD CONSTRAINT attachment_pkey PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot.blocklist
    ADD CONSTRAINT blocklist_pkey PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."calendarChannelEventAssociation"
    ADD CONSTRAINT "calendarChannelEventAssociation_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."calendarEventParticipant"
    ADD CONSTRAINT "calendarEventParticipant_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."calendarEventTarget"
    ADD CONSTRAINT "calendarEventTarget_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."calendarEvent"
    ADD CONSTRAINT "calendarEvent_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."callRecording"
    ADD CONSTRAINT "callRecording_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."campaignDelivery"
    ADD CONSTRAINT "campaignDelivery_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot.company
    ADD CONSTRAINT company_pkey PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot.dashboard
    ADD CONSTRAINT dashboard_pkey PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."messageCampaign"
    ADD CONSTRAINT "messageCampaign_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."messageChannelMessageAssociationMessageFolder"
    ADD CONSTRAINT "messageChannelMessageAssociationMessageFolder_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."messageChannelMessageAssociation"
    ADD CONSTRAINT "messageChannelMessageAssociation_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."messageListMember"
    ADD CONSTRAINT "messageListMember_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."messageList"
    ADD CONSTRAINT "messageList_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."messageParticipant"
    ADD CONSTRAINT "messageParticipant_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."messageSuppression"
    ADD CONSTRAINT "messageSuppression_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."messageThreadTarget"
    ADD CONSTRAINT "messageThreadTarget_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."messageThread"
    ADD CONSTRAINT "messageThread_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot.message
    ADD CONSTRAINT message_pkey PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."noteTarget"
    ADD CONSTRAINT "noteTarget_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot.note
    ADD CONSTRAINT note_pkey PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot.opportunity
    ADD CONSTRAINT opportunity_pkey PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot.person
    ADD CONSTRAINT person_pkey PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."recordShare"
    ADD CONSTRAINT "recordShare_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."shortLink"
    ADD CONSTRAINT "shortLink_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."taskTarget"
    ADD CONSTRAINT "taskTarget_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot.task
    ADD CONSTRAINT task_pkey PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "timelineActivity_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."workflowAutomatedTrigger"
    ADD CONSTRAINT "workflowAutomatedTrigger_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."workflowRun"
    ADD CONSTRAINT "workflowRun_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."workflowVersion"
    ADD CONSTRAINT "workflowVersion_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot.workflow
    ADD CONSTRAINT workflow_pkey PRIMARY KEY (id);

ALTER TABLE ONLY workspace_snapshot."workspaceMember"
    ADD CONSTRAINT "workspaceMember_pkey" PRIMARY KEY (id);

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

CREATE INDEX "IDX_006c9e63c08353053e46e6f0966" ON workspace_snapshot."messageParticipant" USING btree ("messageCampaignId");

CREATE INDEX "IDX_04d8ad72536bbeb4430998211f8" ON workspace_snapshot.attachment USING btree ("targetPersonId");

CREATE INDEX "IDX_1094cdc601242db548c93bb9f9a" ON workspace_snapshot."agentMessage" USING btree ("threadId");

CREATE INDEX "IDX_126b38d940fc5029aad4149cb5a" ON workspace_snapshot."timelineActivity" USING btree ("targetMessageCampaignId");

CREATE INDEX "IDX_13be808510150ca50bd11943549" ON workspace_snapshot."agentMessage" USING btree ("agentId");

CREATE INDEX "IDX_19ad12ae96a5d4357ff3a15ba2b" ON workspace_snapshot."messageParticipant" USING btree ("messageId");

CREATE INDEX "IDX_1db95a87400f7679efc43a15e68" ON workspace_snapshot."messageChannelMessageAssociationMessageFolder" USING btree ("messageFolderId");

CREATE INDEX "IDX_1e9645a0d30e8ed309abf7bbfe1" ON workspace_snapshot."messageCampaign" USING btree ("unsubscribeTopicId");

CREATE INDEX "IDX_1f72eb0faade7adfd7cd96a5e16" ON workspace_snapshot."timelineActivity" USING btree ("linkedRecordId");

CREATE INDEX "IDX_1ff229b8237e8368a92c08d11f0" ON workspace_snapshot."timelineActivity" USING btree ("targetTaskId");

CREATE INDEX "IDX_21649fe7fe250834d1dd37125b1" ON workspace_snapshot.attachment USING btree ("targetCompanyId");

CREATE INDEX "IDX_261d8661b94dbb98cc85cffab46" ON workspace_snapshot."workflowRun" USING gin ("searchVector");

CREATE INDEX "IDX_26a021921ba73b428be8f244ded" ON workspace_snapshot."timelineActivity" USING btree ("targetNoteId");

CREATE INDEX "IDX_2e85541b739066142845bdef99a" ON workspace_snapshot."messageChannelMessageAssociation" USING btree ("messageChannelId");

CREATE INDEX "IDX_2f07fa4cf183061692f8d99df80" ON workspace_snapshot."noteTarget" USING btree ("targetCompanyId");

CREATE INDEX "IDX_30f5fd16a4aa058d1a6c4b8ac10" ON workspace_snapshot.attachment USING btree ("targetWorkflowId");

CREATE INDEX "IDX_3491dc65669342b9bfb1637f5e0" ON workspace_snapshot.attachment USING btree ("targetTaskId");

CREATE INDEX "IDX_36a243090edb9abec66fdaf501b" ON workspace_snapshot."agentChatThread" USING btree ("channelId", "lastActivityAt");

CREATE INDEX "IDX_397bfb7946782933c476b98d925" ON workspace_snapshot."workflowAutomatedTrigger" USING btree ("workflowId");

CREATE INDEX "IDX_3f4c0095cf17b62868bec089fab" ON workspace_snapshot."messageChannelMessageAssociation" USING btree ("messageId");

CREATE INDEX "IDX_3fa2da2cb337b36955206551cf9" ON workspace_snapshot."timelineActivity" USING btree ("targetMessageListId");

CREATE INDEX "IDX_40150517e4f1ab6154e426eafce" ON workspace_snapshot."calendarEventParticipant" USING btree ("calendarEventId");

CREATE INDEX "IDX_4036b3fcba7a72c35b74c91d0cb" ON workspace_snapshot.message USING btree ("messageCampaignId");

CREATE INDEX "IDX_40d619d1dff8a2fd54a8db17d87" ON workspace_snapshot."messageListMember" USING btree ("listId");

CREATE INDEX "IDX_419778384cd97935db3e246f589" ON workspace_snapshot."taskTarget" USING btree ("targetCompanyId");

CREATE INDEX "IDX_42bed2be4b0c079e5dc21709e88" ON workspace_snapshot.attachment USING btree ("targetScopeProbeId");

CREATE INDEX "IDX_436a8c97506b504cd12f8058d68" ON workspace_snapshot."calendarEvent" USING btree ("iCalUid");

CREATE INDEX "IDX_46d260f179659e359685d025b55" ON workspace_snapshot."agentMessagePart" USING btree ("messageId", "orderIndex");

CREATE INDEX "IDX_47a5ea9e149973d6ef980bdc4f1" ON workspace_snapshot."messageParticipant" USING btree ("personId");

CREATE INDEX "IDX_4a277b3dad18715d2619fee7c5b" ON workspace_snapshot."recordShare" USING btree ("principalId");

CREATE INDEX "IDX_4b9feee3298c853326bf6ff8e42" ON workspace_snapshot.opportunity USING btree ("companyId");

CREATE INDEX "IDX_4c7e63468918a5d5233ccb65de7" ON workspace_snapshot.attachment USING btree ("targetDashboardId");

CREATE INDEX "IDX_51329bbcdab6618a75361670c26" ON workspace_snapshot."workflowVersion" USING gin ("searchVector");

CREATE INDEX "IDX_543763e64093e0f69a67143ed76" ON workspace_snapshot.message USING btree ("headerMessageId");

CREATE INDEX "IDX_5519b21a3b491ab8b1ce594b119" ON workspace_snapshot."recordShare" USING btree ("sourceId");

CREATE INDEX "IDX_56d88cda062c63919db0ee7709d" ON workspace_snapshot."messageCampaign" USING btree ("listId");

CREATE INDEX "IDX_58b130a455b1451066c84dc63e2" ON workspace_snapshot."timelineActivity" USING btree ("targetWorkflowRunId");

CREATE INDEX "IDX_5d002cd3b5be1cb05c0b7b28582" ON workspace_snapshot.message USING btree ("messageThreadId");

CREATE INDEX "IDX_6096ed9e3b57556811612066e60" ON workspace_snapshot."messageThreadTarget" USING btree ("messageThreadId");

CREATE INDEX "IDX_62d09af534224aa478109b2d585" ON workspace_snapshot."timelineActivity" USING btree ("targetOpportunityId");

CREATE INDEX "IDX_64d57b165b3cd64f71fe8a0ea4c" ON workspace_snapshot.attachment USING btree ("targetAgentChatThreadId");

CREATE INDEX "IDX_699ff395576ff0f73cc87464166" ON workspace_snapshot.attachment USING btree ("targetNoteId");

CREATE INDEX "IDX_6b2a27852dd0e0846577662a33a" ON workspace_snapshot."timelineActivity" USING btree ("targetDashboardId");

CREATE INDEX "IDX_6dbfc4d091e55b676e5f698c2c2" ON workspace_snapshot."workflowVersion" USING btree ("workflowId");

CREATE INDEX "IDX_70c8cfc3c0c8407789db32ad9cf" ON workspace_snapshot."calendarEventParticipant" USING btree ("workspaceMemberId");

CREATE INDEX "IDX_733381453fca683f36c05af5478" ON workspace_snapshot."calendarChannelEventAssociation" USING btree ("calendarEventId");

CREATE INDEX "IDX_746238bc7fc291401a93df1e144" ON workspace_snapshot."callRecording" USING btree ("calendarEventId");

CREATE INDEX "IDX_74ad70941560ba6b2a179ad460c" ON workspace_snapshot."taskTarget" USING btree ("taskId");

CREATE INDEX "IDX_7579399b4a20615f1b1e4b06f61" ON workspace_snapshot."agentChatThread" USING btree ("workspaceMemberId");

CREATE INDEX "IDX_7a56509bca48a709378017a9135" ON workspace_snapshot."messageParticipant" USING btree ("workspaceMemberId");

CREATE INDEX "IDX_7bbbea99393fa98ed11835f096d" ON workspace_snapshot."messageThreadTarget" USING btree ("targetPersonId");

CREATE INDEX "IDX_7e2582241f3b749d7a43d7d0231" ON workspace_snapshot."noteTarget" USING btree ("noteId");

CREATE INDEX "IDX_7f4bdb408d2be2acc757c58b122" ON workspace_snapshot."agentChatThreadParticipant" USING btree ("workspaceMemberId");

CREATE INDEX "IDX_84ba2c3b79b6421fb7a5f55df28" ON workspace_snapshot."agentMessageReaction" USING btree ("workspaceMemberId");

CREATE INDEX "IDX_883e4188651697bc2a3d765462c" ON workspace_snapshot."agentChatThreadTarget" USING btree ("threadId");

CREATE INDEX "IDX_8aef81915781c02a4072c572f24" ON workspace_snapshot."messageThreadTarget" USING btree ("targetCompanyId");

CREATE INDEX "IDX_8b39f43d7bc0f901fcb343cf5e0" ON workspace_snapshot."messageThreadTarget" USING btree ("targetOpportunityId");

CREATE INDEX "IDX_8b3b9fa5cb58ad45fd61eba8c6c" ON workspace_snapshot."agentMessage" USING btree ("turnId");

CREATE INDEX "IDX_8f0e8249c3a27735c4ab5e1f30d" ON workspace_snapshot."calendarEventTarget" USING btree ("targetPersonId");

CREATE INDEX "IDX_9058210268a941b4b77a609e982" ON workspace_snapshot."noteTarget" USING btree ("targetOpportunityId");

CREATE INDEX "IDX_953cb9c73db904f98697f4867b2" ON workspace_snapshot."timelineActivity" USING btree ("targetWorkflowVersionId");

CREATE INDEX "IDX_9566d8b8725ff67e68363574be6" ON workspace_snapshot."agentTurn" USING btree ("threadId");

CREATE INDEX "IDX_968d4fd721a78b75c13a1b9ec12" ON workspace_snapshot."calendarChannelEventAssociation" USING btree ("calendarChannelId");

CREATE INDEX "IDX_9a2065c2b56ffe8b74d1a12705f" ON workspace_snapshot."timelineActivity" USING btree ("targetWorkflowId");

CREATE INDEX "IDX_9b267fc4a89dd1aaec4c5340f05" ON workspace_snapshot."timelineActivity" USING btree ("targetCompanyId");

CREATE INDEX "IDX_9e247b4ab168100e4aa8fb6a853" ON workspace_snapshot.blocklist USING btree ("workspaceMemberId");

CREATE INDEX "IDX_9f96d65260c4676faac27cb6bf3" ON workspace_snapshot.opportunity USING gin ("searchVector");

CREATE INDEX "IDX_9fdeb410f15f569f2843698c5b3" ON workspace_snapshot."workflowRun" USING btree ("workflowVersionId");

CREATE UNIQUE INDEX "IDX_UNIQUE_06b56491f0f07b397a2593de27c" ON workspace_snapshot."agentChatThreadTarget" USING btree ("threadId", "targetPersonId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_14866214efbeb5ae8a79feac12d" ON workspace_snapshot."messageSuppression" USING btree ("emailAddress", "unsubscribeTopicId");

CREATE UNIQUE INDEX "IDX_UNIQUE_1d5a5eaa9988b2094229723149a" ON workspace_snapshot."agentMessageReaction" USING btree ("messageId", "workspaceMemberId", emoji) WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_20768e530f061d3d69d769c4086" ON workspace_snapshot."messageThreadTarget" USING btree ("messageThreadId", "targetCompanyId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_2a32339058d0b6910b0834ddf81" ON workspace_snapshot.company USING btree ("domainNamePrimaryLinkUrl");

CREATE UNIQUE INDEX "IDX_UNIQUE_2a8112c19cab880dde4b9b122e0" ON workspace_snapshot."recordShare" USING btree ("objectMetadataId", "recordId", "principalId", "rowCause", "sourceId");

CREATE UNIQUE INDEX "IDX_UNIQUE_356945c0521c3380d2fcfd42ecf" ON workspace_snapshot."taskTarget" USING btree ("taskId", "targetOpportunityId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_3726a3647f8a77e68a8b9d37c6b" ON workspace_snapshot."campaignDelivery" USING btree ("providerMessageId");

CREATE UNIQUE INDEX "IDX_UNIQUE_39954942ffa78c957b5dee47739" ON workspace_snapshot."workspaceMember" USING btree ("userEmail");

CREATE UNIQUE INDEX "IDX_UNIQUE_5b7dc38ea61fa3881934d8d9c30" ON workspace_snapshot."agentChatThreadTarget" USING btree ("threadId", "targetOpportunityId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_75e00e7c3d31b534e3817684e7b" ON workspace_snapshot."calendarEventTarget" USING btree ("calendarEventId", "targetOpportunityId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_7c957b135288e84154710892971" ON workspace_snapshot."messageThreadTarget" USING btree ("messageThreadId", "targetOpportunityId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_7d44a0a2eb17d4a62633fdada52" ON workspace_snapshot."agentChatThreadTarget" USING btree ("threadId", "targetCompanyId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_87914cd3ce963115f8cb943e2ac" ON workspace_snapshot.person USING btree ("emailsPrimaryEmail");

CREATE UNIQUE INDEX "IDX_UNIQUE_8b23e16629403e4eeef7178f9f6" ON workspace_snapshot."messageChannelMessageAssociation" USING btree ("messageChannelId", "messageId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_96a710d1ea663b548a879a47751" ON workspace_snapshot."shortLink" USING btree ("templateAndResolvedUrlHash");

CREATE UNIQUE INDEX "IDX_UNIQUE_9bf8fcb425674d0378395973a15" ON workspace_snapshot."calendarEventTarget" USING btree ("calendarEventId", "targetPersonId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_9da382bc767f8645e027a4ede79" ON workspace_snapshot."campaignDelivery" USING btree ("campaignId", "personId");

CREATE UNIQUE INDEX "IDX_UNIQUE_a4b191d45acc856a8561093dc3b" ON workspace_snapshot."messageListMember" USING btree ("personId", "listId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_a84a588c9b4600b1226535d4eca" ON workspace_snapshot."taskTarget" USING btree ("taskId", "targetCompanyId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_aba87cbda880a133d7bf08867c1" ON workspace_snapshot."agentChatThreadParticipant" USING btree ("threadId", "workspaceMemberId");

CREATE UNIQUE INDEX "IDX_UNIQUE_af63af1fe284f1d0475a1a2a64b" ON workspace_snapshot."noteTarget" USING btree ("noteId", "targetPersonId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_bc68c7cde7013367efffd85dff6" ON workspace_snapshot."messageThreadTarget" USING btree ("messageThreadId", "targetPersonId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_c1de2c38251a971648808f7e6a6" ON workspace_snapshot."messageChannelMessageAssociationMessageFolder" USING btree ("messageChannelMessageAssociationId", "messageFolderId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_c59cfcdcf0d35ddea660770926b" ON workspace_snapshot."taskTarget" USING btree ("taskId", "targetPersonId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_d3c4f75ca45d2fa94b5860ec5fb" ON workspace_snapshot."calendarEventTarget" USING btree ("calendarEventId", "targetCompanyId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_d4caca2b253642e0f16cd7c1790" ON workspace_snapshot."noteTarget" USING btree ("noteId", "targetCompanyId") WHERE ("deletedAt" IS NULL);

CREATE UNIQUE INDEX "IDX_UNIQUE_da8767d0e1e917b432d57881b51" ON workspace_snapshot."noteTarget" USING btree ("noteId", "targetOpportunityId") WHERE ("deletedAt" IS NULL);

CREATE INDEX "IDX_a1e176335c31525bf3cc12f0e00" ON workspace_snapshot."noteTarget" USING btree ("targetPersonId");

CREATE INDEX "IDX_a3f7167eaf23ae0a9c14eef58c2" ON workspace_snapshot."_scopeProbe" USING gin ("searchVector");

CREATE INDEX "IDX_a5dcf976f16b8ce26a74de4084d" ON workspace_snapshot."agentTurn" USING btree ("agentId");

CREATE INDEX "IDX_aa4205942a2300605ed6531335f" ON workspace_snapshot."agentChatThreadTarget" USING btree ("targetOpportunityId");

CREATE INDEX "IDX_ae09ff97967369e0644bacc0fce" ON workspace_snapshot.person USING btree ("companyId");

CREATE INDEX "IDX_ae112c10e060420923011767b14" ON workspace_snapshot.opportunity USING btree (stage);

CREATE INDEX "IDX_aed8933218379206df7a39000ee" ON workspace_snapshot."campaignDelivery" USING btree ("claimToken");

CREATE INDEX "IDX_b5b4da613fc4d734f65fb1deb6b" ON workspace_snapshot.task USING btree ("assigneeId");

CREATE INDEX "IDX_ba7d7cefd3a1ea74ab762b9f4bf" ON workspace_snapshot."taskTarget" USING btree ("targetScopeProbeId");

CREATE INDEX "IDX_ba8418718688702d3113fde2fe1" ON workspace_snapshot."calendarEventParticipant" USING btree ("personId");

CREATE INDEX "IDX_baf10afa67979b7914999769b14" ON workspace_snapshot."timelineActivity" USING btree ("targetScopeProbeId");

CREATE INDEX "IDX_bbd7aec1976fc684a0a5e4816c9" ON workspace_snapshot.person USING gin ("searchVector");

CREATE INDEX "IDX_c0ac950d77b75527f654b7f6a06" ON workspace_snapshot.opportunity USING btree ("pointOfContactId");

CREATE INDEX "IDX_d01a000cf26e1225d894dc3d364" ON workspace_snapshot.task USING gin ("searchVector");

CREATE INDEX "IDX_d09fc4b1711543f42c127270f1e" ON workspace_snapshot.workflow USING gin ("searchVector");

CREATE INDEX "IDX_d1c48fde83b0c0ec4a1203d88cb" ON workspace_snapshot."messageList" USING gin ("searchVector");

CREATE INDEX "IDX_d250cf8fc007e3ae5ab5c206b92" ON workspace_snapshot."agentChatThreadTarget" USING btree ("targetCompanyId");

CREATE INDEX "IDX_d296dac8d69327aaaf9aec27d65" ON workspace_snapshot."calendarEventTarget" USING btree ("targetOpportunityId");

CREATE INDEX "IDX_d2c427300cfaa66582eace551a6" ON workspace_snapshot."agentChatThread" USING btree ("assigneeId");

CREATE INDEX "IDX_daf00d51b50634730fd77f16bb6" ON workspace_snapshot."messageChannelMessageAssociationMessageFolder" USING btree ("messageChannelMessageAssociationId");

CREATE INDEX "IDX_db5edd55019fc47dc95b5da52e6" ON workspace_snapshot."campaignDelivery" USING btree ("campaignId", state);

CREATE INDEX "IDX_dc68847d0ff0b17baef8fb632c2" ON workspace_snapshot."timelineActivity" USING btree ("workspaceMemberId");

CREATE INDEX "IDX_df649f6cb2045b56149f294972f" ON workspace_snapshot."agentMessage" USING btree ("senderWorkspaceMemberId");

CREATE INDEX "IDX_e0b9688852672194885987500d0" ON workspace_snapshot."calendarEventTarget" USING btree ("calendarEventId");

CREATE INDEX "IDX_e47451872f70c8f187a6b460ac7" ON workspace_snapshot."workspaceMember" USING gin ("searchVector");

CREATE INDEX "IDX_e49dd7da4ed5c919babcd31c93b" ON workspace_snapshot."timelineActivity" USING btree ("targetPersonId");

CREATE INDEX "IDX_e91757c0ebb42004bef8307b426" ON workspace_snapshot."messageCampaign" USING gin ("searchVector");

CREATE INDEX "IDX_e9281be0d7069727ef8dfa6d720" ON workspace_snapshot."noteTarget" USING btree ("targetScopeProbeId");

CREATE INDEX "IDX_eb0e80b3ed3d516f60454561450" ON workspace_snapshot."campaignDelivery" USING btree ("claimExpiresAt");

CREATE INDEX "IDX_eced9eb2a6cc8f9a5b49fe4b04e" ON workspace_snapshot."workflowRun" USING btree ("workflowId");

CREATE INDEX "IDX_ef1566ae69f6022f77d7f11b6c5" ON workspace_snapshot."calendarEventTarget" USING btree ("targetCompanyId");

CREATE INDEX "IDX_f0e95ec5e72b91f28fffac1201b" ON workspace_snapshot."taskTarget" USING btree ("targetOpportunityId");

CREATE INDEX "IDX_f1441ffea34b02323606d22c751" ON workspace_snapshot."agentChatThreadTarget" USING btree ("targetPersonId");

CREATE INDEX "IDX_f20de8d7fc74a405e4083051275" ON workspace_snapshot.note USING gin ("searchVector");

CREATE INDEX "IDX_f327fb8fef85a70af2a7321e4b1" ON workspace_snapshot."agentChatThreadTarget" USING btree ("targetScopeProbeId");

CREATE INDEX "IDX_f34c350d237f0199b4d33298cd8" ON workspace_snapshot."calendarChannelEventAssociation" USING btree ("eventExternalId");

CREATE INDEX "IDX_f3b76c5322b31cba175b2eccec8" ON workspace_snapshot.dashboard USING gin ("searchVector");

CREATE INDEX "IDX_f3d9b01b0d587804e7beeb2a534" ON workspace_snapshot."taskTarget" USING btree ("targetPersonId");

CREATE INDEX "IDX_f719a95179070eac397ba18dc70" ON workspace_snapshot.company USING btree ("accountOwnerId");

CREATE INDEX "IDX_fb1f4905546cfc6d70a971c76f7" ON workspace_snapshot.company USING gin ("searchVector");

CREATE INDEX "IDX_fde993c7020a17c3282edf5c9b8" ON workspace_snapshot.attachment USING btree ("targetOpportunityId");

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

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_017f8e2306dc1b0182a33b062a5" FOREIGN KEY ("targetWorkflowId") REFERENCES workspace_snapshot.workflow(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_0482ca18fc5e49456ce97cf61aa" FOREIGN KEY ("targetOpportunityId") REFERENCES workspace_snapshot.opportunity(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."taskTarget"
    ADD CONSTRAINT "FK_050bf68b54d229f319d6a73ba1c" FOREIGN KEY ("targetPersonId") REFERENCES workspace_snapshot.person(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_068146151017a5f32c3b152ac04" FOREIGN KEY ("targetNoteId") REFERENCES workspace_snapshot.note(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."calendarEventParticipant"
    ADD CONSTRAINT "FK_082f03025609e55b3d55de7cc28" FOREIGN KEY ("calendarEventId") REFERENCES workspace_snapshot."calendarEvent"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageParticipant"
    ADD CONSTRAINT "FK_097516fa4a6f3b2d206e6574fa6" FOREIGN KEY ("messageCampaignId") REFERENCES workspace_snapshot."messageCampaign"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."agentChatThreadParticipant"
    ADD CONSTRAINT "FK_0eff97f12996b031e58840a8d6d" FOREIGN KEY ("workspaceMemberId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageListMember"
    ADD CONSTRAINT "FK_11ef3dc93face56b812aece0637" FOREIGN KEY ("personId") REFERENCES workspace_snapshot.person(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."calendarEventTarget"
    ADD CONSTRAINT "FK_138e52d02dcfd9624f4e82abb8e" FOREIGN KEY ("targetPersonId") REFERENCES workspace_snapshot.person(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."agentChatThreadTarget"
    ADD CONSTRAINT "FK_1a1272c63027e5ae929fbc54e2d" FOREIGN KEY ("targetOpportunityId") REFERENCES workspace_snapshot.opportunity(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."calendarChannelEventAssociation"
    ADD CONSTRAINT "FK_1fc99b189521f153bf3bbac7324" FOREIGN KEY ("calendarEventId") REFERENCES workspace_snapshot."calendarEvent"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_23ea8a9080759633a448287c157" FOREIGN KEY ("targetWorkflowVersionId") REFERENCES workspace_snapshot."workflowVersion"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."agentChatThread"
    ADD CONSTRAINT "FK_256a1bec7a0b4ef293d5424c6c0" FOREIGN KEY ("assigneeId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."workflowRun"
    ADD CONSTRAINT "FK_25b2bf1832ffa264f8dc39f7dab" FOREIGN KEY ("workflowVersionId") REFERENCES workspace_snapshot."workflowVersion"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."agentMessageReaction"
    ADD CONSTRAINT "FK_27abe7185ced257ca8b54b07fe8" FOREIGN KEY ("workspaceMemberId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."agentMessagePart"
    ADD CONSTRAINT "FK_2aff9daad5cc3b5e15ca7173342" FOREIGN KEY ("messageId") REFERENCES workspace_snapshot."agentMessage"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."agentChatThreadTarget"
    ADD CONSTRAINT "FK_3536a34831aaa37b3c0cd894444" FOREIGN KEY ("targetScopeProbeId") REFERENCES workspace_snapshot."_scopeProbe"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_393340ea834ab8660b51d482f29" FOREIGN KEY ("targetDashboardId") REFERENCES workspace_snapshot.dashboard(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."agentTurn"
    ADD CONSTRAINT "FK_3be906dca9d5b50fbfe40e33f07" FOREIGN KEY ("threadId") REFERENCES workspace_snapshot."agentChatThread"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_3c53994e4a67712996d6a9cbf8d" FOREIGN KEY ("targetWorkflowRunId") REFERENCES workspace_snapshot."workflowRun"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."agentMessage"
    ADD CONSTRAINT "FK_4c31daa882e3130534995bf90ca" FOREIGN KEY ("threadId") REFERENCES workspace_snapshot."agentChatThread"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_4d266cbeff57096026be4b97ee3" FOREIGN KEY ("targetTaskId") REFERENCES workspace_snapshot.task(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."agentChatThreadParticipant"
    ADD CONSTRAINT "FK_4e72c75eb6e4d7bd139b9d9a59b" FOREIGN KEY ("threadId") REFERENCES workspace_snapshot."agentChatThread"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.message
    ADD CONSTRAINT "FK_51fa5df1094bfdbf99ea91a72fa" FOREIGN KEY ("messageThreadId") REFERENCES workspace_snapshot."messageThread"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."noteTarget"
    ADD CONSTRAINT "FK_52050fd9cf6b7ba9982ef9d867a" FOREIGN KEY ("noteId") REFERENCES workspace_snapshot.note(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageThreadTarget"
    ADD CONSTRAINT "FK_56c24ab73a8903f72a7ab4b6824" FOREIGN KEY ("targetPersonId") REFERENCES workspace_snapshot.person(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.attachment
    ADD CONSTRAINT "FK_59071b50b641a16741369f61f1a" FOREIGN KEY ("targetNoteId") REFERENCES workspace_snapshot.note(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."agentMessageReaction"
    ADD CONSTRAINT "FK_59e9b769814f37030e0490b62e3" FOREIGN KEY ("messageId") REFERENCES workspace_snapshot."agentMessage"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.opportunity
    ADD CONSTRAINT "FK_5a104112b21bbebb37fca93a548" FOREIGN KEY ("companyId") REFERENCES workspace_snapshot.company(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."noteTarget"
    ADD CONSTRAINT "FK_5afbc6b8d586b33b1985c5ca1ff" FOREIGN KEY ("targetPersonId") REFERENCES workspace_snapshot.person(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."calendarEventTarget"
    ADD CONSTRAINT "FK_5f6255902edcffc1d11aa3a1e23" FOREIGN KEY ("targetOpportunityId") REFERENCES workspace_snapshot.opportunity(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageThreadTarget"
    ADD CONSTRAINT "FK_61beeb39fe0296fb56068b1fcfa" FOREIGN KEY ("targetOpportunityId") REFERENCES workspace_snapshot.opportunity(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageListMember"
    ADD CONSTRAINT "FK_62be63807685ee75c30227fd92f" FOREIGN KEY ("listId") REFERENCES workspace_snapshot."messageList"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."noteTarget"
    ADD CONSTRAINT "FK_659eca453a19006d9f12e76e646" FOREIGN KEY ("targetOpportunityId") REFERENCES workspace_snapshot.opportunity(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageParticipant"
    ADD CONSTRAINT "FK_670c8b151ad702613fce89b3662" FOREIGN KEY ("messageId") REFERENCES workspace_snapshot.message(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.opportunity
    ADD CONSTRAINT "FK_67371a1e3fd5bac524f7e914bad" FOREIGN KEY ("ownerId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot.attachment
    ADD CONSTRAINT "FK_6f13a3fd8c2126ae9a00681d399" FOREIGN KEY ("targetScopeProbeId") REFERENCES workspace_snapshot."_scopeProbe"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot.task
    ADD CONSTRAINT "FK_7384988f7eeb777e44802a0baca" FOREIGN KEY ("assigneeId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot.attachment
    ADD CONSTRAINT "FK_73f3acb2a2eebe7834a9918116d" FOREIGN KEY ("targetPersonId") REFERENCES workspace_snapshot.person(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_7460f3992bc8d73165b3b2874e6" FOREIGN KEY ("targetCompanyId") REFERENCES workspace_snapshot.company(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."callRecording"
    ADD CONSTRAINT "FK_77bacb61539822c0763f3382c14" FOREIGN KEY ("calendarEventId") REFERENCES workspace_snapshot."calendarEvent"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."calendarEventParticipant"
    ADD CONSTRAINT "FK_78e8a7e863f3d614d3d30034479" FOREIGN KEY ("personId") REFERENCES workspace_snapshot.person(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."taskTarget"
    ADD CONSTRAINT "FK_7b5ee65641d4f0b15cdde24aef5" FOREIGN KEY ("targetOpportunityId") REFERENCES workspace_snapshot.opportunity(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."taskTarget"
    ADD CONSTRAINT "FK_7e4d4dfe6a4af120a7ece98d77d" FOREIGN KEY ("targetCompanyId") REFERENCES workspace_snapshot.company(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageParticipant"
    ADD CONSTRAINT "FK_840b9ccea0055abb8b3e980638c" FOREIGN KEY ("workspaceMemberId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_875809b410c253073b5aa812c9a" FOREIGN KEY ("targetPersonId") REFERENCES workspace_snapshot.person(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."agentMessage"
    ADD CONSTRAINT "FK_87dbab10ac94d9a091f8efaa67b" FOREIGN KEY ("turnId") REFERENCES workspace_snapshot."agentTurn"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."agentChatThreadTarget"
    ADD CONSTRAINT "FK_9141b0e1cc92a0b5a55b7b3dd58" FOREIGN KEY ("targetCompanyId") REFERENCES workspace_snapshot.company(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageChannelMessageAssociation"
    ADD CONSTRAINT "FK_9b53fe617a3a4c0fa231703a64f" FOREIGN KEY ("messageId") REFERENCES workspace_snapshot.message(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageCampaign"
    ADD CONSTRAINT "FK_9bac7666349e430e00b5d6a6d61" FOREIGN KEY ("listId") REFERENCES workspace_snapshot."messageList"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."agentChatThread"
    ADD CONSTRAINT "FK_a16ebdffd99d29d0654fe67807f" FOREIGN KEY ("workspaceMemberId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_a673e094d8178750dc4bba893cc" FOREIGN KEY ("targetMessageListId") REFERENCES workspace_snapshot."messageList"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."calendarEventTarget"
    ADD CONSTRAINT "FK_a9cec8134b8cbefb3b5612210a5" FOREIGN KEY ("targetCompanyId") REFERENCES workspace_snapshot.company(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_ab1ef862f90b03052b7c697c7a5" FOREIGN KEY ("targetMessageCampaignId") REFERENCES workspace_snapshot."messageCampaign"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot.company
    ADD CONSTRAINT "FK_abe91dff1e48d77edca339f387c" FOREIGN KEY ("accountOwnerId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."_scopeProbe"
    ADD CONSTRAINT "FK_ad2e2e9e085cf21e641b6122ca6" FOREIGN KEY ("personId") REFERENCES workspace_snapshot.person(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."noteTarget"
    ADD CONSTRAINT "FK_b10df13291b5386b984298bdf20" FOREIGN KEY ("targetCompanyId") REFERENCES workspace_snapshot.company(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."agentMessage"
    ADD CONSTRAINT "FK_b4dc2405a344ec5fc1ce7dcfd7c" FOREIGN KEY ("senderWorkspaceMemberId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."messageChannelMessageAssociationMessageFolder"
    ADD CONSTRAINT "FK_b5510ced6b48600c5a1ab14ec42" FOREIGN KEY ("messageChannelMessageAssociationId") REFERENCES workspace_snapshot."messageChannelMessageAssociation"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.attachment
    ADD CONSTRAINT "FK_b7c6ea80823b826f32fcea66890" FOREIGN KEY ("targetCompanyId") REFERENCES workspace_snapshot.company(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_b8af01591f389f596f7be54b13d" FOREIGN KEY ("workspaceMemberId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.blocklist
    ADD CONSTRAINT "FK_bbaebad9d11e773689cb3cdf997" FOREIGN KEY ("workspaceMemberId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageThreadTarget"
    ADD CONSTRAINT "FK_bfa1faa6fe9a01833c12912429c" FOREIGN KEY ("targetCompanyId") REFERENCES workspace_snapshot.company(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."workflowVersion"
    ADD CONSTRAINT "FK_c3d1cd364eab2fe2a207964738c" FOREIGN KEY ("workflowId") REFERENCES workspace_snapshot.workflow(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."agentChatThreadTarget"
    ADD CONSTRAINT "FK_c8cf757f0fa3d7dd3f8d45cbaca" FOREIGN KEY ("threadId") REFERENCES workspace_snapshot."agentChatThread"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."taskTarget"
    ADD CONSTRAINT "FK_c95f3cce2b95309005a9d1ed824" FOREIGN KEY ("taskId") REFERENCES workspace_snapshot.task(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageParticipant"
    ADD CONSTRAINT "FK_cbfaa3bb38cced64ea9576016c2" FOREIGN KEY ("personId") REFERENCES workspace_snapshot.person(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."calendarEventParticipant"
    ADD CONSTRAINT "FK_cd980caeb07e091a71780e5a367" FOREIGN KEY ("workspaceMemberId") REFERENCES workspace_snapshot."workspaceMember"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot.attachment
    ADD CONSTRAINT "FK_ce25e08f787c3eeabf25bbf1084" FOREIGN KEY ("targetAgentChatThreadId") REFERENCES workspace_snapshot."agentChatThread"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.opportunity
    ADD CONSTRAINT "FK_ce5aa294b17fe23a0b19267f1e1" FOREIGN KEY ("pointOfContactId") REFERENCES workspace_snapshot.person(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."taskTarget"
    ADD CONSTRAINT "FK_d1f243fc8cf5bc3440bbb63e380" FOREIGN KEY ("targetScopeProbeId") REFERENCES workspace_snapshot."_scopeProbe"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."noteTarget"
    ADD CONSTRAINT "FK_d2486f545532ea3dbb4e4fc9a07" FOREIGN KEY ("targetScopeProbeId") REFERENCES workspace_snapshot."_scopeProbe"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot.attachment
    ADD CONSTRAINT "FK_d8e3323258d8fc337790047f7cf" FOREIGN KEY ("targetWorkflowId") REFERENCES workspace_snapshot.workflow(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."workflowRun"
    ADD CONSTRAINT "FK_da6e20d423109a993f1d63938e6" FOREIGN KEY ("workflowId") REFERENCES workspace_snapshot.workflow(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."workflowAutomatedTrigger"
    ADD CONSTRAINT "FK_e078063f0cbce9767a0f8ca431d" FOREIGN KEY ("workflowId") REFERENCES workspace_snapshot.workflow(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."messageThreadTarget"
    ADD CONSTRAINT "FK_e3164a618efda5efba17de09ad8" FOREIGN KEY ("messageThreadId") REFERENCES workspace_snapshot."messageThread"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot."agentChatThreadTarget"
    ADD CONSTRAINT "FK_e3b662431e7c409c46e8e454e59" FOREIGN KEY ("targetPersonId") REFERENCES workspace_snapshot.person(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.message
    ADD CONSTRAINT "FK_e6f710e358c428f95094a4adcaf" FOREIGN KEY ("messageCampaignId") REFERENCES workspace_snapshot."messageCampaign"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot.attachment
    ADD CONSTRAINT "FK_e7ae79d27ad97d13b4b7638928c" FOREIGN KEY ("targetTaskId") REFERENCES workspace_snapshot.task(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."timelineActivity"
    ADD CONSTRAINT "FK_ec4196d873fe33cd9e5bb49c8f6" FOREIGN KEY ("targetScopeProbeId") REFERENCES workspace_snapshot."_scopeProbe"(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."messageChannelMessageAssociation"
    ADD CONSTRAINT "FK_ed17eebc0ece37ca05951cefb30" FOREIGN KEY ("messageThreadId") REFERENCES workspace_snapshot."messageThread"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.person
    ADD CONSTRAINT "FK_ee066ddacfce46c9a7cb90edd1a" FOREIGN KEY ("companyId") REFERENCES workspace_snapshot.company(id) ON DELETE SET NULL;

ALTER TABLE ONLY workspace_snapshot."calendarEventTarget"
    ADD CONSTRAINT "FK_f40e8a55ddff2b80d781cbd9bbb" FOREIGN KEY ("calendarEventId") REFERENCES workspace_snapshot."calendarEvent"(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.attachment
    ADD CONSTRAINT "FK_f46951be10839ac85e570507b35" FOREIGN KEY ("targetOpportunityId") REFERENCES workspace_snapshot.opportunity(id) ON DELETE CASCADE;

ALTER TABLE ONLY workspace_snapshot.attachment
    ADD CONSTRAINT "FK_fff5fb78a7df5db6586ac686c47" FOREIGN KEY ("targetDashboardId") REFERENCES workspace_snapshot.dashboard(id) ON DELETE CASCADE;

