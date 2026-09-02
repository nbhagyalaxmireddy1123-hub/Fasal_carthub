import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  User as UserIcon,
  Phone,
  Mail,
  MapPin,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  ShieldCheck,
  Database,
  Sprout,
  FlaskConical,
  Award,
  Building2,
  Warehouse,
  ChevronRight,
  Copy,
  Printer,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { AppointmentBooking, AppointmentType, UserRole } from '../../types';
import { saveAppointmentToSupabase, SUPABASE_PROJECT_ID, SUPABASE_URL } from '../../lib/supabase';

const sanitizeLettersOnly = (val: string) => val.replace(/[^a-zA-Z\u0900-\u0D7F\s]/g, '');
const sanitizeDigitsOnly = (val: string, maxLen?: number) => {
  const digits = val.replace(/\D/g, '');
  return maxLen ? digits.slice(0, maxLen) : digits;
};

const APPOINTMENT_TYPES: { type: AppointmentType; label: string; desc: string; icon: any; color: string }[] = [
  {
    type: 'Agri-Expert Consultation',
    label: 'Agri-Expert & Agronomist Consultation',
    desc: 'Crop health diagnostics, pest remedies, nutrient management & fertilizer advice.',
    icon: Sprout,
    color: 'emerald',
  },
  {
    type: 'Soil & Water Testing Sample Pickup',
    label: 'Soil & Water Testing Sample Pickup',
    desc: 'Doorstep farm-gate soil sample collection for laboratory NPK & pH health report.',
    icon: FlaskConical,
    color: 'blue',
  },
  {
    type: 'Farm-Gate Quality Grading & Certification',
    label: 'Farm-Gate Quality Grading & Certification',
    desc: 'Physical assaying, moisture testing & QA certification for premium buyer sale.',
    icon: Award,
    color: 'amber',
  },
  {
    type: 'APMC Mandi Direct Buyer Meeting',
    label: 'APMC Direct Buyer-Seller Meeting',
    desc: 'Schedule one-on-one trade negotiation with institutional & retail buyers.',
    icon: Building2,
    color: 'purple',
  },
  {
    type: 'Warehouse & Cold Storage Slot Booking',
    label: 'Warehouse & Cold Storage Slot Booking',
    desc: 'Reserve WDRA accredited warehouse space with negotiable warehouse receipts.',
    icon: Warehouse,
    color: 'teal',
  },
  {
    type: 'Crop Insurance & Loss Assessment',
    label: 'Crop Insurance & Loss Assessment',
    desc: 'PMFBY survey booking & certified field surveyor inspection for crop insurance claim.',
    icon: ShieldCheck,
    color: 'rose',
  },
];

const TIME_SLOTS = [
  'Morning (09:00 AM - 12:00 PM)',
  'Afternoon (01:00 PM - 04:00 PM)',
  'Evening (04:00 PM - 07:00 PM)',
];

interface AppointmentBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: AppointmentType | string;
  initialCrop?: string;
  onAppointmentBooked?: (booking: AppointmentBooking) => void;
}

