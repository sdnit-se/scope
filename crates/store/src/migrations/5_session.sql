GRANT SELECT ("tokenHash", "userId", "userWorkspaceId", "workspaceId", "isImpersonating", "expiresAt", "lastActiveAt", "revokedAt")
  ON core."userSession" TO scope_server;
GRANT SELECT (disabled) ON core."user" TO scope_server;
