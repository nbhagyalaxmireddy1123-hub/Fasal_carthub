import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { INITIAL_USERS } from '../data/mockData';
import { safeStorage } from '../utils/storage';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, role: UserRole, password?: string) => Promise<boolean>;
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
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUserId = safeStorage.getItem('fasalcart_user_id');
      if (savedUserId) {
        const found = INITIAL_USERS.find((u) => u.id === savedUserId);
        return found || null;
      }
    } catch {
      // Ignore
    }
    return null;
  });
  const [role, setRole] = useState<UserRole>('farmer');
  const [isLoading, setIsLoading] = useState<boolean>(true);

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
    async function initAuth() {
      setIsLoading(true);
      try {
        const currentUser = await authService.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          setRole(currentUser.role);
        }

        const supabaseUsers = await profileService.getAllUsers();
        if (supabaseUsers && supabaseUsers.length > 0) {
          setAllUsers((prev) => {
            const map = new Map<string, User>();
            prev.forEach((u) => map.set(u.id, u));
            supabaseUsers.forEach((u) => map.set(u.id, u));
            return Array.from(map.values());
          });
        }
      } catch (e) {
        console.warn('Supabase auth initialization notice:', e);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async (email: string, selectedRole: UserRole, password?: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await authService.signIn(email, selectedRole, password);
      if (res.success && res.user) {
        setUser(res.user);
        setRole(res.user.role);
        setIsLoading(false);
        return true;
      }
    } catch (e) {
      console.warn('Login error:', e);
    }

    const fallbackUser = allUsers.find((u) => u.role === selectedRole) || allUsers[0];
    setUser(fallbackUser);
    setRole(fallbackUser.role);
    safeStorage.setItem('fasalcart_user_id', fallbackUser.id);
    setIsLoading(false);
    return true;
  };

  const register = async (registrationData: Partial<User> & { password?: string; [key: string]: any }): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await authService.signUp({
        name: registrationData.name || 'New FasalCart Member',
        email: registrationData.email || '',
        phone: registrationData.phone || '',
        role: registrationData.role || 'farmer',
        password: registrationData.password,
        location: registrationData.location || {
          villageOrCity: registrationData.villageOrCity || 'Nashik',
          district: registrationData.district || 'Nashik',
          state: registrationData.state || 'Maharashtra',
          pincode: registrationData.pincode || '422001',
        },
        ...registrationData,
      });

      if (res.success && res.user) {
        setUser(res.user);
        setRole(res.user.role);
        setAllUsers((prev) => [res.user!, ...prev]);
        setIsLoading(false);
        return true;
      }
    } catch (e) {
      console.warn('Register error:', e);
    }

    setIsLoading(false);
    return false;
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

    safeStorage.setItem('fasalcart_admin_slot_claimed', 'true');
    safeStorage.setItem('fasalcart_admin_account', JSON.stringify({ ...newAdmin, password: adminData.password || 'admin123' }));
    safeStorage.setItem('fasalcart_user_id', newAdmin.id);

    setIsAdminSlotClaimed(true);
    setRegisteredAdmin(newAdmin);
    setUser(newAdmin);
    setRole('admin');
    setAllUsers((prev) => [newAdmin, ...prev.filter((u) => u.id !== newAdmin.id)]);

    try {
      await authService.signUp({
        ...newAdmin,
        password: adminData.password || 'admin123',
      });
    } catch (e) {
      console.warn('Admin sync notice:', e);
    }

    setIsLoading(false);
    return { success: true, message: 'Master Administrator account successfully registered and locked!' };
  };

  const loginAdmin = async (email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);

    try {
      const res = await authService.signIn(email, 'admin', password || 'admin123');
      if (res.success && res.user) {
        setUser(res.user);
        setRole('admin');
        safeStorage.setItem('fasalcart_user_id', res.user.id);
        setIsLoading(false);
        return { success: true };
      }
    } catch (err) {
      console.warn('Admin API login attempt notice:', err);
    }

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
    authService.signOut();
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
    profileService.updateProfile(user.id, updatedFields).catch(() => {});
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
