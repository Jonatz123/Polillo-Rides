import { supabase, Rider } from '../lib/supabase';

export const ridersService = {
  // Fetch all riders
  async getRiders(): Promise<Rider[]> {
    try {
      const { data, error } = await supabase
        .from('riders')
        .select('*')
        .order('name', { ascending: true });
      
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Error fetching riders:', err);
      return [];
    }
  },

  // Fetch active riders
  async getActiveRiders(): Promise<Rider[]> {
    try {
      const { data, error } = await supabase
        .from('riders')
        .select('*')
        .eq('status', 'Active')
        .order('name', { ascending: true });
      
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Error fetching active riders:', err);
      return [];
    }
  },

  // Fetch rider by ID
  async getRiderById(id: string): Promise<Rider | null> {
    try {
      const { data, error } = await supabase
        .from('riders')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data || null;
    } catch (err) {
      console.error('Error fetching rider:', err);
      return null;
    }
  },

  // Update rider
  async updateRider(id: string, updates: Partial<Rider>): Promise<Rider | null> {
    try {
      const { data, error } = await supabase
        .from('riders')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data || null;
    } catch (err) {
      console.error('Error updating rider:', err);
      return null;
    }
  },
};
