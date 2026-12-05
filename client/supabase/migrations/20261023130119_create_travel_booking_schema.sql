/*
# Bangladesh Travel & Tours — Core Database Schema

## Overview
Creates the full schema for a multi-user travel booking system with authentication,
tour packages, hotel rooms, meal items, bookings, booking meals, and OTP codes.

## New Tables

1. **profiles** — Extends Supabase auth.users with username, full_name, mobile, and admin flag.
   - `id` (uuid, PK, references auth.users)
   - `username` (text, unique, not null) — must be unique per the app requirement
   - `full_name` (text, nullable)
   - `mobile` (text, nullable)
   - `is_admin` (boolean, default false) — only admins can access the admin panel
   - `created_at` (timestamptz, default now())

2. **tour_packages** — Tour packages grouped by region (Barishal, Khulna, etc.)
   - `id` (uuid, PK)
   - `region` (text, not null) — e.g. "Barishal", "Khulna"
   - `title` (text, not null) — package name
   - `locations` (text[], not null) — array of stops/destinations
   - `target_audience` (text, not null) — who the tour is for
   - `description` (text, nullable)
   - `price_per_person` (integer, not null) — in BDT
   - `capacity` (integer, not null) — total seats available
   - `duration_days` (integer, not null) — tour length in days
   - `image_url` (text, nullable)
   - `created_at` (timestamptz, default now())

3. **hotel_rooms** — Hotel room types and pricing
   - `id` (uuid, PK)
   - `room_type` (text, not null) — e.g. "Single Room", "Suite"
   - `price_per_night` (integer, not null) — in BDT
   - `description` (text, nullable)

4. **meal_items** — Individual meal items for breakfast, lunch, dinner
   - `id` (uuid, PK)
   - `meal_type` (text, not null) — 'breakfast' | 'lunch' | 'dinner'
   - `name` (text, not null)
   - `price` (integer, not null) — in BDT (TK)
   - `description` (text, nullable)

5. **bookings** — Customer booking records
   - `id` (uuid, PK)
   - `user_id` (uuid, not null, references auth.users, default auth.uid())
   - `package_id` (uuid, not null, references tour_packages)
   - `booking_reference` (text, not null) — human-readable reference
   - `num_travelers` (integer, not null)
   - `travel_date` (date, nullable)
   - `hotel_room_id` (uuid, nullable, references hotel_rooms)
   - `num_nights` (integer, default 1)
   - `total_price` (integer, not null)
   - `advance_paid` (integer, not null, default 0)
   - `remaining_due` (integer, not null, default 0)
   - `payment_method` (text, not null) — bKash, Nagad, Rocket
   - `transaction_id` (text, not null) — unique transaction ID
   - `otp_verified` (boolean, not null, default false)
   - `status` (text, not null, default 'confirmed')
   - `created_at` (timestamptz, default now())

6. **booking_meals** — Meal selections per booking, per day
   - `id` (uuid, PK)
   - `booking_id` (uuid, not null, references bookings ON DELETE CASCADE)
   - `day_number` (integer, not null) — 1 to 7
   - `meal_type` (text, not null) — 'breakfast' | 'lunch' | 'dinner'
   - `meal_item_id` (uuid, not null, references meal_items)
   - `meal_item_name` (text, not null) — denormalized for quick display
   - `price` (integer, not null) — denormalized price at time of booking

7. **otp_codes** — OTP codes for booking email verification
   - `id` (uuid, PK)
   - `email` (text, not null)
   - `code` (text, not null) — 6-digit code
   - `transaction_id` (text, not null)
   - `expires_at` (timestamptz, not null) — 10 minute expiry
   - `used` (boolean, not null, default false)
   - `created_at` (timestamptz, default now())

## Security (RLS + Policies)

- **profiles**: Users can read their own profile. Admins can read all profiles (checked via is_admin). 
  Users can update their own profile (but NOT is_admin — that column is excluded from the grant).
  An admin trigger sets is_admin for the initial admin email.
- **tour_packages, hotel_rooms, meal_items**: Public read (anon + authenticated) since these are catalog data.
  Only authenticated admins can insert/update/delete.
- **bookings**: Authenticated users can CRUD their own bookings. Admins can read all bookings.
- **booking_meals**: Authenticated users can CRUD meals for their own bookings. Admins can read all.
- **otp_codes**: Authenticated users can insert and verify their own OTPs. No public access.

## Important Notes
1. The profiles table is auto-populated via a trigger when a new auth user signs up.
2. The is_admin column has restricted grants — users cannot set themselves as admin.
3. A trigger function creates a profile row automatically on user signup using metadata.
4. Admin access is determined by checking profiles.is_admin = true.
*/
