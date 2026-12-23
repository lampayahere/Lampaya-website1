import React, { useState, useEffect } from 'react';
import { ShieldCheck, Menu, X, Sun, Moon, ArrowRight, LogIn, LogOut, UserCheck } from 'lucide-react';
import { User } from 'firebase/auth';
import { BrandLogo } from '../common/BrandLogo';
import { AppRoute } from '../pages/ExploreServicesPage';
import { CustomerProfile } from '../../types';

interface NavbarProps {
  isDark: boolean;
  currentRoute: AppRoute;
  user: User | null;
  customerProfile: CustomerProfile | null;
  navEmblemRef?: React.RefObject<HTMLDivElement | null>;
  onNavigate: (path: AppRoute, hashId?: string) => void;
  onToggleTheme: () => void;
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
  onSignOut: () => Promise<void> | void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isDark,
  currentRoute,
  user,
  customerProfile,
  navEmblemRef,
  onNavigate,
  onToggleTheme,
  onOpenBooking,
  onOpenAdmin,
  onSignOut,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (currentRoute !== '/' && navEmblemRef?.current) {
      navEmblemRef.current.style.opacity = '1';
    }
  }, [currentRoute, navEmblemRef]);

  const handleLinkClick = (path: AppRoute, hashId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(path, hashId);
  };

  const accountLabel = customerProfile?.fullName
    ? customerProfile.fullName.split(' ')[0]
    : 'My Account';

  return (
    <header
      className={`fixed top-0 left-0 right-0 ${
        mobileMenuOpen ? 'z-[60]' : 'z-50'
      } transition-colors duration-300 ${
        isScrolled || currentRoute !== '/'
          ? 'bg-[#F7F4EC]/92 dark:bg-[#0A0B0D]/92 backdrop-blur-md border-b border-[#E4DFD2] dark:border-[#26282E] shadow-xs'
          : 'bg-[#F7F4EC]/80 dark:bg-[#0A0B0D]/75 backdrop-blur-xs'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Strictly compliant 3-zone layout */}
        <div className="flex items-center justify-between gap-4 lg:gap-6 h-16">
          {/* Zone 1: Brand Wordmark (Single line, with official emblem) */}
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className="flex items-center whitespace-nowrap shrink-0 group cursor-pointer"
            aria-label="LAMPAYA Home"
          >
            <BrandLogo
              variant="inline"
              size="sm"
              showTagline={false}
              emblemRef={navEmblemRef}
            />
          </button>

          {/* Zone 2: Clean single-line nav links */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] xl:text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => handleLinkClick('/explore')}
              className={`hover:text-orange-500 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentRoute === '/explore' ? 'text-orange-600 dark:text-orange-400 font-bold' : ''
              }`}
            >
              Order Now
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('/', 'portfolio')}
              className="hover:text-orange-500 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Our Work
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('/about')}
              className={`hover:text-orange-500 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentRoute === '/about' ? 'text-orange-600 dark:text-orange-400 font-bold' : ''
              }`}
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('/', 'contact')}
              className="hover:text-orange-500 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact
            </button>
          </nav>

          {/* Zone 3: Account + Utility Controls + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <div className="hidden sm:inline-flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleLinkClick('/dashboard')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currentRoute === '/dashboard'
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-orange-500 hover:text-orange-600'
                  }`}
                  title="Customer Dashboard"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{accountLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/90 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white hover:border-rose-600 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  aria-label="Log Out"
                  title="Log Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Log Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleLinkClick('/login')}
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentRoute === '/login' || currentRoute === '/register'
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-orange-500 hover:text-orange-600'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAdmin}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Open LAMPAYA Admin Dashboard"
              title="Admin Dashboard"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle visual theme"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {/* Primary Action Button */}
            <button
              type="button"
              onClick={onOpenBooking}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0E0F11] dark:bg-[#F6B042] hover:bg-[#DC6D10] dark:hover:bg-[#DC6D10] text-white dark:text-[#0E0F11] dark:hover:text-white text-xs font-bold uppercase tracking-wider transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>BOOK CONSULTATION</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-6 py-5 space-y-3 shadow-xl">
          <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <BrandLogo variant="inline" size="xs" showTagline={true} />
          </div>
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className={`block w-full text-left text-sm font-semibold py-1 ${
              currentRoute === '/' ? 'text-orange-600 dark:text-orange-400' : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/about')}
            className={`block w-full text-left text-sm font-semibold py-1 ${
              currentRoute === '/about' ? 'text-orange-600 dark:text-orange-400' : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/explore')}
            className={`block w-full text-left text-sm font-semibold py-1 ${
              currentRoute === '/explore' ? 'text-orange-600 dark:text-orange-400' : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            Order Now — Explore Services
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/customised-bottles')}
            className={`block w-full text-left text-sm font-semibold py-1 ${
              currentRoute === '/customised-bottles' ? 'text-orange-600 dark:text-orange-400' : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            Custom Water Bottles
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'portfolio')}
            className="block w-full text-left text-sm font-semibold text-slate-800 dark:text-slate-100 py-1"
          >
            Our Work
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'conversations')}
            className="block w-full text-left text-sm font-semibold text-slate-800 dark:text-slate-100 py-1"
          >
            LAMPAYA Conversations
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'presence')}
            className="block w-full text-left text-sm font-semibold text-slate-800 dark:text-slate-100 py-1"
          >
            Pan-India Presence &amp; Physical Hubs
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'contact')}
            className="block w-full text-left text-sm font-semibold text-slate-800 dark:text-slate-100 py-1"
          >
            Contact
          </button>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/dashboard')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 text-white text-xs font-bold cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>My Dashboard</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await onSignOut();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/login')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Customer Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLinkClick('/register')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold"
                >
                  <span>Create Account</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-orange-600 dark:text-orange-400"
            >
              Admin Dashboard
            </button>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-orange-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25"
            >
              <span>BOOK FREE CONSULTATION</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
