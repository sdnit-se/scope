import { Logger } from '@nestjs/common';

import { getWorkspaceSchemaName } from 'src/engine/workspace-datasource/utils/get-workspace-schema-name.util';

const KINDS = ['colleague', 'customer', 'candidate', 'partner', 'prospect'];
export type SenderFacts = Record<string, { sender: string }>;
type Query = (sql: string) => Promise<{ address: string; sender: string }[]>;

const logger = new Logger('MailSorting');
const kept = new Map<string, { at: number; facts: Promise<SenderFacts> }>();

// Who a sender is to the company, read from the CRM's own contacts. The order of the cases is the rule:
// a contact marked as a customer is one whatever else is true, then anyone in recruitment,
// then a consultant broker, then anyone at a company we sell or sold to, and every other contact is a prospect.
const sql = (schema: string) => `
  WITH kind AS (
    SELECT p."emailsPrimaryEmail" AS main, p."emailsAdditionalEmails" AS more,
      CASE
        WHEN 'CUSTOMER' = ANY (p."contactTypes") THEN 'customer'
        WHEN p."candidateStatus" IS NOT NULL
          OR 'RECRUITMENT' = ANY (p."contactTypes")
          OR p."isSubcontractor" IS TRUE
          OR EXISTS (
            SELECT FROM ${schema}."_jobApplication" a
            WHERE a."personId" = p.id AND a."deletedAt" IS NULL)
          THEN 'candidate'
        WHEN 'CONSULTANT_BROKER' = ANY (p."contactTypes") THEN 'partner'
        WHEN c."customerRelationship" IN ('CURRENT', 'FORMER')
          OR EXISTS (
            SELECT FROM ${schema}.opportunity o
            WHERE o."companyId" = p."companyId" AND o."deletedAt" IS NULL
              AND o."salesStage" = 'CLOSED_WON'
              AND o."engagementType" IS DISTINCT FROM 'RECRUITMENT')
          THEN 'customer'
        ELSE 'prospect'
      END AS sender
    FROM ${schema}.person p
    LEFT JOIN ${schema}.company c ON c.id = p."companyId" AND c."deletedAt" IS NULL
    WHERE p."deletedAt" IS NULL
  )
  SELECT lower(a.address) AS address, kind.sender
  FROM kind
  CROSS JOIN LATERAL (
    SELECT kind.main AS address
    UNION ALL
    SELECT jsonb_array_elements_text(
      CASE WHEN jsonb_typeof(kind.more) = 'array' THEN kind.more ELSE '[]'::jsonb END)
  ) a
  WHERE a.address <> ''
  UNION ALL
  SELECT lower("userEmail"), 'colleague'
  FROM ${schema}."workspaceMember"
  WHERE "deletedAt" IS NULL AND "userEmail" <> ''`;

export const senderFacts = (
  query: Query,
  workspaceId: string,
  now = Date.now(),
): Promise<SenderFacts> => {
  const recent = kept.get(workspaceId);
  if (recent && now - recent.at < 5 * 60_000) return recent.facts;
  const facts = query(sql(`"${getWorkspaceSchemaName(workspaceId)}"`)).then(
    (rows) => {
      const found: SenderFacts = {};
      for (const { address, sender } of rows) {
        const rank = KINDS.indexOf(sender);
        const before = KINDS.indexOf(found[address]?.sender ?? '');
        if (rank >= 0 && (before < 0 || rank < before))
          found[address] = { sender };
      }
      return found;
    },
    () => {
      // A workspace without these fields sorts mail as before, on the mail alone.
      logger.warn('Mail sorting has no sender facts for this workspace');
      return {};
    },
  );
  kept.set(workspaceId, { at: now, facts });
  return facts;
};
