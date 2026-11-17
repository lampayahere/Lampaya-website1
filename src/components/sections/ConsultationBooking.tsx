import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { ConsultationFormState, ConsultationSubmission } from '../../types';
import { SITE_CONFIG, getWhatsAppUrl } from '../../config/siteConfig';
import {
  Calendar, Clock, CheckCircle2, MessageSquare,
  MapPin, Sparkles, AlertCircle, ArrowRight, ShieldCheck, Mail
} from 'lucide-react';

interface ConsultationBookingProps {
  prefilledService?: string;
  prefilledCity?: string;
}

const SERVICE_OPTIONS = [
  'Website Development',
  'Branding',
  'Event Management',
  'Social Media Management',
  'Video Production',
  'Digital Marketing',
  'Other',
];

const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Generates all 96 15-minute slots in strict 24-hour HH:MM format: 00:00 to 23:45
 */
const ALL_24H_SLOTS: string[] = Array.from({ length: 24 * 4 }, (_, idx) => {
  const totalMinutes = idx * 15;
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
});

/**
 * Returns live IST date (YYYY-MM-DD) and current minutes since midnight (0..1439)
 */
function getCurrentISTInfo(): { dateStr: string; minutesSinceMidnight: number; clockLabel: string } {
  const now = new Date();
  const dateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const hhStr = timeParts.find(p => p.type === 'hour')?.value ?? '00';
  const mmStr = timeParts.find(p => p.type === 'minute')?.value ?? '00';
  const hours = Number(hhStr);
  const minutes = Number(mmStr);

  return {
    dateStr,
    minutesSinceMidnight: hours * 60 + minutes,
    clockLabel: `${hhStr.padStart(2, '0')}:${mmStr.padStart(2, '0')}`,
  };
}

