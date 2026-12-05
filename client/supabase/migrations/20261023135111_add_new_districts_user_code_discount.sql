/*
# Add New Tour Packages (6 Districts), user_code Column, and Discount Logic

1. New Tour Packages — 6 new packages across Sylhet, Chittagong, Dhaka, Rajshahi, Rangpur, Mymensingh
   - Sylhet Tea Garden & Waterfall Tour (Sylhet, 3500 BDT, 3 days)
   - Chittagong Hill Tracts Adventure (Chittagong, 4500 BDT, 3 days)
   - Dhaka Heritage & City Tour (Dhaka, 2500 BDT, 2 days)
   - Rajshahi Mango Orchard & River Tour (Rajshahi, 3000 BDT, 2 days)
   - Rangpur Tajhat Palace & Countryside (Rangpur, 2800 BDT, 2 days)
   - Mymensingh Brahmaputra River Trip (Mymensingh, 3200 BDT, 2 days)

2. Reduced prices on existing 6 Barishal + Khulna packages

3. New column on bookings table:
   - `user_code` (text) — unique booking code the user receives after successful booking
   - RLS policies already cover this column since it's part of bookings table

4. Existing price changes:
   - Southern Delta Escape: 8000 → 5500
   - Floating Market Tour: 6000 → 4000
   - Durga Sagar and Bhola Trip: 5000 → 3500
   - Sundarbans Adventure: 12000 → 7000
   - Bagerhat Heritage Tour: 4000 → 2500
   - Tagore Literary Trail: 7000 → 4500
*/

-- Update existing package prices
UPDATE tour_packages SET price_per_person = 5500 WHERE title = 'Southern Delta Escape';
UPDATE tour_packages SET price_per_person = 4000 WHERE title = 'Floating Market Tour';
UPDATE tour_packages SET price_per_person = 3500 WHERE title = 'Durga Sagar and Bhola Trip';
UPDATE tour_packages SET price_per_person = 7000 WHERE title = 'Sundarbans Adventure';
UPDATE tour_packages SET price_per_person = 2500 WHERE title = 'Bagerhat Heritage Tour';
UPDATE tour_packages SET price_per_person = 4500 WHERE title = 'Tagore Literary Trail';

-- Add user_code column to bookings
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS user_code text;

-- Insert 6 new tour packages
INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Sylhet', 'Sylhet Tea Garden & Waterfall Tour', ARRAY['Sylhet', 'Jaflong', 'Srimangal', 'Madhabpur Lake'], 'Nature lovers and tea garden explorers', 'Explore the lush tea gardens of Srimangal, the crystal-clear waterfalls of Jaflong, and the serene Madhabpur Lake surrounded by green hills.', 3500, 30, 3, 'https://images.pexels.com/photos/35371178/pexels-photo-35371178.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Chittagong', 'Chittagong Hill Tracts Adventure', ARRAY['Chittagong', 'Rangamati', 'Bandarban', 'Khagrachari'], 'Adventure seekers and mountain lovers', 'Journey through the breathtaking hill tracts of Chittagong — Rangamati lakes, Bandarban peaks, and Khagrachari tribal villages.', 4500, 20, 3, 'https://images.pexels.com/photos/37187163/pexels-photo-37187163.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Dhaka', 'Dhaka Heritage & City Tour', ARRAY['Dhaka', 'Lalbagh Fort', 'Ahsan Manzil', 'Star Mosque'], 'History buffs and city explorers', 'Discover the rich heritage of Dhaka — from the historic Lalbagh Fort and Ahsan Manzil to the stunning Star Mosque and vibrant old city streets.', 2500, 50, 2, 'https://images.pexels.com/photos/11576092/pexels-photo-11576092.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Rajshahi', 'Rajshahi Mango Orchard & River Tour', ARRAY['Rajshahi', 'Paharpur', 'Padma River', 'Chapai Nawabganj'], 'Families and nature lovers', 'Visit the famous mango orchards of Rajshahi, the ancient Paharpur Buddhist Monastery, and enjoy a peaceful boat ride on the Padma River.', 3000, 35, 2, 'https://images.pexels.com/photos/39733852/pexels-photo-39733852.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Rangpur', 'Rangpur Tajhat Palace & Countryside', ARRAY['Rangpur', 'Tajhat Palace', 'Begum Rokeya Memorial', 'Dinajpur'], 'Culture and history enthusiasts', 'Explore the magnificent Tajhat Palace in Rangpur, the Begum Rokeya Memorial, and the historic Kantajee Temple in nearby Dinajpur.', 2800, 30, 2, 'https://images.pexels.com/photos/30280671/pexels-photo-30280671.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Mymensingh', 'Mymensingh Brahmaputra River Trip', ARRAY['Mymensingh', 'Brahmaputra River', 'Netrokona', 'Jamalpur'], 'Riverside travelers and peace seekers', 'A tranquil river journey along the Brahmaputra in Mymensingh, exploring the rural charm of Netrokona and Jamalpur.', 3200, 25, 2, 'https://images.pexels.com/photos/35806690/pexels-photo-35806690.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');
