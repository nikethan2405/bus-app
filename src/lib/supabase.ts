import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env.local file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Bus {
  id: string;
  name: string;
  route_from: string;
  route_to: string;
  departure_time: string;
  arrival_time: string;
  duration: string;
  price: number;
  bus_type: string;
  total_seats: number;
  amenities: string[];
  rating: number;
  reviews: number;
  operator: string;
  created_at?: string;
}

export interface Booking {
  id: string;
  pnr: string;
  bus_id: string;
  bus_name: string;
  route_from: string;
  route_to: string;
  journey_date: string;
  departure_time: string;
  arrival_time: string;
  selected_seats: number[];
  passenger_name: string;
  passenger_email: string;
  passenger_phone: string;
  passenger_age: number;
  total_price: number;
  payment_method: string;
  status: 'confirmed' | 'cancelled';
  booking_date?: string;
  created_at?: string;
}

export interface SeatAvailability {
  id: number;
  bus_id: string;
  journey_date: string;
  booked_seats: number[];
  available_seats: number;
  updated_at?: string;
}
