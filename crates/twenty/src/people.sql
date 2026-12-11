SELECT p.id, coalesce(btrim(p."nameFirstName"), '') AS first_name,
  coalesce(btrim(p."nameLastName"), '') AS last_name, CASE WHEN $5 THEN nullif(btrim(p."emailsPrimaryEmail"), '') END AS email,
  CASE WHEN $5 AND jsonb_typeof(p."emailsAdditionalEmails") = 'array'
    THEN ARRAY(SELECT jsonb_array_elements_text(p."emailsAdditionalEmails")) ELSE '{}' END AS additional,
  nullif(btrim(p."jobTitle"), '') AS job_title, c.id AS company, coalesce(btrim(c.name), '') AS company_name,
  k.name::text AS sort_name, to_char(p."updatedAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS updated_at
FROM person p
LEFT JOIN company c ON $6 AND c.id = p."companyId" AND c."deletedAt" IS NULL
CROSS JOIN LATERAL (
  SELECT btrim(concat_ws(' ', btrim(p."nameFirstName"), btrim(p."nameLastName"))) COLLATE "sv-x-icu" AS name
) k
WHERE p."deletedAt" IS NULL
  AND strpos(lower(k.name || ' ' || CASE WHEN $5 THEN coalesce(p."emailsPrimaryEmail", '') ELSE '' END), lower($1)) > 0
  AND ($2::uuid IS NULL OR (k.name, p.id) > ($3::text COLLATE "sv-x-icu", $2::uuid))
ORDER BY k.name, p.id
LIMIT $4
