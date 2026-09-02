import React, { useState } from 'react';
import {
  X,
  User as UserIcon,
  ShieldCheck,
  Building,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Layers,
  Award,
  CheckCircle2,
  Calendar,
  Save,
  Sparkles,
  QrCode,
  FileCheck,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { User } from '../../types';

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

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDashboard?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, onOpenDashboard }) => {
  const { user, updateUser, role, switchRole } = useAuth();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'profile' | 'kyc' | 'banking' | 'settings'>('profile');
  const [isSaved, setIsSaved] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: user?.name || 'Ramesh Patil',
    email: user?.email || 'ramesh.farmer@fasalcart.in',
    phone: user?.phone ? user.phone.replace('+91', '').trim() : '9823045678',
    villageOrCity: user?.location?.villageOrCity || 'Pimpalgaon Baswant',
    district: user?.location?.district || 'Nashik',
    state: user?.location?.state || 'Maharashtra',
    pincode: user?.location?.pincode || '422209',
    // Farmer
    landAreaAcres: user?.landAreaAcres?.toString() || '8.5',
    khasraNumber: user?.khasraNumber || 'KH-142/8B',
    primaryCrops: user?.primaryCrops?.join(', ') || 'Onion, Sharbati Wheat, Tomato',
    // FPO
    fpoName: user?.fpoName || 'Sahyadri Agro Farmers Producer Co. Ltd.',
    fpoRegistrationNumber: user?.fpoRegistrationNumber || 'U01100MH2018PTC309124',
    memberFarmerCount: user?.memberFarmerCount?.toString() || '1450',
    warehouseCapacityMT: user?.warehouseCapacityMT?.toString() || '3200',
    // Buyer
    companyName: user?.companyName || 'BigBasket Fresh Agri Sourcing',
    buyerType: user?.buyerType || 'Retail Chain',
    gstin: user?.gstin || '27AABCR9912K1Z9',
    fssaiLicense: user?.fssaiLicense || '10018022009871',
    // Bank
    accountNumber: user?.bankAccount?.accountNumber || '50100492817291',
    ifscCode: user?.bankAccount?.ifscCode || 'HDFC0001042',
    bankName: user?.bankAccount?.bankName || 'HDFC Bank Ltd (Pimpalgaon Branch)',
    upiId: user?.bankAccount?.upiId || 'ramesh.patil@okhdfcbank',
  });

  if (!isOpen || !user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setErrorMessage('Please enter a valid full name (letters and spaces only).');
      return;
    }
    if (!formData.phone || formData.phone.length !== 10) {
      setErrorMessage('Please enter a valid 10-digit mobile phone number (numbers only).');
      return;
    }
    if (formData.pincode && formData.pincode.length !== 6) {
      setErrorMessage('Pincode must be exactly 6 digits.');
      return;
    }

    if (updateUser) {
      const updated: Partial<User> = {
        name: formData.name,
        email: formData.email,
        phone: `+91 ${formData.phone}`,
        location: {
          villageOrCity: formData.villageOrCity,
          district: formData.district,
          state: formData.state,
          pincode: formData.pincode,
        },
        landAreaAcres: Number(formData.landAreaAcres) || undefined,
        khasraNumber: formData.khasraNumber,
        primaryCrops: formData.primaryCrops.split(',').map((s) => s.trim()),
        fpoName: formData.fpoName,
        fpoRegistrationNumber: formData.fpoRegistrationNumber,
        memberFarmerCount: Number(formData.memberFarmerCount) || undefined,
        warehouseCapacityMT: Number(formData.warehouseCapacityMT) || undefined,
        companyName: formData.companyName,
        buyerType: formData.buyerType as any,
        gstin: formData.gstin,
        fssaiLicense: formData.fssaiLicense,
        bankAccount: {
          accountNumber: formData.accountNumber,
          ifscCode: formData.ifscCode,
          bankName: formData.bankName,
          upiId: formData.upiId,
        },
      };
      updateUser(updated);
    }
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col text-left">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-emerald-950/40 border border-emerald-400/30">
              {formData.name.charAt(0)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold font-display">{formData.name}</h2>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-400/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>KYC Verified</span>
                </span>
              </div>
              <div className="text-xs text-slate-300 flex items-center gap-3">
                <span className="capitalize font-medium text-amber-300">
                  {role === 'farmer' ? '🌾 Verified Farmer (Kisan)' : role === 'fpo' ? '🏢 Producer Org (FPO)' : role === 'buyer' ? '🛒 Wholesale Buyer' : '🛡️ Platform Admin'}
                </span>
                <span>•</span>
                <span className="font-mono text-slate-400">ID: {user.id}</span>
                <span>•</span>
                <span className="text-emerald-400 font-semibold">★ {user.rating || 4.9} Trust Score</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-200 bg-slate-50 text-xs font-semibold">
          {[
            { id: 'profile', label: 'Personal & Entity Info', icon: UserIcon },
            { id: 'kyc', label: 'KYC & Land / Tax Records', icon: FileCheck },
            { id: 'banking', label: 'Bank & Direct Settlement', icon: CreditCard },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-2.5 px-3.5 border-b-2 font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'border-emerald-600 text-emerald-800 bg-white rounded-t-xl'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body & Forms */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          {errorMessage && (
            <div className="bg-rose-50 border border-rose-300 text-rose-900 p-3.5 rounded-xl flex items-center gap-2 font-semibold animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {isSaved && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3.5 rounded-xl flex items-center gap-2 font-semibold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Profile records updated and synced successfully!</span>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Full Name / Primary Contact *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      setErrorMessage(null);
                      setFormData({ ...formData, name: sanitizeLettersOnly(e.target.value) });
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    placeholder="e.g. Ramesh Patil"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Alphabetic letters & spaces only</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Phone Number (10 Digits) *</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-500 font-semibold text-xs select-none">+91</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.phone}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setFormData({ ...formData, phone: sanitizeDigitsOnly(e.target.value, 10) });
                      }}
                      className="w-full pl-11 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                      placeholder="9823045678"
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                    <span>Numbers only</span>
                    <span>{formData.phone.length}/10</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Village / City</label>
                  <input
                    type="text"
                    value={formData.villageOrCity}
                    onChange={(e) => setFormData({ ...formData, villageOrCity: sanitizeLettersOnly(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: sanitizeLettersOnly(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">State & PIN Code</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: sanitizeLettersOnly(e.target.value) })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: sanitizeDigitsOnly(e.target.value, 6) })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-medium"
                      placeholder="6 Digits"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'kyc' && (
            <div className="space-y-4">
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-900 text-xs">Aadhaar & Land Title Verified</h4>
                  <p className="text-[11px] text-slate-600">
                    Your KYC documentation is validated through Agristack and State Land Record registries (7/12 & Khasra).
                  </p>
                </div>
              </div>

              {role === 'farmer' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Land Holding (Acres, Numbers only)</label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={formData.landAreaAcres}
                      onChange={(e) => setFormData({ ...formData, landAreaAcres: sanitizeDecimal(e.target.value) })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Khasra / 7/12 Survey Number</label>
                    <input
                      type="text"
                      value={formData.khasraNumber}
                      onChange={(e) => setFormData({ ...formData, khasraNumber: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Primary Cultivated Crops</label>
                    <input
                      type="text"
                      value={formData.primaryCrops}
                      onChange={(e) => setFormData({ ...formData, primaryCrops: e.target.value.replace(/[^a-zA-Z\u0900-\u0D7F,\s]/g, '') })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                    />
                  </div>
                </div>
              )}

              {role === 'fpo' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">FPO Name</label>
                    <input
                      type="text"
                      value={formData.fpoName}
                      onChange={(e) => setFormData({ ...formData, fpoName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">FPO Registration CIN / ROC</label>
                    <input
                      type="text"
                      value={formData.fpoRegistrationNumber}
                      onChange={(e) => setFormData({ ...formData, fpoRegistrationNumber: sanitizeAlphanumericUpper(e.target.value, 25) })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Member Farmer Count (Numbers only)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.memberFarmerCount}
                      onChange={(e) => setFormData({ ...formData, memberFarmerCount: sanitizeDigitsOnly(e.target.value) })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Warehouse Capacity (MT, Numbers only)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.warehouseCapacityMT}
                      onChange={(e) => setFormData({ ...formData, warehouseCapacityMT: sanitizeDigitsOnly(e.target.value) })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                </div>
              )}

              {role === 'buyer' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Company / Enterprise Name</label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">GSTIN Number (15 Chars)</label>
                    <input
                      type="text"
                      value={formData.gstin}
                      onChange={(e) => setFormData({ ...formData, gstin: sanitizeAlphanumericUpper(e.target.value, 15) })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">FSSAI License (14 Digits)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.fssaiLicense}
                      onChange={(e) => setFormData({ ...formData, fssaiLicense: sanitizeDigitsOnly(e.target.value, 14) })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'banking' && (
            <div className="space-y-4">
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex items-start gap-3">
                <CreditCard className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-900 text-xs">Direct Digital Escrow & UPI Settlement</h4>
                  <p className="text-[11px] text-slate-600">
                    Payouts from verified buyer orders are credited directly to your bank account within T+1 hours of delivery confirmation.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Bank Account Number (9-18 Digits) *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formData.accountNumber}
                    onChange={(e) => setFormData({ ...formData, accountNumber: sanitizeDigitsOnly(e.target.value, 18) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">IFSC Code (11 Chars) *</label>
                  <input
                    type="text"
                    value={formData.ifscCode}
                    onChange={(e) => setFormData({ ...formData, ifscCode: sanitizeAlphanumericUpper(e.target.value, 11) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Bank Name & Branch</label>
                  <input
                    type="text"
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: sanitizeLettersOnly(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">UPI ID (VPA)</label>
                  <input
                    type="text"
                    value={formData.upiId}
                    onChange={(e) => setFormData({ ...formData, upiId: e.target.value.toLowerCase().replace(/[^a-z0-9@._-]/g, '') })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer Controls */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {onOpenDashboard && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDashboard();
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-emerald-700" />
                <span>Open Full Role Dashboard</span>
              </button>
            )}

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md shadow-emerald-900/20 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
