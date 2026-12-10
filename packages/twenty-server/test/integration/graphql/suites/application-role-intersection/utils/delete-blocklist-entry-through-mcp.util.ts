import { callMcpTool } from 'test/integration/utils/call-mcp.util';

export const deleteBlocklistEntryThroughMcp = ({
  blocklistEntryId,
  token,
}: {
  blocklistEntryId: string;
  token: string;
}) =>
  callMcpTool({
    toolName: 'delete',
    toolArguments: { object: 'blocklist', id: blocklistEntryId },
    token,
  });
