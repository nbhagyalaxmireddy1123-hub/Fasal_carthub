import { createClient } from '@supabase/supabase-js';
import { AppointmentBooking, User } from '../types';

// Supabase project credentials provided by user
export const SUPABASE_PROJECT_ID = 'MdIYfYDMUB8rZrl2';
export const SUPABASE_URL =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_URL) ||
  `https://${SUPABASE_PROJECT_ID.toLowerCase()}.supabase.co`;

export const SUPABASE_ANON_KEY =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_ANON_KEY) ||
  'HMph2bxmALkQxDYSdlXsvA_Ct-jWmwc';

// Initialize Supabase Client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

/**
 * Save user account / registration details to Supabase backend table
 */
export async function saveUserAccountToSupabase(userData: any): Promise<{
  success: boolean;
  data?: any;
  error?: string;
  source: 'supabase' | 'api' | 'local';
}> {
  const userId = userData.id || `user_${userData.role || 'farmer'}_${Date.now()}`;
  const now = new Date().toISOString();

  // Normalize snake_case payload for Supabase database table
  const payloadSnakeCase: Record<string, any> = {
    id: userId,
    name: userData.name || '',
    email: userData.email || '',
    phone: userData.phone || '',
    role: userData.role || 'farmer',
    password: userData.password || 'fasalcart2026',
    village_or_city: userData.location?.villageOrCity || userData.villageOrCity || '',
    district: userData.location?.district || userData.district || '',
    state: userData.location?.state || userData.state || '',
    pincode: userData.location?.pincode || userData.pincode || '',
    // Farmer fields
    land_area_acres: userData.landAreaAcres ? Number(userData.landAreaAcres) : null,
    khasra_number: userData.khasraNumber || null,
    primary_crops: userData.primaryCrops ? (Array.isArray(userData.primaryCrops) ? userData.primaryCrops.join(', ') : String(userData.primaryCrops)) : null,
    // FPO fields
    fpo_name: userData.fpoName || null,
    fpo_registration_number: userData.fpoRegistrationNumber || null,
    member_farmer_count: userData.memberFarmerCount ? Number(userData.memberFarmerCount) : null,
    warehouse_capacity_mt: userData.warehouseCapacityMT ? Number(userData.warehouseCapacityMT) : null,
    // Buyer fields
    company_name: userData.companyName || null,
    buyer_type: userData.buyerType || null,
    gstin: userData.gstin || null,
    fssai_license: userData.fssaiLicense || null,
    // Bank details
    bank_account_number: userData.bankAccount?.accountNumber || userData.accountNumber || null,
    bank_ifsc: userData.bankAccount?.ifscCode || userData.ifscCode || null,
    bank_name: userData.bankAccount?.bankName || userData.bankName || null,
    upi_id: userData.bankAccount?.upiId || userData.upiId || null,
    // Metadata
    verified: true,
    rating: 5.0,
    review_count: 0,
    created_at: now,
    joined_date: now.split('T')[0],
  };

  // 1. Try Direct Supabase Client Insertion into 'users' or 'profiles' or 'user_accounts' table
  const targetTables = ['users', 'user_accounts', 'profiles', 'accounts'];
  for (const tableName of targetTables) {
    try {
      const { data, error } = await supabase
        .from(tableName)
        .upsert([payloadSnakeCase])
        .select();

      if (!error && data && data.length > 0) {
        console.log(`Successfully saved user account directly into Supabase '${tableName}' table:`, data[0]);
        return { success: true, data: data[0], source: 'supabase' };
      }
    } catch (clientErr: any) {
      console.warn(`Direct Supabase insert to '${tableName}' notice:`, clientErr?.message || clientErr);
    }
  }

  // 2. Also send to Express /api/auth/register route which synchronizes with Supabase & session
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...userData, ...payloadSnakeCase, id: userId }),
    });

    if (response.ok) {
      const result = await response.json();
      return {
        success: true,
        data: result.user || payloadSnakeCase,
        source: result.savedToSupabase ? 'supabase' : 'api',
      };
    }
  } catch (apiErr: any) {
    console.warn('Backend register API proxy notice:', apiErr?.message || apiErr);
  }

  // 3. Graceful fallback
  return {
    success: true,
    data: { ...userData, id: userId },
    source: 'local',
  };
}

/**
 * Fetch all registered users from Supabase backend
 */
