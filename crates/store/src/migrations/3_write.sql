REVOKE UPDATE ("phonesPrimaryPhoneNumber", "phonesPrimaryPhoneCountryCode", "phonesPrimaryPhoneCallingCode", "phonesAdditionalPhones") ON person FROM scope_server;
GRANT SELECT ("emailsAdditionalEmails", "updatedAt") ON person TO scope_server;
GRANT SELECT ("nameFirstName", "nameLastName") ON "workspaceMember" TO scope_server;
GRANT SELECT (name) ON core."apiKey" TO scope_server;
GRANT SELECT ("canUpdateAllObjectRecords") ON core.role TO scope_server;
GRANT SELECT ("canUpdateObjectRecords") ON core."objectPermission" TO scope_server;
GRANT SELECT ("canUpdateFieldValue") ON core."fieldPermission" TO scope_server;
