import React, { useState } from 'react';
import { SITE_CONFIG, getWhatsAppUrl } from '../../config/siteConfig';
import { MessageSquare, X, Send } from 'lucide-react';

export const FloatingWhatsApp: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [quickMsg, setQuickMsg] = useState(SITE_CONFIG.social.whatsappDefaultMessage);

  const handleSend = () => {
    window.open(getWhatsAppUrl(quickMsg), '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Quick Chat Popup Card */}
      {isOpen && (
        <div className="mb-4 w-72 sm:w-80 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                L
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">LAMPAYA Official</h4>
                <span className="text-[10px] text-emerald-600 font-medium">Pan-India Creative Desk · Online</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              aria-label="Close WhatsApp chat popup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="my-3 p-3 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/15 text-xs text-slate-600 dark:text-slate-300">
            "Where Brands Find Their Light." Send us a direct message for rapid project consultations, 3D web platforms, or customized brand inquiries.
          </div>

          <div className="space-y-2.5">
            <textarea
              rows={3}
              value={quickMsg}
              onChange={e => setQuickMsg(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
            />
            <button
              onClick={handleSend}
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-500/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Start WhatsApp Chat</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl hover:shadow-2xl shadow-emerald-500/35 flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
        aria-label="Connect on WhatsApp"
        title="Chat with Lampaya on WhatsApp"
      >
        <MessageSquare className="w-6 h-6" />
      </button>
    </div>
  );
};
