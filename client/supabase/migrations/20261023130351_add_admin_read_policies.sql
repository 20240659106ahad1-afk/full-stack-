/*
# Add Admin Read-All Policies

## Purpose
Allows admin users (profiles.is_admin = true) to read ALL bookings, booking_meals, and profiles.
Regular users still only see their own data via existing ownership policies.

## Tables Affected
- bookings: ADD SELECT policy for admins (reads all rows)
- booking_meals: ADD SELECT policy for admins (reads all rows)
- profiles: ADD SELECT policy for admins (reads all rows)

## How Admin is Determined
A SECURITY DEFINER function checks if the current user's profile has is_admin = true.
This avoids RLS recursion issues.
*/

-- Helper function: is current user an admin?
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()),
    false
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_current_user_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_current_user_admin() TO authenticated;

-- Admin can read ALL bookings
DROP POLICY IF EXISTS "admin_read_all_bookings" ON bookings;
CREATE POLICY "admin_read_all_bookings"
ON bookings FOR SELECT
TO authenticated
USING (public.is_current_user_admin());

-- Admin can read ALL booking_meals
DROP POLICY IF EXISTS "admin_read_all_booking_meals" ON booking_meals;
CREATE POLICY "admin_read_all_booking_meals"
ON booking_meals FOR SELECT
TO authenticated
USING (public.is_current_user_admin());

-- Admin can read ALL profiles
DROP POLICY IF EXISTS "admin_read_all_profiles" ON profiles;
CREATE POLICY "admin_read_all_profiles"
ON profiles FOR SELECT
TO authenticated
USING (public.is_current_user_admin());
