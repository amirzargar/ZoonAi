
import { supabase } from './supabase';
import { Salon, UserProfile, BridalTask } from '../types';

export interface ServiceItem {
  id: string;
  name: string;
  price: string;
  duration: string;
  vendor_id: string;
}

export const api = {
  // --- HEALTH CHECK ---
  checkConnection: async (): Promise<boolean> => {
    try {
      const { error } = await supabase.from('profiles').select('id').limit(1);
      return !error;
    } catch {
      return false;
    }
  },

  // --- SALONS (Discovery) ---
  getSalons: async (): Promise<Salon[]> => {
    const { data, error } = await supabase
      .from('salons')
      .select('*')
      .order('rating', { ascending: false });
    
    if (error) {
      console.warn("Supabase Salon Fetch Error:", error.message);
      return [];
    }
    
    return data.map(item => ({
      id: item.id,
      name: item.name,
      location: item.location,
      rating: item.rating,
      specialty: item.specialty,
      verified: item.verified,
      image: item.image_url,
      priceRange: item.price_range as '₹' | '₹₹' | '₹₹₹'
    }));
  },

  // --- SERVICES (Price Lists) ---
  getServices: async (vendorId: string): Promise<ServiceItem[]> => {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('vendor_id', vendorId)
      .order('created_at', { ascending: false });
    if (error) return [];
    return data || [];
  },

  addService: async (service: Omit<ServiceItem, 'id'>) => {
    const { data, error } = await supabase
      .from('services')
      .insert([service])
      .select();
    if (error) throw error;
    return data[0];
  },

  deleteService: async (serviceId: string) => {
    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', serviceId);
    if (error) throw error;
  },

  // --- LEADS (Inquiries) ---
  getLeads: async (userId: string, isVendor: boolean) => {
    const query = supabase.from('leads').select('*');
    if (isVendor) {
      query.eq('vendor_id', userId);
    } else {
      query.eq('bride_id', userId);
    }
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) return [];
    return data || [];
  },

  createLead: async (leadData: { 
    bride_id: string, 
    vendor_id: string, 
    bride_name: string, 
    service_name: string, 
    message: string 
  }) => {
    const { data, error } = await supabase.from('leads').insert([leadData]).select();
    if (error) throw error;
    return data[0];
  },

  updateLeadStatus: async (leadId: string, status: 'New' | 'Ongoing' | 'Completed') => {
    const { error } = await supabase
      .from('leads')
      .update({ status })
      .eq('id', leadId);
    if (error) throw error;
  },

  // --- PLANNER TASKS ---
  getTasks: async (userId: string): Promise<BridalTask[]> => {
    const { data, error } = await supabase
      .from('bridal_tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    
    if (error) return [];
    return (data || []).map(t => ({
      id: t.id,
      task: t.task,
      category: t.category,
      completed: t.completed
    }));
  },

  createTask: async (userId: string, task: string, category: string): Promise<BridalTask> => {
    const { data, error } = await supabase
      .from('bridal_tasks')
      .insert([{ user_id: userId, task, category, completed: false }])
      .select();
    if (error) throw error;
    const t = data[0];
    return { id: t.id, task: t.task, category: t.category, completed: t.completed };
  },

  updateTask: async (taskId: string, completed: boolean) => {
    const { error } = await supabase
      .from('bridal_tasks')
      .update({ completed })
      .eq('id', taskId);
    if (error) throw error;
  },

  // --- PROFILES (Auth Sync) ---
  getProfileByEmail: async (email: string): Promise<UserProfile | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email.toLowerCase())
      .single();
    
    if (error || !data) return null;
    
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      type: data.type,
      preferences: data.preferences,
      avatar: data.avatar_url,
      activity: data.activity || { savedSalons: [], searchHistory: [], recentChoices: {} }
    };
  },

  upsertProfile: async (profile: Partial<UserProfile> & { id: string }) => {
    const payload = {
      id: profile.id,
      name: profile.name || 'Anonymous',
      email: (profile.email || '').toLowerCase(),
      type: profile.type || 'Bride',
      preferences: profile.preferences || '',
      avatar_url: profile.avatar || '',
      activity: profile.activity || {}
    };

    const { data, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select();
    
    if (error) {
      console.error("Critical Sync Error:", error);
      throw error;
    }
    return data?.[0];
  }
};
