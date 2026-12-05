ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS discount_amount integer NOT NULL DEFAULT 0
CHECK (discount_amount >= 0);
