CREATE TABLE profiles (user_id TEXT PRIMARY KEY, name TEXT NOT NULL, age INTEGER NOT NULL CHECK(age >= 18 AND age <= 100), gender TEXT NOT NULL, seeking TEXT NOT NULL, city TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', languages TEXT NOT NULL DEFAULT '[]', occupation TEXT NOT NULL DEFAULT '', bio TEXT NOT NULL DEFAULT '', timeline TEXT NOT NULL DEFAULT 'flexible', relocate INTEGER NOT NULL DEFAULT 0, visible INTEGER NOT NULL DEFAULT 1, photo_private INTEGER NOT NULL DEFAULT 1, show_activity INTEGER NOT NULL DEFAULT 0, consent_at TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE interests (sender TEXT NOT NULL, recipient TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(sender,recipient));
--> statement-breakpoint
CREATE TABLE matches (id TEXT PRIMARY KEY, user_a TEXT NOT NULL, user_b TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(user_a,user_b));
--> statement-breakpoint
CREATE TABLE messages (id TEXT PRIMARY KEY, match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE, sender TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE INDEX messages_match ON messages(match_id, created_at);
--> statement-breakpoint
CREATE TABLE blocks (blocker TEXT NOT NULL, blocked TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(blocker,blocked));
--> statement-breakpoint
CREATE TABLE reports (id TEXT PRIMARY KEY, reporter TEXT NOT NULL, reported TEXT NOT NULL, reason TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE saved_profiles (user_id TEXT NOT NULL, profile_id TEXT NOT NULL, PRIMARY KEY(user_id,profile_id));
