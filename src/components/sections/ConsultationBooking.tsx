import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Crosshair,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { getWhatsAppUrl, SITE_CONFIG } from '../../config/siteConfig';
import {
  reverseGeocodeCoordinates,
  submitConsultationBooking,
} from '../../services/bookingService';
import { ConsultationFormState, ConsultationSubmission } from '../../types';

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

const ALL_24H_SLOTS: string[] = Array.from({ length: 24 * 4 }, (_, idx) => {
  const totalMinutes = idx * 15;
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
});

function getCurrentISTInfo(): {
  dateStr: string;
  minutesSinceMidnight: number;
  clockLabel: string;
} {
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

  const hhStr = timeParts.find((p) => p.type === 'hour')?.value ?? '00';
  const mmStr = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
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
    placeName: '',
    city: prefilledCity || '',
    state: '',
    pinCode: '',
    latitude: 0,
    longitude: 0,
    hasCoordinates: false,
    locationSource: 'manual',
    projectDescription: '',
    preferredDate: '',
    preferredTime: '',
  });

  const [isLocating, setIsLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [isReviewStep, setIsReviewStep] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<ConsultationSubmission | null>(null);

  useEffect(() => {
    const syncClock = () => {
      const fresh = getCurrentISTInfo();
      setCurrentIST(fresh);
      setFormData((prev) => {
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
      setFormData((prev) => ({ ...prev, service: prefilledService }));
    }
  }, [prefilledService]);

  useEffect(() => {
    if (prefilledCity) {
      setFormData((prev) => ({
        ...prev,
        businessLocation: prefilledCity,
        city: prefilledCity,
      }));
    }
  }, [prefilledCity]);

  const handleDateChange = (nextDate: string) => {
    const freshIST = getCurrentISTInfo();
    setCurrentIST(freshIST);
    setErrorMessage(null);

    setFormData((prev) => {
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
    return ALL_24H_SLOTS.map((slot) => ({
      slot,
      isEnabled: formData.preferredDate
        ? isSlotInFutureIST(formData.preferredDate, slot, currentIST)
        : false,
    }));
  }, [formData.preferredDate, currentIST]);

  const handleUseCurrentLocation = () => {
    setLocationNotice(null);
    setErrorMessage(null);

    if (!('geolocation' in navigator)) {
      setLocationNotice('Location access is unavailable in this browser. Please enter your business address manually.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));

        setFormData((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lng,
          hasCoordinates: true,
          locationSource: 'geolocation',
        }));

        try {
          const geo = await reverseGeocodeCoordinates(lat, lng);
          setFormData((prev) => ({
            ...prev,
            businessLocation: geo.formattedAddress || `${lat}, ${lng}`,
            placeName: geo.placeName || prev.placeName,
            city: geo.city || prev.city,
            state: geo.state || prev.state,
            pinCode: geo.pinCode || prev.pinCode,
            latitude: lat,
            longitude: lng,
            hasCoordinates: true,
            locationSource: 'geolocation',
          }));
          setLocationNotice('Current location coordinates and address captured. You can refine any field below.');
        } catch {
          setFormData((prev) => ({
            ...prev,
            businessLocation: prev.businessLocation.trim() || `GPS Coordinates (${lat}, ${lng})`,
            latitude: lat,
            longitude: lng,
            hasCoordinates: true,
            locationSource: 'geolocation',
          }));
          setLocationNotice('GPS coordinates captured. Please enter or refine your street address, city, and state.');
        } finally {
          setIsLocating(false);
        }
      },
      (geoErr) => {
        setIsLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setLocationNotice('Location permission was denied. Please type your restaurant, venue, or city manually.');
        } else {
          setLocationNotice('Could not determine your current location. Please enter your address manually.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const validateForm = (freshIST: {
    dateStr: string;
    minutesSinceMidnight: number;
    clockLabel: string;
  }) => {
    if (formData.fullName.trim().length < 2) return 'Please provide your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      return 'Please provide a valid business or personal email address.';
    }
    const cleanPhone = formData.phone.trim();
    if (!/^[0-9+\-\s()]{8,20}$/.test(cleanPhone) || cleanPhone.replace(/\D/g, '').length < 8) {
      return 'Please provide a valid phone or WhatsApp number.';
    }
    if (formData.businessLocation.trim().length < 2) {
      return 'Please indicate where your business or venue is located.';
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
    if (formData.projectDescription.trim().length < 10) {
      return 'Please write a brief description of your project (at least 10 characters).';
    }
    return null;
  };

  const handleReviewBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const freshIST = getCurrentISTInfo();
    setCurrentIST(freshIST);

    const error = validateForm(freshIST);
    if (error) {
      setErrorMessage(error);
      return;
    }

    setErrorMessage(null);
    setIsReviewStep(true);
  };

  const handleConfirmSubmit = async () => {
    if (isSubmitting) return;
    const freshIST = getCurrentISTInfo();
    setCurrentIST(freshIST);

    const error = validateForm(freshIST);
    if (error) {
      setErrorMessage(error);
      setIsReviewStep(false);
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const saved = await submitConsultationBooking(formData);
      setSubmissionSuccess(saved);
      setIsReviewStep(false);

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
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? 'Could not save booking to database. Please verify your details and try again.'
          : 'Booking submission failed. Please retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppRedirect = () => {
    if (!submissionSuccess) return;
    const msg = `Hello LAMPAYA! I submitted a consultation request (Ref: ${submissionSuccess.bookingId}) for "${submissionSuccess.brandName || submissionSuccess.fullName}" at ${submissionSuccess.businessLocation}. Interested in ${submissionSuccess.service}. Preferred slot: ${submissionSuccess.preferredDate} at ${submissionSuccess.preferredTime} IST (pending confirmation).`;
    window.open(getWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  };

  const emailSubject = submissionSuccess
    ? encodeURIComponent(
        `[LAMPAYA Consultation] ${submissionSuccess.service} | ${submissionSuccess.fullName}${
          submissionSuccess.brandName ? ` (${submissionSuccess.brandName})` : ''
        } | Ref: ${submissionSuccess.bookingId}`
      )
    : '';
  const emailBody = submissionSuccess
    ? encodeURIComponent(
        [
          `LAMPAYA — NEW CONSULTATION BOOKING`,
          `========================================`,
          `Booking Reference : ${submissionSuccess.bookingId}`,
          `Status            : Pending Team Confirmation`,
          ``,
          `01. CLIENT & CONTACT DETAILS`,
          `----------------------------------------`,
          `Full Name         : ${submissionSuccess.fullName}`,
          `Business / Brand  : ${submissionSuccess.brandName || 'Not provided'}`,
          `Email Address     : ${submissionSuccess.email}`,
          `Phone / WhatsApp  : ${submissionSuccess.phone}`,
          ``,
          `02. CONSULTATION REQUEST & SCHEDULE`,
          `----------------------------------------`,
          `Service Requested : ${submissionSuccess.service}`,
          `Preferred Date    : ${submissionSuccess.preferredDate}`,
          `Preferred Time    : ${submissionSuccess.preferredTime} IST`,
          ``,
          `03. BUSINESS LOCATION DETAILS`,
          `----------------------------------------`,
          `Address           : ${submissionSuccess.businessLocation}`,
          `City / State / PIN: ${
            [submissionSuccess.city, submissionSuccess.state, submissionSuccess.pinCode]
              .filter(Boolean)
              .join(', ') || 'Not specified'
          }`,
          ...(submissionSuccess.hasCoordinates
            ? [
                `GPS Coordinates   : ${submissionSuccess.latitude}, ${submissionSuccess.longitude}`,
                `Google Maps Link  : https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${submissionSuccess.latitude},${submissionSuccess.longitude}`
                )}`,
              ]
            : []),
          ``,
          `04. PROJECT BRIEF & REQUIREMENTS`,
          `----------------------------------------`,
          submissionSuccess.projectDescription,
        ].join('\n')
      )
    : '';

  const previewMapHref = formData.hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${formData.latitude},${formData.longitude}`
    : formData.businessLocation.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formData.businessLocation.trim())}`
      : null;

  return (
    <section id="booking" className="py-12 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#E4DFD2] dark:border-[#26282E]">
      <div className="relative rounded-[28px] bg-white dark:bg-[#14161A] border border-[#E4DFD2] dark:border-[#26282E] p-6 sm:p-8 overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-[#F6B042]/20 via-[#DCD0FA]/15 to-transparent blur-3xl pointer-events-none rounded-full" />

        {/* Section Heading — full width balanced row */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-6 mb-6 border-b border-[#E4DFD2] dark:border-[#26282E] relative z-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DC6D10] dark:text-[#F6B042] mb-2">
              Pan-India Brand Consultation
            </p>

            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#0E0F11] dark:text-[#F5F2EA] font-display text-balance">
              Your next big idea{' '}
              <span className="text-[#DC6D10] dark:text-[#F6B042]">
                could start here.
              </span>
            </h2>

            <p className="mt-2 text-sm sm:text-base text-[#4A4842] dark:text-[#B6B2A8]">
              Wherever you are in India, let's turn your vision into something remarkable.
            </p>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-medium text-[#5C5952] dark:text-[#A9A49A] whitespace-nowrap shrink-0">
            <span>Free 1-on-1 Session</span>
            <span aria-hidden="true">·</span>
            <span>All 28 States &amp; UTs</span>
          </div>
        </div>

        {/* Success State — Confirmed in Firestore */}
        {submissionSuccess ? (
          <div className="w-full p-6 sm:p-8 rounded-2xl bg-[#F6B042]/10 dark:bg-[#F6B042]/8 border border-[#F6B042]/35 animate-in zoom-in-95 duration-300">
            <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400 mb-4">
              <CheckCircle2 className="w-8 h-8 shrink-0" />
              <div>
                <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                  Consultation Request Confirmed & Saved
                </h3>
                <p className="text-xs font-mono text-slate-500">
                  Reference: #{submissionSuccess.bookingId} · Status: Pending Team Confirmation
                </p>
              </div>
            </div>

            <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-6">
              Thank you, <span className="font-bold">{submissionSuccess.fullName}</span>. Your preferred consultation slot for{' '}
              <span className="font-semibold text-orange-600">{submissionSuccess.service}</span> at{' '}
              <span className="font-semibold">{submissionSuccess.businessLocation}</span> has been saved to our database.
            </p>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 text-xs mb-6">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Client / Brand:</span>
                <span className="font-semibold text-slate-900 dark:text-white text-right">
                  {submissionSuccess.brandName || submissionSuccess.fullName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Confirmed Location:</span>
                <span className="font-semibold text-orange-600 text-right">
                  {submissionSuccess.businessLocation}
                </span>
              </div>
              {submissionSuccess.hasCoordinates && (
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Coordinates:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 text-right">
                    {submissionSuccess.latitude}, {submissionSuccess.longitude}
                  </span>
                </div>
              )}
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
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Email Dispatch:</span>
                <span
                  className={`font-semibold text-right ${
                    submissionSuccess.emailDispatched
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {submissionSuccess.emailDispatched
                    ? `Sent to ${SITE_CONFIG.social.servicesEmail}`
                    : `Ready to email ${SITE_CONFIG.social.servicesEmail}`}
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
                href={`mailto:${SITE_CONFIG.social.servicesEmail}?subject=${emailSubject}&body=${emailBody}`}
                className="flex-1 py-3.5 px-5 rounded-xl bg-slate-900 hover:bg-orange-500 dark:bg-slate-800 dark:hover:bg-orange-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>Send via Email</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setSubmissionSuccess(null);
                  setIsReviewStep(false);
                }}
                className="py-3.5 px-5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        ) : isReviewStep ? (
          /* Pre-submit Summary Review */
          <div className="w-full space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                  Booking Review
                </span>
                <h3 className="text-2xl font-black font-display text-slate-900 dark:text-white">
                  Confirm Location & Consultation Schedule
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewStep(false)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Edit Details</span>
              </button>
            </div>

            {errorMessage && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-600 dark:text-rose-400 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 text-xs block">Name / Brand</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formData.fullName}
                    {formData.brandName ? ` (${formData.brandName})` : ''}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Service</span>
                  <span className="font-bold text-orange-600 dark:text-orange-400">{formData.service}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Contact Email & Phone</span>
                  <span className="font-mono text-slate-900 dark:text-white">
                    {formData.email} · {formData.phone}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Preferred IST Slot</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formData.preferredDate} at {formData.preferredTime} IST
                  </span>
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 text-xs block">Confirmed Business Location</span>
                  <span className="font-semibold text-slate-900 dark:text-white block">
                    {formData.businessLocation}
                  </span>
                  {(formData.city || formData.state || formData.pinCode) && (
                    <span className="text-xs text-slate-500 block mt-0.5">
                      {[formData.city, formData.state, formData.pinCode].filter(Boolean).join(', ')}
                    </span>
                  )}
                  {formData.hasCoordinates && (
                    <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 block mt-1">
                      GPS Pin: {formData.latitude}, {formData.longitude}
                    </span>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400 text-xs block">Project Brief</span>
                  <p className="text-slate-700 dark:text-slate-200 mt-1">{formData.projectDescription}</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmSubmit}
              className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-orange-500/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Saving Booking to Database...' : 'CONFIRM & BOOK MY CONSULTATION'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* Booking Form — full width balanced layout */
          <form onSubmit={handleReviewBooking} className="relative z-10 w-full space-y-5" noValidate>
            {errorMessage && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-600 dark:text-rose-400 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Name <span className="text-orange-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Business / Brand Name
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={formData.brandName}
                  onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                  placeholder="Enter your business or brand name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address <span className="text-orange-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  maxLength={120}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Phone / WhatsApp Number <span className="text-orange-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  maxLength={20}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 9XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Upgraded Business Location Picker */}
              <div className="sm:col-span-2 p-5 rounded-2xl bg-[#F7F4EC]/75 dark:bg-[#191C22]/80 border border-[#E4DFD2] dark:border-[#26282E] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    Where is your business located? <span className="text-orange-500">*</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={isLocating}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-orange-500 dark:bg-white dark:text-slate-900 dark:hover:bg-orange-500 dark:hover:text-white text-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>{isLocating ? 'Locating...' : 'USE MY CURRENT LOCATION'}</span>
                  </button>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    required
                    maxLength={250}
                    value={formData.businessLocation}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        businessLocation: e.target.value,
                        locationSource: formData.hasCoordinates ? formData.locationSource : 'manual',
                      })
                    }
                    placeholder="Enter restaurant, hotel, café, office, venue, or street address..."
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <MapPin className="w-4 h-4 text-orange-500 absolute left-3.5 top-3.5 pointer-events-none" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    maxLength={80}
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="City (e.g. Varanasi)"
                    className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <input
                    type="text"
                    maxLength={80}
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="State (e.g. Uttar Pradesh)"
                    className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <input
                    type="text"
                    maxLength={10}
                    value={formData.pinCode}
                    onChange={(e) => setFormData({ ...formData, pinCode: e.target.value.slice(0, 10) })}
                    placeholder="PIN Code"
                    className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {locationNotice && (
                  <p className="text-[11px] text-orange-600 dark:text-orange-400 font-medium">
                    {locationNotice}
                  </p>
                )}

                {previewMapHref && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                    <span>
                      {formData.hasCoordinates
                        ? `Captured Coordinates: ${formData.latitude}, ${formData.longitude}`
                        : 'Address ready to verify'}
                    </span>
                    <a
                      href={previewMapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-orange-600 dark:text-orange-400 hover:underline"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              {/* Select Interested Service (Zero default selection) */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Select Interested Service <span className="text-orange-500">*</span>
                </label>
                <select
                  required
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                    formData.service ? 'text-slate-900 dark:text-white' : 'text-slate-400'
                  }`}
                >
                  <option value="" disabled>
                    Select an interested service...
                  </option>
                  {SERVICE_OPTIONS.map((opt) => (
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
            <div className="p-5 sm:p-6 rounded-2xl bg-[#F7F4EC]/75 dark:bg-[#191C22]/80 border border-[#E4DFD2] dark:border-[#26282E] space-y-5">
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
                <div className="md:col-span-5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Preferred Date <span className="text-orange-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={currentIST.dateStr}
                    value={formData.preferredDate}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    Choose today or any upcoming date across future years.
                  </span>
                </div>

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
                                setFormData((prev) => ({ ...prev, preferredTime: '' }));
                                return;
                              }
                              setErrorMessage(null);
                              setFormData((prev) => ({ ...prev, preferredTime: slot }));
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
                maxLength={1500}
                value={formData.projectDescription}
                onChange={(e) => setFormData({ ...formData, projectDescription: e.target.value })}
                placeholder="Tell us what you want to achieve, your timeline, or any specific ideas you have in mind..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                type="submit"
                className="w-full sm:w-auto px-7 py-3.5 rounded-md bg-[#0E0F11] dark:bg-[#F6B042] hover:bg-[#DC6D10] dark:hover:bg-[#DC6D10] text-white dark:text-[#0E0F11] dark:hover:text-white active:scale-95 font-semibold text-xs uppercase tracking-wider transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>REVIEW BOOKING & LOCATION</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Saved securely to LAMPAYA database · 100% Free</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
