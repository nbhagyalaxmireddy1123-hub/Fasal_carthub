import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { User, UserRole } from '../types';
import { INITIAL_USERS } from '../data/mockData';
import { safeStorage } from '../utils/storage';

const USER_SESSION_KEY = 'fasalcart_user_id';
const USER_ROLE_KEY = 'fasalcart_user_role';
const JWT_TOKEN_KEY = 'fasalcart_jwt_token';

export const authService = {
  /**
   * Retrieve active JWT bearer token
   */
  getToken(): string | null {
    return safeStorage.getItem(JWT_TOKEN_KEY);
  },

  /**
   * Standard authorization headers for API calls
   */
  getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const userId = safeStorage.getItem(USER_SESSION_KEY);
    const role = safeStorage.getItem(USER_ROLE_KEY);
    if (userId) headers['x-user-id'] = userId;
    if (role) headers['x-user-role'] = role;
    return headers;
  },

  /**
   * Register a new user via Node.js JWT API and create their database record.
   */
  async signUp(userData: {
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    password?: string;
    location?: { villageOrCity?: string; district?: string; state?: string; pincode?: string };
    [key: string]: any;
  }): Promise<{ success: boolean; user?: User; token?: string; error?: string }> {
    const role = userData.role || 'farmer';
    const password = userData.password || 'fasalcart2026';
    const email = userData.email || `${userData.phone ? userData.phone.replace(/\D/g, '') : Date.now()}@fasalcart.in`;

    // 1. Call Node.js Express Auth API with bcrypt & JWT
    try {
      const response = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userData.name,
          email: email,
          phone: userData.phone,
          password: password,
          role: role.toUpperCase(),
          location: userData.location || {
            villageOrCity: userData.villageOrCity || 'Nashik',
            district: userData.district || 'Nashik',
            state: userData.state || 'Maharashtra',
            pincode: userData.pincode || '422001',
          },
          ...userData,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const returnedUser = data.user || data.data?.user;
        const returnedToken = data.token || data.data?.token;

        if (returnedToken) {
          safeStorage.setItem(JWT_TOKEN_KEY, returnedToken);
        }

        const mappedUser: User = {
          id: returnedUser?.id || `usr_${role}_${Date.now()}`,
          name: returnedUser?.name || userData.name,
          email: returnedUser?.email || email,
          phone: returnedUser?.phone || userData.phone,
          role: (returnedUser?.role?.toLowerCase() as UserRole) || role,
          verified: true,
          location: returnedUser?.location || userData.location || {
            villageOrCity: 'Nashik',
            district: 'Nashik',
            state: 'Maharashtra',
            pincode: '422001',
          },
          landAreaAcres: userData.landAreaAcres ? Number(userData.landAreaAcres) : undefined,
          khasraNumber: userData.khasraNumber,
          primaryCrops: userData.primaryCrops ? (Array.isArray(userData.primaryCrops) ? userData.primaryCrops : [userData.primaryCrops]) : undefined,
          fpoName: userData.fpoName || (role === 'fpo' ? userData.name : undefined),
          fpoRegistrationNumber: userData.fpoRegistrationNumber,
          memberFarmerCount: userData.memberFarmerCount ? Number(userData.memberFarmerCount) : undefined,
          warehouseCapacityMT: userData.warehouseCapacityMT ? Number(userData.warehouseCapacityMT) : undefined,
          companyName: userData.companyName || (role === 'buyer' ? userData.name : undefined),
          buyerType: userData.buyerType,
          gstin: userData.gstin,
          fssaiLicense: userData.fssaiLicense,
          joinedDate: new Date().toISOString().split('T')[0],
          rating: 5.0,
          reviewCount: 0,
        };

        safeStorage.setItem(USER_SESSION_KEY, mappedUser.id);
        safeStorage.setItem(USER_ROLE_KEY, mappedUser.role);

        // Optional Supabase sync in background
        if (isSupabaseConfigured()) {
          supabase.auth.signUp({
            email: mappedUser.email,
            password: password,
            options: { data: { name: mappedUser.name, role: mappedUser.role, phone: mappedUser.phone } },
          }).catch(() => {});
        }

        return { success: true, user: mappedUser, token: returnedToken };
      }
    } catch (apiErr) {
      console.warn('Backend register API note, falling back to local handler:', apiErr);
    }

    // Fallback: Local user instantiation
    const userId = userData.id || `usr_${userData.role}_${Date.now()}`;
    const userObj: User = {
      id: userId,
      name: userData.name,
      email: email,
      phone: userData.phone,
      role: userData.role,
      verified: true,
      location: {
        villageOrCity: userData.location?.villageOrCity || userData.villageOrCity || 'Nashik',
        district: userData.location?.district || userData.district || 'Nashik',
        state: userData.location?.state || userData.state || 'Maharashtra',
        pincode: userData.location?.pincode || userData.pincode || '422001',
      },
      joinedDate: new Date().toISOString().split('T')[0],
      rating: 5.0,
      reviewCount: 0,
    };

    safeStorage.setItem(USER_SESSION_KEY, userObj.id);
    safeStorage.setItem(USER_ROLE_KEY, userObj.role);

    return { success: true, user: userObj };
  },

  /**
   * Sign in an existing user with email/phone & password or role via JWT Auth API.
   */
  async signIn(emailOrPhone: string, role: UserRole, password?: string): Promise<{ success: boolean; user?: User; token?: string; error?: string }> {
    // 1. Call Node.js JWT Login API
    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailOrPhone,
          phone: emailOrPhone,
          password: password || 'fasalcart2026',
          role: role.toUpperCase(),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const returnedUser = data.user || data.data?.user;
        const returnedToken = data.token || data.data?.token;

        if (returnedToken) {
          safeStorage.setItem(JWT_TOKEN_KEY, returnedToken);
        }

        const mappedUser: User = {
          id: returnedUser?.id || `usr_${role}_${Date.now()}`,
          name: returnedUser?.name || emailOrPhone.split('@')[0],
          email: returnedUser?.email || emailOrPhone,
          phone: returnedUser?.phone || '+91 98230 45678',
          role: (returnedUser?.role?.toLowerCase() as UserRole) || role,
          verified: returnedUser?.verified !== false,
          location: returnedUser?.location || { villageOrCity: 'Nashik', district: 'Nashik', state: 'Maharashtra', pincode: '422001' },
          joinedDate: returnedUser?.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
        };

        safeStorage.setItem(USER_SESSION_KEY, mappedUser.id);
        safeStorage.setItem(USER_ROLE_KEY, mappedUser.role);

        return { success: true, user: mappedUser, token: returnedToken };
      } else {
        const errData = await response.json().catch(() => ({}));
        if (errData?.error?.message && !errData.error.message.includes('not found')) {
          console.warn('Backend login warning:', errData.error.message);
        }
      }
    } catch (apiErr) {
      console.warn('Backend login network notice:', apiErr);
    }

    // 2. Supabase fallback if configured
    if (isSupabaseConfigured() && password) {
      try {
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: emailOrPhone.includes('@') ? emailOrPhone : `${emailOrPhone}@fasalcart.in`,
          password: password,
        });

        if (!authError && authData?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authData.user.id)
            .single();

          if (profile) {
            const mappedUser: User = {
              id: profile.id,
              name: profile.name,
              email: profile.email || emailOrPhone,
              phone: profile.phone || '',
              role: (profile.role as UserRole) || role,
              verified: profile.verified !== false,
              location: profile.location || { villageOrCity: 'Nashik', district: 'Nashik', state: 'Maharashtra', pincode: '422001' },
              joinedDate: profile.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
            };

            safeStorage.setItem(USER_SESSION_KEY, mappedUser.id);
            safeStorage.setItem(USER_ROLE_KEY, mappedUser.role);
            return { success: true, user: mappedUser };
          }
        }
      } catch (err: any) {
        console.warn('Supabase signIn notice:', err?.message || err);
      }
    }

    // 3. Demo dataset fallback
    const found = INITIAL_USERS.find(
      (u) =>
        (u.email.toLowerCase() === emailOrPhone.toLowerCase() || u.phone === emailOrPhone || u.role === role) &&
        u.role === role
    ) || INITIAL_USERS.find((u) => u.role === role) || INITIAL_USERS[0];

    safeStorage.setItem(USER_SESSION_KEY, found.id);
    safeStorage.setItem(USER_ROLE_KEY, found.role);

    return { success: true, user: found };
  },

  /**
   * Log out the active session.
   */
  async signOut(): Promise<void> {
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST' }).catch(() => {});
    } catch {
      // Ignore
    }

    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore
      }
    }

    safeStorage.removeItem(JWT_TOKEN_KEY);
    safeStorage.removeItem(USER_SESSION_KEY);
    safeStorage.removeItem(USER_ROLE_KEY);
  },

  /**
   * Get the current authenticated user with JWT verification.
   */
  async getCurrentUser(): Promise<User | null> {
    const token = this.getToken();
    const savedUserId = safeStorage.getItem(USER_SESSION_KEY);
    const savedRole = (safeStorage.getItem(USER_ROLE_KEY) as UserRole) || 'farmer';

    // 1. Verify via Backend JWT endpoint
    if (token) {
      try {
        const res = await fetch('/api/v1/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          const u = data.data?.user || data.user;
          if (u) {
            return {
              id: u.id,
              name: u.name,
              email: u.email || '',
              phone: u.phone || '',
              role: (u.role?.toLowerCase() as UserRole) || savedRole,
              verified: u.verified !== false,
              location: u.location || { villageOrCity: 'Nashik', district: 'Nashik', state: 'Maharashtra', pincode: '422001' },
              joinedDate: new Date().toISOString().split('T')[0],
            };
          }
        }
      } catch (err) {
        console.warn('JWT verification notice:', err);
      }
    }

    // 2. Supabase fallback
    if (isSupabaseConfigured()) {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const targetId = authUser?.id || savedUserId;

        if (targetId) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', targetId)
            .single();

          if (profile) {
            return {
              id: profile.id,
              name: profile.name,
              email: profile.email || '',
              phone: profile.phone || '',
              role: (profile.role as UserRole) || savedRole,
              verified: profile.verified !== false,
              location: profile.location || { villageOrCity: 'Nashik', district: 'Nashik', state: 'Maharashtra', pincode: '422001' },
              joinedDate: profile.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
            };
          }
        }
      } catch {
        // Fallback to local
      }
    }

    if (savedUserId) {
      const found = INITIAL_USERS.find((u) => u.id === savedUserId);
      if (found) return found;
    }

    return INITIAL_USERS.find((u) => u.role === savedRole) || null;
  },
};
