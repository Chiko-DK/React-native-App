import { type SQLiteDatabase } from "expo-sqlite";

export type ListingType = "pet" | "house" | "both";

export interface Listing {
  id: number;
  owner_id: number;
  type: ListingType;
  location: string;
  start_date: string;
  end_date: string;
  description: string | null;
  is_active: number; // 0 or 1
  created_at: string;
  updated_at: string;
}

export async function getOwnerListings(
  db: SQLiteDatabase,
  ownerId: number
): Promise<Listing[]> {
  return db.getAllAsync<Listing>(
    `
      SELECT *
      FROM listings
      WHERE owner_id = ? AND is_active = 1
      ORDER BY datetime(created_at) DESC
    `,
    ownerId
  );
}

// For sitter browsing
export async function getBrowseListings(
  db: SQLiteDatabase,
  filterType?: ListingType
): Promise<Listing[]> {
  if (filterType && filterType !== "both") {
    // Show exact type + "both"
    return db.getAllAsync<Listing>(
      `
        SELECT *
        FROM listings
        WHERE is_active = 1
          AND (type = ? OR type = 'both')
        ORDER BY datetime(created_at) DESC
      `,
      filterType
    );
  }

  return db.getAllAsync<Listing>(
    `
      SELECT *
      FROM listings
      WHERE is_active = 1
      ORDER BY datetime(created_at) DESC
    `
  );
}

export interface CreateListingInput {
  ownerId: number;
  type: ListingType;
  location: string;
  startDate: string;
  endDate: string;
  description?: string;
}

export async function createListing(
  db: SQLiteDatabase,
  input: CreateListingInput
) {
  const { ownerId, type, location, startDate, endDate, description } = input;

  return db.runAsync(
    `
      INSERT INTO listings
        (owner_id, type, location, start_date, end_date, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    ownerId,
    type,
    location,
    startDate,
    endDate,
    description ?? null
  );
}

export async function updateListing(
  db: SQLiteDatabase,
  id: number,
  changes: Partial<Omit<CreateListingInput, "ownerId">>
) {
  // Simple update helper; we’ll wire this into your EditListing screen later.
  const fields: string[] = [];
  const values: any[] = [];

  if (changes.type) {
    fields.push("type = ?");
    values.push(changes.type);
  }
  if (changes.location) {
    fields.push("location = ?");
    values.push(changes.location);
  }
  if (changes.startDate) {
    fields.push("start_date = ?");
    values.push(changes.startDate);
  }
  if (changes.endDate) {
    fields.push("end_date = ?");
    values.push(changes.endDate);
  }
  if (typeof changes.description !== "undefined") {
    fields.push("description = ?");
    values.push(changes.description);
  }

  if (!fields.length) return;

  // updated_at
  fields.push("updated_at = datetime('now')");

  values.push(id);

  const sql = `
    UPDATE listings
    SET ${fields.join(", ")}
    WHERE id = ?
  `;

  await db.runAsync(sql, ...values);
}

export async function deleteListing(db: SQLiteDatabase, id: number) {
  await db.runAsync(`DELETE FROM listings WHERE id = ?`, id);
}
