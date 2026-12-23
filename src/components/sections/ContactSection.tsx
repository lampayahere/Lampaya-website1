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
    <section id="contact" className="py-12 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#E4DFD2] dark:border-[#26282E]">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DC6D10] dark:text-[#F6B042] mb-2">
          Connect Across India
        </p>

        <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#0E0F11] dark:text-[#F5F2EA] font-display text-balance">
          Your vision has no boundaries.{' '}
          <span className="text-[#DC6D10] dark:text-[#F6B042]">
            Neither do we.
          </span>
        </h2>

        <p className="mt-2.5 text-sm sm:text-base text-[#4A4842] dark:text-[#B6B2A8] max-w-xl mx-auto">
          From a growing startup to an established business, LAMPAYA is ready to collaborate with you, wherever you are in India.
        </p>

        {/* Prominent "LET'S COLLABORATE" Button */}
        <div className="mt-5 flex items-center justify-center">
          <button
            onClick={handleCollaborate}
            className="px-7 py-3 rounded-md bg-[#0E0F11] dark:bg-[#F6B042] hover:bg-[#DC6D10] dark:hover:bg-[#DC6D10] text-white dark:text-[#0E0F11] dark:hover:text-white font-semibold text-xs uppercase tracking-wider transition-colors duration-200 flex items-center gap-2 cursor-pointer group"
          >
            <span>Let's Collaborate</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Direct Contact Channels Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {contactChannels.map((channel, idx) => {
          const surface =
            idx === 0
              ? 'bg-[#F6B042]/20 dark:bg-[#14161A] border-[#F6B042]/55 dark:border-[#26282E]'
              : idx === 1
                ? 'bg-[#0E0F11] text-white border-[#22242A]'
                : 'bg-[#DCD0FA]/40 dark:bg-[#14161A] border-[#C6B4F4] dark:border-[#26282E]';
          const isInk = idx === 1;
          return (
          <a
            key={idx}
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group p-5 sm:p-6 rounded-[24px] border transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between ${surface} hover:border-[#DC6D10] dark:hover:border-[#F6B042]`}
          >
            <div>
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform ${isInk ? 'bg-white/10' : 'bg-white dark:bg-[#0E0F11]'}`}>
                {channel.icon}
              </div>
              <span className={`text-[11px] font-semibold uppercase tracking-wider ${isInk ? 'text-[#F6B042]' : 'text-[#4A4842]/75 dark:text-[#B6B2A8]'}`}>
                {channel.label}
              </span>
              <h3 className={`text-lg font-semibold mt-0.5 font-display ${isInk ? 'text-white' : 'text-[#0E0F11] dark:text-[#F5F2EA]'}`}>
                {channel.name}
              </h3>
              <p className={`mt-1.5 text-sm font-semibold font-mono ${isInk ? 'text-[#F6B042]' : 'text-[#DC6D10] dark:text-[#F6B042]'}`}>
                {channel.value}
              </p>
            </div>

            <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${isInk ? 'border-white/12 text-white/75' : 'border-[#0E0F11]/10 dark:border-white/10 text-[#4A4842] dark:text-[#B6B2A8]'}`}>
              <span>Start Conversation</span>
              <ArrowUpRight className={`w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform ${isInk ? 'text-[#F6B042]' : 'text-[#DC6D10] dark:text-[#F6B042]'}`} />
            </div>
          </a>
          );
        })}
      </div>

      {/* Official Social Media Channels Grid */}
      <div className="p-5 sm:p-6 rounded-[26px] bg-[#EFECE3] dark:bg-[#14161A] border border-[#E4DFD2] dark:border-[#26282E]">
        <div className="text-center mb-4">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DC6D10] dark:text-[#F6B042]">
            Official Media Channels
          </span>
          <p className="text-xs text-[#4A4842] dark:text-[#B6B2A8] mt-1">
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
              className="group p-4 rounded-2xl bg-white dark:bg-[#0E0F11] border border-[#E4DFD2] dark:border-[#26282E] hover:border-[#DC6D10] dark:hover:border-[#F6B042] transition-all duration-200 flex flex-col items-center text-center"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F7F4EC] dark:bg-[#1A1C21] flex items-center justify-center group-hover:scale-110 transition-transform mb-2.5">
                {social.icon}
              </div>
              <h4 className="text-sm font-semibold text-[#0E0F11] dark:text-[#F5F2EA] group-hover:text-[#DC6D10] dark:group-hover:text-[#F6B042] transition-colors">
                {social.name}
              </h4>
              <span className="text-[11px] font-mono text-[#DC6D10] dark:text-[#F6B042] font-semibold mt-0.5">
                {social.handle}
              </span>
              <p className="text-[11px] text-[#4A4842]/80 dark:text-[#B6B2A8] mt-0.5">
                {social.desc}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