function parseSlotMinutes(slot: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(slot);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function isSlotInFutureIST(
  selectedDate: string,
  slot: string,
  currentIST: { dateStr: string; minutesSinceMidnight: number }
): boolean {
  if (!selectedDate || selectedDate < currentIST.dateStr) return false;
  const slotMinutes = parseSlotMinutes(slot);
  if (slotMinutes === null) return false;
  if (selectedDate > currentIST.dateStr) return true;
  // Strictly greater than current IST minute on today's date
  return slotMinutes > currentIST.minutesSinceMidnight;
}

export const ConsultationBooking: React.FC<ConsultationBookingProps> = ({
  prefilledService = '',
  prefilledCity = '',
}) => {
  const [currentIST, setCurrentIST] = useState(() => getCurrentISTInfo());

  const [formData, setFormData] = useState<ConsultationFormState>({
    fullName: '',
    brandName: '',
    email: '',
    phone: '',
    service: prefilledService || '',
    businessLocation: prefilledCity || '',
    projectDescription: '',
    preferredDate: '',
    preferredTime: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<ConsultationSubmission | null>(null);

  // Keep live IST clock synced every 20 seconds
  useEffect(() => {
    const syncClock = () => {
      const fresh = getCurrentISTInfo();
      setCurrentIST(fresh);
      setFormData(prev => {
        if (
          prev.preferredDate &&
          prev.preferredTime &&
          !isSlotInFutureIST(prev.preferredDate, prev.preferredTime, fresh)
        ) {
          return { ...prev, preferredTime: '' };
        }
        return prev;
      });
    };

    const intervalId = window.setInterval(syncClock, 20000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (prefilledService) {
      setFormData(prev => ({ ...prev, service: prefilledService }));
    }
  }, [prefilledService]);

  useEffect(() => {
    if (prefilledCity) {
      setFormData(prev => ({ ...prev, businessLocation: prefilledCity }));
    }
  }, [prefilledCity]);

  const handleDateChange = (nextDate: string) => {
    const freshIST = getCurrentISTInfo();
    setCurrentIST(freshIST);
    setErrorMessage(null);

    setFormData(prev => {
      const keepTime =
        prev.preferredTime && isSlotInFutureIST(nextDate, prev.preferredTime, freshIST)
          ? prev.preferredTime
          : '';
      return {
        ...prev,
        preferredDate: nextDate,
        preferredTime: keepTime,
      };
    });
  };

  const slotStatuses = useMemo(() => {
    return ALL_24H_SLOTS.map(slot => ({
      slot,
      isEnabled: formData.preferredDate
        ? isSlotInFutureIST(formData.preferredDate, slot, currentIST)
        : false,
    }));
  }, [formData.preferredDate, currentIST]);

  const validateForm = (freshIST: { dateStr: string; minutesSinceMidnight: number; clockLabel: string }) => {
    if (!formData.fullName.trim()) return 'Please provide your full name.';
    if (!formData.email.trim() || !formData.email.includes('@')) {
      return 'Please provide a valid business or personal email address.';
    }
    if (!formData.phone.trim() || formData.phone.length < 8) {
      return 'Please provide a valid phone or WhatsApp number.';
    }
    if (!formData.businessLocation.trim()) {
      return 'Please indicate where your business or project is located (any Indian city or state).';
    }
    if (!formData.service.trim()) {
      return 'Please select the service you are interested in.';
    }
    if (!formData.preferredDate) {
      return 'Please select a preferred future date (IST).';
    }
    if (formData.preferredDate < freshIST.dateStr) {
      return `Past dates cannot be booked. Please select ${freshIST.dateStr} or any future date (IST).`;
    }
    if (!formData.preferredTime) {
      return 'Please select a preferred 24-hour time slot (IST).';
    }
    if (!isSlotInFutureIST(formData.preferredDate, formData.preferredTime, freshIST)) {
      return `Selected time (${formData.preferredTime} IST) has already passed. Current IST time is ${freshIST.clockLabel}. Please choose a future time slot.`;
    }
    if (!formData.projectDescription.trim() || formData.projectDescription.length < 10) {
      return 'Please write a brief description of your project (at least 10 characters).';
    }
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const freshIST = getCurrentISTInfo();
    setCurrentIST(freshIST);

    const error = validateForm(freshIST);
    if (error) {
      setErrorMessage(error);
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    setTimeout(() => {
      const submissionId = `LAM-${Date.now().toString().slice(-6)}`;
      const newSubmission: ConsultationSubmission = {
        ...formData,
        id: submissionId,
        submittedAt: new Date().toISOString(),
        status: 'pending',
      };

      try {
        const existing = JSON.parse(localStorage.getItem('lampaya_consultations') || '[]');
        localStorage.setItem('lampaya_consultations', JSON.stringify([newSubmission, ...existing]));
      } catch (err) {
        console.error('Error saving consultation:', err);
      }

      setIsSubmitting(false);
      setSubmissionSuccess(newSubmission);

      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FF5500', '#FFAA00', '#FF3300', '#1E293B'],
        });
      } catch {
        // Fallback when confetti canvas unavailable
      }
    }, 500);
  };

  const handleWhatsAppRedirect = () => {
    if (!submissionSuccess) return;
    const msg = `Hello LAMPAYA! I submitted a consultation request (Ref: ${submissionSuccess.id}) for "${submissionSuccess.brandName || submissionSuccess.fullName}" from ${submissionSuccess.businessLocation}. Interested in ${submissionSuccess.service}. Preferred slot: ${submissionSuccess.preferredDate} at ${submissionSuccess.preferredTime} IST (pending confirmation).`;
    window.open(getWhatsAppUrl(msg), '_blank');
  };

  const emailSubject = submissionSuccess
    ? encodeURIComponent(`Consultation Request #${submissionSuccess.id} - ${submissionSuccess.service}`)
    : '';
  const emailBody = submissionSuccess
    ? encodeURIComponent(
        `Hello LAMPAYA Team,\n\nI submitted a consultation request on your website.\n\nReference: ${submissionSuccess.id}\nName: ${submissionSuccess.fullName}\nBrand: ${submissionSuccess.brandName || 'N/A'}\nLocation: ${submissionSuccess.businessLocation}\nService: ${submissionSuccess.service}\nPreferred Slot (Pending Confirmation): ${submissionSuccess.preferredDate} at ${submissionSuccess.preferredTime} IST\n\nProject Brief:\n${submissionSuccess.projectDescription}`
      )
    : '';

  return (
    <section id="booking" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="relative rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 sm:p-12 lg:p-16 shadow-2xl overflow-hidden">
        {/* Glow ambient background element */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-orange-500/15 via-amber-500/5 to-transparent blur-3xl pointer-events-none rounded-full" />

        {/* Section Heading */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-4 border border-orange-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pan-India Brand Consultation</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display">
            YOUR NEXT BIG IDEA <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">
              COULD START HERE.
            </span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Wherever you are in India, let's turn your vision into something remarkable.
          </p>
        </div>

        {/* Success State — Explicitly Pending Confirmation */}
        {submissionSuccess ? (
          <div className="p-8 sm:p-10 rounded-2xl bg-amber-500/5 border border-amber-500/30 max-w-2xl animate-in zoom-in-95 duration-300">
            <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400 mb-4">
              <CheckCircle2 className="w-8 h-8 shrink-0" />
              <div>
                <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                  Consultation Request Received — Pending Confirmation
                </h3>
                <p className="text-xs font-mono text-slate-500">
                  Reference: #{submissionSuccess.id} · Status: Pending Team Confirmation
                </p>
              </div>
            </div>

            <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-6">
              Thank you, <span className="font-bold">{submissionSuccess.fullName}</span>. Your preferred consultation slot for{' '}
              <span className="font-semibold text-orange-600">{submissionSuccess.service}</span> in{' '}
              <span className="font-semibold">{submissionSuccess.businessLocation}</span> has been submitted as a requested preference. Our team will review availability and confirm your slot shortly.
            </p>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 text-xs mb-6">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Client / Brand:</span>
                <span className="font-semibold text-slate-900 dark:text-white text-right">
                  {submissionSuccess.brandName || submissionSuccess.fullName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Business Location:</span>
                <span className="font-semibold text-orange-600 text-right">{submissionSuccess.businessLocation}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Contact Email:</span>
                <span className="font-mono text-slate-900 dark:text-white text-right">{submissionSuccess.email}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Preferred Slot (IST):</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white text-right">
                  {submissionSuccess.preferredDate} at {submissionSuccess.preferredTime} IST (Pending)
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3">
              <button
                type="button"
                onClick={handleWhatsAppRedirect}
                className="flex-1 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Continue on WhatsApp</span>
              </button>

              <a
                href={`mailto:${SITE_CONFIG.social.email}?subject=${emailSubject}&body=${emailBody}`}
                className="flex-1 py-3.5 px-5 rounded-xl bg-slate-900 hover:bg-orange-500 dark:bg-slate-800 dark:hover:bg-orange-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>Send via Email</span>
              </a>

              <button
                type="button"
                onClick={() => setSubmissionSuccess(null)}
                className="py-3.5 px-5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        ) : (
          /* Booking Form */
          <form onSubmit={handleSubmit} className="max-w-3xl space-y-6" noValidate>
            {errorMessage && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-600 dark:text-rose-400 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Full Name <span className="text-orange-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Business / Brand Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Business / Brand Name
                </label>
                <input
                  type="text"
                  value={formData.brandName}
                  onChange={e => setFormData({ ...formData, brandName: e.target.value })}
                  placeholder="Enter your business or brand name"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Email Address <span className="text-orange-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@company.com"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Phone / WhatsApp */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Phone / WhatsApp Number <span className="text-orange-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 9XXXXXXXXX"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Business Location */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Where is your business located? <span className="text-orange-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={formData.businessLocation}
                    onChange={e => setFormData({ ...formData, businessLocation: e.target.value })}
                    placeholder="e.g. Mumbai, Bengaluru, Delhi NCR, Varanasi, Pune..."
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <MapPin className="w-4 h-4 text-orange-500 absolute left-3.5 top-3.5 pointer-events-none" />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Any Indian city, town, or state welcome
                </span>
              </div>

              {/* Select Interested Service (Zero default selection) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Select Interested Service <span className="text-orange-500">*</span>
                </label>
                <select
                  required
                  value={formData.service}
                  onChange={e => setFormData({ ...formData, service: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                    formData.service ? 'text-slate-900 dark:text-white' : 'text-slate-400'
                  }`}
                >
                  <option value="" disabled>
                    Select an interested service...
                  </option>
                  {SERVICE_OPTIONS.map(opt => (
                    <option key={opt} value={opt} className="text-slate-900 dark:text-white">
                      {opt}
                    </option>
                  ))}
                  {formData.service && !SERVICE_OPTIONS.includes(formData.service) && (
                    <option value={formData.service} className="text-slate-900 dark:text-white">
                      {formData.service}
                    </option>
                  )}
                </select>
              </div>
            </div>

            {/* Preferred Future Date & 24-Hour Time Slot Selector (IST) */}
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/90 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  <span>Preferred Consultation Schedule (IST)</span>
                </div>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Live IST: {currentIST.dateStr} · {currentIST.clockLabel} (UTC+05:30)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                {/* Date Picker (Future-only, no max year cap) */}
                <div className="md:col-span-5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Preferred Date <span className="text-orange-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={currentIST.dateStr}
                    value={formData.preferredDate}
                    onChange={e => handleDateChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    Choose today or any upcoming date across future years.
                  </span>
                </div>

                {/* 24-Hour Slot Selection (00:00 to 23:45 in 15-min intervals, zero default) */}
                <div className="md:col-span-7">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Preferred Time (24-Hour IST) <span className="text-orange-500">*</span>
                    </label>
                    {formData.preferredTime && (
                      <span className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400">
                        Selected: {formData.preferredTime} IST
                      </span>
                    )}
                  </div>

                  {!formData.preferredDate ? (
                    <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-orange-500 shrink-0" />
                      <span>Select a preferred date first to pick a 24-hour time slot (00:00–23:45 IST).</span>
                    </div>
                  ) : (
                    <div
                      role="listbox"
                      aria-label="Preferred 24-hour IST time slots"
                      className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-48 overflow-y-auto p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    >
                      {slotStatuses.map(({ slot, isEnabled }) => {
                        const isSelected = formData.preferredTime === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={!isEnabled}
                            aria-selected={isSelected}
                            onClick={() => {
                              const freshIST = getCurrentISTInfo();
                              setCurrentIST(freshIST);
                              if (!isSlotInFutureIST(formData.preferredDate, slot, freshIST)) {
                                setErrorMessage(`Time slot ${slot} IST has just passed. Please select a later time.`);
                                setFormData(prev => ({ ...prev, preferredTime: '' }));
                                return;
                              }
                              setErrorMessage(null);
                              setFormData(prev => ({ ...prev, preferredTime: slot }));
                            }}
                            className={`py-1.5 px-1 rounded-lg font-mono text-xs font-semibold transition-all duration-150 border ${
                              !isEnabled
                                ? 'bg-slate-100/80 dark:bg-slate-800/40 text-slate-300 dark:text-slate-600 border-transparent cursor-not-allowed line-through'
                                : isSelected
                                ? 'bg-orange-500 text-white border-orange-500 shadow-sm cursor-pointer'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700 hover:border-orange-500 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-500/5 cursor-pointer'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    00:00–23:45 in 15-minute intervals · Past IST slots for today are automatically disabled.
                  </span>
                </div>
              </div>
            </div>

            {/* Project Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Briefly Describe Your Project <span className="text-orange-500">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={formData.projectDescription}
                onChange={e => setFormData({ ...formData, projectDescription: e.target.value })}
                placeholder="Tell us what you want to achieve, your timeline, or any specific ideas you have in mind..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-xl shadow-orange-500/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Submitting Your Request...</span>
                ) : (
                  <>
                    <span>BOOK MY FREE CONSULTATION</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Preferred slots are reviewed and confirmed by our team · 100% Free</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
