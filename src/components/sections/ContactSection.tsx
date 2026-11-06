import React from 'react';
import { BRAND_INFO } from '../../data/lampayaData';
import { 
  Mail, MessageSquare, Instagram, Facebook, Linkedin, 
  Youtube, ArrowUpRight, Phone, Sparkles 
} from 'lucide-react';

export const ContactSection: React.FC = () => {
  const contactChannels = [
    {
      name: 'WhatsApp Direct',
      value: BRAND_INFO.contact.whatsapp,
      label: 'Instant Messaging & Inquiries',
      href: `https://wa.me/919876543210?text=${encodeURIComponent("Hello LAMPAYA Team! I would like to enquire about your services.")}`,
      icon: <MessageSquare className="w-6 h-6 text-emerald-500" />,
      accent: 'hover:border-emerald-500/50 hover:bg-emerald-500/5',
    },
    {
      name: 'Email Inquiries',
      value: BRAND_INFO.contact.email,
      label: 'Project Briefs & RFPs',
      href: `mailto:${BRAND_INFO.contact.email}?subject=Project%20Inquiry%20for%20Lampaya`,
      icon: <Mail className="w-6 h-6 text-orange-500" />,
      accent: 'hover:border-orange-500/50 hover:bg-orange-500/5',
    },
    {
      name: 'Direct Phone Line',
      value: BRAND_INFO.contact.phone,
      label: 'Direct Consultation Line',
      href: `tel:${BRAND_INFO.contact.phone}`,
      icon: <Phone className="w-6 h-6 text-blue-500" />,
      accent: 'hover:border-blue-500/50 hover:bg-blue-500/5',
    },
  ];

  const socialLinks = [
    {
      name: 'Instagram',
      handle: '@lampaya_official',
      href: BRAND_INFO.contact.instagram,
      icon: <Instagram className="w-6 h-6 text-pink-500" />,
    },
    {
      name: 'LinkedIn',
      handle: 'Lampaya Creative',
      href: BRAND_INFO.contact.linkedin,
      icon: <Linkedin className="w-6 h-6 text-blue-500" />,
    },
    {
      name: 'YouTube',
      handle: '@lampayaofficial',
      href: BRAND_INFO.contact.youtube,
      icon: <Youtube className="w-6 h-6 text-red-500" />,
    },
    {
      name: 'Facebook',
      handle: 'Lampaya Official',
      href: BRAND_INFO.contact.facebook,
      icon: <Facebook className="w-6 h-6 text-indigo-500" />,
    },
  ];

  return (
    <section id="contact" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-slate-800">
      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Get in Touch</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display">
          LET'S MAKE SOMETHING <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">
            PEOPLE REMEMBER.
          </span>
        </h2>
        <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
          Whether you need a full rebrand, high-end 3D web platform, or customized merchandise for your next corporate event—our team is ready.
        </p>
      </div>

      {/* Direct Contact Channels (Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {contactChannels.map((channel, idx) => (
          <a
            key={idx}
            href={channel.href}
            target="_blank"
            rel="noreferrer"
            className={`group p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between ${channel.accent}`}
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {channel.icon}
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {channel.label}
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                {channel.name}
              </h3>
              <p className="mt-2 text-sm font-semibold text-orange-600 dark:text-orange-400 font-mono">
                {channel.value}
              </p>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>Start Conversation</span>
              <ArrowUpRight className="w-4 h-4 text-orange-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </a>
        ))}
      </div>

      {/* Large Interactive Social Media Icons Bar */}
      <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl">
        <div className="text-center mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Official Social Media Handles
          </span>
          <p className="text-xs text-slate-500 mt-1">
            Connect across platforms for daily design case studies and event updates.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {socialLinks.map((social, i) => (
            <a
              key={i}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              className="group p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 hover:border-orange-500/50 hover:bg-orange-500/5 transition-all duration-200 flex flex-col items-center text-center"
            >
              <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-700 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform mb-3">
                {social.icon}
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors">
                {social.name}
              </h4>
              <span className="text-[11px] font-mono text-slate-400 mt-0.5">
                {social.handle}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
