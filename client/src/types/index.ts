export interface Profile {
  id: string
  username: string
  full_name: string | null
  mobile: string | null
  is_admin: boolean
  created_at: string
}

export interface TourPackage {
  id: string
  region: string
  title: string
  locations: string[]
  target_audience: string
  description: string | null
  price_per_person: number
  capacity: number
  duration_days: number
  image_url: string | null
  created_at: string
}

export interface HotelRoom {
  id: string
  room_type: string
  price_per_night: number
  description: string | null
}

export interface MealItem {
  id: string
  meal_type: 'breakfast' | 'lunch' | 'dinner'
  name: string
  price: number
  description: string | null
}

export interface Booking {
  id: string
  user_id: string
  package_id: string
  booking_reference: string
  num_travelers: number
  travel_date: string
  hotel_room_id: string | null
  num_nights: number
  total_price: number
  discount_amount: number
  advance_paid: number
  remaining_due: number
  payment_method: string
  transaction_id: string
  user_code: string | null
  otp_verified: boolean
  status: string
  created_at: string
}

export interface BookingMeal {
  id: string
  booking_id: string
  day_number: number
  meal_type: string
  meal_item_id: string
  meal_item_name: string
  price: number
}

export interface BookingWithDetails extends Booking {
  package_title: string
  region: string
  hotel_room_type: string | null
  user_username: string
  user_mobile: string | null
  meals: BookingMeal[]
}
