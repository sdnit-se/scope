#define SQLITE_ENABLE_FTS5
#define SQLITE_ENABLE_MATH_FUNCTIONS
#define SQLITE_ENABLE_RTREE
#define SQLITE_ENABLE_NORMALIZE
#define SQLITE_ENABLE_UPDATE_DELETE_LIMIT
#define SQLITE_DEFAULT_FOREIGN_KEYS 1
#define SQLITE_PRINTF_PRECISION_LIMIT 100000
#define SQLITE_MAX_ALLOCATION_SIZE 16777216
#define SQLITE_OMIT_SHARED_CACHE
#define SQLITE_OMIT_LOAD_EXTENSION
#define SQLITE_OMIT_DEPRECATED
#define SQLITE_THREADSAFE 2
#define SQLITE_API __attribute__((visibility("hidden")))
#include "sqlite3.c"
#include "policy.h"

#define COUNT(a) (sizeof(a) / sizeof(a[0]))
static int listed(const char *const *list, size_t count, const char *name) {
  for (size_t i = 0; i < count; ++i) if (!sqlite3_stricmp(list[i], name)) return 1;
  return 0;
}
int kept_function(const char *name) { return listed(SQLITE_POLICY_FUNCTIONS, COUNT(SQLITE_POLICY_FUNCTIONS), name); }
int kept_module(const char *name) { return listed(SQLITE_POLICY_MODULES, COUNT(SQLITE_POLICY_MODULES), name); }
int kept_boolean(const char *name) { return listed(SQLITE_POLICY_BOOLEANS, COUNT(SQLITE_POLICY_BOOLEANS), name); }
int kept_signature(const char *name) {
  for (size_t i = 0; i < COUNT(SQLITE_POLICY_PRAGMAS); ++i)
    if (!sqlite3_stricmp(SQLITE_POLICY_PRAGMAS[i].name, name)) return SQLITE_POLICY_PRAGMAS[i].signature;
  return -1;
}

extern int kept_allowed(void *, int, const char *, const char *, const char *, const char *);
int kept_configure(sqlite3 *db, void *access) {
  sqlite3_db_config(db, SQLITE_DBCONFIG_DEFENSIVE, 1, (int *)0);
  sqlite3_db_config(db, SQLITE_DBCONFIG_DQS_DML, 0, (int *)0);
  sqlite3_db_config(db, SQLITE_DBCONFIG_DQS_DDL, 0, (int *)0);
  for (size_t i = 0; i < COUNT(SQLITE_POLICY_LIMITS); i++) sqlite3_limit(db, SQLITE_POLICY_LIMITS[i].id, SQLITE_POLICY_LIMITS[i].limit);
  return sqlite3_set_authorizer(db, kept_allowed, access);
}

int kept_prepare(sqlite3 *db, const char *text, size_t n, unsigned flags, sqlite3_stmt **stmt, size_t *used) {
  const char *rest = 0;
  int rc = sqlite3_prepare_v3(db, text, (int)n, flags, stmt, &rest);
  *used = rest ? rest - text : n;
  return rc;
}

FILE *kept_bill(void) {
  const char *path = getenv("SCOPE_BILL");
  FILE *bill = path && *path ? fopen(path, "a") : NULL;
  if (bill) setvbuf(bill, NULL, _IONBF, 0);
  return bill;
}
