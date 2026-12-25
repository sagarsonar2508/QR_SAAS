-- A free-text label on each code, used to group codes by client, branch or
-- print job. Idempotent; run via `npm run db:migrate`.

ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS label text;
CREATE INDEX IF NOT EXISTS qr_codes_user_label_idx ON qr_codes (user_id, label);
