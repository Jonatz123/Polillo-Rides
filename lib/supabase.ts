import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase credentials not configured. Check .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types matching your Booking, Rider, Passenger models
export type Booking = {
  id: string;
  created_at: string;
  status: 'Pending' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled';
  fare: number;
  rider_id?: string | null;
  passenger_id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_lat?: number;
  pickup_lng?: number;
  dropoff_lat?: number;
  dropoff_lng?: number;
};

export type Rider = {
  id: string;
  name: string;
  email?: string;
  avatar_url?: string;
  phone?: string;
  status: 'Active' | 'Inactive' | 'Offline';
  rating?: number;
  vehicle_info?: string;
};

export type Passenger = {
  id: string;
  name: string;
  email?: string;
  avatar_url?: string;
  phone?: string;
};

export type Admin = {
  id: string;
  name: string;
  email?: string;
};
