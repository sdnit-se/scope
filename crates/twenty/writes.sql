SELECT jsonb_pretty(jsonb_agg(jsonb_build_object('old', old_row, 'new', new_row) ORDER BY seq))
FROM snapshot.write WHERE coalesce(new_row, old_row) ->> 'id' = :'person';
DROP SCHEMA snapshot CASCADE;
