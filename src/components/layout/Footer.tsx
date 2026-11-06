import React from 'react';
import { BRAND_INFO, UP_LOCATIONS } from '../../data/lampayaData';
import { Sparkles, MapPin, ArrowRight, Heart, Mail, Phone } from 'lucide-react';

interface FooterProps {
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenBooking }) => {
  return (
    <footer className="bg-slate-950 text-white border-t border-slate-900 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-slate-900">
          {/* Col 1: Brand Info & Statement (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-white font-display">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="tracking-tighter">LAMPAYA</span>
            </div>

            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              {BRAND_INFO.interpretation} Helping businesses turn ideas into identities, businesses into brands, and brands into experiences people remember.
            </p>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 space-y-1.5">
              <div className="text-orange-400 font-semibold font-mono">
                LAMPAYA = Light + Path + Maya
              </div>
              <div className="italic">
                "{BRAND_INFO.tagline}"
              </div>
            </div>

            <div>
              <button
                onClick={onOpenBooking}
                className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-orange-500/20 flex items-center gap-2"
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
                <a href="#services" className="hover:text-orange-400 transition-colors">Website Development</a>
              </li>
              <li>
                <a href="#services" className="hover:text-orange-400 transition-colors">Brand Identity &amp; Design</a>
              </li>
              <li>
                <a href="#services" className="hover:text-orange-400 transition-colors">Event Management</a>
              </li>
              <li>
                <a href="#services" className="hover:text-orange-400 transition-colors">Customized Bottles &amp; Merch</a>
              </li>
              <li>
                <a href="#services" className="hover:text-orange-400 transition-colors">Social Media &amp; Reels</a>
              </li>
              <li>
                <a href="#services" className="hover:text-orange-400 transition-colors">Commercial Video Production</a>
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
                <a href="#services" className="hover:text-orange-400 transition-colors">What We Do</a>
              </li>
              <li>
                <a href="#portfolio" className="hover:text-orange-400 transition-colors">Our Work</a>
              </li>
              <li>
                <a href="#about" className="hover:text-orange-400 transition-colors">About Us</a>
              </li>
              <li>
                <a href="#presence" className="hover:text-orange-400 transition-colors">Locations &amp; Hubs</a>
              </li>
              <li>
                <a href="#booking" className="hover:text-orange-400 transition-colors">Book Consultation</a>
              </li>
              <li>
                <a href="#contact" className="hover:text-orange-400 transition-colors">Contact Us</a>
              </li>
            </ul>
          </div>

          {/* Col 4: Physical Presence & Contact */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              Regional Presence
            </h4>
            <div className="space-y-2 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                <span>Varanasi · Origin Hub</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                <span>Lucknow · Digital Center</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                <span>Prayagraj · Activation Hub</span>
              </div>
              <div className="pt-2 text-xs text-slate-500">
                Operating Nationwide Across India
              </div>
            </div>

            <div className="pt-2 space-y-1.5 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-mono">{BRAND_INFO.contact.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-mono">{BRAND_INFO.contact.phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Statement Banner */}
        <div className="py-8 text-center border-b border-slate-900">
          <p className="text-xl sm:text-2xl font-black text-white font-display tracking-wide uppercase">
            "{BRAND_INFO.footerStatement}"
          </p>
        </div>

        {/* Copyright & Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>
            © {new Date().getFullYear()} LAMPAYA. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span>·</span>
            <span>Terms of Engagement</span>
            <span>·</span>
            <span>Pan-India Fulfillment</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
