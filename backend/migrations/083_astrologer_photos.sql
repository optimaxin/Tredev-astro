-- A small photo gallery per astrologer — distinct from the single `avatar`
-- field. Built for the Featured/"Raghav" persona's dedicated staff page
-- (admin.routes.ts's /raghav/photos) but keyed by astrologer_id generically,
-- same as everything else on that table, in case it's ever useful beyond it.
CREATE TABLE astrologer_photos (
  id TEXT PRIMARY KEY,
  astrologer_id INTEGER NOT NULL REFERENCES astrologers(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  caption TEXT,
  created_at BIGINT NOT NULL
);
CREATE INDEX idx_astrologer_photos_astrologer_id ON astrologer_photos(astrologer_id, created_at DESC);
