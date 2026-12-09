-- Apply once to an existing database before deploying the diagnosis Worker.
ALTER TABLE ai_app_notes ADD COLUMN diagnosis TEXT;
