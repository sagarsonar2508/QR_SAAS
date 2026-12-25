-- Cache provider plans per PRICE, not just per tier.
--
-- Razorpay and PayPal plans hold a fixed amount. The cache key was
-- (provider, tier, period, currency), so after a price change checkout kept
-- finding the old plan and charging the old price while the site showed the new
-- one. Adding the amount to the key makes a new price mint a new plan.
--
-- Idempotent; run via `npm run db:migrate`.

BEGIN;

ALTER TABLE billing_plans ADD COLUMN IF NOT EXISTS amount integer NOT NULL DEFAULT 0;

-- Rows that predate this file were created at the July 2026 prices.
UPDATE billing_plans SET amount = CASE
    WHEN currency = 'INR' AND tier = 'starter'  AND period = 'monthly' THEN 29900
    WHEN currency = 'INR' AND tier = 'starter'  AND period = 'yearly'  THEN 249900
    WHEN currency = 'INR' AND tier = 'business' AND period = 'monthly' THEN 69900
    WHEN currency = 'INR' AND tier = 'business' AND period = 'yearly'  THEN 599900
    WHEN currency = 'INR' AND tier = 'agency'   AND period = 'monthly' THEN 299900
    WHEN currency = 'INR' AND tier = 'agency'   AND period = 'yearly'  THEN 2499900
    WHEN currency = 'USD' AND tier = 'starter'  AND period = 'monthly' THEN 900
    WHEN currency = 'USD' AND tier = 'starter'  AND period = 'yearly'  THEN 7500
    WHEN currency = 'USD' AND tier = 'business' AND period = 'monthly' THEN 1900
    WHEN currency = 'USD' AND tier = 'business' AND period = 'yearly'  THEN 15900
    WHEN currency = 'USD' AND tier = 'agency'   AND period = 'monthly' THEN 7900
    WHEN currency = 'USD' AND tier = 'agency'   AND period = 'yearly'  THEN 65900
    ELSE amount END
  WHERE amount = 0;

DO $$
DECLARE cname text;
BEGIN
  SELECT constraint_name INTO cname FROM information_schema.table_constraints
  WHERE table_name = 'billing_plans' AND constraint_type = 'PRIMARY KEY';
  IF cname IS DISTINCT FROM 'billing_plans_provider_tier_period_currency_amount_pk' THEN
    IF cname IS NOT NULL THEN
      EXECUTE format('ALTER TABLE billing_plans DROP CONSTRAINT %I', cname);
    END IF;
    ALTER TABLE billing_plans
      ADD CONSTRAINT billing_plans_provider_tier_period_currency_amount_pk
      PRIMARY KEY (provider, tier, period, currency, amount);
  END IF;
END $$;

COMMIT;
