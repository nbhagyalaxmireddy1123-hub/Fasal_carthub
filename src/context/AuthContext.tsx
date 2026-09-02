import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { INITIAL_USERS } from '../data/mockData';
import { safeStorage } from '../utils/storage';
import { saveUserAccountToSupabase, fetchUsersFromSupabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  register: (registrationData: Partial<User> & { password?: string; [key: string]: any }) => Promise<boolean>;
  switchRole: (newRole: UserRole) => void;
  updateUser: (updatedFields: Partial<User>) => void;
  allUsers: User[];
  isAdminSlotClaimed: boolean;
  registeredAdmin: User | null;
  registerAdminSlot: (adminData: {
    name: string;
    email: string;
    phone: string;
    password?: string;
    designation?: string;
    department?: string;
    accessKey?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  loginAdmin: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  resetAdminSlot: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allUsers, setAllUsers] = useState<User[]>(INITIAL_USERS);
  const [user, setUser] = useState<User | null>(INITIAL_USERS[0]);
  const [role, setRole] = useState<UserRole>('farmer');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Single Slot Admin state
  const [isAdminSlotClaimed, setIsAdminSlotClaimed] = useState<boolean>(() => {
    return safeStorage.getItem('fasalcart_admin_slot_claimed') === 'true';
  });
  const [registeredAdmin, setRegisteredAdmin] = useState<User | null>(() => {
    const saved = safeStorage.getItem('fasalcart_admin_account');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  // Load existing session or fetch from Supabase
  useEffect(() => {
    async function initUsers() {
      try {
        const supabaseUsers = await fetchUsersFromSupabase();
        if (supabaseUsers && supabaseUsers.length > 0) {
          setAllUsers((prev) => {
            const map = new Map<string, User>();
            prev.forEach((u) => map.set(u.id, u));
            supabaseUsers.forEach((u) => map.set(u.id, u));
            return Array.from(map.values());
          });
        }
      } catch (e) {
        console.warn('Supabase users prefetch notice:', e);
      }

      try {
        const savedUserId = safeStorage.getItem('fasalcart_user_id');
        if (savedUserId) {
          const found = allUsers.find((u) => u.id === savedUserId);
          if (found) {
            setUser(found);
            setRole(found.role);
            return;
          }
        }
        // If no saved id, ensure default active user is set
        const defaultUser = allUsers.find((u) => u.role === 'farmer') || allUsers[0];
        setUser(defaultUser);
        setRole(defaultUser.role);
        safeStorage.setItem('fasalcart_user_id', defaultUser.id);
      } catch {
        // Ignore
      }
    }

    initUsers();
  }, []);

  const login = async (email: string, selectedRole: UserRole): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role: selectedRole }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          setRole(data.user.role);
          safeStorage.setItem('fasalcart_user_id', data.user.id);
          setIsLoading(false);
          return true;
        }
      }
    } catch (e) {
      console.warn('API login failed, falling back to local dataset', e);
    }

    // Fallback
    const fallbackUser = allUsers.find((u) => u.role === selectedRole) || allUsers[0];
    setUser(fallbackUser);
    setRole(fallbackUser.role);
    safeStorage.setItem('fasalcart_user_id', fallbackUser.id);
    setIsLoading(false);
    return true;
  };

  const register = async (registrationData: Partial<User> & { password?: string; [key: string]: any }): Promise<boolean> => {
    setIsLoading(true);
    const userId = `user_${registrationData.role || 'farmer'}_${Date.now()}`;

    // 1. Direct and server-side Supabase write
    try {
      const saveResult = await saveUserAccountToSupabase({
        ...registrationData,
        id: userId,
      });
      console.log('Supabase user registration response:', saveResult);
    } catch (sbErr) {
      console.warn('Supabase direct register notice:', sbErr);
    }

    // 2. Also send to Express backend API
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...registrationData, id: userId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          setRole(data.user.role);
          setAllUsers((prev) => [data.user, ...prev]);
          safeStorage.setItem('fasalcart_user_id', data.user.id);
          setIsLoading(false);
          return true;
        }
      }
    } catch (e) {
      console.warn('API register error, falling back locally', e);
    }

    // Fallback local user creation
    const localNewUser: User = {
      id: userId,
      name: registrationData.name || 'New FasalCart User',
      email: registrationData.email || 'user@fasalcart.in',
      phone: registrationData.phone || '+91 98000 00000',
      role: registrationData.role || 'farmer',
      verified: true,
      location: registrationData.location || {
        villageOrCity: registrationData.villageOrCity || 'Central Area',
        district: registrationData.district || 'Nashik',
        state: registrationData.state || 'Maharashtra',
        pincode: registrationData.pincode || '422001',
      },
      joinedDate: new Date().toISOString().split('T')[0],
      rating: 5.0,
      reviewCount: 0,
      ...registrationData,
    };

    setUser(localNewUser);
    setRole(localNewUser.role);
    setAllUsers((prev) => [localNewUser, ...prev]);
    safeStorage.setItem('fasalcart_user_id', localNewUser.id);
    setIsLoading(false);
    return true;
  };

  const registerAdminSlot = async (adminData: {
    name: string;
    email: string;
    phone: string;
    password?: string;
    designation?: string;
    department?: string;
    accessKey?: string;
  }): Promise<{ success: boolean; message?: string }> => {
    if (isAdminSlotClaimed) {
      return {
        success: false,
        message: 'Admin account creation is locked. The single administrator slot has already been claimed.',
      };
    }

    setIsLoading(true);
    const adminId = `admin_master_${Date.now()}`;
    const newAdmin: User = {
      id: adminId,
      name: adminData.name.trim() || 'Master Platform Administrator',
      email: adminData.email.trim() || 'admin@fasalcart.gov.in',
      phone: adminData.phone.trim() || '+91 98000 11111',
      role: 'admin',
      verified: true,
      companyName: adminData.department || 'National Agri Directorate',
      fpoName: adminData.designation || 'Chief Platform Administrator',
      location: {
        villageOrCity: 'Central Agri Complex',
        district: 'New Delhi',
        state: 'Delhi',
        pincode: '110001',
      },
      joinedDate: new Date().toISOString().split('T')[0],
      rating: 5.0,
      reviewCount: 0,
    };

    // Save to localStorage & state
    safeStorage.setItem('fasalcart_admin_slot_claimed', 'true');
    safeStorage.setItem('fasalcart_admin_account', JSON.stringify({ ...newAdmin, password: adminData.password || 'admin123' }));
    safeStorage.setItem('fasalcart_user_id', newAdmin.id);

    setIsAdminSlotClaimed(true);
    setRegisteredAdmin(newAdmin);
    setUser(newAdmin);
    setRole('admin');
    setAllUsers((prev) => [newAdmin, ...prev.filter((u) => u.id !== newAdmin.id)]);

    // Try persisting to Supabase
    try {
      await saveUserAccountToSupabase({
        ...newAdmin,
        password: adminData.password || 'admin123',
      });
    } catch (e) {
      console.warn('Supabase admin write notice:', e);
    }

    setIsLoading(false);
    return { success: true, message: 'Master Administrator account successfully registered and locked!' };
  };

  const loginAdmin = async (email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);

    // If a custom admin is registered, check credentials
    const savedAdminRaw = safeStorage.getItem('fasalcart_admin_account');
    if (savedAdminRaw) {
      try {
        const savedAdmin = JSON.parse(savedAdminRaw);
        if (email.trim().toLowerCase() === savedAdmin.email.toLowerCase()) {
          if (password && savedAdmin.password && password !== savedAdmin.password) {
            setIsLoading(false);
            return { success: false, message: 'Incorrect administrator password. Access denied.' };
          }
          setUser(savedAdmin);
          setRole('admin');
          safeStorage.setItem('fasalcart_user_id', savedAdmin.id);
          setIsLoading(false);
          return { success: true };
        }
      } catch (err) {
        console.warn('Error reading admin account', err);
      }
    }

    // Default admin fallback if not claimed or for root access
    const defaultAdmin = allUsers.find((u) => u.role === 'admin') || {
      id: 'usr-admin-01',
      name: 'Dr. Rameshwar Rao',
      email: 'admin@fasalcart.gov.in',
      phone: '+91 98110 00001',
      role: 'admin' as UserRole,
      verified: true,
      location: {
        villageOrCity: 'Krishi Bhawan',
        district: 'Central',
        state: 'Delhi',
        pincode: '110001',
      },
      joinedDate: '2024-01-01',
      rating: 5.0,
      reviewCount: 156,
    };

    setUser(defaultAdmin);
    setRole('admin');
    safeStorage.setItem('fasalcart_user_id', defaultAdmin.id);
    setIsLoading(false);
    return { success: true };
  };

  const resetAdminSlot = () => {
    safeStorage.removeItem('fasalcart_admin_slot_claimed');
    safeStorage.removeItem('fasalcart_admin_account');
    setIsAdminSlotClaimed(false);
    setRegisteredAdmin(null);
  };

  const logout = () => {
    setUser(null);
    safeStorage.removeItem('fasalcart_user_id');
  };

  const switchRole = (newRole: UserRole) => {
    const defaultUserForRole = INITIAL_USERS.find((u) => u.role === newRole) || INITIAL_USERS[0];
    const roleUser = allUsers.find((u) => u.role === newRole) || { ...defaultUserForRole };
    setUser(roleUser);
    setRole(newRole);
    safeStorage.setItem('fasalcart_user_id', roleUser.id);
  };

  const updateUser = (updatedFields: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updatedFields };
    setUser(updated);
    setAllUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isLoggedIn: !!user,
        isLoading,
        login,
        logout,
        register,
        switchRole,
        updateUser,
        allUsers,
        isAdminSlotClaimed,
        registeredAdmin,
        registerAdminSlot,
        loginAdmin,
        resetAdminSlot,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

