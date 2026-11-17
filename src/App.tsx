import React, { useState, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/sections/Hero';
import { ServicesShowcase } from './components/sections/ServicesShowcase';
import { AdditionalServices } from './components/sections/AdditionalServices';
import { Portfolio } from './components/sections/Portfolio';
import { About } from './components/sections/About';
import { PhysicalPresenceMap } from './components/sections/PhysicalPresenceMap';
import { ConsultationBooking } from './components/sections/ConsultationBooking';
import { SocialMediaWall } from './components/sections/SocialMediaWall';
import { ContactSection } from './components/sections/ContactSection';
import { FloatingWhatsApp } from './components/common/FloatingWhatsApp';
import { CustomCursor } from './components/common/CustomCursor';
import { ConsultationModal } from './components/ConsultationModal';

export default function App() {
  // Default to light mode as requested by user ("AND THE WEBSITE MUST BE LIGHT IN COLOUR AND LOOK ATTRACTIVE")
  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem('lampaya_theme') === 'dark';
  });

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [prefilledService, setPrefilledService] = useState('');
  const [prefilledCity, setPrefilledCity] = useState('');

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('lampaya_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('lampaya_theme', 'light');
    }
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark(prev => !prev);
  };

  const handleOpenBooking = (service?: string, city?: string) => {
    setPrefilledService(service || '');
    setPrefilledCity(city || '');
    setIsBookingModalOpen(true);
  };

  const handleSelectCityForBooking = (cityName: string) => {
    setPrefilledCity(cityName);
    // Smooth scroll to in-page booking section or open modal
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
    <div className="min-h-screen bg-[#FBFBFC] dark:bg-[#0A0C10] text-slate-900 dark:text-slate-100 transition-colors duration-300 relative selection:bg-orange-500 selection:text-white">
      {/* Ultra-subtle fine alabaster micro-grain & LAMPAYA Laptop-Bottle-Web-Journey print overlay */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-subtle-grain" aria-hidden="true" />
      <div className="fixed inset-0 pointer-events-none z-0 bg-brand-print" aria-hidden="true" />
      <div className="relative z-[1]">
      {/* Desktop Fluid Custom Cursor */}
      <CustomCursor />

      {/* Persistent Floating WhatsApp Contact Widget */}
      <FloatingWhatsApp />

      {/* Top Bar Contract Compliant Navigation */}
      <Navbar
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onOpenBooking={() => handleOpenBooking()}
      />

      {/* Main Experience Flows */}
      <main>
        {/* 1. Immersive Full-Screen Hero with 3D Core Centerpiece */}
        <Hero
          isDark={isDark}
          onOpenBooking={() => handleOpenBooking()}
        />

        {/* 2. Three Main Service Categories (3D Interactive Cards) */}
        <ServicesShowcase
          onOpenBookingWithService={handleSelectServiceForBooking}
        />

        {/* 3. More Things We Do (10 Creative Capabilities) */}
        <AdditionalServices
          onSelectService={handleSelectServiceForBooking}
        />

        {/* 4. Portfolio: Show, Don't Just Tell (Horizontal Draggable Carousel & CMS-Ready Filter) */}
        <Portfolio
          onOpenBooking={() => handleOpenBooking()}
        />

        {/* 5. Brand Origin & Philosophy (Light + Path + Maya) */}
        <About />

        {/* 6. Our Physical Presence (Interactive Uttar Pradesh Map: Varanasi, Lucknow, Prayagraj) */}
        <PhysicalPresenceMap
          onSelectCityForBooking={handleSelectCityForBooking}
        />

        {/* 7. Free Consultation Booking Engine */}
        <ConsultationBooking
          prefilledService={prefilledService}
          prefilledCity={prefilledCity}
        />

        {/* 8. Live Social Media Wall */}
        <SocialMediaWall />

        {/* 9. Contact Us & Official Handles */}
        <ContactSection
          onOpenBooking={() => handleOpenBooking()}
        />
      </main>

      {/* Premium Dark Contrasting Footer */}
      <Footer
        onOpenBooking={() => handleOpenBooking()}
      />

      {/* Global Quick Consultation Modal */}
      <ConsultationModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        prefilledService={prefilledService}
        prefilledCity={prefilledCity}
      />
      </div>
    </div>
  );
}
