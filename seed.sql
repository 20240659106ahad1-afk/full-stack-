PRAGMA foreign_keys = ON;
BEGIN;

-- Divisions and districts
INSERT OR IGNORE INTO divisions(name) VALUES ('Barishal');
INSERT OR IGNORE INTO divisions(name) VALUES ('Chattogram');
INSERT OR IGNORE INTO divisions(name) VALUES ('Dhaka');
INSERT OR IGNORE INTO divisions(name) VALUES ('Khulna');
INSERT OR IGNORE INTO divisions(name) VALUES ('Mymensingh');
INSERT OR IGNORE INTO divisions(name) VALUES ('Rajshahi');
INSERT OR IGNORE INTO divisions(name) VALUES ('Rangpur');
INSERT OR IGNORE INTO divisions(name) VALUES ('Sylhet');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Barishal'),'Barguna');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Barishal'),'Barishal');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Barishal'),'Bhola');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Barishal'),'Jhalokati');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Barishal'),'Patuakhali');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Barishal'),'Pirojpur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Bandarban');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Brahmanbaria');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Chandpur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Chattogram');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Cox''s Bazar');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Cumilla');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Feni');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Khagrachhari');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Lakshmipur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Noakhali');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Rangamati');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Dhaka');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Faridpur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Gazipur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Gopalganj');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Kishoreganj');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Madaripur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Manikganj');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Munshiganj');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Narayanganj');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Narsingdi');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Rajbari');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Shariatpur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Tangail');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Bagerhat');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Chuadanga');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Jashore');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Jhenaidah');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Khulna');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Kushtia');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Magura');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Meherpur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Narail');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Satkhira');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Mymensingh'),'Jamalpur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Mymensingh'),'Mymensingh');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Mymensingh'),'Netrokona');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Mymensingh'),'Sherpur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Bogura');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Chapainawabganj');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Joypurhat');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Naogaon');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Natore');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Pabna');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Rajshahi');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Sirajganj');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Dinajpur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Gaibandha');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Kurigram');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Lalmonirhat');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Nilphamari');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Panchagarh');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Rangpur');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Thakurgaon');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Sylhet'),'Habiganj');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Sylhet'),'Moulvibazar');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Sylhet'),'Sunamganj');
INSERT OR IGNORE INTO districts(division_id,name) VALUES ((SELECT id FROM divisions WHERE name='Sylhet'),'Sylhet');

