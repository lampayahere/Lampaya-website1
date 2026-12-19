import React from 'react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { BrandLogo } from '../common/BrandLogo';
import { Sparkles, MapPin, ArrowRight, Mail, Phone, Globe, MessageSquare, Instagram, Linkedin, Youtube } from 'lucide-react';
import { AppRoute } from '../pages/ExploreServicesPage';

interface FooterProps {
  onNavigate: (path: AppRoute, hashId?: string) => void;
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenBooking, onOpenAdmin }) => {
  return (
    <footer className="bg-slate-950 text-white border-t border-slate-900 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-slate-900">
          {/* Col 1: Brand Info & Statement (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <BrandLogo variant="inline" size="md" showTagline={true} />

            {/* Official Pan-India Brand Statement */}
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              {SITE_CONFIG.brand.mission}
            </p>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 space-y-2">
              <div className="text-orange-400 font-semibold font-mono">
                LAMPAYA = Light + Path + Maya
              </div>
              <div className="text-white font-semibold">
                TAGLINE: "{SITE_CONFIG.brand.tagline}"
              </div>
              <div className="pt-1 text-[11px] text-slate-500 border-t border-slate-800">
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
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-slate-900 hover:bg-orange-500 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.social.linkedin}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-slate-900 hover:bg-orange-500 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.social.youtube}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-slate-900 hover:bg-orange-500 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.social.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-slate-900 hover:bg-emerald-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                aria-label="WhatsApp"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            </div>

            <div>
              <button
                onClick={onOpenBooking}
                className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-orange-500/20 flex items-center gap-2 cursor-pointer"
              >
                <span>BOOK FREE CONSULTATION</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Col 2: Services Directory */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              Core Capabilities
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => onNavigate('/customised-bottles')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Customised Water Bottles
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/explore')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Branding &amp; Marketing
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/explore')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Website Development
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/explore')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Event Management
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/explore')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Business Consultation
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', 'services')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Three Pillars Showcase
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Navigation */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => onNavigate('/')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/explore')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Order Now — Explore What We Do
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/customised-bottles')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Custom Water Bottles Portal
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', 'portfolio')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Our Work
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', 'conversations')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  LAMPAYA Conversations
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', 'presence')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Pan-India Presence
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', 'booking')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Book Consultation
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', 'contact')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Contact Us
                </button>
              </li>
              <li className="pt-2 border-t border-slate-900">
                <button type="button" onClick={() => onNavigate('/login')} className="text-orange-400 hover:text-orange-300 font-semibold transition-colors cursor-pointer text-left">
                  Customer Login
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/register')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  Create Business Account
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/dashboard')} className="hover:text-orange-400 transition-colors cursor-pointer text-left">
                  My Customer Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Physical Presence & Nationwide Reach */}
          <div className="space-y-4">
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
        <div className="py-6 text-center border-b border-slate-900">
          <p className="text-lg sm:text-xl font-black text-white font-display tracking-wide uppercase">
            "{SITE_CONFIG.brand.panIndiaStatement}"
          </p>
          <p className="text-xs text-orange-400 font-bold mt-1 tracking-widest uppercase">
            {SITE_CONFIG.brand.tagline}
          </p>
        </div>

        {/* Copyright & Legal Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>
            © {new Date().getFullYear()} LAMPAYA. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span>·</span>
            <span>Terms of Engagement</span>
            <span>·</span>
            <span>Nationwide Fulfillment</span>
            <span>·</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-slate-400 hover:text-orange-400 transition-colors font-semibold cursor-pointer"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
