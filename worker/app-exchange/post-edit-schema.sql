-- Apply once to an existing database before deploying the app-introduction edit
-- and re-diagnosis Worker. It only adds columns; existing notes, posts, points
-- and rankings are not modified.
ALTER TABLE ai_app_notes ADD COLUMN source_text TEXT;
ALTER TABLE ai_app_notes ADD COLUMN refreshed_at INTEGER;
ALTER TABLE ai_app_notes ADD COLUMN refresh_day INTEGER;
ALTER TABLE ai_app_notes ADD COLUMN refresh_count INTEGER NOT NULL DEFAULT 0;
