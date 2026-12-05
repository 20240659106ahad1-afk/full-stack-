CREATE UNIQUE INDEX IF NOT EXISTS bookings_user_code_unique_idx
ON bookings (user_code)
WHERE user_code IS NOT NULL;
