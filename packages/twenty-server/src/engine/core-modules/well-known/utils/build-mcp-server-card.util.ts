import { MCP_PROTOCOL_VERSIONS } from 'src/engine/api/mcp/mcp.toolkit';

type BuildMcpServerCardArgs = {
  baseUrl: string;
  version: string;
};

export const buildMcpServerCard = ({
  baseUrl,
  version,
}: BuildMcpServerCardArgs) => ({
  $schema:
    'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  name: 'com.twenty/twenty',
  version,
  title: 'Scope CRM',
  description:
    'Use AI assistants to read and update companies, people, opportunities, tasks, notes and custom objects in Scope. Available tools depend on the authenticated workspace.',
  websiteUrl: baseUrl,
  repository: {
    url: 'https://github.com/sdnit-se/scope',
    source: 'github',
  },
  remotes: [
    {
      type: 'streamable-http',
      url: `${baseUrl}/mcp`,
      supportedProtocolVersions: MCP_PROTOCOL_VERSIONS.map(
        ({ protocolVersion }) => protocolVersion,
      ),
      headers: [
        {
          name: 'Authorization',
          description:
            "Optional. Bearer <api-key> for static API-key auth. Omit to use OAuth 2.1, auto-discovered from this host's /.well-known/oauth-protected-resource and /.well-known/oauth-authorization-server.",
          isRequired: false,
          isSecret: true,
        },
      ],
    },
  ],
});