-- Travel packages and stops
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Barishal'),'Southern Delta Escape','Sea beach lovers and sunrise-sunset watchers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Southern Delta Escape'),1,'Barishal');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Southern Delta Escape'),2,'Patuakhali');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Southern Delta Escape'),3,'Kuakata');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Barishal'),'Floating Market Tour','Nature lovers and village life explorers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Floating Market Tour'),1,'Barishal');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Floating Market Tour'),2,'Pirojpur');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Floating Market Tour'),3,'Swarupkathi');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Floating Market Tour'),4,'Jhalokati');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Barishal'),'Durga Sagar and Bhola Trip','Families and peaceful riverside travelers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Durga Sagar and Bhola Trip'),1,'Barishal');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Durga Sagar and Bhola Trip'),2,'Durga Sagar Dighi');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Durga Sagar and Bhola Trip'),3,'Bhola');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Sea and Beach Getaway','Beach lovers and families');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sea and Beach Getaway'),1,'Chattogram');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sea and Beach Getaway'),2,'Cox''s Bazar');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sea and Beach Getaway'),3,'Himchari');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sea and Beach Getaway'),4,'Inani Beach');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Hill Tracts Explorer','Adventure seekers and hill lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Hill Tracts Explorer'),1,'Chattogram');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Hill Tracts Explorer'),2,'Rangamati');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Hill Tracts Explorer'),3,'Kaptai Lake');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Hill Tracts Explorer'),4,'Bandarban');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Hill Tracts Explorer'),5,'Nilgiri');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Chattogram'),'Island Escape','Coral island and clear water lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Island Escape'),1,'Cox''s Bazar');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Island Escape'),2,'Teknaf');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Island Escape'),3,'Saint Martin''s Island');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Old Dhaka Heritage Walk','History and street food lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Old Dhaka Heritage Walk'),1,'Lalbagh Fort');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Old Dhaka Heritage Walk'),2,'Armenian Church');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Old Dhaka Heritage Walk'),3,'Ahsan Manzil');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Old Dhaka Heritage Walk'),4,'Sadarghat');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Sonargaon Day Trip','History and architecture lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sonargaon Day Trip'),1,'Dhaka');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sonargaon Day Trip'),2,'Narayanganj');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sonargaon Day Trip'),3,'Sonargaon');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sonargaon Day Trip'),4,'Panam Nagar');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Dhaka'),'Modern Dhaka City Tour','Families and photography lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Modern Dhaka City Tour'),1,'National Parliament House');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Modern Dhaka City Tour'),2,'Ramna Park');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Modern Dhaka City Tour'),3,'National Museum');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Modern Dhaka City Tour'),4,'Hatirjheel');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Sundarbans Adventure','Wildlife and mangrove forest lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sundarbans Adventure'),1,'Khulna');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sundarbans Adventure'),2,'Mongla');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sundarbans Adventure'),3,'Karamjal');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sundarbans Adventure'),4,'Hiron Point');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Bagerhat Heritage Tour','History and architecture lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Bagerhat Heritage Tour'),1,'Khulna');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Bagerhat Heritage Tour'),2,'Bagerhat');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Bagerhat Heritage Tour'),3,'Sixty Dome Mosque');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Bagerhat Heritage Tour'),4,'Khan Jahan Ali Tomb');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Khulna'),'Tagore Literary Trail','Literature and culture lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tagore Literary Trail'),1,'Khulna');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tagore Literary Trail'),2,'Jashore');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tagore Literary Trail'),3,'Kushtia');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tagore Literary Trail'),4,'Shilaidaha Kuthibari');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Mymensingh'),'Garo Hills Border Trip','Culture and nature lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Garo Hills Border Trip'),1,'Mymensingh');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Garo Hills Border Trip'),2,'Netrokona');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Garo Hills Border Trip'),3,'Durgapur');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Garo Hills Border Trip'),4,'Birishiri');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Mymensingh'),'Heritage and Art Tour','History and art lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Heritage and Art Tour'),1,'Mymensingh');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Heritage and Art Tour'),2,'Shashi Lodge');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Heritage and Art Tour'),3,'Zainul Abedin Museum');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Heritage and Art Tour'),4,'Muktagacha Zamindar Bari');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Mymensingh'),'River and Village Tour','Quiet countryside and river lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='River and Village Tour'),1,'Mymensingh');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='River and Village Tour'),2,'Brahmaputra Riverside');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='River and Village Tour'),3,'Jamalpur');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='River and Village Tour'),4,'Sherpur');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Varendra Heritage Trail','History and royal architecture lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Varendra Heritage Trail'),1,'Rajshahi');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Varendra Heritage Trail'),2,'Puthia');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Varendra Heritage Trail'),3,'Natore');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Varendra Heritage Trail'),4,'Uttara Ganabhaban');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Paharpur and Mahasthangarh Tour','Archaeology and history lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Paharpur and Mahasthangarh Tour'),1,'Rajshahi');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Paharpur and Mahasthangarh Tour'),2,'Naogaon');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Paharpur and Mahasthangarh Tour'),3,'Paharpur Buddhist Vihara');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Paharpur and Mahasthangarh Tour'),4,'Bogura');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Paharpur and Mahasthangarh Tour'),5,'Mahasthangarh');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Rajshahi'),'Padma Riverside Tour','Families and culture lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Padma Riverside Tour'),1,'Rajshahi');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Padma Riverside Tour'),2,'Padma Garden');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Padma Riverside Tour'),3,'Bagha Mosque');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Padma Riverside Tour'),4,'Varendra Museum');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Rangpur Heritage Tour','Families and history lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Rangpur Heritage Tour'),1,'Rangpur');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Rangpur Heritage Tour'),2,'Tajhat Palace');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Rangpur Heritage Tour'),3,'Carmichael College');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Rangpur Heritage Tour'),4,'Vinnya Jagat');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Dinajpur Temple Trail','Temple architecture and history lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Dinajpur Temple Trail'),1,'Dinajpur');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Dinajpur Temple Trail'),2,'Kantajew Temple');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Dinajpur Temple Trail'),3,'Ramsagar');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Dinajpur Temple Trail'),4,'Nayabad Mosque');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Rangpur'),'Tea Garden and Border Trip','Tea garden and northern border lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tea Garden and Border Trip'),1,'Rangpur');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tea Garden and Border Trip'),2,'Thakurgaon');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tea Garden and Border Trip'),3,'Panchagarh');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tea Garden and Border Trip'),4,'Banglabandha');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tea Garden and Border Trip'),5,'Tetulia');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Sylhet'),'Sylhet Highlights','Nature and photography lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sylhet Highlights'),1,'Sylhet');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sylhet Highlights'),2,'Ratargul Swamp Forest');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sylhet Highlights'),3,'Jaflong');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Sylhet Highlights'),4,'Bichanakandi');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Sylhet'),'Tea Garden Tour','Tea garden and forest walk lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tea Garden Tour'),1,'Sylhet');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tea Garden Tour'),2,'Malnicherra');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tea Garden Tour'),3,'Lakkatura');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tea Garden Tour'),4,'Srimangal');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Tea Garden Tour'),5,'Lawachara');
INSERT OR IGNORE INTO packages(division_id,name,best_for) VALUES ((SELECT id FROM divisions WHERE name='Sylhet'),'Haor Adventure','Boat ride and wetland lovers');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Haor Adventure'),1,'Sylhet');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Haor Adventure'),2,'Sunamganj');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Haor Adventure'),3,'Tanguar Haor');
INSERT OR IGNORE INTO package_stops(package_id,stop_order,stop_name) VALUES ((SELECT id FROM packages WHERE name='Haor Adventure'),4,'Niladri Lake');

