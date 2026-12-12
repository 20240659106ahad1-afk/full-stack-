export type Role = 'customer' | 'moderator' | 'admin'
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks'
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'

export interface Profile {
  id: number
  username: string
  role: Role
}

/** The full signed-in user record, as returned by /auth/profile. */
export interface UserProfile {
  username: string
  email: string | null
  mobile: string
  age: number | null
  gender: string
}

export interface AdminUser {
  id: number
  username: string
  email: string | null
  mobile: string
  role: Role
}

export interface TourPackage {
  id: number
  division_id: number
  region: string
  name: string
  title: string
  locations: string[]
  target_audience: string
  price_per_person: number
  duration_days: number
  image_url: string
}

export interface HotelRoom {
  id: number
  room_type: string
  price_per_night: number
  capacity: number
  bed_count: number
}

export interface MealItem {
  id: number
  meal_type: MealType
  name: string
  price: number
  image_url: string
}

export interface Transport {
  id: number
  name: string
  type: string
  route: string
  capacity: number
  cost_per_person: number
}

export interface Division {
  id: number
  name: string
}

export interface District {
  id: number
  division_id: number
  name: string
}

export interface RouteDistance {
  id: number
  start_district_id: number
  package_id: number
  distance_km: number
}

/** One menu item offered by a restaurant that sits on a package stop. */
export interface RestaurantMenuItem {
  id: number
  restaurant_id: number
  meal_type: MealType
  name: string
  price: number
  image_url: string
}

export interface Restaurant {
  id: number
  package_stop_id: number
  name: string
  description: string
  menu: RestaurantMenuItem[]
}

export interface PackageStop {
  id: number
  stop_order: number
  stop_name: string
  restaurants: Restaurant[]
}

export interface FoodOrder {
  day: number
  person_number: number
  restaurant_id: number
  menu_item_id: number
  meal_type: MealType
  quantity: number
  name: string
  price: number
  restaurant_name: string
  stop_name: string
}

export type FoodOrderDraft = Pick<FoodOrder,
  'day' | 'person_number' | 'restaurant_id' | 'menu_item_id' | 'meal_type' | 'quantity'
>

export interface BookingDraft {
  persons: number
  date: string
  departureTime: string
  startDistrictId: string
  transportId: string
  roomId: string
  nights: number
  foodOrders: FoodOrderDraft[]
  useRestaurantMenus: boolean
  seatNumbers: number[]
}

export interface RestaurantMenuRouteState {
  returnTo: string
  draft: BookingDraft
  maxSelectableDay?: number
}

export interface FoodPreferences {
  breakfast?: string
  lunch?: string
  dinner?: string
  snacks?: string
}

export interface Booking {
  id: number
  user_id: number
  package_id: number
  start_district_id: number
  destination_division_id: number
  transport_id: number
  room_id: number
  customer_code: string | null
  transport_persons: number
  travel_date: string
  departure_time: string | null
  room_type: string | null
  nights: number
  transport_cost: number
  hotel_cost: number
  meal_cost: number
  total: number
  discount: number
  final_total: number
  advance: number
  remaining: number
  method: string | null
  transaction_id: string | null
  refund_amount: number
  refund_preview: number
  status: BookingStatus
  created_at: string
  package: string
  division: string
  start_district: string
  meals: string[]
  seat_numbers: number[]
  food_orders: FoodOrder[]
}

export interface AdminBooking extends Booking {
  username: string
  email: string | null
  mobile: string
}

export interface Feedback {
  id: number
  rating: number
  comment: string
  created_at: string
  username: string
  customer_code: string | null
}

export interface Catalog {
  divisions: Division[]
  districts: District[]
  routeDistances: RouteDistance[]
  packages: TourPackage[]
  transports: Transport[]
  rooms: HotelRoom[]
  meals: MealItem[]
  snacks: MealItem[]
}

export interface Availability {
  id: number
  capacity: number
  left: number
  booked_seats: number[]
}

export interface Quote {
  distanceKm: number
  finalStop: string
  fareBasePerPerson: number
  oneWayFarePerPerson: number
  acSurchargePerSeat: number
  transport: number
  hotel: number
  meal: number
  total: number
  discount: number
  final_total: number
  seats_left: number
  mealBreakdown?: Record<string, number>
  mealPersonCounts?: Record<string, number>
  mealDays?: number
  selectedMeals?: unknown[]
}

export interface Policies {
  discount: { minimum_total: number; rate: number }
  payment: { advance_rate: number; demo_only: boolean }
  cancellation: { days_before_travel: number; refund_rate_of_advance: number }[]
}
