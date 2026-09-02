import React, { useState } from 'react';
import {
  Truck,
  CloudRain,
  Sun,
  Cloud,
  Thermometer,
  Droplets,
  Wind,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  CheckCircle2,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const LogisticsWeatherView: React.FC = () => {
  const { t } = useLanguage();

  const [activeCorridor, setActiveCorridor] = useState<'nashik_mumbai' | 'sehore_indore' | 'guntur_hyderabad'>('nashik_mumbai');

  const corridors = {
    nashik_mumbai: {
      title: 'Western Maharashtra Agri-Corridor (Nashik ➔ Kasara Ghat ➔ Thane/Mumbai)',
      cropCarried: 'Red Onion & Fresh Tomatoes (150 Quintals)',
      vehicle: 'MH 15 EF 9012 (10-Ton Ventilated Container)',
      driver: 'Prakash Shinde (+91 98221 44556)',
      overallStatus: 'Transit Safe - Low Moisture Risk',
      eta: '4 Hours 15 Mins',
      segments: [
        {
          name: '1. Farm-Gate Loading Hub (Niphad, Nashik)',
          weather: 'Sunny & Clear',
          temp: '30°C',
          humidity: '58%',
          rainRisk: '5%',
          wind: '12 km/h',
          advisory: 'Optimal dry loading conditions. Bags cured without surface moisture.',
          status: 'Passed (Loaded at 08:30 AM)',
        },
        {
          name: '2. Mountain Highway Pass (Kasara Ghat, NH-160)',
          weather: 'Passing Mist & Light Drizzle',
          temp: '24°C',
          humidity: '82%',
          rainRisk: '35%',
          wind: '22 km/h',
          advisory: 'Automated Tarpaulin Seal Active. Keep side vents covered to prevent rain ingress.',
          status: 'Currently Crossing (Active)',
        },
        {
          name: '3. Urban Sourcing Hub (Bhiwandi / Thane Central Warehouse)',
          weather: 'Partly Cloudy',
          temp: '31°C',
          humidity: '64%',
          rainRisk: '10%',
          wind: '14 km/h',
          advisory: 'Dry unloading bays prepared. Cold room pre-chilled to 14°C.',
          status: 'ETA: 02:45 PM',
        },
      ],
    },
    sehore_indore: {
      title: 'Central MP Wheat Corridor (Sehore ➔ Ashta ➔ Indore Mill)',
      cropCarried: 'Sharbati Wheat Grade-A (200 Quintals)',
      vehicle: 'MP 09 HG 4120 (Covered Heavy Truck)',
      driver: 'Mohan Lal (+91 98260 11223)',
      overallStatus: 'Optimal Dry Transit - Zero Rain Risk',
      eta: '2 Hours 30 Mins',
      segments: [
        {
          name: '1. Sehore Mandi Farm Cluster',
          weather: 'Clear Skies',
          temp: '32°C',
          humidity: '42%',
          rainRisk: '0%',
          wind: '10 km/h',
          advisory: 'Moisture content tested at 10.8%. Super dry condition.',
          status: 'Passed (Loaded)',
        },
        {
          name: '2. Ashta Highway Bypass',
          weather: 'Hot & Dry',
          temp: '34°C',
          humidity: '38%',
          rainRisk: '0%',
          wind: '16 km/h',
          advisory: 'No rain risk. Safe for standard bulk grain transport.',
          status: 'In Transit',
        },
        {
          name: '3. Indore Industrial Flour Mill Hub',
          weather: 'Sunny',
          temp: '33°C',
          humidity: '40%',
          rainRisk: '0%',
          wind: '11 km/h',
          advisory: 'Grain elevator silos ready for intake.',
          status: 'ETA: 01:15 PM',
        },
      ],
    },
    guntur_hyderabad: {
      title: 'Deccan Spice & Rice Corridor (Guntur ➔ Suryapet ➔ Hyderabad)',
      cropCarried: 'Guntur Teja Red Chilli (80 Quintals)',
      vehicle: 'AP 07 TZ 7844 (Dry Sealed Van)',
      driver: 'K. Venkatesh (+91 98480 33445)',
      overallStatus: 'Transit Safe - Humidity Monitored',
      eta: '5 Hours',
      segments: [
        {
          name: '1. Guntur Spice Yard Hub',
          weather: 'Sunny',
          temp: '35°C',
          humidity: '55%',
          rainRisk: '5%',
          wind: '14 km/h',
          advisory: 'Moisture content 9.5%. Sealed in moisture-proof gunny bags.',
          status: 'Passed (Loaded)',
        },
        {
          name: '2. Suryapet NH-65 Corridor',
          weather: 'Warm Breeze',
          temp: '36°C',
          humidity: '48%',
          rainRisk: '0%',
          wind: '18 km/h',
          advisory: 'Smooth expressway transit.',
          status: 'In Transit',
        },
        {
          name: '3. Hyderabad Sourcing Warehouse',
          weather: 'Partly Cloudy',
          temp: '33°C',
          humidity: '52%',
          rainRisk: '10%',
          wind: '12 km/h',
          advisory: 'Receiving docks scheduled.',
          status: 'ETA: 04:30 PM',
        },
      ],
    },
  };

  const curr = corridors[activeCorridor];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left text-xs">
      {/* Banner */}
      <div className="bg-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 space-y-2">
        <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 font-bold px-3 py-1 rounded-full text-xs border border-blue-400/30">
          <CloudRain className="w-3.5 h-3.5 text-blue-400" />
          <span>{t('logisticsCorridor', 'Cold Chain & Transit Weather Intelligence')}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black font-display text-white">
          {t('logisticsTracker', 'Delivery Route Weather & Perishable Protection')}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
          {t('featureWeatherLogisticsDesc', 'FasalCart continuously correlates highway satellite weather data with crop perishability parameters to alert drivers, protect tarpaulin seals, and avoid transit losses.')}
        </p>
      </div>

      {/* Corridor Selector */}
      <div className="flex gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveCorridor('nashik_mumbai')}
          className={`px-4 py-2 rounded-xl font-bold transition-all whitespace-nowrap ${
            activeCorridor === 'nashik_mumbai'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          🧅 Nashik ➔ Mumbai (Onion / Tomato)
        </button>
        <button
          onClick={() => setActiveCorridor('sehore_indore')}
          className={`px-4 py-2 rounded-xl font-bold transition-all whitespace-nowrap ${
            activeCorridor === 'sehore_indore'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          🌾 Sehore ➔ Indore (Sharbati Wheat)
        </button>
        <button
          onClick={() => setActiveCorridor('guntur_hyderabad')}
          className={`px-4 py-2 rounded-xl font-bold transition-all whitespace-nowrap ${
            activeCorridor === 'guntur_hyderabad'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          🌶️ Guntur ➔ Hyderabad (Red Chilli)
        </button>
      </div>

      {/* Active Corridor Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">{curr.title}</h2>
            <div className="text-slate-500 mt-0.5">
              {t('cargoLabel', 'Cargo')}: <strong className="text-slate-800">{curr.cropCarried}</strong> • {t('vehicleLabel', 'Vehicle')}:{' '}
              <strong className="text-slate-800">{curr.vehicle}</strong>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full text-xs flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>{curr.overallStatus}</span>
            </span>
            <span className="font-mono font-bold text-slate-900 text-sm">ETA: {curr.eta}</span>
          </div>
        </div>

        {/* 3 Step Waypoint Segments */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {curr.segments.map((seg, idx) => (
            <div
              key={idx}
              className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs">{seg.name}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      seg.status.includes('Active')
                        ? 'bg-amber-100 text-amber-900 animate-pulse'
                        : seg.status.includes('Passed')
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {seg.status}
                  </span>
                </div>

                <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
                  <div>
                    <div className="text-2xl font-black text-slate-900 font-mono">{seg.temp}</div>
                    <div className="text-[11px] text-slate-500">{seg.weather}</div>
                  </div>
                  <div className="text-right space-y-0.5 text-[11px] text-slate-600">
                    <div>{t('humidityLabel', 'Humidity')}: <strong>{seg.humidity}</strong></div>
                    <div>{t('rainRiskLabel', 'Rain Risk')}: <strong className="text-blue-600">{seg.rainRisk}</strong></div>
                    <div>{t('windLabel', 'Wind')}: <strong>{seg.wind}</strong></div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 leading-relaxed bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-200/80">
                  💡 <strong>{t('advisoryLabel', 'Advisory')}:</strong> {seg.advisory}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
