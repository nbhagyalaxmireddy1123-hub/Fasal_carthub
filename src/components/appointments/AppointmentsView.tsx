import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  User as UserIcon,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Plus,
  Database,
  Sprout,
  FlaskConical,
  Award,
  Building2,
  Warehouse,
  ShieldCheck,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  Code2,
  Copy,
  Check,
} from 'lucide-react';
import { AppointmentBooking, UserRole } from '../../types';
import { SUPABASE_PROJECT_ID, SUPABASE_URL } from '../../lib/supabase';
import { useLanguage } from '../../context/LanguageContext';

interface AppointmentsViewProps {
  appointments: AppointmentBooking[];
  onOpenBookingModal: (initialType?: string) => void;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  appointments,
  onOpenBookingModal,
  onRefresh,
  isLoading,
}) => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showSqlGuide, setShowSqlGuide] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const sqlSchema = `-- Supabase Table Creation Script for FasalCart
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  reference_number TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  role TEXT DEFAULT 'farmer',
  appointment_type TEXT NOT NULL,
  preferred_date TEXT NOT NULL,
  preferred_time_slot TEXT NOT NULL,
  crop_type TEXT,
  land_area_or_quantity TEXT,
  village_or_city TEXT NOT NULL,
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT,
  notes TEXT,
  status TEXT DEFAULT 'Confirmed',
  assigned_expert TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable Row Level Security (Optional: Allow public insert & read for demo)
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read" ON appointments FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON appointments FOR INSERT WITH CHECK (true);`;

  const copySql = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const filteredAppointments = appointments.filter((appt) => {
    const matchesSearch =
      appt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appt.phone.includes(searchTerm) ||
      (appt.reference_number && appt.reference_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (appt.crop_type && appt.crop_type.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (appt.district && appt.district.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'All' || appt.status === statusFilter;
    const matchesType = typeFilter === 'All' || appt.appointment_type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const getIconForType = (type: string) => {
    if (type.includes('Soil')) return FlaskConical;
    if (type.includes('Quality')) return Award;
    if (type.includes('Buyer')) return Building2;
    if (type.includes('Warehouse')) return Warehouse;
    if (type.includes('Insurance')) return ShieldCheck;
    return Sprout;
  };

  const serviceCards = [
    {
      title: t('serviceAgronomistTitle', 'Agronomist Advice'),
      desc: t('serviceAgronomistDesc', 'Disease & pest consultation'),
      icon: Sprout,
      type: 'Agri-Expert Consultation',
      color: 'emerald',
    },
    {
      title: t('serviceSoilTestTitle', 'Soil Sample Pickup'),
      desc: t('serviceSoilTestDesc', 'Lab health test report'),
      icon: FlaskConical,
      type: 'Soil & Water Testing Sample Pickup',
      color: 'blue',
    },
    {
      title: t('serviceQualityTitle', 'QA Assaying & Cert'),
      desc: t('serviceQualityDesc', 'Physical grading for export'),
      icon: Award,
      type: 'Farm-Gate Quality Grading & Certification',
      color: 'amber',
    },
    {
      title: t('serviceWarehouseTitle', 'Warehouse Booking'),
      desc: t('serviceWarehouseDesc', 'WDRA verified slot'),
      icon: Warehouse,
      type: 'Warehouse & Cold Storage Slot Booking',
      color: 'teal',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner with Supabase Integration Badge */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-700/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-400/30 flex items-center gap-1">
                <Database className="w-3.5 h-3.5" />
                {t('supabaseBackendActive', 'Supabase Backend Active')}
              </span>
              <span className="text-xs text-emerald-200/70 font-mono">
                Project ID: {SUPABASE_PROJECT_ID}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {t('appointmentsTitle', 'Agri Consultations & Field Appointments')}
            </h1>
            <p className="text-emerald-100/80 text-sm max-w-2xl mt-1">
              {t(
                'appointmentsSubtitle',
                'Book agronomist consultations, doorstep soil testing sample pickups, farm-gate quality grading, and cold storage slots directly saved to Supabase backend.'
              )}
            </p>
            <button
              onClick={() => setShowSqlGuide(!showSqlGuide)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-emerald-300 hover:text-white bg-emerald-800/60 hover:bg-emerald-800 px-3 py-1 rounded-lg border border-emerald-600/40 transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{showSqlGuide ? 'Hide Supabase Schema SQL' : 'View Supabase Table Schema & SQL'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isLoading}
                className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all border border-white/20 flex items-center gap-1.5 text-xs font-semibold"
                title="Refresh from Supabase"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{t('syncBtn', 'Sync')}</span>
              </button>
            )}
            <button
              onClick={() => onOpenBookingModal()}
              className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" />
              {t('bookNewAppointment', 'Book New Appointment')}
            </button>
          </div>
        </div>

        {/* Collapsible Supabase SQL Schema Details */}
        {showSqlGuide && (
          <div className="mt-6 pt-6 border-t border-emerald-700/60 bg-emerald-950/60 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider block">
                  Supabase PostgreSQL Table Schema
                </span>
                <p className="text-xs text-slate-300">
                  Run this SQL in your Supabase SQL Editor if you want to initialize or customize the table.
                </p>
              </div>
              <button
                onClick={copySql}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'Copied SQL!' : 'Copy SQL Schema'}</span>
              </button>
            </div>
            <pre className="text-[11px] font-mono bg-slate-950 text-emerald-300 p-4 rounded-xl overflow-x-auto border border-emerald-900/80 leading-relaxed">
              {sqlSchema}
            </pre>
          </div>
        )}
      </div>

      {/* Quick Service Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {serviceCards.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.type}
              onClick={() => onOpenBookingModal(item.type)}
              className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-emerald-100 text-slate-700 group-hover:text-emerald-700 flex items-center justify-center transition-colors mb-3">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
              <p className="text-slate-500 text-xs mt-0.5">{item.desc}</p>
              <span className="text-[11px] font-semibold text-emerald-600 group-hover:text-emerald-700 mt-2 block">
                {t('bookSlot', 'Book Slot →')}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t('searchApptPlaceholder', 'Search by farmer name, phone, crop or reference...')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:ring-2 focus:ring-emerald-600"
          >
            <option value="All">{t('allStatuses', 'All Statuses')}</option>
            <option value="Confirmed">{t('statusConfirmed', 'Confirmed')}</option>
            <option value="Scheduled">{t('statusScheduled', 'Scheduled')}</option>
            <option value="Completed">{t('statusCompleted', 'Completed')}</option>
            <option value="Pending Review">{t('statusPendingReview', 'Pending Review')}</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:ring-2 focus:ring-emerald-600"
          >
            <option value="All">{t('allServiceTypes', 'All Service Types')}</option>
            <option value="Agri-Expert Consultation">{t('serviceAgronomistTitle', 'Agri-Expert Consultation')}</option>
            <option value="Soil & Water Testing Sample Pickup">{t('serviceSoilTestTitle', 'Soil Testing Pickup')}</option>
            <option value="Farm-Gate Quality Grading & Certification">{t('serviceQualityTitle', 'Quality Grading')}</option>
            <option value="APMC Mandi Direct Buyer Meeting">{t('serviceBuyerTitle', 'Buyer Meeting')}</option>
            <option value="Warehouse & Cold Storage Slot Booking">{t('serviceWarehouseTitle', 'Warehouse Booking')}</option>
          </select>
        </div>
      </div>

      {/* Appointments List */}
      <div className="space-y-3">
        {filteredAppointments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-sm">{t('noAppointmentsFound', 'No Appointments Found')}</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {t('noAppointmentsDesc', 'No matching bookings recorded yet. Fill the booking form to save your first appointment directly to Supabase!')}
            </p>
            <button
              onClick={() => onOpenBookingModal()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              {t('bookFirstAppointment', 'Book First Appointment')}
            </button>
          </div>
        ) : (
          filteredAppointments.map((appt) => {
            const Icon = getIconForType(appt.appointment_type);
            return (
              <div
                key={appt.id || appt.reference_number}
                className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 p-4 sm:p-5 shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">{appt.appointment_type}</h3>
                      <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                        {appt.reference_number || 'APT-2026-LIVE'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {appt.status || t('statusConfirmed', 'Confirmed')}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded">
                        {t('supabaseSynced', 'Supabase Synced')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="flex items-center gap-1 font-medium">
                        <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                        {appt.name} ({appt.role})
                      </span>
                      <span className="flex items-center gap-1 font-mono text-slate-700">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {appt.phone}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {appt.village_or_city}, {appt.district}
                      </span>
                    </div>

                    {appt.notes && (
                      <p className="text-[11px] text-slate-500 italic line-clamp-1 mt-0.5">
                        "{appt.notes}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex md:flex-col items-end justify-between md:justify-center border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 text-right shrink-0">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                      {t('scheduledWindow', 'Scheduled Window')}
                    </span>
                    <span className="text-xs font-bold text-slate-800 flex items-center md:justify-end gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      {appt.preferred_date}
                    </span>
                    <span className="text-[11px] text-slate-500 flex items-center md:justify-end gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {appt.preferred_time_slot.split('(')[0]}
                    </span>
                  </div>

                  {appt.assigned_expert && (
                    <span className="text-[10px] text-emerald-800 font-semibold mt-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                      {appt.assigned_expert}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
