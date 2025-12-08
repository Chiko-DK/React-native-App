import { type SQLiteDatabase } from "expo-sqlite";

export async function toggleInterest(
  db: SQLiteDatabase,
  listingId: number,
  sitterId: number
) {
  // Try to delete first; if nothing was deleted, insert
  const res = await db.runAsync(
    `DELETE FROM interests WHERE listing_id = ? AND sitter_id = ?`,
    listingId,
    sitterId
  );

  if (res.changes === 0) {
    await db.runAsync(
      `
        INSERT OR IGNORE INTO interests (listing_id, sitter_id, status)
        VALUES (?, ?, 'saved')
      `,
      listingId,
      sitterId
    );
  }
}

export async function getSavedListingsForSitter(
  db: SQLiteDatabase,
  sitterId: number
) {
  // Join to get listing details
  return db.getAllAsync(
    `
      SELECT l.*
      FROM listings l
      JOIN interests i ON i.listing_id = l.id
      WHERE i.sitter_id = ? AND i.status = 'saved'
      ORDER BY datetime(i.created_at) DESC
    `,
    sitterId
  );
}