-- Transports
DELETE FROM transports;
INSERT INTO transports(name,type,route,capacity,cost_per_person) VALUES ('Bus','AC','Intercity',40,800);
INSERT INTO transports(name,type,route,capacity,cost_per_person) VALUES ('Bus','Non-AC','Intercity',40,500);
INSERT INTO transports(name,type,route,capacity,cost_per_person) VALUES ('Microbus','AC','Intercity',10,1200);
INSERT INTO transports(name,type,route,capacity,cost_per_person) VALUES ('Car','AC','Private',4,2000);
INSERT INTO transports(name,type,route,capacity,cost_per_person) VALUES ('Train','AC','Intercity',100,900);
INSERT INTO transports(name,type,route,capacity,cost_per_person) VALUES ('Train','Non-AC','Intercity',100,450);
INSERT INTO transports(name,type,route,capacity,cost_per_person) VALUES ('Launch','AC','Riverway',50,700);
INSERT INTO transports(name,type,route,capacity,cost_per_person) VALUES ('Launch','Non-AC','Riverway',50,400);
INSERT INTO transports(name,type,route,capacity,cost_per_person) VALUES ('Flight','AC','Domestic',70,6500);

-- Hotel rooms
INSERT OR IGNORE INTO hotel_rooms(room_type,price_per_night,capacity,bed_count) VALUES ('Single Room',600,1,1);
INSERT OR IGNORE INTO hotel_rooms(room_type,price_per_night,capacity,bed_count) VALUES ('Double Room',1300,2,1);
INSERT OR IGNORE INTO hotel_rooms(room_type,price_per_night,capacity,bed_count) VALUES ('Deluxe Room',2200,3,2);
INSERT OR IGNORE INTO hotel_rooms(room_type,price_per_night,capacity,bed_count) VALUES ('Suite',3000,4,2);
INSERT OR IGNORE INTO hotel_rooms(room_type,price_per_night,capacity,bed_count) VALUES ('Presidential Suite',3800,5,3);

