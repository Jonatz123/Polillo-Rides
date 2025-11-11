import { supabase, Booking } from '../lib/supabase';

export const bookingsService = {
  // Fetch all bookings
  async getBookings(): Promise<Booking[]> {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Error fetching bookings:', err);
      return [];
    }
  },

  // Fetch bookings by status
  async getBookingsByStatus(status: string): Promise<Booking[]> {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('status', status)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Error fetching bookings by status:', err);
      return [];
    }
  },

  // Fetch booking by ID
  async getBookingById(id: string): Promise<Booking | null> {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data || null;
    } catch (err) {
      console.error('Error fetching booking:', err);
      return null;
    }
  },

  // Create a new booking
  async createBooking(booking: Omit<Booking, 'id' | 'created_at'>): Promise<Booking | null> {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .insert([booking])
        .select()
        .single();
      
      if (error) throw error;
      return data || null;
    } catch (err) {
      console.error('Error creating booking:', err);
      return null;
    }
  },

  // Update booking
  async updateBooking(id: string, updates: Partial<Booking>): Promise<Booking | null> {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data || null;
    } catch (err) {
      console.error('Error updating booking:', err);
      return null;
    }
  },

  // Subscribe to real-time booking updates
  subscribeToBookings(callback: (bookings: Booking[]) => void) {
    const subscription = supabase
      .from('bookings')
      .on('*', (payload: any) => {
        // Re-fetch all bookings on any change
        bookingsService.getBookings().then(callback);
      })
      .subscribe();

    return subscription;
  },
};
