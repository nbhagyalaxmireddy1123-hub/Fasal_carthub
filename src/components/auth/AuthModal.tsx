import React, { useState } from 'react';
import {
  X,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Shield,
  Sparkles,
  Building,
  User as UserIcon,
  ShoppingCart,
  Lock,
  AlertCircle,
  Database,
  Code2,
  Copy,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { UserRole } from '../../types';
import { SUPABASE_PROJECT_ID, SUPABASE_URL } from '../../lib/supabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode: 'login' | 'register';
  initialRole?: UserRole;
  onSuccess: (role: UserRole) => void;
}

// Validation & sanitization helpers
const sanitizeLettersOnly = (val: string) => val.replace(/[^a-zA-Z\u0900-\u0D7F\s]/g, '');
const sanitizeDigitsOnly = (val: string, maxLen?: number) => {
  const digits = val.replace(/\D/g, '');
  return maxLen ? digits.slice(0, maxLen) : digits;
};
const sanitizeAlphanumericUpper = (val: string, maxLen?: number) => {
  const clean = val.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return maxLen ? clean.slice(0, maxLen) : clean;
};
const sanitizeDecimal = (val: string) => {
  const clean = val.replace(/[^0-9.]/g, '');
  const parts = clean.split('.');
  if (parts.length > 2) {
    return `${parts[0]}.${parts.slice(1).join('')}`;
  }
  return clean;
};

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode,
  initialRole = 'farmer',
  onSuccess,
}) => {
  const { login, register } = useAuth();
  const { t } = useLanguage();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole === 'admin' ? 'farmer' : initialRole);
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showSqlGuide, setShowSqlGuide] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const userSqlSchema = `-- Supabase Table Creation Script for FasalCart User Accounts
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'farmer',
  password TEXT DEFAULT 'fasalcart2026',
  village_or_city TEXT,
  district TEXT,
  state TEXT,
  pincode TEXT,
  land_area_acres NUMERIC,
  khasra_number TEXT,
  primary_crops TEXT,
  fpo_name TEXT,
  fpo_registration_number TEXT,
  member_farmer_count INTEGER,
  warehouse_capacity_mt NUMERIC,
  company_name TEXT,
  buyer_type TEXT,
  gstin TEXT,
  fssai_license TEXT,
  bank_account_number TEXT,
  bank_ifsc TEXT,
  bank_name TEXT,
  upi_id TEXT,
  verified BOOLEAN DEFAULT TRUE,
  rating NUMERIC DEFAULT 5.0,
  review_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  joined_date DATE DEFAULT CURRENT_DATE
);

-- Enable Row Level Security (Allow public insert and select)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read" ON users FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update" ON users FOR UPDATE USING (true);`;

  const copySql = () => {
    navigator.clipboard.writeText(userSqlSchema);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginRole, setLoginRole] = useState<UserRole>(initialRole);

  // 3-Step Registration form state
  const [formData, setFormData] = useState({
    // Step 1: Personal / Org
    name: '',
    email: '',
    phone: '',
    password: '',
    state: 'Maharashtra',
    district: 'Nashik',
    villageOrCity: '',
    pincode: '422001',
    // Step 2: Role-specific details
    // Farmer
    landAreaAcres: '5.5',
    khasraNumber: 'KH-89/3',
    primaryCrops: 'Onion, Wheat, Tomato',
    // FPO
    fpoName: 'Sahyadri Agri Farmers Federation',
    fpoRegistrationNumber: 'FPO/MH/2023/8912',
    memberFarmerCount: '850',
    warehouseCapacityMT: '1500',
    // Buyer
    companyName: 'Reliance Retail Agri Direct',
    buyerType: 'Retail Chain' as const,
    gstin: '27AABCR9912K1Z9',
    fssaiLicense: '10018022009871',
    // Step 3: Bank & Settlement
    accountNumber: '50100492817291',
    ifscCode: 'HDFC0001042',
    bankName: 'HDFC Bank Ltd',
    upiId: 'user@upi',
  });

  if (!isOpen) return null;

  const handleInputChange = (field: string, value: any) => {
    setFormError(null);
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateStep1 = () => {
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setFormError('Please enter a valid full name (letters only, minimum 2 characters).');
      return false;
    }
    if (!formData.phone || formData.phone.length !== 10) {
      setFormError('Please enter a valid 10-digit mobile phone number (numbers only).');
      return false;
    }
    if (formData.pincode && formData.pincode.length !== 6) {
      setFormError('Please enter a valid 6-digit postal PIN code.');
      return false;
    }
    if (!formData.district.trim()) {
      setFormError('Please enter your District name.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const validateStep2 = () => {
    if (selectedRole === 'farmer') {
      if (!formData.landAreaAcres || Number(formData.landAreaAcres) <= 0) {
        setFormError('Please enter a valid land area in acres (numbers only).');
        return false;
      }
    } else if (selectedRole === 'fpo') {
      if (!formData.fpoName.trim()) {
        setFormError('Please enter your FPO or Cooperative organization name.');
        return false;
      }
      if (!formData.memberFarmerCount || Number(formData.memberFarmerCount) <= 0) {
        setFormError('Please enter the number of member farmers (numbers only).');
        return false;
      }
    } else if (selectedRole === 'buyer') {
      if (!formData.companyName.trim()) {
        setFormError('Please enter your company or business name.');
        return false;
      }
    }
    setFormError(null);
    return true;
  };

  const validateStep3 = () => {
    if (formData.accountNumber && (formData.accountNumber.length < 9 || formData.accountNumber.length > 18)) {
      setFormError('Bank Account Number must be between 9 and 18 digits.');
      return false;
    }
    if (formData.ifscCode && formData.ifscCode.length !== 11) {
      setFormError('IFSC code must be exactly 11 characters (e.g. HDFC0001042).');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleNextToStep2 = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleNextToStep3 = () => {
    if (validateStep2()) {
      setStep(3);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const success = await login(loginEmail, loginRole);
    setIsSubmitting(false);
    if (success) {
      onSuccess(loginRole);
      onClose();
    }
  };

  const handleQuickDemoLogin = async (roleToLogin: UserRole) => {
    setIsSubmitting(true);
    setLoginRole(roleToLogin);
    const demoEmails: Record<UserRole, string> = {
      farmer: 'ramesh.farmer@fasalcart.in',
      fpo: 'contact@sahyadriagro.org',
      buyer: 'vikram.sourcing@bigbasketfresh.com',
      admin: 'admin@fasalcart.gov.in',
    };
    await login(demoEmails[roleToLogin], roleToLogin);
    setIsSubmitting(false);
    onSuccess(roleToLogin);
    onClose();
  };

  const handleRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep3()) return;

    setIsSubmitting(true);

    const payload = {
      name: formData.name || (selectedRole === 'farmer' ? 'Kisan Member' : selectedRole === 'fpo' ? formData.fpoName : formData.companyName),
      email: formData.email || `${selectedRole}${Date.now()}@fasalcart.in`,
      phone: `+91 ${formData.phone}`,
      role: selectedRole,
      location: {
        villageOrCity: formData.villageOrCity || 'Central Village',
        district: formData.district || 'Nashik',
        state: formData.state || 'Maharashtra',
        pincode: formData.pincode || '422001',
      },
      // Farmer specifics
      landAreaAcres: selectedRole === 'farmer' ? Number(formData.landAreaAcres) : undefined,
      khasraNumber: selectedRole === 'farmer' ? formData.khasraNumber : undefined,
      primaryCrops: selectedRole === 'farmer' ? formData.primaryCrops.split(',').map((s) => s.trim()) : undefined,
      // FPO specifics
      fpoName: selectedRole === 'fpo' ? formData.fpoName : undefined,
      fpoRegistrationNumber: selectedRole === 'fpo' ? formData.fpoRegistrationNumber : undefined,
      memberFarmerCount: selectedRole === 'fpo' ? Number(formData.memberFarmerCount) : undefined,
      warehouseCapacityMT: selectedRole === 'fpo' ? Number(formData.warehouseCapacityMT) : undefined,
      // Buyer specifics
      companyName: selectedRole === 'buyer' ? formData.companyName : undefined,
      buyerType: selectedRole === 'buyer' ? formData.buyerType : undefined,
      gstin: selectedRole === 'buyer' ? formData.gstin : undefined,
      fssaiLicense: selectedRole === 'buyer' ? formData.fssaiLicense : undefined,
      // Bank
      bankAccount: {
        accountNumber: formData.accountNumber,
        ifscCode: formData.ifscCode,
        bankName: formData.bankName,
        upiId: formData.upiId,
      },
    };

    const success = await register(payload);
    setIsSubmitting(false);
    if (success) {
      onSuccess(selectedRole);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div>
            <h3 className="font-bold text-base font-display">
              {mode === 'login' ? 'Login to FasalCart' : `Create ${selectedRole.toUpperCase()} Account (3 Steps)`}
            </h3>
            <p className="text-xs text-slate-300">
              {mode === 'login'
                ? 'Role will be automatically identified after login'
                : 'Direct access to verified agricultural marketplace & logistics'}
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle between Login and Register */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setStep(1);
            }}
            className={`flex-1 py-3 font-bold text-center transition-colors border-b-2 ${
              mode === 'login'
                ? 'border-emerald-700 text-emerald-900 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Sign In / Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setStep(1);
            }}
            className={`flex-1 py-3 font-bold text-center transition-colors border-b-2 ${
              mode === 'register'
                ? 'border-emerald-700 text-emerald-900 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            New User Registration (3 Steps)
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 text-xs">
          {mode === 'login' ? (
            /* ----------------- LOGIN VIEW ----------------- */
            <div className="space-y-5">
              {/* 1-Click Fast Demo Login Box */}
              <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 mb-2.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>1-Click Fast Demo Stakeholder Login:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('farmer')}
                    className="p-2.5 rounded-xl bg-white hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 text-left transition-all group"
                  >
                    <div className="font-bold text-slate-900 flex items-center justify-between">
                      <span>👨‍🌾 Farmer Portal</span>
                      <span className="text-[10px] bg-emerald-700 text-white px-1.5 py-0.5 rounded">Ramesh</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Listings, matches & escrow</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('fpo')}
                    className="p-2.5 rounded-xl bg-white hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 text-left transition-all group"
                  >
                    <div className="font-bold text-slate-900 flex items-center justify-between">
                      <span>🏢 FPO Portal</span>
                      <span className="text-[10px] bg-emerald-700 text-white px-1.5 py-0.5 rounded">Sahyadri</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Bulk aggregate & AI forecast</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('buyer')}
                    className="p-2.5 rounded-xl bg-white hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 text-left transition-all group"
                  >
                    <div className="font-bold text-slate-900 flex items-center justify-between">
                      <span>🛒 Buyer Portal</span>
                      <span className="text-[10px] bg-emerald-700 text-white px-1.5 py-0.5 rounded">BigBasket</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Post demand & route weather</div>
                  </button>
                </div>
              </div>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 w-full"></div>
                <span className="bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase">
                  Or Sign In With Credentials
                </span>
              </div>

              {/* Standard Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Select Your Account Role
                  </label>
                  <select
                    value={loginRole}
                    onChange={(e) => setLoginRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                  >
                    <option value="farmer">Farmer (Kisan)</option>
                    <option value="fpo">FPO (Farmer Producer Organization)</option>
                    <option value="buyer">Buyer (Wholesaler / Retailer / Exporter)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Email Address or Phone Number
                  </label>
                  <input
                    type="text"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g. ramesh.farmer@fasalcart.in or +91 98230 45678"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    defaultValue="fasalcart2026"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs transition-all"
                >
                  {isSubmitting ? 'Verifying...' : 'Sign In to Dashboard'}
                </button>
              </form>
            </div>
          ) : (
            /* ----------------- 3-STEP REGISTRATION VIEW ----------------- */
            <div className="space-y-4">
              {/* Supabase Cloud Backend Connected Banner */}
              <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border border-emerald-500/30 rounded-xl p-3 text-white shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-400/30">
                      <Database className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-white">Supabase Cloud Backend Active</span>
                        <span className="text-[10px] bg-emerald-500/30 text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-400/30">
                          {SUPABASE_PROJECT_ID}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 mt-0.5">
                        All details filled in this registration will be saved directly into your Supabase database table.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSqlGuide(!showSqlGuide)}
                    className="px-2.5 py-1 text-[11px] bg-white/10 hover:bg-white/20 text-emerald-300 hover:text-white rounded-lg border border-white/15 transition-all flex items-center gap-1 cursor-pointer shrink-0"
                    title="View Supabase table SQL schema"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>{showSqlGuide ? 'Hide SQL' : 'View SQL'}</span>
                  </button>
                </div>

                {/* Collapsible Supabase SQL Schema */}
                {showSqlGuide && (
                  <div className="mt-3 pt-3 border-t border-white/10 text-[11px] space-y-2 animate-in fade-in">
                    <div className="flex items-center justify-between text-slate-300">
                      <span>SQL Schema for your Supabase SQL Editor:</span>
                      <button
                        type="button"
                        onClick={copySql}
                        className="flex items-center gap-1 text-[10px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-0.5 rounded transition-all cursor-pointer"
                      >
                        {copiedSql ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedSql ? 'Copied!' : 'Copy SQL'}</span>
                      </button>
                    </div>
                    <pre className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[10px] font-mono text-emerald-400 overflow-x-auto max-h-36">
                      {userSqlSchema}
                    </pre>
                  </div>
                )}
              </div>

              {/* Role Selection Tabs for Registration (Farmers, FPOs, Buyers) */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Choose Registration User Type:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['farmer', 'fpo', 'buyer'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setSelectedRole(r);
                        setStep(1);
                      }}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        selectedRole === r
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-xs'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <div className="text-base mb-0.5">
                        {r === 'farmer' ? '👨‍🌾' : r === 'fpo' ? '🏢' : '🛒'}
                      </div>
                      <div className="capitalize">{r === 'farmer' ? 'Farmer' : r === 'fpo' ? 'FPO' : 'Buyer'}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3-Step Progress Indicator */}
              <div className="bg-slate-100 p-3 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1.5">
                  <span className={step >= 1 ? 'text-emerald-800' : 'text-slate-400'}>
                    1. Identity
                  </span>
                  <span className={step >= 2 ? 'text-emerald-800' : 'text-slate-400'}>
                    2. {selectedRole === 'farmer' ? 'Land & Crops' : selectedRole === 'fpo' ? 'Aggregation' : 'Sourcing Hub'}
                  </span>
                  <span className={step >= 3 ? 'text-emerald-800' : 'text-slate-400'}>
                    3. Bank Settlement
                  </span>
                </div>
                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden flex">
                  <div
                    className="bg-emerald-600 h-full transition-all duration-300"
                    style={{ width: `${(step / 3) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Form Validation Error Banner */}
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl flex items-start gap-2 text-xs font-semibold animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Registration Form Steps */}
              <form onSubmit={handleRegistrationSubmit}>
                {/* STEP 1: Personal / Org Identity */}
                {step === 1 && (
                  <div className="space-y-3 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-slate-900">
                        Step 1: Account & Location Details
                      </h4>
                      <span className="text-[10px] text-slate-500 font-medium">* Name (letters only) & Phone (digits only)</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          {selectedRole === 'farmer' ? 'Farmer Full Name *' : selectedRole === 'fpo' ? 'FPO President / Sec Name *' : 'Procurement Manager Name *'}
                        </label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => handleInputChange('name', sanitizeLettersOnly(e.target.value))}
                          placeholder={selectedRole === 'farmer' ? 'e.g. Ramesh Patil' : 'e.g. Vikram Sharma'}
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                          required
                        />
                        <span className="text-[10px] text-slate-400 mt-0.5 block">Alphabetic characters & spaces only</span>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Phone Number (10 Digits) *
                        </label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3 font-semibold text-slate-500 text-xs select-none">
                            +91
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={formData.phone}
                            onChange={(e) => handleInputChange('phone', sanitizeDigitsOnly(e.target.value, 10))}
                            placeholder="9823045678"
                            className="w-full pl-11 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono"
                            required
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                          <span>Numbers only</span>
                          <span className={formData.phone.length === 10 ? 'text-emerald-600 font-semibold' : ''}>
                            {formData.phone.length}/10
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          placeholder="name@fasalcart.in"
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Create Password</label>
                        <input
                          type="password"
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">State</label>
                        <select
                          value={formData.state}
                          onChange={(e) => handleInputChange('state', e.target.value)}
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                        >
                          <option value="Maharashtra">Maharashtra</option>
                          <option value="Madhya Pradesh">Madhya Pradesh</option>
                          <option value="Punjab">Punjab</option>
                          <option value="Haryana">Haryana</option>
                          <option value="Andhra Pradesh">Andhra Pradesh</option>
                          <option value="Telangana">Telangana</option>
                          <option value="Gujarat">Gujarat</option>
                          <option value="Karnataka">Karnataka</option>
                          <option value="Uttar Pradesh">Uttar Pradesh</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">District *</label>
                        <input
                          type="text"
                          value={formData.district}
                          onChange={(e) => handleInputChange('district', sanitizeLettersOnly(e.target.value))}
                          placeholder="e.g. Nashik"
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                          required
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Pincode (6 Digits)</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={formData.pincode}
                          onChange={(e) => handleInputChange('pincode', sanitizeDigitsOnly(e.target.value, 6))}
                          placeholder="422001"
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono"
                        />
                        <span className="text-[10px] text-slate-400 mt-0.5 block">{formData.pincode.length}/6 digits</span>
                      </div>
                    </div>

                    <div className="flex justify-end pt-3">
                      <button
                        type="button"
                        onClick={handleNextToStep2}
                        className="flex items-center gap-1.5 px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                      >
                        <span>Proceed to Step 2</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Role-Specific Profile */}
                {step === 2 && (
                  <div className="space-y-3 animate-in fade-in duration-150">
                    <h4 className="font-bold text-sm text-slate-900">
                      Step 2: {selectedRole === 'farmer' ? 'Agricultural & Crop Profile' : selectedRole === 'fpo' ? 'FPO Aggregation Details' : 'Buyer Sourcing & Legal'}
                    </h4>

                    {selectedRole === 'farmer' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                              Land Area (Acres, Numbers only) *
                            </label>
                            <input
                              type="text"
                              inputMode="decimal"
                              value={formData.landAreaAcres}
                              onChange={(e) => handleInputChange('landAreaAcres', sanitizeDecimal(e.target.value))}
                              placeholder="e.g. 5.5"
                              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono"
                              required
                            />
                          </div>

                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                              Khasra / 7-12 Survey Number
                            </label>
                            <input
                              type="text"
                              value={formData.khasraNumber}
                              onChange={(e) => handleInputChange('khasraNumber', e.target.value)}
                              placeholder="e.g. KH-142/8B"
                              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Primary Crops Cultivated (comma separated)
                          </label>
                          <input
                            type="text"
                            value={formData.primaryCrops}
                            onChange={(e) => handleInputChange('primaryCrops', e.target.value.replace(/[^a-zA-Z\u0900-\u0D7F,\s]/g, ''))}
                            placeholder="e.g. Nashik Red Onion, Sharbati Wheat, Tomato, Grapes"
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                          />
                        </div>
                      </div>
                    )}

                    {selectedRole === 'fpo' && (
                      <div className="space-y-3">
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            FPO / Cooperative Name *
                          </label>
                          <input
                            type="text"
                            value={formData.fpoName}
                            onChange={(e) => handleInputChange('fpoName', e.target.value)}
                            placeholder="e.g. Sahyadri Agro Farmers Producer Co. Ltd."
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                            required
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                              FPO Registration No. / CIN
                            </label>
                            <input
                              type="text"
                              value={formData.fpoRegistrationNumber}
                              onChange={(e) => handleInputChange('fpoRegistrationNumber', sanitizeAlphanumericUpper(e.target.value, 25))}
                              placeholder="U01100MH2018PTC309124"
                              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono"
                            />
                          </div>

                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                              Member Farmer Count (Numbers only) *
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={formData.memberFarmerCount}
                              onChange={(e) => handleInputChange('memberFarmerCount', sanitizeDigitsOnly(e.target.value))}
                              placeholder="1450"
                              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">
                            Warehouse / Silo Storage Capacity (Metric Tons)
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={formData.warehouseCapacityMT}
                            onChange={(e) => handleInputChange('warehouseCapacityMT', sanitizeDigitsOnly(e.target.value))}
                            placeholder="3200"
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono"
                          />
                        </div>
                      </div>
                    )}

                    {selectedRole === 'buyer' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                              Company / Business Name *
                            </label>
                            <input
                              type="text"
                              value={formData.companyName}
                              onChange={(e) => handleInputChange('companyName', e.target.value)}
                              placeholder="e.g. BigBasket Fresh Logistics"
                              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                              required
                            />
                          </div>

                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                              Buyer Type
                            </label>
                            <select
                              value={formData.buyerType}
                              onChange={(e) => handleInputChange('buyerType', e.target.value)}
                              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                            >
                              <option value="Wholesaler">Wholesaler / Trader</option>
                              <option value="Retail Chain">Supermarket / Retail Chain</option>
                              <option value="Food Processor">Food Processor / Mill</option>
                              <option value="Exporter">Agri Exporter</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">GSTIN (15 Alphanumeric)</label>
                            <input
                              type="text"
                              value={formData.gstin}
                              onChange={(e) => handleInputChange('gstin', sanitizeAlphanumericUpper(e.target.value, 15))}
                              placeholder="27AABCB2212M1ZM"
                              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono uppercase"
                            />
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{formData.gstin.length}/15 chars</span>
                          </div>

                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                              FSSAI License No. (14 Digits)
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={formData.fssaiLicense}
                              onChange={(e) => handleInputChange('fssaiLicense', sanitizeDigitsOnly(e.target.value, 14))}
                              placeholder="10014022002765"
                              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono"
                            />
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{formData.fssaiLicense.length}/14 digits</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setFormError(null);
                          setStep(1);
                        }}
                        className="flex items-center gap-1 text-slate-600 hover:bg-slate-100 px-3 py-2 rounded-xl font-medium cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleNextToStep3}
                        className="flex items-center gap-1.5 px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                      >
                        <span>Proceed to Step 3</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: Bank & Escrow Settlement */}
                {step === 3 && (
                  <div className="space-y-3 animate-in fade-in duration-150">
                    <h4 className="font-bold text-sm text-slate-900">
                      Step 3: Direct Bank Account & KYC Setup
                    </h4>
                    <p className="text-slate-500 text-[11px]">
                      Required for instant direct payments, zero-commission escrow releases, and farm-gate transactions.
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Bank Account Number (9-18 Digits)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={formData.accountNumber}
                          onChange={(e) => handleInputChange('accountNumber', sanitizeDigitsOnly(e.target.value, 18))}
                          placeholder="e.g. 50100492817291"
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono"
                        />
                        <span className="text-[10px] text-slate-400 mt-0.5 block">Numbers only</span>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">IFSC Code (11 Chars)</label>
                        <input
                          type="text"
                          value={formData.ifscCode}
                          onChange={(e) => handleInputChange('ifscCode', sanitizeAlphanumericUpper(e.target.value, 11))}
                          placeholder="e.g. MAHB0001042"
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono uppercase"
                        />
                        <span className="text-[10px] text-slate-400 mt-0.5 block">{formData.ifscCode.length}/11 chars</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Bank Name (Letters only)</label>
                        <input
                          type="text"
                          value={formData.bankName}
                          onChange={(e) => handleInputChange('bankName', sanitizeLettersOnly(e.target.value))}
                          placeholder="e.g. Bank of Maharashtra"
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          UPI ID (Instant Small Payouts)
                        </label>
                        <input
                          type="text"
                          value={formData.upiId}
                          onChange={(e) => handleInputChange('upiId', e.target.value.toLowerCase().replace(/[^a-z0-9@._-]/g, ''))}
                          placeholder="e.g. farmer@upi"
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-mono"
                        />
                      </div>
                    </div>

                    <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 flex items-start gap-2 text-[11px] text-emerald-900">
                      <Shield className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>
                        Protected by 100% digital escrow under National Agricultural Electronic Guidelines.
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setFormError(null);
                          setStep(2);
                        }}
                        className="flex items-center gap-1 text-slate-600 hover:bg-slate-100 px-3 py-2 rounded-xl font-medium cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                            <span>Saving to Supabase Database...</span>
                          </>
                        ) : (
                          <>
                            <Database className="w-4 h-4 text-emerald-300" />
                            <span>Register & Save to Supabase</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
