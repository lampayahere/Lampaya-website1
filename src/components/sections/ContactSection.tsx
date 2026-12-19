import React from 'react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { 
  Mail, MessageSquare, Instagram, Linkedin, 
  Youtube, ArrowUpRight, Phone, Sparkles, ArrowRight 
} from 'lucide-react';

interface ContactSectionProps {
  onOpenBooking?: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ onOpenBooking }) => {
  const contactChannels = [
    {
      name: 'WhatsApp Direct',
      value: SITE_CONFIG.social.displayPhone,
      label: 'Instant Messaging & Collaboration',
      href: SITE_CONFIG.social.whatsappUrl,
      icon: <MessageSquare className="w-6 h-6 text-emerald-500" />,
      accent: 'hover:border-emerald-500/50 hover:bg-emerald-500/5',
    },
    {
      name: 'Official Email',
      value: SITE_CONFIG.social.email,
      label: 'Project Briefs & Pan-India RFPs',
      href: `mailto:${SITE_CONFIG.social.email}?subject=Project%20Collaboration%20Inquiry%20for%20Lampaya`,
      icon: <Mail className="w-6 h-6 text-orange-500" />,
      accent: 'hover:border-orange-500/50 hover:bg-orange-500/5',
    },
    {
      name: 'Direct Phone Line',
      value: SITE_CONFIG.social.displayPhone,
      label: 'Direct Consultation Line',
      href: `tel:+${SITE_CONFIG.social.whatsappNumber}`,
      icon: <Phone className="w-6 h-6 text-blue-500" />,
      accent: 'hover:border-blue-500/50 hover:bg-blue-500/5',
    },
  ];

  const socialLinks = [
    {
      name: 'Instagram',
      handle: '@lampaya_official',
      href: SITE_CONFIG.social.instagram,
      icon: <Instagram className="w-6 h-6 text-pink-500" />,
      desc: 'Visual work, reels & campaigns',
    },
    {
      name: 'LinkedIn',
      handle: 'Lampaya',
      href: SITE_CONFIG.social.linkedin,
      icon: <Linkedin className="w-6 h-6 text-blue-500" />,
      desc: 'Company updates & thought leadership',
    },
    {
      name: 'YouTube',
      handle: '@insideindiafiles',
      href: SITE_CONFIG.social.youtube,
      icon: <Youtube className="w-6 h-6 text-red-500" />,
      desc: 'Brand films & behind-the-scenes',
    },
    {
      name: 'WhatsApp Business',
      handle: SITE_CONFIG.social.displayPhone,
      href: SITE_CONFIG.social.whatsappUrl,
      icon: <MessageSquare className="w-6 h-6 text-emerald-500" />,
      desc: 'Direct consultation channel',
    },
  ];

  const handleCollaborate = () => {
    if (onOpenBooking) {
      onOpenBooking();
    } else {
      window.open(SITE_CONFIG.social.whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section id="contact" className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-slate-800">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-7">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[11px] font-semibold uppercase tracking-wider mb-2.5 border border-orange-500/20">
          <Sparkles className="w-3 h-3" />
          <span>Connect Across India</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white font-display">
          YOUR VISION HAS NO BOUNDARIES. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
            NEITHER DO WE.
          </span>
        </h2>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
          From a growing startup to an established business, LAMPAYA is ready to collaborate with you, wherever you are in India.
        </p>

        {/* Prominent "LET'S COLLABORATE" Button */}
        <div className="mt-4 flex items-center justify-center">
          <button
            onClick={handleCollaborate}
            className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-xs uppercase tracking-wider transition-all duration-300 shadow-lg shadow-orange-500/25 flex items-center gap-2 cursor-pointer group"
          >
            <span>LET'S COLLABORATE</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Direct Contact Channels Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {contactChannels.map((channel, idx) => (
          <a
            key={idx}
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between ${channel.accent}`}
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                {channel.icon}
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {channel.label}
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {channel.name}
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-orange-600 dark:text-orange-400 font-mono">
                {channel.value}
              </p>
            </div>

            <div className="mt-4 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>Start Conversation</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-orange-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </a>
        ))}
      </div>

      {/* Official Social Media Channels Grid */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-md">
        <div className="text-center mb-4">
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Official Media Channels
          </span>
          <p className="text-xs text-slate-500 mt-0.5">
            All channels are officially managed and synchronized through our central desk.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {socialLinks.map((social, i) => (
            <a
              key={i}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 hover:border-orange-500/50 hover:bg-orange-500/5 transition-all duration-200 flex flex-col items-center text-center"
            >
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-700 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform mb-2.5">
                {social.icon}
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors">
                {social.name}
              </h4>
              <span className="text-[11px] font-mono text-orange-600 dark:text-orange-400 font-semibold mt-0.5">
                {social.handle}
              </span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {social.desc}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
