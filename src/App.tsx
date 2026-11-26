import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { KrishiMitraChat } from './components/common/KrishiMitraChat';
import { ReviewModal } from './components/common/ReviewModal';
import { AuthModal } from './components/auth/AuthModal';
import { AdminAuthModal } from './components/admin/AdminAuthModal';
import { ProfileModal } from './components/profile/ProfileModal';
import { BackButton } from './components/common/BackButton';
import { LandingPage } from './components/landing/LandingPage';
import { FarmerDashboard } from './components/farmer/FarmerDashboard';
import { FPODashboard } from './components/fpo/FPODashboard';
import { BuyerDashboard } from './components/buyer/BuyerDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { MarketplaceView } from './components/marketplace/MarketplaceView';
import { MandiPriceView } from './components/mandi/MandiPriceView';
import { LogisticsWeatherView } from './components/logistics/LogisticsWeatherView';
import { ReviewsView } from './components/reviews/ReviewsView';
import { AppointmentsView } from './components/appointments/AppointmentsView';
import { AppointmentBookingModal } from './components/appointments/AppointmentBookingModal';
import { ProcureModal } from './components/marketplace/ProcureModal';
import { fetchAppointmentsFromSupabase } from './lib/supabase';
import { ProduceListing, CropDemand, Order, SupplyDemandMatch, MarketplaceReview, UserRole, AppointmentBooking } from './types';
import { produceService } from './services/produceService';
import { demandService } from './services/demandService';
import { orderService } from './services/orderService';
import { matchingService } from './services/matchingService';
import {
  INITIAL_PRODUCE,
  INITIAL_DEMANDS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
} from './data/mockData';

const INITIAL_APPOINTMENTS: AppointmentBooking[] = [
  {
    id: 'apt-sb-001',
    reference_number: 'APT-2026-SB782',
    name: 'Balasaheb Shinde',
    phone: '9822019482',
    role: 'farmer',
    appointment_type: 'Agri-Expert Consultation',
    preferred_date: '2026-09-04',
    preferred_time_slot: '10:00 AM - 12:00 PM (Morning)',
    village_or_city: 'Niphad',
    district: 'Nashik',
    state: 'Maharashtra',
    pincode: '422303',
    crop_type: 'Red Onion (Garva)',
    farm_size_acres: '4.5 Acres',
    notes: 'Need recommendation for downy mildew prevention on 40-day onion crop.',
    status: 'Confirmed',
    assigned_expert: 'Dr. S. Kulkarni (Senior Agronomist)',
    created_at: '2026-09-01T10:30:00Z',
  },
  {
    id: 'apt-sb-002',
    reference_number: 'APT-2026-SB439',
    name: 'Kisan Sahakari FPO Ltd',
    phone: '9423187291',
    role: 'fpo',
    appointment_type: 'Soil & Water Testing Sample Pickup',
    preferred_date: '2026-09-05',
    preferred_time_slot: '02:00 PM - 04:00 PM (Afternoon)',
    village_or_city: 'Pimpalgaon Baswant',
    district: 'Nashik',
    state: 'Maharashtra',
    pincode: '422209',
    crop_type: 'Thompson Seedless Grapes',
    farm_size_acres: '25 Acres (Collective)',
    notes: 'Doorstep pickup for 12 soil cluster samples and borewell water salinity analysis.',
    status: 'Scheduled',
    assigned_expert: 'Soil Health Field Tech Team A',
    created_at: '2026-09-01T14:15:00Z',
  },
  {
    id: 'apt-sb-003',
    reference_number: 'APT-2026-SB904',
    name: 'AgroFresh Exports India',
    phone: '9811234567',
    role: 'buyer',
    appointment_type: 'Farm-Gate Quality Grading & Certification',
    preferred_date: '2026-09-06',
    preferred_time_slot: '04:00 PM - 06:00 PM (Evening)',
    village_or_city: 'Lasalgaon',
    district: 'Nashik',
    state: 'Maharashtra',
    pincode: '422306',
    crop_type: 'Export Red Onion (55mm+)',
    farm_size_acres: '200 Quintals Lot',
    notes: 'AGMARK grade certification and moisture level verification before container dispatch.',
    status: 'Confirmed',
    assigned_expert: 'NABL Certified Quality Assayer',
    created_at: '2026-09-01T16:45:00Z',
  },
];

