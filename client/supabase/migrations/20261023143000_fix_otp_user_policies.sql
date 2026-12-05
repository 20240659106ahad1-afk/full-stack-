DROP POLICY IF EXISTS "select_own_otp" ON otp_codes;
CREATE POLICY "select_own_otp"
ON otp_codes FOR SELECT
TO authenticated
USING (email = (auth.jwt() ->> 'email'));

DROP POLICY IF EXISTS "insert_own_otp" ON otp_codes;
CREATE POLICY "insert_own_otp"
ON otp_codes FOR INSERT
TO authenticated
WITH CHECK (email = (auth.jwt() ->> 'email'));

DROP POLICY IF EXISTS "update_own_otp" ON otp_codes;
CREATE POLICY "update_own_otp"
ON otp_codes FOR UPDATE
TO authenticated
USING (email = (auth.jwt() ->> 'email'))
WITH CHECK (email = (auth.jwt() ->> 'email'));
