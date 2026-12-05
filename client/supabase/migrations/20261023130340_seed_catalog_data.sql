/*
# Seed Database with Tour Packages, Hotel Rooms, and Meal Items

Populates catalog tables from the original C++ project data.
- 6 tour packages (3 Barishal, 3 Khulna)
- 5 hotel room types
- 18 meal items (6 breakfast, 6 lunch, 6 dinner)
*/

-- Tour Packages (Barishal)
INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Barishal', 'Southern Delta Escape', ARRAY['Barishal', 'Patuakhali', 'Kuakata'], 'Sea beach lovers and sunrise-sunset watchers', 'Experience the southern delta of Bangladesh with stunning sea beaches, sunrise and sunset views in Kuakata, and the serene rivers of Patuakhali.', 8000, 30, 3, 'https://images.pexels.com/photos/39164230/pexels-photo-39164230.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Barishal', 'Floating Market Tour', ARRAY['Barishal', 'Pirojpur', 'Swarupkathi', 'Jhalokati'], 'Nature lovers and village life explorers', 'Explore the unique floating markets of Barishal, cruise through Pirojpur and Swarupkathi canals, and experience authentic village life in Jhalokati.', 6000, 25, 2, 'https://images.pexels.com/photos/16252643/pexels-photo-16252643.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Barishal', 'Durga Sagar and Bhola Trip', ARRAY['Barishal', 'Durga Sagar Dighi', 'Bhola'], 'Families and peaceful riverside travelers', 'A peaceful family trip to the historic Durga Sagar Dighi and the serene island district of Bhola, perfect for riverside relaxation.', 5000, 20, 2, 'https://images.pexels.com/photos/9487658/pexels-photo-9487658.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

-- Tour Packages (Khulna)
INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Khulna', 'Sundarbans Adventure', ARRAY['Khulna', 'Mongla', 'Karamjal', 'Hiron Point'], 'Wildlife and mangrove forest lovers', 'An unforgettable adventure through the world''s largest mangrove forest — the Sundarbans. Spot Bengal tigers, crocodiles, and diverse birdlife.', 12000, 15, 4, 'https://images.pexels.com/photos/38789847/pexels-photo-38789847.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Khulna', 'Bagerhat Heritage Tour', ARRAY['Khulna', 'Bagerhat', 'Sixty Dome Mosque', 'Khan Jahan Ali Tomb'], 'History and architecture lovers', 'Discover the UNESCO World Heritage sites of Bagerhat including the iconic Sixty Dome Mosque and the historic Khan Jahan Ali Tomb.', 4000, 40, 1, 'https://images.pexels.com/photos/33454440/pexels-photo-33454440.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

INSERT INTO tour_packages (region, title, locations, target_audience, description, price_per_person, capacity, duration_days, image_url) VALUES
('Khulna', 'Tagore Literary Trail', ARRAY['Khulna', 'Jashore', 'Kushtia', 'Shilaidaha Kuthibari'], 'Literature and culture lovers', 'Follow the footsteps of Rabindranath Tagore through Jashore and Kushtia, visiting the historic Shilaidaha Kuthibari where he wrote many of his masterpieces.', 7000, 30, 3, 'https://images.pexels.com/photos/2923463/pexels-photo-2923463.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');

-- Hotel Rooms
INSERT INTO hotel_rooms (room_type, price_per_night, description) VALUES
('Single Room', 2000, 'Comfortable room with a single bed, perfect for solo travelers.'),
('Double Room', 3500, 'Spacious room with a double bed, ideal for couples.'),
('Deluxe Room', 5000, 'Premium room with modern amenities and a scenic view.'),
('Suite', 8000, 'Luxurious suite with a separate living area and premium furnishings.'),
('Presidential Suite', 15000, 'The ultimate in luxury — a grand suite with all premium amenities and services.');

-- Breakfast Items
INSERT INTO meal_items (meal_type, name, price, description) VALUES
('breakfast', 'Paratha with Egg Curry', 120, 'Flaky paratha served with a rich egg curry.'),
('breakfast', 'Luchi and Aloo Dom', 100, 'Traditional puffed bread with spicy potato curry.'),
('breakfast', 'Bread and Butter with Omelette', 150, 'Fresh bread, butter, and a fluffy omelette.'),
('breakfast', 'Bangladeshi Breakfast Platter', 200, 'Rice, dal, vegetables, and a choice of fish or egg curry.'),
('breakfast', 'Pancakes with Honey', 180, 'Fluffy pancakes drizzled with pure honey and fresh fruit.'),
('breakfast', 'Puri and Chana Masala', 130, 'Fried bread with spicy chickpea curry.');

-- Lunch Items
INSERT INTO meal_items (meal_type, name, price, description) VALUES
('lunch', 'Steamed Rice with Fish Curry', 250, 'Traditional Bengali steamed rice with fresh fish curry.'),
('lunch', 'Khichuri', 180, 'A comforting one-pot dish of rice and lentils with vegetables.'),
('lunch', 'Chicken Biryani', 300, 'Aromatic basmati rice cooked with tender chicken and spices.'),
('lunch', 'Beef Tehari', 280, 'Flavorful rice dish with spiced beef and ghee.'),
('lunch', 'Vegetable Thali', 220, 'A complete meal with rice, dal, vegetables, salad, and papad.'),
('lunch', 'Mutton Rezala', 350, 'Creamy white mutton curry with aromatic spices.');

-- Dinner Items
INSERT INTO meal_items (meal_type, name, price, description) VALUES
('dinner', 'Rice with Ilish Fish', 400, 'The king of fish — hilsa served with steamed rice.'),
('dinner', 'Kacchi Biryani', 350, 'Slow-cooked mutton biryani with saffron and fragrant rice.'),
('dinner', 'Grilled Chicken with Rice', 280, 'Juicy grilled chicken with basmati rice and salad.'),
('dinner', 'Prawn Malai Curry with Rice', 380, 'Prawns in a creamy coconut curry served with rice.'),
('dinner', 'Vegetable Pulao with Raita', 230, 'Fragrant rice with mixed vegetables and refreshing yogurt.'),
('dinner', 'Beef Bhuna with Roti', 300, 'Spiced dry beef curry served with fresh roti.');
