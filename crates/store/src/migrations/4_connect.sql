DO $$ BEGIN EXECUTE format('GRANT CONNECT ON DATABASE %I TO scope_server', current_database()); END $$;
