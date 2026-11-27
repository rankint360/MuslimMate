ALTER TABLE profiles ADD COLUMN moderation_status TEXT NOT NULL DEFAULT 'pending';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN moderation_note TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN suspended INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE reports ADD COLUMN status TEXT NOT NULL DEFAULT 'open';
--> statement-breakpoint
CREATE TABLE photos (id TEXT PRIMARY KEY, user_id TEXT NOT NULL UNIQUE REFERENCES profiles(user_id) ON DELETE CASCADE, object_key TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE moderation_actions (id TEXT PRIMARY KEY, admin_id TEXT NOT NULL, target_id TEXT NOT NULL, action TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
