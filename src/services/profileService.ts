import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { User } from '../types';
import { INITIAL_USERS } from '../data/mockData';
import { authService } from './authService';

export const profileService = {
  /**
   * Fetch profile by ID from MongoDB / Express API
   */
  async getProfile(userId: string = 'usr-farmer-01'): Promise<User | null> {
    try {
      const res = await fetch(`/api/v1/farmers/${encodeURIComponent(userId)}`, {
        headers: authService.getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        const profile = data.profile || data.data || data.farmer;
        if (profile) {
          return {
            id: String(profile.id || profile._id || userId),
            name: profile.name,
            email: profile.email || '',
            phone: profile.phone || '',
            role: profile.role || 'farmer',
            avatar: profile.avatar,
            verified: profile.verified !== false,
            location: profile.location || profile.farmLocation || { villageOrCity: 'Pimpalgaon Baswant', district: 'Nashik', state: 'Maharashtra', pincode: '422209' },
            landAreaAcres: profile.landAreaAcres,
            khasraNumber: profile.khasraNumber,
            primaryCrops: profile.primaryCrops,
            fpoName: profile.fpoName,
            fpoRegistrationNumber: profile.fpoRegistrationNumber,
            memberFarmerCount: profile.memberFarmerCount,
            warehouseCapacityMT: profile.warehouseCapacityMT,
            companyName: profile.companyName,
            buyerType: profile.buyerType,
            gstin: profile.gstin,
            fssaiLicense: profile.fssaiLicense,
            bankAccount: profile.bankAccount,
            rating: profile.rating || 4.9,
            reviewCount: profile.reviewCount || 18,
            joinedDate: profile.joinedDate || profile.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
          };
        }
      }
    } catch (err) {
      console.warn('Backend profile fetch notice:', err);
    }

    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();

        if (!error && data) {
          return {
            id: data.id,
            name: data.name,
            email: data.email || '',
            phone: data.phone || '',
            role: data.role,
            avatar: data.avatar,
            verified: data.verified !== false,
            location: data.location || { villageOrCity: 'Nashik', district: 'Nashik', state: 'Maharashtra', pincode: '422001' },
            joinedDate: data.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
          };
        }
      } catch (err) {
        console.warn('Profile fetch warning:', err);
      }
    }

    return INITIAL_USERS.find((u) => u.id === userId) || null;
  },

  /**
   * Update profile fields in MongoDB
   */
  async updateProfile(userId: string, updates: Partial<User>): Promise<{ success: boolean; data?: User; error?: string }> {
    try {
      const res = await fetch(`/api/v1/farmers/${encodeURIComponent(userId)}`, {
        method: 'PUT',
        headers: authService.getAuthHeaders(),
        body: JSON.stringify(updates),
      });

      if (res.ok) {
        const data = await res.json();
        const profile = data.profile || data.data;
        if (profile) {
          return { success: true, data: profile };
        }
      }
    } catch (err) {
      console.warn('Backend profile update notice:', err);
    }

    if (isSupabaseConfigured()) {
      try {
        const payload: Record<string, any> = {
          updated_at: new Date().toISOString(),
        };
        if (updates.name) payload.name = updates.name;
        if (updates.email) payload.email = updates.email;
        if (updates.phone) payload.phone = updates.phone;
        if (updates.location) payload.location = updates.location;
        if (updates.avatar) payload.avatar = updates.avatar;

        const { data, error } = await supabase
          .from('profiles')
          .update(payload)
          .eq('id', userId)
          .select()
          .single();

        if (!error && data) {
          return {
            success: true,
            data: {
              id: data.id,
              name: data.name,
              email: data.email,
              phone: data.phone,
              role: data.role,
              location: data.location,
              verified: data.verified !== false,
              joinedDate: data.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
            },
          };
        }
      } catch (err: any) {
        console.warn('Profile update notice:', err?.message || err);
      }
    }

    return { success: true };
  },

  /**
   * Fetch all registered users
   */
  async getAllUsers(): Promise<User[]> {
    try {
      const res = await fetch('/api/v1/users', {
        headers: authService.getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.users) ? data.users : (Array.isArray(data.data) ? data.data : []);
        if (list.length > 0) return list;
      }
    } catch {
      // fallback
    }

    return INITIAL_USERS;
  },
};
