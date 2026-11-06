import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ConsultationFormState, ConsultationSubmission } from '../../types';
import { BRAND_INFO } from '../../data/lampayaData';
import { 
  Calendar, Clock, CheckCircle2, MessageSquare, Send, 
  MapPin, Sparkles, AlertCircle, ArrowRight, ShieldCheck, Download
} from 'lucide-react';

interface ConsultationBookingProps {
  prefilledService?: string;
  prefilledCity?: string;
}

export const ConsultationBooking: React.FC<ConsultationBookingProps> = ({
  prefilledService = '',
  prefilledCity = '',
}) => {
  const [formData, setFormData] = useState<ConsultationFormState>({
    fullName: '',
    brandName: '',
    email: '',
    phone: '',
    service: prefilledService || 'Website Development',
    city: prefilledCity || 'Varanasi',
    projectDescription: '',
    preferredDate: '',
    preferredTime: '11:00 AM - 12:00 PM',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<ConsultationSubmission | null>(null);

  // Sync if prefilled values change
  React.useEffect(() => {
    if (prefilledService) {
      setFormData(prev => ({ ...prev, service: prefilledService }));
    }
  }, [prefilledService]);

  React.useEffect(() => {
    if (prefilledCity) {
      setFormData(prev => ({ ...prev, city: prefilledCity }));
    }
  }, [prefilledCity]);

  const validateForm = () => {
    if (!formData.fullName.trim()) return 'Please provide your full name.';
    if (!formData.email.trim() || !formData.email.includes('@')) return 'Please provide a valid business or personal email address.';
    if (!formData.phone.trim() || formData.phone.length < 8) return 'Please provide a valid phone or WhatsApp number.';
    if (!formData.projectDescription.trim() || formData.projectDescription.length < 10) {
      return 'Please write a brief description of your project (at least 10 characters).';
    }
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateForm();
    if (error) {
      setErrorMessage(error);
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);

    // Simulate network submission and save persistently to localStorage
    setTimeout(() => {
      const submissionId = `LAM-${Date.now().toString().slice(-6)}`;
      const newSubmission: ConsultationSubmission = {
        ...formData,
        id: submissionId,
        submittedAt: new Date().toISOString(),
        status: 'confirmed',
      };

      try {
        const existing = JSON.parse(localStorage.getItem('lampaya_consultations') || '[]');
        localStorage.setItem('lampaya_consultations', JSON.stringify([newSubmission, ...existing]));
      } catch (err) {
        console.error('Error saving consultation:', err);
      }

      setIsSubmitting(false);
      setSubmissionSuccess(newSubmission);

      // Trigger Confetti effect
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FF5500', '#FFAA00', '#FF3300', '#1E293B'],
        });
      } catch (_) {
        // Fallback gracefully
      }
    }, 700);
  };

  const handleWhatsAppRedirect = () => {
    if (!submissionSuccess) return;
    const text = encodeURIComponent(
      `Hello LAMPAYA Team! I just submitted a consultation request for "${submissionSuccess.brandName || submissionSuccess.fullName}" (Ref: ${submissionSuccess.id}). Interested in ${submissionSuccess.service} for ${submissionSuccess.city}. Looking forward to discussing!`
    );
    window.open(`https://wa.me/919876543210?text=${text}`, '_blank');
  };

  return (
    <section id="booking" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="relative rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 sm:p-12 lg:p-16 shadow-2xl overflow-hidden">
        {/* Glow ambient background element */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-orange-500/15 via-amber-500/5 to-transparent blur-3xl pointer-events-none rounded-full" />

        {/* Section Heading */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Zero-Obligation Discovery</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display">
            YOUR IDEA DESERVES <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">
              A CONVERSATION.
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Have a business idea, a brand that needs attention, or an event waiting to happen? Let's talk.
          </p>
        </div>

        {/* Success Confirmation State */}
        {submissionSuccess ? (
          <div className="p-8 sm:p-10 rounded-2xl bg-emerald-500/5 border border-emerald-500/30 max-w-2xl animate-in zoom-in-95 duration-300">
            <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400 mb-4">
              <CheckCircle2 className="w-8 h-8 shrink-0" />
              <div>
                <h3 className="text-xl font-bold font-display">
                  Consultation Request Confirmed!
                </h3>
                <p className="text-xs font-mono text-slate-500">
                  Reference: #{submissionSuccess.id} · Scheduled
                </p>
              </div>
            </div>

            <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-6">
              Thank you, <span className="font-bold">{submissionSuccess.fullName}</span>. Our senior brand director has received your brief for <span className="font-semibold text-orange-600">{submissionSuccess.service}</span> in <span className="font-semibold">{submissionSuccess.city}</span>. We will review your materials and contact you within 24 hours.
            </p>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 text-xs mb-6">
              <div className="flex justify-between">
                <span className="text-slate-500">Client / Brand:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{submissionSuccess.brandName || submissionSuccess.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Contact Email:</span>
                <span className="font-mono text-slate-900 dark:text-white">{submissionSuccess.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Preferred Slot:</span>
                <span className="text-slate-900 dark:text-white">{submissionSuccess.preferredDate || 'Earliest available'} at {submissionSuccess.preferredTime}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleWhatsAppRedirect}
                className="flex-1 py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Continue Instantly on WhatsApp</span>
              </button>

              <button
                onClick={() => setSubmissionSuccess(null)}
                className="py-3.5 px-6 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        ) : (
          /* Professional Booking Form */
          <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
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
                  placeholder="e.g. Alok Sharma"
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
                  placeholder="e.g. Aura Lifestyle"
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
                  placeholder="+91 98765 00000"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Select Interested Service */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Select Interested Service <span className="text-orange-500">*</span>
                </label>
                <select
                  value={formData.service}
                  onChange={e => setFormData({ ...formData, service: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="Website Development">Website Development (3D / Platforms)</option>
                  <option value="Branding & Creative Design">Branding &amp; Creative Design</option>
                  <option value="Event Management">Event Management &amp; Activations</option>
                  <option value="Customized Products">Customized Merchandise (Signature Bottles)</option>
                  <option value="Social Media Management">Social Media Management &amp; Reels</option>
                  <option value="Video Production">Video Production &amp; Editing</option>
                  <option value="Other">Other Custom Ecosystem Requirement</option>
                </select>
              </div>

              {/* Select Preferred City */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Preferred Location / Hub <span className="text-orange-500">*</span>
                </label>
                <select
                  value={formData.city}
                  onChange={e => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="Varanasi">Varanasi (Origin Hub · UP)</option>
                  <option value="Lucknow">Lucknow (Digital Center · UP)</option>
                  <option value="Prayagraj">Prayagraj (Activation Hub · UP)</option>
                  <option value="Pan-India / Virtual">Pan-India / Virtual Consultation</option>
                </select>
              </div>

              {/* Preferred Consultation Date */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={formData.preferredDate}
                  onChange={e => setFormData({ ...formData, preferredDate: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Preferred Time */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Preferred Time Slot
                </label>
                <select
                  value={formData.preferredTime}
                  onChange={e => setFormData({ ...formData, preferredTime: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="10:00 AM - 11:00 AM">Morning: 10:00 AM - 11:00 AM</option>
                  <option value="11:00 AM - 12:00 PM">Morning: 11:00 AM - 12:00 PM</option>
                  <option value="02:00 PM - 03:00 PM">Afternoon: 02:00 PM - 03:00 PM</option>
                  <option value="04:00 PM - 05:00 PM">Evening: 04:00 PM - 05:00 PM</option>
                  <option value="06:00 PM - 07:00 PM">Evening: 06:00 PM - 07:00 PM</option>
                </select>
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
                  <span>Securing Your Slot...</span>
                ) : (
                  <>
                    <span>BOOK MY FREE CONSULTATION</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Saved securely · 100% Free · No sales pressure</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