-- Meals
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('breakfast','Paratha with Egg',30,'/images/pexels-paratha.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('breakfast','Luchi with Aloo Bhaji',50,'/images/pexels-halwa-puri.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('breakfast','Khichuri with Egg',70,'/images/pexels-khichuri.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('breakfast','Bhuna Khichuri with Beef',180,'/images/pexels-beef-khichuri.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('breakfast','Naan with Chicken Curry',150,'/images/pexels-naan-curry.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('breakfast','Toast Omelette with Tea',60,'/images/pexels-omelette-toast.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('lunch','Rice with Chicken Curry',220,'/images/pexels-chicken-curry-rice.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('lunch','Rice with Beef Bhuna',280,'/images/pexels-beef-bhuna.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('lunch','Rice with Hilsa Fish',350,'/images/pexels-hilsa-rice.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('lunch','Kacchi Biryani',300,'/images/pexels-kacchi-biryani.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('lunch','Polao with Roast',270,'/images/pexels-polao-roast.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('lunch','Vegetable Platter with Dal',130,'/images/pexels-vegetable-dal.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('dinner','Rice with Chicken Curry',220,'/images/pexels-chicken-curry-rice.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('dinner','Beef Tehari',280,'/images/pexels-beef-khichuri.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('dinner','Mutton Rezala with Naan',380,'/images/pexels-mutton-rezala.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('dinner','Grilled Fish with Rice',340,'/images/pexels-grilled-fish.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('dinner','Fried Rice with Chicken',260,'/images/pexels-fried-rice.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('dinner','Khichuri with Beef',250,'/images/pexels-beef-khichuri.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('breakfast','Halwa Puri',90,'/images/pexels-halwa-puri.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('breakfast','Egg and Cheese Sandwich',120,'/images/pexels-egg-cheese-sandwich.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('lunch','Morog Polao',280,'/images/pexels-morog-polao.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('lunch','Beef Kala Bhuna with Rice',320,'/images/pexels-kala-bhuna-rice.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('dinner','Chicken Roast with Polao',300,'/images/pexels-chicken-roast-polao.jpg');
INSERT OR IGNORE INTO meal_items(meal_type,name,price,image_url) VALUES ('dinner','Prawn Curry with Rice',360,'/images/pexels-prawn-curry.jpg');

-- Snacks
INSERT OR IGNORE INTO snack_items(name,price,image_url) VALUES ('Pizza',180,'/images/pexels-pizza.jpg');
INSERT OR IGNORE INTO snack_items(name,price,image_url) VALUES ('Singara',25,'/images/pexels-singara.jpg');
INSERT OR IGNORE INTO snack_items(name,price,image_url) VALUES ('Vegetable Chop',35,'/images/pexels-vegetable-pakora.jpg');
INSERT OR IGNORE INTO snack_items(name,price,image_url) VALUES ('Chicken Roll',80,'/images/pexels-chicken-roll.jpg');
INSERT OR IGNORE INTO snack_items(name,price,image_url) VALUES ('Fuchka',60,'/images/pexels-fuchka.jpg');
INSERT OR IGNORE INTO snack_items(name,price,image_url) VALUES ('Chotpoti',70,'/images/pexels-chotpoti.jpg');
INSERT OR IGNORE INTO snack_items(name,price,image_url) VALUES ('Jilapi',40,'/images/pexels-jilapi.jpg');
INSERT OR IGNORE INTO snack_items(name,price,image_url) VALUES ('Vegetable Pakora',50,'/images/pexels-vegetable-pakora.jpg');
INSERT OR IGNORE INTO snack_items(name,price,image_url) VALUES ('Grilled Chicken Sandwich',140,'/images/pexels-grilled-chicken-sandwich.jpg');
INSERT OR IGNORE INTO snack_items(name,price,image_url) VALUES ('Lemon Tea',30,'/images/pexels-lemon-tea.jpg');

UPDATE packages SET
 price_per_person = CASE name
   WHEN 'Southern Delta Escape' THEN 5500
   WHEN 'Floating Market Tour' THEN 4000
   WHEN 'Durga Sagar and Bhola Trip' THEN 3500
   WHEN 'Sundarbans Adventure' THEN 7000
   WHEN 'Bagerhat Heritage Tour' THEN 2500
   WHEN 'Tagore Literary Trail' THEN 4500
   ELSE price_per_person
 END,
 image_url = CASE name
   WHEN 'Southern Delta Escape' THEN 'https://images.pexels.com/photos/39164230/pexels-photo-39164230.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
   WHEN 'Floating Market Tour' THEN 'https://images.pexels.com/photos/16252643/pexels-photo-16252643.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
   WHEN 'Durga Sagar and Bhola Trip' THEN 'https://images.pexels.com/photos/9487658/pexels-photo-9487658.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
   WHEN 'Sundarbans Adventure' THEN 'https://images.pexels.com/photos/38789847/pexels-photo-38789847.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
   WHEN 'Bagerhat Heritage Tour' THEN 'https://images.pexels.com/photos/33454440/pexels-photo-33454440.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
   WHEN 'Tagore Literary Trail' THEN 'https://images.pexels.com/photos/2923463/pexels-photo-2923463.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
   ELSE image_url
 END;
COMMIT;
