import { query } from '../core/db.ts';

export interface AstrologerPhoto {
  id: string;
  astrologerId: number;
  url: string;
  caption: string | null;
  createdAt: number;
}

interface PhotoRow {
  id: string;
  astrologer_id: number;
  url: string;
  caption: string | null;
  created_at: string;
}

const fromRow = (r: PhotoRow): AstrologerPhoto => ({
  id: r.id, astrologerId: r.astrologer_id, url: r.url, caption: r.caption, createdAt: Number(r.created_at),
});

export async function listAstrologerPhotos(astrologerId: number): Promise<AstrologerPhoto[]> {
  const rows = await query<PhotoRow>('SELECT * FROM astrologer_photos WHERE astrologer_id = $1 ORDER BY created_at DESC', [astrologerId]);
  return rows.map(fromRow);
}

export async function insertAstrologerPhoto(p: AstrologerPhoto): Promise<AstrologerPhoto> {
  const rows = await query<PhotoRow>(
    'INSERT INTO astrologer_photos (id, astrologer_id, url, caption, created_at) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [p.id, p.astrologerId, p.url, p.caption, p.createdAt]
  );
  return fromRow(rows[0]);
}

// Scoped to astrologerId too, not just the photo's own id — a staff session
// scoped to only the 'raghav' section (see admin.routes.ts) should never be
// able to delete a photo belonging to some other astrologer by guessing/
// reusing an id from elsewhere.
export async function deleteAstrologerPhoto(id: string, astrologerId: number): Promise<boolean> {
  const rows = await query('DELETE FROM astrologer_photos WHERE id = $1 AND astrologer_id = $2 RETURNING id', [id, astrologerId]);
  return rows.length > 0;
}