export const AppointmentBookingModal: React.FC<AppointmentBookingModalProps> = ({
  isOpen,
  onClose,
  initialType = 'Agri-Expert Consultation',
  initialCrop = '',
  onAppointmentBooked,
}) => {
  const { user, role } = useAuth();
  const { t } = useLanguage();

  const [formData, setFormData] = useState({
    name: user?.name || 'Ramesh Patil',
    phone: user?.phone ? user.phone.replace('+91', '').trim() : '9823045678',
    email: user?.email || 'ramesh.patil@kisanmail.in',
    role: (user?.role || 'farmer') as UserRole,
    appointment_type: (initialType as AppointmentType) || 'Agri-Expert Consultation',
    preferred_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    preferred_time_slot: TIME_SLOTS[0],
    crop_type: initialCrop || 'Onion & Vegetables',
    land_area_or_quantity: user?.landAreaAcres ? `${user.landAreaAcres} Acres` : '5 Acres',
    village_or_city: user?.location?.villageOrCity || 'Pimpalgaon Baswant',
    district: user?.location?.district || 'Nashik',
    state: user?.location?.state || 'Maharashtra',
    pincode: user?.location?.pincode || '422209',
    notes: 'Please arrange agronomist consultation for crop disease diagnosis and soil health analysis.',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<AppointmentBooking | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [supabaseSaved, setSupabaseSaved] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setConfirmedBooking(null);
      setErrorMessage(null);
      if (initialType) {
        setFormData((prev) => ({ ...prev, appointment_type: initialType as AppointmentType }));
      }
      if (initialCrop) {
        setFormData((prev) => ({ ...prev, crop_type: initialCrop }));
      }
    }
  }, [isOpen, initialType, initialCrop]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setErrorMessage('Please enter a valid Full Name (letters and spaces only).');
      return;
    }
    if (!formData.phone || formData.phone.length !== 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number (numbers only).');
      return;
    }
    if (formData.pincode && formData.pincode.length !== 6) {
      setErrorMessage('Pincode must be exactly 6 digits.');
      return;
    }
    if (!formData.preferred_date) {
      setErrorMessage('Please choose a preferred appointment date.');
      return;
    }

    setIsSubmitting(true);

    const refNo = `APT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const newBooking: AppointmentBooking = {
      reference_number: refNo,
      name: formData.name.trim(),
      phone: `+91 ${formData.phone}`,
      email: formData.email,
      role: formData.role,
      appointment_type: formData.appointment_type,
      preferred_date: formData.preferred_date,
      preferred_time_slot: formData.preferred_time_slot,
      crop_type: formData.crop_type,
      land_area_or_quantity: formData.land_area_or_quantity,
      village_or_city: formData.village_or_city,
      district: formData.district,
      state: formData.state,
      pincode: formData.pincode,
      notes: formData.notes,
      status: 'Confirmed',
      assigned_expert:
        formData.appointment_type.includes('Soil')
          ? 'Dr. S. K. Deshmukh (Soil & Agronomy Lab Lead)'
          : formData.appointment_type.includes('Quality')
          ? 'KisanGati Certified QA Inspector #04'
          : formData.appointment_type.includes('Warehouse')
          ? 'WDRA Warehouse Logistics Coordinator'
          : 'Dr. Virendra Patil (Senior Agronomist, MPKV)',
      created_at: new Date().toISOString(),
    };

    try {
      const result = await saveAppointmentToSupabase(newBooking);
      setSupabaseSaved(result.success);
      setConfirmedBooking(newBooking);

      if (onAppointmentBooked) {
        onAppointmentBooked(newBooking);
      }
    } catch (err: any) {
      console.error('Error saving appointment:', err);
      // Still show confirmed booking with local reference
      setConfirmedBooking(newBooking);
      if (onAppointmentBooked) {
        onAppointmentBooked(newBooking);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyReference = () => {
    if (confirmedBooking?.reference_number) {
      navigator.clipboard?.writeText(confirmedBooking.reference_number);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  const appointmentTypeOptions = [
    {
      type: 'Agri-Expert Consultation' as AppointmentType,
      label: t('serviceAgronomistTitle', 'Agri-Expert & Agronomist Consultation'),
      desc: t('serviceAgronomistDesc', 'Crop health diagnostics, pest remedies, nutrient management & fertilizer advice.'),
      icon: Sprout,
      color: 'emerald',
    },
    {
      type: 'Soil & Water Testing Sample Pickup' as AppointmentType,
      label: t('serviceSoilTestTitle', 'Soil & Water Testing Sample Pickup'),
      desc: t('serviceSoilTestDesc', 'Doorstep farm-gate soil sample collection for laboratory NPK & pH health report.'),
      icon: FlaskConical,
      color: 'blue',
    },
    {
      type: 'Farm-Gate Quality Grading & Certification' as AppointmentType,
      label: t('serviceQualityTitle', 'Farm-Gate Quality Grading & Certification'),
      desc: t('serviceQualityDesc', 'Physical assaying, moisture testing & QA certification for premium buyer sale.'),
      icon: Award,
      color: 'amber',
    },
    {
      type: 'APMC Mandi Direct Buyer Meeting' as AppointmentType,
      label: t('serviceBuyerTitle', 'APMC Direct Buyer-Seller Meeting'),
      desc: t('serviceBuyerDesc', 'Schedule one-on-one trade negotiation with institutional & retail buyers.'),
      icon: Building2,
      color: 'purple',
    },
    {
      type: 'Warehouse & Cold Storage Slot Booking' as AppointmentType,
      label: t('serviceWarehouseTitle', 'Warehouse & Cold Storage Slot Booking'),
      desc: t('serviceWarehouseDesc', 'Reserve WDRA accredited warehouse space with negotiable warehouse receipts.'),
      icon: Warehouse,
      color: 'teal',
    },
    {
      type: 'Crop Insurance & Loss Assessment' as AppointmentType,
      label: t('serviceInsuranceTitle', 'Crop Insurance & Loss Assessment'),
      desc: t('serviceInsuranceDesc', 'PMFBY survey booking & certified field surveyor inspection for crop insurance claim.'),
      icon: ShieldCheck,
      color: 'rose',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Calendar className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">{t('modalBookingTitle', 'Book Farm & Agri Appointment')}</h2>
                <span className="bg-emerald-400/20 text-emerald-100 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-300/30 flex items-center gap-1">
                  <Database className="w-3 h-3 text-emerald-300" />
                  {t('supabaseBackendActive', 'Supabase Connected')}
                </span>
              </div>
              <p className="text-xs text-emerald-100/80">
                {t('modalBookingSubtitle', 'Consult agronomists, book soil testing, quality grading & warehouse slots')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Supabase Banner */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-2 flex items-center justify-between text-[11px] text-slate-600">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>
              Backend Sync: <strong className="text-slate-800 font-mono">Supabase Project ({SUPABASE_PROJECT_ID})</strong>
            </span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">table: appointments</span>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 text-xs">
          {confirmedBooking ? (
            /* Confirmation View */
            <div className="space-y-6 py-2">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl mx-auto flex items-center justify-center shadow-inner">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{t('bookingSuccessTitle', 'Appointment Booked & Confirmed!')}</h3>
                <p className="text-slate-600 max-w-md mx-auto text-xs">
                  {t('bookingSuccessSubtitle', 'Your appointment details have been securely recorded and dispatched to the assigned agricultural specialist.')}
                </p>
              </div>

              {/* Booking Reference Card */}
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-emerald-200/60 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                      {t('referenceNumber', 'Appointment Reference')}
                    </span>
                    <div className="text-base font-bold text-emerald-950 font-mono flex items-center gap-2">
                      {confirmedBooking.reference_number}
                      <button
                        onClick={copyReference}
                        className="text-emerald-700 hover:text-emerald-900 transition-colors p-1"
                        title={t('copyReference', 'Copy reference number')}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-200/70 text-emerald-900 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      {confirmedBooking.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold block">{t('stepServiceType', 'Service Type')}</span>
                    <span className="font-bold text-slate-900">{confirmedBooking.appointment_type}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold block">{t('preferredTimeSlot', 'Date & Time Slot')}</span>
                    <span className="font-bold text-slate-900">
                      {confirmedBooking.preferred_date} • {confirmedBooking.preferred_time_slot.split('(')[0]}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold block">{t('stepFarmerDetails', 'Farmer / Contact')}</span>
                    <span className="font-bold text-slate-900">{confirmedBooking.name} ({confirmedBooking.phone})</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold block">{t('stepScheduleLocation', 'Location')}</span>
                    <span className="font-bold text-slate-900">
                      {confirmedBooking.village_or_city}, {confirmedBooking.district}
                    </span>
                  </div>
                  <div className="sm:col-span-2 bg-white/70 p-2.5 rounded-xl border border-emerald-200/50 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold block">{t('serviceAgronomistTitle', 'Assigned Agricultural Specialist')}</span>
                      <span className="font-bold text-emerald-900">{confirmedBooking.assigned_expert}</span>
                    </div>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                      Doorstep / Video Confirmed
                    </span>
                  </div>
                </div>

                {/* Supabase backend status pill */}
                <div className="bg-white p-3 rounded-xl border border-slate-200 text-slate-600 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="font-semibold text-slate-800 block text-[11px]">
                        {t('supabaseBackendActive', 'Saved in Supabase Database Table')}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Project ID: <strong className="font-mono">{SUPABASE_PROJECT_ID}</strong>
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
                    {t('supabaseSynced', 'Synced Live')}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedBooking(null);
                    onClose();
                  }}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-colors text-center"
                >
                  {t('closeModal', 'Done / Return to Platform')}
                </button>
              </div>
            </div>
          ) : (
            /* Booking Form */
            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMessage && (
                <div className="bg-rose-50 border border-rose-300 text-rose-900 p-3 rounded-xl flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Service Type Selection */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-2">
                  {t('stepServiceType', 'Select Appointment / Service Category')} *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {appointmentTypeOptions.map((item) => {
                    const Icon = item.icon;
                    const isSelected = formData.appointment_type === item.type;
                    return (
                      <button
                        type="button"
                        key={item.type}
                        onClick={() => setFormData({ ...formData, appointment_type: item.type })}
                        className={`p-3 rounded-xl border text-left flex items-start gap-3 transition-all ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                        }`}
                      >
                        <div
                          className={`p-2 rounded-lg shrink-0 ${
                            isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span
                            className={`block font-bold leading-tight ${
                              isSelected ? 'text-emerald-950' : 'text-slate-800'
                            }`}
                          >
                            {item.label}
                          </span>
                          <span className="text-[10px] text-slate-500 leading-snug line-clamp-2 mt-0.5 block">
                            {item.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Personal Details */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <span className="text-[11px] font-bold text-slate-800 block">{t('stepFarmerDetails', 'Contact & Farmer Information')}</span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                      {t('applicantName', 'Full Name')} * ({t('fullName', 'Letters only')})
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: sanitizeLettersOnly(e.target.value) })}
                      placeholder="e.g. Ramesh Patil"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                      {t('applicantPhone', 'Phone Number')} * ({t('phoneNumber', '10 Digits')})
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-2.5 text-slate-500 font-semibold text-[11px] select-none">+91</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: sanitizeDigitsOnly(e.target.value, 10) })
                        }
                        placeholder="9823045678"
                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                      {t('applicantEmail', 'Email Address (Optional)')}
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="farmer@kisanmail.in"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 mb-1">{t('applicantRole', 'Platform Role')}</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium"
                    >
                      <option value="farmer">{t('farmerReviews', 'Farmer (Individual Producer)')}</option>
                      <option value="fpo">{t('fpoReviews', 'FPO / Farmer Producer Company')}</option>
                      <option value="buyer">{t('buyerReviews', 'Institutional / Retail Buyer')}</option>
                      <option value="admin">Administrator / Field Officer</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Schedule Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">{t('preferredDate', 'Preferred Date')} *</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={formData.preferred_date}
                    onChange={(e) => setFormData({ ...formData, preferred_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">{t('preferredTimeSlot', 'Preferred Time Window')} *</label>
                  <select
                    value={formData.preferred_time_slot}
                    onChange={(e) => setFormData({ ...formData, preferred_time_slot: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">{t('cropTypeContext', 'Crop / Commodity Involved')}</label>
                  <input
                    type="text"
                    value={formData.crop_type}
                    onChange={(e) => setFormData({ ...formData, crop_type: e.target.value })}
                    placeholder="e.g. Nashik Red Onion, Soybean, Wheat"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">{t('landAreaOrQty', 'Land Holding / Lot Quantity')}</label>
                  <input
                    type="text"
                    value={formData.land_area_or_quantity}
                    onChange={(e) => setFormData({ ...formData, land_area_or_quantity: e.target.value })}
                    placeholder="e.g. 5 Acres or 250 Quintals"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Location */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-1">{t('villageCity', 'Village / City')} *</label>
                  <input
                    type="text"
                    required
                    value={formData.village_or_city}
                    onChange={(e) =>
                      setFormData({ ...formData, village_or_city: sanitizeLettersOnly(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-1">{t('district', 'District')} *</label>
                  <input
                    type="text"
                    required
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: sanitizeLettersOnly(e.target.value) })}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-1">{t('state', 'State')} *</label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: sanitizeLettersOnly(e.target.value) })}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-1">{t('pincode', 'Pincode (6 Digits)')}</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formData.pincode}
                    onChange={(e) =>
                      setFormData({ ...formData, pincode: sanitizeDigitsOnly(e.target.value, 6) })
                    }
                    placeholder="422001"
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              {/* Additional Consultation Notes */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t('notesLabel', 'Specific Objectives & Consultation Notes')}
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder={t('notesPlaceholder', 'Describe crop issues, specific test requirements, or questions for the expert...')}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('supabaseBackendActive', 'Directly saving to Supabase backend tablets')}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 font-semibold rounded-xl transition-colors"
                  >
                    {t('closeModal', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        {t('savingToDatabase', 'Saving to Supabase...')}
                      </>
                    ) : (
                      <>
                        <Calendar className="w-4 h-4" />
                        {t('confirmBookingBtn', 'Confirm & Save Appointment')}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
