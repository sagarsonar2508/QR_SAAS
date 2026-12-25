-- starts_at: a plan bought now that begins later, when the time already paid
-- for on the old plan runs out. amount: what this subscription charges each
-- period, in minor units. It differs from the price list once an offer ends.
-- Idempotent; run via `npm run db:migrate`.

ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS starts_at timestamptz;
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS amount integer;
