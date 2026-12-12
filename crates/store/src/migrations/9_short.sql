CREATE OR REPLACE FUNCTION scope.first_blocks(document jsonb) RETURNS jsonb LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE AS $$
DECLARE
  blocks jsonb := CASE WHEN jsonb_typeof(document) = 'array' THEN document ELSE document -> 'content' END;
  kept jsonb := '[]';
BEGIN
  IF jsonb_typeof(blocks) IS DISTINCT FROM 'array' THEN
    RETURN document;
  END IF;
  FOR i IN 0 .. jsonb_array_length(blocks) - 1 LOOP
    kept := kept || jsonb_build_array(blocks -> i);
    EXIT WHEN jsonb_path_exists(blocks -> i,
      '$.**.text ? (@ like_regex "[^\t\n\u000b\f\r    -     　﻿]")');
  END LOOP;
  RETURN CASE WHEN jsonb_typeof(document) = 'array' THEN kept ELSE jsonb_set(document, '{content}', kept) END;
END $$;

CREATE OR REPLACE FUNCTION scope.first_lines(markdown text) RETURNS text LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE AS $$
DECLARE
  head text := left(markdown, 4096);
  blank int;
  line_end int;
BEGIN
  IF coalesce(markdown, '') = '' THEN
    RETURN markdown;
  END IF;
  LOOP
    blank := length(substring(head FROM E'^[\\t\\n\\u000b\\f\\r \\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000\\ufeff]*'));
    line_end := strpos(substr(head, blank + 1), E'\n');
    IF blank < length(head) AND line_end > 0 THEN
      RETURN left(head, blank + line_end - 1);
    END IF;
    IF length(head) = length(markdown) THEN
      RETURN markdown;
    END IF;
    head := markdown;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION scope.short_rich_text(tiptap text, blocknote text, markdown text) RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE AS $$
DECLARE
  parsed jsonb;
BEGIN
  IF coalesce(tiptap, '') <> '' THEN
    BEGIN
      parsed := tiptap::jsonb;
    EXCEPTION WHEN data_exception THEN
      RETURN jsonb_strip_nulls(jsonb_build_object('tiptap', tiptap, 'markdown', nullif(scope.first_lines(markdown), '')));
    END;
    IF jsonb_typeof(parsed) = 'object' AND parsed ->> 'type' = 'doc' THEN
      RETURN jsonb_strip_nulls(jsonb_build_object('tiptap', scope.first_blocks(parsed)::text,
        'markdown', nullif(scope.first_lines(markdown), '')));
    END IF;
  ELSIF coalesce(blocknote, '') <> '' THEN
    BEGIN
      parsed := blocknote::jsonb;
    EXCEPTION WHEN data_exception THEN
      RETURN jsonb_strip_nulls(jsonb_build_object('blocknote', blocknote, 'markdown', nullif(scope.first_lines(markdown), '')));
    END;
    IF jsonb_typeof(parsed) = 'array' THEN
      RETURN jsonb_build_object('blocknote', scope.first_blocks(parsed)::text);
    END IF;
    IF jsonb_typeof(parsed) = 'object' THEN
      RETURN jsonb_strip_nulls(jsonb_build_object('blocknote', scope.first_blocks(parsed)::text,
        'markdown', nullif(scope.first_lines(markdown), '')));
    END IF;
  END IF;
  RETURN nullif(jsonb_strip_nulls(jsonb_build_object('markdown', nullif(scope.first_lines(markdown), ''))), '{}');
END $$;

ALTER FUNCTION scope.first_blocks(jsonb) OWNER TO scope_owner;
ALTER FUNCTION scope.first_lines(text) OWNER TO scope_owner;
ALTER FUNCTION scope.short_rich_text(text, text, text) OWNER TO scope_owner;
GRANT EXECUTE ON FUNCTION scope.short_rich_text(text, text, text), scope.first_blocks(jsonb), scope.first_lines(text) TO scope_server;
