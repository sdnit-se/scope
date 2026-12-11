GRANT SELECT ("tokenHash", "userId", "userWorkspaceId", "workspaceId", "isImpersonating", "expiresAt", "lastActiveAt", "revokedAt")
  ON core."userSession" TO scope_server;
