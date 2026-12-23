import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/sections/Hero';
import { ServicesShowcase } from './components/sections/ServicesShowcase';
import { Portfolio } from './components/sections/Portfolio';
import { LampayaConversations } from './components/sections/LampayaConversations';
import { PhysicalPresenceMap } from './components/sections/PhysicalPresenceMap';
import { ConsultationBooking } from './components/sections/ConsultationBooking';
import { ContactSection } from './components/sections/ContactSection';
import { FloatingWhatsApp } from './components/common/FloatingWhatsApp';
import { CustomCursor } from './components/common/CustomCursor';
import { ConsultationModal } from './components/ConsultationModal';
import { AdminDashboardModal } from './components/admin/AdminDashboardModal';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppRoute, ExploreServicesPage } from './components/pages/ExploreServicesPage';
import { AboutUsPage } from './components/pages/AboutUsPage';
import { CustomisedBottlesPage } from './components/pages/CustomisedBottlesPage';
import { LoginPage } from './components/pages/LoginPage';
import { RegisterPage } from './components/pages/RegisterPage';
import { CustomerDashboardPage } from './components/pages/CustomerDashboardPage';
import { useFirebaseAuth } from './firebase';
import { fetchCustomerProfile, logoutCustomerAccount } from './services/customerService';
import { loadPendingOrderDraft } from './services/orderService';
import { CustomerProfile } from './types';

function resolveRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/about' || clean === '/about-us') return '/about';
  if (clean === '/explore' || clean === '/order-now') return '/explore';
  if (clean === '/customised-bottles') return '/customised-bottles';
  if (clean === '/login') return '/login';
  if (clean === '/register') return '/register';
  if (clean === '/dashboard') return '/dashboard';
  return '/';
}

const ROUTE_SEO_META: Record<
  AppRoute,
  { title: string; description: string; robots: 'index, follow' | 'noindex, nofollow' }
> = {
  '/': {
    title: 'LAMPAYA | Creative Brand-Building & Digital Experiences',
    description:
      'Where Brands Find Their Light. LAMPAYA creates brand identities, 3D websites, customised products, and memorable events for businesses across India.',
    robots: 'index, follow',
  },
  '/about': {
    title: 'About Us – LAMPAYA Brand Journey',
    description:
      'Discover the LAMPAYA journey from a single creative vision to a Pan-India brand-building studio spanning custom products, digital experiences, and events.',
    robots: 'index, follow',
  },
  '/explore': {
    title: 'Explore Brand & Digital Services – LAMPAYA',
    description:
      "Discover LAMPAYA's branding, 3D web development, customised water bottles, event management, and consultation services across India.",
    robots: 'index, follow',
  },
  '/customised-bottles': {
    title: 'Customised Water Bottles – LAMPAYA',
    description:
      'Design branded 250ml, 500ml, and 1000ml customised water bottles with your logo and fast Pan-India delivery from LAMPAYA.',
    robots: 'index, follow',
  },
  '/login': {
    title: 'Customer Login – LAMPAYA',
    description: 'Sign in to your LAMPAYA customer account to manage orders and track live deliveries.',
    robots: 'noindex, nofollow',
  },
  '/register': {
    title: 'Create Account – LAMPAYA',
    description: 'Create a LAMPAYA business account to place customised product orders and track shipments.',
    robots: 'noindex, nofollow',
  },
  '/dashboard': {
    title: 'Customer Dashboard – LAMPAYA',
    description: 'Manage your LAMPAYA orders, delivery details, and brand requests.',
    robots: 'noindex, nofollow',
  },
};

