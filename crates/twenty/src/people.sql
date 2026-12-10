SELECT p.id, coalesce(btrim(p."nameFirstName"), ''), coalesce(btrim(p."nameLastName"), ''),
  nullif(btrim(p."emailsPrimaryEmail"), ''), nullif(btrim(p."jobTitle"), ''),
  c.id, coalesce(btrim(c.name), ''), k.name::text
FROM person p
LEFT JOIN company c ON c.id = p."companyId" AND c."deletedAt" IS NULL
CROSS JOIN LATERAL (
  SELECT btrim(concat_ws(' ', btrim(p."nameFirstName"), btrim(p."nameLastName"))) COLLATE "sv-x-icu" AS name
) k
WHERE p."deletedAt" IS NULL
  AND strpos(lower(k.name || ' ' || coalesce(p."emailsPrimaryEmail", '')), lower($1)) > 0
  AND ($2::uuid IS NULL OR (k.name, p.id) > ($3::text COLLATE "sv-x-icu", $2::uuid))
ORDER BY k.name, p.id
LIMIT $4
