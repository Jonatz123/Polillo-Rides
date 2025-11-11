import { supabase, Passenger } from '../lib/supabase';

export const passengersService = {
  // Fetch all passengers
  async getPassengers(): Promise<Passenger[]> {
    try {
      const { data, error } = await supabase
        .from('passengers')
        .select('*')
        .order('name', { ascending: true });
      
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Error fetching passengers:', err);
      return [];
    }
  },

  // Fetch passenger by ID
  async getPassengerById(id: string): Promise<Passenger | null> {
    try {
      const { data, error } = await supabase
        .from('passengers')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data || null;
    } catch (err) {
      console.error('Error fetching passenger:', err);
      return null;
    }
  },

  // Update passenger
  async updatePassenger(id: string, updates: Partial<Passenger>): Promise<Passenger | null> {
    try {
      const { data, error } = await supabase
        .from('passengers')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data || null;
    } catch (err) {
      console.error('Error updating passenger:', err);
      return null;
    }
  },
};