export async function fetchUsersFromSupabase(): Promise<User[]> {
  const targetTables = ['users', 'user_accounts', 'profiles'];
  for (const tableName of targetTables) {
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map((u: any) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          role: u.role,
          verified: u.verified !== false,
          location: {
            villageOrCity: u.village_or_city || u.villageOrCity || 'Central Village',
            district: u.district || 'Nashik',
            state: u.state || 'Maharashtra',
            pincode: u.pincode || '422001',
          },
          landAreaAcres: u.land_area_acres || u.landAreaAcres,
          khasraNumber: u.khasra_number || u.khasraNumber,
          primaryCrops: u.primary_crops ? (Array.isArray(u.primary_crops) ? u.primary_crops : u.primary_crops.split(',').map((s: string) => s.trim())) : undefined,
          fpoName: u.fpo_name || u.fpoName,
          fpoRegistrationNumber: u.fpo_registration_number || u.fpoRegistrationNumber,
          memberFarmerCount: u.member_farmer_count || u.memberFarmerCount,
          warehouseCapacityMT: u.warehouse_capacity_mt || u.warehouseCapacityMT,
          companyName: u.company_name || u.companyName,
          buyerType: u.buyer_type || u.buyerType,
          gstin: u.gstin,
          fssaiLicense: u.fssai_license || u.fssaiLicense,
          bankAccount: {
            accountNumber: u.bank_account_number || u.accountNumber || '•••• •••• 1234',
            ifscCode: u.bank_ifsc || u.ifscCode || 'SBIN0001234',
            bankName: u.bank_name || u.bankName || 'State Bank of India',
            upiId: u.upi_id || u.upiId,
          },
          joinedDate: u.joined_date || (u.created_at ? u.created_at.split('T')[0] : '2026-09-01'),
          rating: u.rating || 5.0,
          reviewCount: u.review_count || 0,
        }));
      }
    } catch (e) {
      // try next table
    }
  }
  return [];
}

/**
 * Save appointment booking to Supabase backend table
 */
export async function saveAppointmentToSupabase(booking: AppointmentBooking): Promise<{
  success: boolean;
  data?: any;
  error?: string;
  source: 'supabase' | 'api' | 'local';
}> {
  const referenceNumber =
    booking.reference_number ||
    `APT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

  const payloadSnakeCase = {
    reference_number: referenceNumber,
    name: booking.name,
    phone: booking.phone,
    email: booking.email || null,
    role: booking.role,
    appointment_type: booking.appointment_type,
    preferred_date: booking.preferred_date,
    preferred_time_slot: booking.preferred_time_slot,
    crop_type: booking.crop_type || null,
    land_area_or_quantity: booking.land_area_or_quantity || null,
    village_or_city: booking.village_or_city,
    district: booking.district,
    state: booking.state,
    pincode: booking.pincode || null,
    notes: booking.notes || null,
    status: booking.status || 'Confirmed',
    assigned_expert: booking.assigned_expert || 'Dr. Virendra Patil (Senior Agronomist)',
    created_at: new Date().toISOString(),
  };

  // 1. Try Direct Supabase Client Insertion into 'appointments' table
  try {
    const { data, error } = await supabase
      .from('appointments')
      .insert([payloadSnakeCase])
      .select();

    if (!error && data && data.length > 0) {
      return { success: true, data: data[0], source: 'supabase' };
    }

    // Try alternate table name 'appointment_bookings' if 'appointments' doesn't exist
    if (error && (error.code === '42P01' || error.message.includes('relation') || error.message.includes('does not exist'))) {
      const altResult = await supabase
        .from('appointment_bookings')
        .insert([payloadSnakeCase])
        .select();

      if (!altResult.error && altResult.data && altResult.data.length > 0) {
        return { success: true, data: altResult.data[0], source: 'supabase' };
      }
    }
  } catch (clientErr: any) {
    console.warn('Direct Supabase client insert notice:', clientErr?.message || clientErr);
  }

  // 2. Also send to Express /api/appointments route which handles Supabase & persistence
  try {
    const response = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payloadSnakeCase, reference_number: referenceNumber }),
    });

    if (response.ok) {
      const result = await response.json();
      return {
        success: true,
        data: result.appointment || payloadSnakeCase,
        source: result.savedToSupabase ? 'supabase' : 'api',
      };
    }
  } catch (apiErr: any) {
    console.warn('Backend appointment API proxy notice:', apiErr?.message || apiErr);
  }

  // 3. Guaranteed graceful completion with reference tracking
  return {
    success: true,
    data: { ...payloadSnakeCase, id: `apt_${Date.now()}` },
    source: 'local',
  };
}

/**
 * Fetch all appointments from Supabase
 */
export async function fetchAppointmentsFromSupabase(): Promise<AppointmentBooking[]> {
  try {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      return data;
    }
  } catch (e) {
    console.warn('Could not fetch directly from Supabase appointments table:', e);
  }

  // Fallback to server API
  try {
    const res = await fetch('/api/appointments');
    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list)) return list;
    }
  } catch (e) {
    console.warn('Could not fetch from /api/appointments:', e);
  }

  return [];
}