const MainAppContent: React.FC = () => {
  const { user, role, isLoggedIn, switchRole } = useAuth();
  const { t } = useLanguage();

  const [currentView, setCurrentView] = useState<string>('landing');
  const [viewHistory, setViewHistory] = useState<string[]>([]);
  const [produceListings, setProduceListings] = useState<ProduceListing[]>(INITIAL_PRODUCE);
  const [demands, setDemands] = useState<CropDemand[]>(INITIAL_DEMANDS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [matches, setMatches] = useState<SupplyDemandMatch[]>([]);
  const [reviews, setReviews] = useState<MarketplaceReview[]>(INITIAL_REVIEWS);
  const [appointments, setAppointments] = useState<AppointmentBooking[]>(INITIAL_APPOINTMENTS);
  const [appointmentsLoading, setAppointmentsLoading] = useState<boolean>(false);

  // Modals state
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [authModalRole, setAuthModalRole] = useState<UserRole>('farmer');
  const [adminAuthModalOpen, setAdminAuthModalOpen] = useState(false);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewCropContext, setReviewCropContext] = useState<string>('');

  const [appointmentModalOpen, setAppointmentModalOpen] = useState(false);
  const [appointmentModalType, setAppointmentModalType] = useState<string>('Agri-Expert Consultation');
  const [appointmentModalCrop, setAppointmentModalCrop] = useState<string>('');

  const [procureModalProduce, setProcureModalProduce] = useState<ProduceListing | null>(null);

  const loadAppointments = async () => {
    setAppointmentsLoading(true);
    try {
      // First try Supabase direct service
      const sbData = await fetchAppointmentsFromSupabase();
      if (sbData && sbData.length > 0) {
        setAppointments(sbData);
        setAppointmentsLoading(false);
        return;
      }

      // Fallback to Express backend proxy
      const res = await fetch('/api/appointments');
      if (res.ok) {
        const data = await res.json();
        if (data.appointments && data.appointments.length > 0) {
          setAppointments(data.appointments);
        }
      }
    } catch (err) {
      console.warn('Using local appointments fallback', err);
    } finally {
      setAppointmentsLoading(false);
    }
  };

  // Fetch initial data from Supabase & API services
  useEffect(() => {
    async function loadInitialData() {
      loadAppointments();

      try {
        const [pData, dData, oData] = await Promise.all([
          produceService.getProduceListings(),
          demandService.getDemands(),
          orderService.getOrders(user?.id, role),
        ]);

        if (pData && pData.length > 0) setProduceListings(pData);
        if (dData && dData.length > 0) setDemands(dData);
        if (oData && oData.length > 0) setOrders(oData);

        const calculatedMatches = matchingService.generateDeterministicMatches(
          dData && dData.length > 0 ? dData : INITIAL_DEMANDS,
          pData && pData.length > 0 ? pData : INITIAL_PRODUCE
        );
        setMatches(calculatedMatches);
      } catch (e) {
        console.warn('Initial data load exception:', e);
      }

      fetch('/api/reviews')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) setReviews(data);
          else if (data && Array.isArray(data.reviews) && data.reviews.length > 0) setReviews(data.reviews);
        })
        .catch((e) => console.warn('Using local reviews dataset', e));
    }

    loadInitialData();
  }, [user?.id, role]);

  // When user logs out while on dashboard, automatically return to home/landing view
  useEffect(() => {
    if (!isLoggedIn && currentView === 'dashboard') {
      setCurrentView('landing');
    }
  }, [isLoggedIn, currentView]);

  const openAuthModal = (mode: 'login' | 'register', defaultRole: UserRole = 'farmer') => {
    setAuthModalMode(mode);
    setAuthModalRole(defaultRole);
    setAuthModalOpen(true);
  };

  const openReviewModal = (cropName?: string) => {
    setReviewCropContext(cropName || '');
    setReviewModalOpen(true);
  };

  const openAppointmentModal = (initialType?: string, cropContext?: string) => {
    if (initialType) setAppointmentModalType(initialType);
    if (cropContext) setAppointmentModalCrop(cropContext);
    setAppointmentModalOpen(true);
  };

  const handleCreateProduce = async (produceData: Partial<ProduceListing>) => {
    try {
      const res = await produceService.createProduce({
        ...produceData,
        cropName: produceData.cropName || 'Fresh Harvest Crop',
        sellerId: user?.id || 'usr_farmer_1',
        sellerName: user?.name || 'Ramesh Patil',
        sellerRole: role === 'fpo' ? 'fpo' : 'farmer',
      });

      if (res.success && res.data) {
        setProduceListings((prev) => [res.data!, ...prev]);
        const updatedMatches = matchingService.generateDeterministicMatches(demands, [res.data!, ...produceListings]);
        setMatches(updatedMatches);
        return;
      }
    } catch (err) {
      console.warn('Produce creation notice:', err);
    }
  };

  const handleCreateDemand = async (demandData: Partial<CropDemand>) => {
    try {
      const res = await demandService.createDemand({
        ...demandData,
        cropName: demandData.cropName || 'Fresh Harvest Crop',
        buyerId: user?.id || 'usr_buyer_1',
        buyerName: user?.name || 'Institutional Buyer',
        buyerCompany: user?.companyName || 'Agrilogix Sourcing Ltd.',
      });

      if (res.success && res.data) {
        setDemands((prev) => [res.data!, ...prev]);
        const updatedMatches = matchingService.generateDeterministicMatches([res.data!, ...demands], produceListings);
        setMatches(updatedMatches);
        return;
      }
    } catch (err) {
      console.warn('Demand creation notice:', err);
    }
  };

  const handleOpenProcureModal = (produce: ProduceListing) => {
    setProcureModalProduce(produce);
  };

  const handleConfirmProcureOrder = async (
    produceId: string,
    quantity: number,
    deliveryDetails: {
      address: string;
      city: string;
      state: string;
      pincode: string;
      dispatchDate: string;
      logisticsType: 'fasalcart_coldchain' | 'buyer_pickup';
      paymentMethod: 'fasalpay_escrow' | 'rtgs_neft' | 'upi_netbanking';
    }
  ): Promise<Order | void> => {
    const produce = produceListings.find((p) => p.id === produceId) || procureModalProduce;
    if (!produce) return;

    try {
      const res = await orderService.createOrder({
        produceListing: produce,
        buyerId: user?.id || 'usr_buyer_1',
        buyerName: user?.name || 'Verified Sourcing Buyer',
        buyerLocation: `${deliveryDetails.city}, ${deliveryDetails.state}`,
        quantity,
        pricePerUnit: produce.pricePerUnit,
        deliveryLocation: {
          address: deliveryDetails.address,
          cityOrDistrict: deliveryDetails.city,
          state: deliveryDetails.state,
          pincode: deliveryDetails.pincode,
        },
      });

      if (res.success && res.order) {
        setOrders((prev) => [res.order!, ...prev]);
        setProduceListings((prev) =>
          prev.map((p) =>
            p.id === produceId ? { ...p, quantityAvailable: Math.max(0, p.quantityAvailable - quantity) } : p
          )
        );
        return res.order;
      }
    } catch (err) {
      console.warn('Order placement notice:', err);
    }
  };

  const handlePlaceOrder = async (produceId: string, quantity: number) => {
    const produce = produceListings.find((p) => p.id === produceId);
    if (!produce) return;

    try {
      const res = await orderService.createOrder({
        produceListing: produce,
        buyerId: user?.id || 'usr_buyer_1',
        buyerName: user?.name || 'Institutional Buyer',
        buyerLocation: `${user?.location?.district || 'Nashik'}, ${user?.location?.state || 'Maharashtra'}`,
        quantity,
      });

      if (res.success && res.order) {
        setOrders((prev) => [res.order!, ...prev]);
        setProduceListings((prev) =>
          prev.map((p) =>
            p.id === produceId ? { ...p, quantityAvailable: Math.max(0, p.quantityAvailable - quantity) } : p
          )
        );
      }
    } catch (err) {
      console.warn('Place order notice:', err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: any, note?: string) => {
    try {
      await orderService.updateOrderStatus(orderId, status);
    } catch (err) {
      console.warn('Update order status notice:', err);
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const navigateToView = (newView: string) => {
    if (newView === currentView) return;
    setViewHistory((prev) => [...prev, currentView]);
    setCurrentView(newView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBack = () => {
    if (viewHistory.length > 0) {
      const prev = viewHistory[viewHistory.length - 1];
      setViewHistory((prevHistory) => prevHistory.slice(0, -1));
      setCurrentView(prev);
    } else {
      setCurrentView('landing');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    if (currentView !== 'landing') {
      setViewHistory((prev) => [...prev, currentView]);
      setCurrentView('landing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const previousView = viewHistory.length > 0 ? viewHistory[viewHistory.length - 1] : 'landing';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-emerald-600 selection:text-white">
      {/* Navigation Header */}
      <Header
        currentView={currentView}
        setCurrentView={navigateToView}
        openAuthModal={openAuthModal}
        openAdminAuthModal={() => setAdminAuthModalOpen(true)}
        openReviewModal={() => openReviewModal()}
        openProfileModal={() => setProfileModalOpen(true)}
      />

      {/* Top-Left Back Navigation Bar on all views except landing */}
      {currentView !== 'landing' && (
        <BackButton
          onBack={handleGoBack}
          previousView={previousView}
          currentView={currentView}
          onGoHome={handleGoHome}
        />
      )}

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingPage
            produceListings={produceListings}
            reviews={reviews}
            setCurrentView={navigateToView}
            openAuthModal={openAuthModal}
            openAdminAuthModal={() => setAdminAuthModalOpen(true)}
            openReviewModal={() => openReviewModal()}
            onSelectProcure={handleOpenProcureModal}
          />
        )}

        {currentView === 'marketplace' && (
          <MarketplaceView
            produceListings={produceListings}
            onPlaceOrder={handlePlaceOrder}
            openReviewModal={openReviewModal}
            openAuthModal={openAuthModal}
            onSelectProcure={handleOpenProcureModal}
          />
        )}

        {currentView === 'mandi' && <MandiPriceView setCurrentView={navigateToView} />}

        {currentView === 'logistics' && <LogisticsWeatherView />}

        {currentView === 'reviews' && (
          <ReviewsView reviews={reviews} openReviewModal={() => openReviewModal()} />
        )}

        {currentView === 'appointments' && (
          <AppointmentsView
            appointments={appointments}
            onOpenBookingModal={openAppointmentModal}
            onRefresh={loadAppointments}
            isLoading={appointmentsLoading}
          />
        )}

        {currentView === 'dashboard' && (
          <>
            {role === 'farmer' && (
              <FarmerDashboard
                produceListings={produceListings}
                orders={orders}
                demands={demands}
                matches={matches}
                onCreateProduce={handleCreateProduce}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                openReviewModal={openReviewModal}
                setCurrentView={navigateToView}
              />
            )}

            {role === 'fpo' && (
              <FPODashboard
                produceListings={produceListings}
                orders={orders}
                demands={demands}
                matches={matches}
                onCreateProduce={handleCreateProduce}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                openReviewModal={openReviewModal}
                setCurrentView={navigateToView}
              />
            )}

            {role === 'buyer' && (
              <BuyerDashboard
                produceListings={produceListings}
                orders={orders}
                demands={demands}
                matches={matches}
                onCreateDemand={handleCreateDemand}
                onPlaceOrder={handlePlaceOrder}
                openReviewModal={openReviewModal}
                setCurrentView={navigateToView}
                onSelectProcure={handleOpenProcureModal}
              />
            )}

            {role === 'admin' && (
              <AdminDashboard
                produceListings={produceListings}
                orders={orders}
                demands={demands}
                reviews={reviews}
                appointments={appointments}
                openReviewModal={() => openReviewModal()}
                setCurrentView={navigateToView}
              />
            )}
          </>
        )}
      </main>

      {/* KrishiMitra AI Agricultural Advisor Widget */}
      <KrishiMitraChat />

      {/* Procure Produce Escrow Modal */}
      {procureModalProduce && (
        <ProcureModal
          produce={procureModalProduce}
          isOpen={Boolean(procureModalProduce)}
          onClose={() => setProcureModalProduce(null)}
          onConfirmOrder={handleConfirmProcureOrder}
          user={user}
          onNavigateToView={(targetView) => {
            if (targetView === 'buyer') {
              switchRole('buyer');
              navigateToView('dashboard');
            } else {
              navigateToView(targetView);
            }
          }}
        />
      )}

      {/* Review Modal */}
      <ReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        cropContext={reviewCropContext}
        onReviewSubmitted={(newRev) => setReviews((prev) => [newRev, ...prev])}
      />

      {/* Appointment Booking Modal (Supabase Integrated) */}
      <AppointmentBookingModal
        isOpen={appointmentModalOpen}
        onClose={() => setAppointmentModalOpen(false)}
        defaultAppointmentType={appointmentModalType}
        cropContext={appointmentModalCrop}
        onBookingSuccess={(booking) => {
          setAppointments((prev) => [booking, ...prev]);
        }}
      />

      {/* Auth Modal (Login / 3-Step Registration) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
        initialRole={authModalRole}
        onSuccess={(loggedRole) => {
          switchRole(loggedRole);
          navigateToView('dashboard');
        }}
      />

      {/* Single-Slot Master Admin Auth Modal */}
      <AdminAuthModal
        isOpen={adminAuthModalOpen}
        onClose={() => setAdminAuthModalOpen(false)}
        onSuccess={() => {
          navigateToView('dashboard');
        }}
      />

      {/* Profile & KYC Management Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        onOpenDashboard={() => {
          setProfileModalOpen(false);
          navigateToView('dashboard');
        }}
      />

      {/* Footer */}
      <Footer
        setCurrentView={navigateToView}
        openReviewModal={() => openReviewModal()}
        openAdminAuthModal={() => setAdminAuthModalOpen(true)}
      />
    </div>
  );
};

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <MainAppContent />
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
