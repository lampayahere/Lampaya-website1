import React from 'react';
import type { User } from 'firebase/auth';
import { SITE_CONFIG } from '../../config/siteConfig';
import { BrandLogo } from '../common/BrandLogo';
import { MapPin, ArrowRight, Mail, Phone, Globe, MessageSquare, Instagram, Linkedin, Youtube, LogIn, UserPlus, LayoutDashboard } from 'lucide-react';
import { AppRoute } from '../pages/ExploreServicesPage';

interface FooterProps {
  user?: User | null;
  onNavigate: (path: AppRoute, hashId?: string) => void;
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ user, onNavigate, onOpenBooking }) => {
  return (
    <footer className="bg-[#0E0F11] text-[#F5F2EA] border-t border-white/10 pt-10 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 pb-8 border-b border-white/10 items-start">
          {/* Col 1: Brand Info & Statement (2 cols) */}
          <div className="lg:col-span-2 space-y-5">
            <BrandLogo variant="inline" size="md" showTagline={true} />

            {/* Official Pan-India Brand Statement */}
            <p className="text-sm text-[#B6B2A8] max-w-sm leading-relaxed">
              {SITE_CONFIG.brand.mission}
            </p>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-[#B6B2A8] space-y-2">
              <div className="text-[#F6B042] font-semibold font-mono">
                LAMPAYA = Light + Path + Maya
              </div>
              <div className="text-white font-semibold">
                TAGLINE: "{SITE_CONFIG.brand.tagline}"
              </div>
              <div className="pt-1 text-[11px] text-[#9A968D] border-t border-white/10">
                PHYSICAL PRESENCE: Varanasi | Lucknow | Prayagraj
                <br />
                SERVICE REACH: Across India.
              </div>
            </div>

            {/* Social Icons Row */}
            <div className="flex items-center gap-3">
              <a
                href={SITE_CONFIG.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-white/8 hover:bg-[#DC6D10] text-[#E8E4DA] hover:text-white flex items-center justify-center transition-colors border border-white/10"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-white/8 hover:bg-[#DC6D10] text-[#E8E4DA] hover:text-white flex items-center justify-center transition-colors border border-white/10"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-white/8 hover:bg-[#DC6D10] text-[#E8E4DA] hover:text-white flex items-center justify-center transition-colors border border-white/10"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.social.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-white/8 hover:bg-emerald-600 text-[#E8E4DA] hover:text-white flex items-center justify-center transition-colors border border-white/10"
                aria-label="WhatsApp"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            </div>

            <div>
              <button
                onClick={onOpenBooking}
                className="px-6 py-3 rounded-md bg-[#F6B042] hover:bg-[#DC6D10] text-[#0E0F11] hover:text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-2 cursor-pointer"
              >
                <span>BOOK FREE CONSULTATION</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Col 2: Physical Presence & Nationwide Reach */}
          <div className="space-y-4 lg:justify-self-end">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              Footprint &amp; Reach
            </h4>
            <div className="space-y-2 text-sm text-slate-400">
              <div className="text-xs font-bold text-orange-400 uppercase tracking-wider">
                Physical Presence:
              </div>
              <div className="flex items-center gap-2 text-xs">
                <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>Varanasi · Origin Hub</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>Lucknow · Digital Center</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>Prayagraj · Activation Hub</span>
              </div>

              <div className="pt-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
                Service Reach:
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Globe className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>Across India (All 28 States &amp; UTs)</span>
              </div>
            </div>

            <div className="pt-3 space-y-1.5 text-xs text-slate-400 border-t border-slate-900">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <a
                  href={`mailto:${SITE_CONFIG.social.email}?subject=Project%20Collaboration%20Inquiry%20for%20Lampaya`}
                  className="font-mono hover:text-orange-400 transition-colors"
                >
                  {SITE_CONFIG.social.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-mono">{SITE_CONFIG.social.displayPhone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Statement Banner */}
        <div className="py-5 text-center border-b border-slate-900">
          <p className="text-base sm:text-lg font-black text-white font-display tracking-wide uppercase">
            "{SITE_CONFIG.brand.panIndiaStatement}"
          </p>
          <p className="text-[11px] text-orange-400 font-bold mt-1 tracking-widest uppercase">
            {SITE_CONFIG.brand.tagline}
          </p>
        </div>

        {/* Bold, High-Visibility Bottom Sign-In CTA Bar */}
        <div className="my-5 rounded-[22px] bg-[#16181D] border border-[#F6B042]/40 px-5 py-4 sm:px-6 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-base sm:text-lg font-semibold tracking-tight text-white font-display">
              {user ? 'Welcome Back to LAMPAYA.' : 'Access Your LAMPAYA Account.'}
            </h4>
            <p className="text-xs text-[#B6B2A8]">
              {user
                ? 'Track custom bottle orders, manage deliveries, and view your brand requests in one place.'
                : 'Sign in to place customised bottle orders, track live dispatch updates, and manage your brand profile.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => onNavigate('/dashboard')}
                className="px-6 py-2.5 rounded-md bg-[#F6B042] hover:bg-[#DC6D10] active:scale-95 text-[#0E0F11] hover:text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>MY DASHBOARD</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('/login')}
                  className="px-6 py-2.5 rounded-md bg-[#F6B042] hover:bg-[#DC6D10] active:scale-95 text-[#0E0F11] hover:text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>SIGN IN</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/register')}
                  className="px-4 py-2.5 rounded-md bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>CREATE ACCOUNT</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Copyright & Legal Row */}
        <div className="pt-4 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>
            © {new Date().getFullYear()} LAMPAYA. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span>·</span>
            <span>Terms of Engagement</span>
            <span>·</span>
            <span>Nationwide Fulfillment</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
