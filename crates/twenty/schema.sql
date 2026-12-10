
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

CREATE SCHEMA public;

CREATE SCHEMA workspace_snapshot;

CREATE EXTENSION IF NOT EXISTS citext WITH SCHEMA public;

CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA public;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;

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

CREATE FUNCTION public.unaccent_immutable(input text) RETURNS text
    LANGUAGE sql IMMUTABLE
    AS $$
        SELECT public.unaccent('public.unaccent'::regdictionary, input)
        $$;

SET default_tablespace = '';

SET default_table_access_method = heap;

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
    "targetOpportunityId" uuid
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
    "targetWorkflowId" uuid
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
    "targetOpportunityId" uuid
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
    "companyId" uuid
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
    "taskId" uuid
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
    "targetWorkflowRunId" uuid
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

CREATE INDEX "IDX_a5dcf976f16b8ce26a74de4084d" ON workspace_snapshot."agentTurn" USING btree ("agentId");

CREATE INDEX "IDX_aa4205942a2300605ed6531335f" ON workspace_snapshot."agentChatThreadTarget" USING btree ("targetOpportunityId");

CREATE INDEX "IDX_ae09ff97967369e0644bacc0fce" ON workspace_snapshot.person USING btree ("companyId");

CREATE INDEX "IDX_ae112c10e060420923011767b14" ON workspace_snapshot.opportunity USING btree (stage);

CREATE INDEX "IDX_aed8933218379206df7a39000ee" ON workspace_snapshot."campaignDelivery" USING btree ("claimToken");

CREATE INDEX "IDX_b5b4da613fc4d734f65fb1deb6b" ON workspace_snapshot.task USING btree ("assigneeId");

CREATE INDEX "IDX_ba8418718688702d3113fde2fe1" ON workspace_snapshot."calendarEventParticipant" USING btree ("personId");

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

CREATE INDEX "IDX_eb0e80b3ed3d516f60454561450" ON workspace_snapshot."campaignDelivery" USING btree ("claimExpiresAt");

CREATE INDEX "IDX_eced9eb2a6cc8f9a5b49fe4b04e" ON workspace_snapshot."workflowRun" USING btree ("workflowId");

CREATE INDEX "IDX_ef1566ae69f6022f77d7f11b6c5" ON workspace_snapshot."calendarEventTarget" USING btree ("targetCompanyId");

CREATE INDEX "IDX_f0e95ec5e72b91f28fffac1201b" ON workspace_snapshot."taskTarget" USING btree ("targetOpportunityId");

CREATE INDEX "IDX_f1441ffea34b02323606d22c751" ON workspace_snapshot."agentChatThreadTarget" USING btree ("targetPersonId");

CREATE INDEX "IDX_f20de8d7fc74a405e4083051275" ON workspace_snapshot.note USING gin ("searchVector");

CREATE INDEX "IDX_f34c350d237f0199b4d33298cd8" ON workspace_snapshot."calendarChannelEventAssociation" USING btree ("eventExternalId");

CREATE INDEX "IDX_f3b76c5322b31cba175b2eccec8" ON workspace_snapshot.dashboard USING gin ("searchVector");

CREATE INDEX "IDX_f3d9b01b0d587804e7beeb2a534" ON workspace_snapshot."taskTarget" USING btree ("targetPersonId");

CREATE INDEX "IDX_f719a95179070eac397ba18dc70" ON workspace_snapshot.company USING btree ("accountOwnerId");

CREATE INDEX "IDX_fb1f4905546cfc6d70a971c76f7" ON workspace_snapshot.company USING gin ("searchVector");

CREATE INDEX "IDX_fde993c7020a17c3282edf5c9b8" ON workspace_snapshot.attachment USING btree ("targetOpportunityId");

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

