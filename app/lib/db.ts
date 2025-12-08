import { type SQLiteDatabase } from "expo-sqlite";

/**
 * This is called once when the DB is created or when you bump DATABASE_VERSION.
 * It creates tables and seeds some demo data so the app isn't empty.
 */
export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const DATABASE_VERSION = 1;

  // Get current user_version (0 the first time)
  const row = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version"
  );
  let currentDbVersion = row?.user_version ?? 0;

  if (currentDbVersion >= DATABASE_VERSION) {
    return; // nothing to do
  }

  // Enable WAL mode & foreign keys for better reliability
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
  `);

  if (currentDbVersion === 0) {
    // Initial schema: users, listings, interests
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('owner', 'sitter')),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS listings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id INTEGER NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('pet', 'house', 'both')),
        location TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        description TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS interests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        listing_id INTEGER NOT NULL,
        sitter_id INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'saved' CHECK (status IN ('saved','archived')),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (listing_id, sitter_id),
        FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
        FOREIGN KEY (sitter_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    // Seed sample users
    const ownerRes = await db.runAsync(
      `INSERT INTO users (name, role) VALUES (?, ?)`,
      "Chiko Owner",
      "owner"
    );
    const sitterRes = await db.runAsync(
      `INSERT INTO users (name, role) VALUES (?, ?)`,
      "Chiko Sitter",
      "sitter"
    );

    const ownerId = ownerRes.lastInsertRowId;
    const sitterId = sitterRes.lastInsertRowId;

    // Seed sample listings for owner
    await db.runAsync(
      `
        INSERT INTO listings
          (owner_id, type, location, start_date, end_date, description)
        VALUES
          (?, 'pet', 'Cape Town - Gardens', '2025-12-20', '2025-12-27',
           'Looking for someone to take care of my cat and water plants.'),
          (?, 'house', 'Cape Town - Sea Point', '2025-12-24', '2025-12-31',
           'House sitting only, no pets. Close to the promenade.'),
          (?, 'both', 'Johannesburg - Sandton', '2026-01-05', '2026-01-12',
           'Dog + house sitting while I am away on business.')
      `,
      ownerId,
      ownerId,
      ownerId
    );

    // Seed interest for sitter for one listing
    await db.runAsync(
      `
        INSERT OR IGNORE INTO interests (listing_id, sitter_id, status)
        VALUES (1, ?, 'saved')
      `,
      sitterId
    );

    currentDbVersion = 1;
  }

  // Set DB version so migrations don’t re-run
  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
