import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Lock,
  Unlock,
  KeyRound,
  User,
  Mail,
  Phone,
  Building,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Eye,
  EyeOff,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const {
    isAdminSlotClaimed,
    registeredAdmin,
    registerAdminSlot,
    loginAdmin,
    resetAdminSlot,
    isLoading,
  } = useAuth();
  const { t } = useLanguage();

  // Mode: if slot is claimed, default to 'login'. If not claimed, default to 'register'.
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Registration form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('Chief Platform Administrator');
  const [department, setDepartment] = useState('National Agriculture Directorate');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityPin, setSecurityPin] = useState('');

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
      setSuccessMessage(null);
      setConfirmReset(false);
      if (!isAdminSlotClaimed) {
        setActiveTab('register');
      } else {
        setActiveTab('login');
        if (registeredAdmin?.email) {
          setLoginEmail(registeredAdmin.email);
        }
      }
    }
  }, [isOpen, isAdminSlotClaimed, registeredAdmin]);

  if (!isOpen) return null;

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (isAdminSlotClaimed) {
      setErrorMessage('The single administrator slot is already claimed. Additional admin accounts cannot be created.');
      return;
    }

    if (!name.trim() || name.trim().length < 2) {
      setErrorMessage('Please enter your full administrator name.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid administrator email address.');
      return;
    }

    const cleanedPhone = phone.replace(/\D/g, '');
    if (cleanedPhone.length < 10) {
      setErrorMessage('Please enter a valid 10-digit phone number.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMessage('Master password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify your password entry.');
      return;
    }

    try {
      const res = await registerAdminSlot({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        designation: designation.trim(),
        department: department.trim(),
        accessKey: securityPin.trim(),
      });

      if (res.success) {
        setSuccessMessage('Administrator account created! You now own the sole master admin slot.');
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 800);
      } else {
        setErrorMessage(res.message || 'Failed to claim admin slot.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error creating admin account.');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!loginEmail.trim() || !loginEmail.includes('@')) {
      setErrorMessage('Please enter a valid administrator email.');
      return;
    }

    try {
      const res = await loginAdmin(loginEmail.trim(), loginPassword);
      if (res.success) {
        setSuccessMessage('Administrator verified! Redirecting to Admin Console...');
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 600);
      } else {
        setErrorMessage(res.message || 'Invalid administrator credentials.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed.');
    }
  };

  const handleResetSlot = () => {
    resetAdminSlot();
    setConfirmReset(false);
    setActiveTab('register');
    setSuccessMessage('Administrator slot has been unlocked. You can now register a new admin account.');
  };

  return (
    <div
      id="admin-auth-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-inner">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 font-semibold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> FasalCart Security Gate
              </span>
              <h2 className="text-xl font-bold text-white tracking-tight">
                {isAdminSlotClaimed
                  ? 'Administrator Authentication'
                  : 'Master Administrator Setup'}
              </h2>
            </div>
          </div>

          <p className="text-xs text-slate-300 max-w-sm leading-relaxed mt-1">
            {isAdminSlotClaimed
              ? 'Authorized administrative portal. Access is restricted to the single verified master administrator.'
              : 'Claim the sole administrator slot. Once created, no further admin accounts can be created.'}
          </p>

          {/* Slot Status Indicator Pill */}
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border shadow-xs">
            {isAdminSlotClaimed ? (
              <span className="flex items-center gap-1.5 text-amber-300 bg-amber-950/60 border-amber-600/50 px-2.5 py-0.5 rounded-full">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Single Slot Claimed & Locked (1/1)</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-emerald-300 bg-emerald-950/60 border-emerald-600/50 px-2.5 py-0.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>1 Slot Available — Open for Registration</span>
              </span>
            )}
          </div>
        </div>

        {/* Tab Toggle if both are possible */}
        <div className="flex border-b border-slate-200 bg-slate-50/80 px-6 pt-3 gap-4">
          <button
            onClick={() => {
              setActiveTab('login');
              setErrorMessage(null);
            }}
            className={`pb-3 text-xs font-bold transition-all relative flex items-center gap-1.5 ${
              activeTab === 'login'
                ? 'text-slate-900 border-b-2 border-emerald-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
            <span>Admin Sign In</span>
          </button>

          {!isAdminSlotClaimed ? (
            <button
              onClick={() => {
                setActiveTab('register');
                setErrorMessage(null);
              }}
              className={`pb-3 text-xs font-bold transition-all relative flex items-center gap-1.5 ${
                activeTab === 'register'
                  ? 'text-slate-900 border-b-2 border-emerald-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Claim Admin Slot (1 Slot)</span>
            </button>
          ) : (
            <span
              className="pb-3 text-xs font-medium text-slate-400 flex items-center gap-1.5 cursor-not-allowed"
              title="Admin slot is already claimed"
            >
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>Signup Locked (Slot Full)</span>
            </span>
          )}
        </div>

        {/* Form Body */}
        <div className="p-6">
          {errorMessage && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5 animate-in fade-in duration-150">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2.5 animate-in fade-in duration-150">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* REGISTER MODE (Claim Single Admin Slot) */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="bg-emerald-50/70 border border-emerald-200 p-3.5 rounded-xl text-xs text-emerald-950 space-y-1">
                <p className="font-bold flex items-center gap-1.5 text-emerald-900">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Single Administrator Slot Provisioning
                </p>
                <p className="text-emerald-800 text-[11px] leading-relaxed">
                  Enter your credentials below to create your official administrator account. Once registered, this slot will be permanently locked against any other administrator signups.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Administrator Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Yuvraj (Master Administrator)"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Official Admin Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@fasalcart.gov.in"
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Contact Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98000 00000"
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Designation / Title
                  </label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="Chief Administrator"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Ministry / Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="National Agri Directorate"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Master Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Confirm Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-3 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isLoading ? 'Registering Admin...' : 'Claim & Lock Master Admin Account'}</span>
              </button>
            </form>
          )}

          {/* LOGIN MODE (Sign In to Existing Master Admin) */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {isAdminSlotClaimed ? (
                <div className="bg-slate-900 text-white p-3.5 rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold flex items-center gap-1.5 text-emerald-400">
                      <Lock className="w-3.5 h-3.5" /> Verified Master Admin Account
                    </span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      Slot Locked
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px]">
                    Registered Administrator:{' '}
                    <strong className="text-white">
                      {registeredAdmin ? registeredAdmin.name : 'Dr. Rameshwar Rao (Default Admin)'}
                    </strong>
                  </p>
                </div>
              ) : (
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs text-amber-900">
                  <p className="font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    No Custom Admin Registered Yet
                  </p>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    You can sign in with the default admin account (admin@fasalcart.gov.in) or click{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('register')}
                      className="font-bold underline text-amber-950"
                    >
                      Claim Slot
                    </button>{' '}
                    to create your own dedicated admin login.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@fasalcart.gov.in"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Master Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full pl-9 pr-9 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-3 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Unlock className="w-4 h-4 text-emerald-400" />
                <span>{isLoading ? 'Authenticating...' : 'Sign In as Administrator'}</span>
              </button>

              {/* Maintenance: Unlock / Reset Slot if claimed */}
              {isAdminSlotClaimed && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Need to transfer admin ownership?</span>
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="text-amber-700 hover:text-amber-900 font-semibold underline"
                    >
                      Reset Slot
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetSlot}
                        className="text-rose-600 font-bold hover:underline"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="text-slate-400 hover:text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