function updateHeadMeta(attr: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attr}="${key}"]`;
  const existing = document.head.querySelector(selector);
  if (existing) {
    existing.setAttribute('content', content);
  }
}

export default function App() {
  // Default strictly to light mode while keeping the dark mode toggle option
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      localStorage.removeItem('lampaya_theme');
      return localStorage.getItem('lampaya_theme_preference') === 'dark';
    } catch {
      return false;
    }
  });

  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    resolveRoute(window.location.pathname)
  );
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [prefilledService, setPrefilledService] = useState('');
  const [prefilledCity, setPrefilledCity] = useState('');
  const navEmblemRef = useRef<HTMLDivElement | null>(null);

  const { user, authReady } = useFirebaseAuth();
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [hasPendingDraft, setHasPendingDraft] = useState<boolean>(() =>
    Boolean(loadPendingOrderDraft())
  );

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setCustomerProfile(null);
      return;
    }
    fetchCustomerProfile(user.uid)
      .then((profile) => {
        if (!cancelled) {
          setCustomerProfile(profile);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCustomerProfile(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('lampaya_theme_preference', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('lampaya_theme_preference', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    const meta = ROUTE_SEO_META[currentRoute];
    const canonicalUrl =
      currentRoute === '/'
        ? `${window.location.origin}/`
        : `${window.location.origin}${currentRoute}`;

    document.title = meta.title;
    updateHeadMeta('name', 'description', meta.description);
    updateHeadMeta('name', 'robots', meta.robots);
    updateHeadMeta('property', 'og:title', meta.title);
    updateHeadMeta('property', 'og:description', meta.description);
    updateHeadMeta('property', 'og:url', canonicalUrl);
    updateHeadMeta('name', 'twitter:title', meta.title);
    updateHeadMeta('name', 'twitter:description', meta.description);

    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);
  }, [currentRoute]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = useCallback(
    (path: AppRoute, hashId?: string) => {
      const targetUrl = hashId ? `${path === '/' ? '/' : path}#${hashId}` : path;
      if (window.location.pathname !== path || window.location.hash !== (hashId ? `#${hashId}` : '')) {
        window.history.pushState({}, '', targetUrl);
      }

      const routeChanged = currentRoute !== path;
      setCurrentRoute(path);

      if (hashId) {
        setTimeout(() => {
          const elem = document.getElementById(hashId);
          if (elem) {
            const targetTop = Math.max(
              0,
              elem.getBoundingClientRect().top + window.scrollY - 72
            );
            window.scrollTo({ top: targetTop, behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, routeChanged ? 80 : 0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [currentRoute]
  );

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const handleOpenBooking = (service?: string, city?: string) => {
    setPrefilledService(service || '');
    setPrefilledCity(city || '');
    setIsBookingModalOpen(true);
  };

  const handleSelectCityForBooking = (cityName: string) => {
    setPrefilledCity(cityName);
    const bookingElem = document.getElementById('booking');
    if (bookingElem) {
      bookingElem.scrollIntoView({ behavior: 'smooth' });
    } else {
      setIsBookingModalOpen(true);
    }
  };

  const handleSelectServiceForBooking = (serviceName: string) => {
    setPrefilledService(serviceName);
    const bookingElem = document.getElementById('booking');
    if (bookingElem) {
      bookingElem.scrollIntoView({ behavior: 'smooth' });
    } else {
      setIsBookingModalOpen(true);
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F7F4EC] dark:bg-[#0A0B0D] text-[#0E0F11] dark:text-[#F5F2EA] transition-colors duration-300 relative selection:bg-[#DC6D10] selection:text-white">
        {/* Ultra-subtle fine warm ivory micro-grain & LAMPAYA Laptop-Bottle-Web-Journey print overlay */}
        <div className="fixed inset-0 pointer-events-none z-0 bg-subtle-grain opacity-75" aria-hidden="true" />
        <div className="fixed inset-0 pointer-events-none z-0 bg-brand-print opacity-55 dark:opacity-70" aria-hidden="true" />
        <div className="relative z-[1]">
          {/* Desktop Fluid Custom Cursor */}
          <CustomCursor />

          {/* Persistent Floating WhatsApp Contact Widget */}
          <FloatingWhatsApp />

          {/* Top Bar Contract Compliant Navigation */}
          <Navbar
            isDark={isDark}
            currentRoute={currentRoute}
            user={user}
            customerProfile={customerProfile}
            navEmblemRef={navEmblemRef}
            onNavigate={handleNavigate}
            onToggleTheme={handleToggleTheme}
            onOpenBooking={() => handleOpenBooking()}
            onOpenAdmin={() => setIsAdminModalOpen(true)}
            onSignOut={async () => {
              await logoutCustomerAccount();
              setCustomerProfile(null);
              if (currentRoute === '/dashboard') {
                handleNavigate('/');
              }
            }}
          />

          {/* Main Experience Flows */}
          <main>
            {currentRoute === '/' && (
              <>
                {/* 1. Sliding Services Hero Showcase & Scroll-Responsive 3D Logo */}
                <Hero
                  isDark={isDark}
                  navEmblemRef={navEmblemRef}
                  onOpenBooking={(serviceName) => handleOpenBooking(serviceName)}
                  onOrderNow={() => handleNavigate('/explore')}
                  onOrderBottles={() => handleNavigate('/customised-bottles')}
                />

                {/* 2. Three Main Service Categories (3D Interactive Cards) */}
                <ServicesShowcase
                  onOpenBookingWithService={handleSelectServiceForBooking}
                />

                {/* 3. Portfolio: Show, Don't Just Tell */}
                <Portfolio
                  onOpenBooking={() => handleOpenBooking()}
                />

                {/* 4. LAMPAYA Conversations (YouTube Video Podcasts & Official Channel) */}
                <LampayaConversations />

                {/* 7. Our Physical Presence & Pan-India Reach */}
                <PhysicalPresenceMap
                  onSelectCityForBooking={handleSelectCityForBooking}
                />

                {/* 8. Free Consultation Booking Engine */}
                <ConsultationBooking
                  prefilledService={prefilledService}
                  prefilledCity={prefilledCity}
                />

                {/* 9. Contact Us & Official Handles */}
                <ContactSection
                  onOpenBooking={() => handleOpenBooking()}
                />
              </>
            )}

            {currentRoute === '/about' && (
              <AboutUsPage
                onNavigate={handleNavigate}
                onOpenBooking={() => handleOpenBooking()}
              />
            )}

            {currentRoute === '/explore' && (
              <ExploreServicesPage
                onNavigate={handleNavigate}
                onOpenBooking={(serviceName) => handleOpenBooking(serviceName)}
              />
            )}

            {currentRoute === '/customised-bottles' && (
              <CustomisedBottlesPage
                user={user}
                customerProfile={customerProfile}
                onRequestAuthForOrder={() => {
                  setHasPendingDraft(true);
                  handleNavigate('/login');
                }}
                onDraftChange={setHasPendingDraft}
                onNavigate={handleNavigate}
              />
            )}

            {currentRoute === '/login' && (
              <LoginPage
                user={user}
                hasPendingDraft={hasPendingDraft}
                onNavigate={(path) => handleNavigate(resolveRoute(path))}
                onAuthComplete={() => {
                  const hasDraft = Boolean(loadPendingOrderDraft());
                  setHasPendingDraft(hasDraft);
                  handleNavigate(hasDraft ? '/customised-bottles' : '/dashboard');
                }}
              />
            )}

            {currentRoute === '/register' && (
              <RegisterPage
                hasPendingDraft={hasPendingDraft}
                onNavigate={(path) => handleNavigate(resolveRoute(path))}
                onAuthComplete={() => {
                  const hasDraft = Boolean(loadPendingOrderDraft());
                  setHasPendingDraft(hasDraft);
                  if (user?.uid) {
                    fetchCustomerProfile(user.uid).then(setCustomerProfile).catch(() => {});
                  }
                  handleNavigate(hasDraft ? '/customised-bottles' : '/dashboard');
                }}
              />
            )}

            {currentRoute === '/dashboard' && (
              <CustomerDashboardPage
                user={user}
                authReady={authReady}
                profile={customerProfile}
                onProfileUpdated={(updated) => setCustomerProfile(updated)}
                onNavigate={(path) => handleNavigate(resolveRoute(path))}
                onOpenBottlePortal={() => handleNavigate('/customised-bottles')}
              />
            )}
          </main>

          {/* Premium Dark Contrasting Footer */}
          <Footer
            user={user}
            onNavigate={handleNavigate}
            onOpenBooking={() => handleOpenBooking()}
          />

          {/* Global Quick Consultation Modal */}
          <ConsultationModal
            isOpen={isBookingModalOpen}
            onClose={() => setIsBookingModalOpen(false)}
            prefilledService={prefilledService}
            prefilledCity={prefilledCity}
          />

          {/* Authenticated Admin Orders & Bookings Dashboard */}
          <AdminDashboardModal
            isOpen={isAdminModalOpen}
            onClose={() => setIsAdminModalOpen(false)}
          />
        </div>
      </div>
    </ErrorBoundary>
  );
}
