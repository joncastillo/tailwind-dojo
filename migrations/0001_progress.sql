-- Tailwind Dojo's own data: D1 `tailwind-dojo`. Each player's saved progress, by their id in the shared accounts
-- (D1 `shared-accounts`, owned by the shared-accounts project). Until 2026-12-16 this was two columns of the users table.
CREATE TABLE IF NOT EXISTS progress (
    user_id INTEGER PRIMARY KEY,
    progress TEXT NOT NULL,
    progress_at INTEGER NOT NULL
);
