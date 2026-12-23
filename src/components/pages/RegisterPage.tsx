import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Droplets,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  User,
} from 'lucide-react';
import { BUSINESS_TYPES, CustomerRegistrationInput } from '../../types';
import {
  formatFirebaseAuthError,
  loginOrSignUpCustomerWithGoogle,
  registerCustomerAccount,
} from '../../services/customerService';
import { GoogleMark } from '../common/GoogleMark';

interface RegisterPageProps {
  hasPendingDraft: boolean;
  onNavigate: (path: string) => void;
  onAuthComplete?: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  hasPendingDraft,
  onNavigate,
  onAuthComplete,
}) => {
  const [form, setForm] = useState<CustomerRegistrationInput>({
    fullName: '',
    mobileNumber: '',
    email: '',
    password: '',
    businessName: '',
    businessType: BUSINESS_TYPES[0],
    gstNumber: '',
    businessAddress: '',
    city: '',
    state: '',
    pinCode: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const updateField = <K extends keyof CustomerRegistrationInput>(
    key: K,
    val: CustomerRegistrationInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const validate = (): string | null => {
    if (form.fullName.trim().length < 2) return 'Please enter your full name.';
    const digits = form.mobileNumber.replace(/\D/g, '');
    if (digits.length < 10) return 'Please enter a valid 10-digit mobile number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (
      form.password.length < 8 ||
      !/[A-Za-z]/.test(form.password) ||
      !/[0-9]/.test(form.password)
    ) {
      return 'Password must be at least 8 characters and include both a letter and a number.';
    }
    if (form.password !== confirmPassword) {
      return 'Password and Confirm Password do not match.';
    }
    if (form.businessName.trim().length < 2) {
      return 'Please enter your restaurant or business name.';
    }
    if (form.businessAddress.trim().length < 5) {
      return 'Please enter your complete business street address.';
    }
    if (form.city.trim().length < 2 || form.state.trim().length < 2) {
      return 'Please enter both city and state.';
    }
    if (!/^[0-9]{6}$/.test(form.pinCode.trim())) {
      return 'Please enter a valid 6-digit PIN Code.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const validationError = validate();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await registerCustomerAccount(form);
      if (onAuthComplete) {
        onAuthComplete();
      }
      onNavigate(hasPendingDraft ? '/customised-bottles' : '/dashboard');
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setErrorMsg(null);
    setGoogleSubmitting(true);
    try {
      await loginOrSignUpCustomerWithGoogle(true);
      if (onAuthComplete) {
        onAuthComplete();
      } else {
        onNavigate(hasPendingDraft ? '/customised-bottles' : '/dashboard');
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500';
  const labelClass = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1';

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#050608] text-slate-900 dark:text-slate-100 pt-20 pb-12 transition-colors">
      <div className="max-w-3xl mx-auto px-4">
        <button
          type="button"
          onClick={() => onNavigate(hasPendingDraft ? '/customised-bottles' : '/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white mb-5 transition-colors"
        >
          <ArrowLeft size={14} />
          {hasPendingDraft ? 'Back to Bottle Order' : 'Back to Home'}
        </button>

        {hasPendingDraft && (
          <div className="mb-4 rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/90 dark:bg-blue-950/30 p-3.5 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2.5">
            <Droplets size={16} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Your bottle selection is ready</p>
              <p className="text-blue-800/80 dark:text-blue-300/80 mt-0.5">
                Register your business profile once—you will return directly to place your order without re-entering these details next time.
              </p>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-white/10">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-amber-400">
                Create Business Account
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                Customer Registration
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Save your restaurant, café, or hotel profile for instant ordering & 1-click reorders.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-amber-400 hover:underline"
            >
              <LogIn size={14} />
              Already registered? Sign In
            </button>
          </div>

          {errorMsg && (
            <div className="mb-5 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-3.5 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="mb-6 space-y-2.5">
            <button
              type="button"
              disabled={submitting || googleSubmitting}
              onClick={handleGoogleSignUp}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/[0.05] hover:bg-slate-50 dark:hover:bg-white/[0.09] disabled:opacity-60 text-slate-800 dark:text-white text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors shadow-xs cursor-pointer"
            >
              {googleSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Connecting to Google...
                </>
              ) : (
                <>
                  <GoogleMark className="w-4 h-4 shrink-0" />
                  Sign up with Google
                </>
              )}
            </button>
            <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
              Fastest setup — you can complete your restaurant or business delivery address right after sign-up.
            </p>
            <div className="relative flex items-center pt-2">
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
              <span className="shrink-0 mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                or register with email
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-md bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <User size={13} />
                </span>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Personal Information
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelClass}>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.mobileNumber}
                    onChange={(e) => updateField('mobileNumber', e.target.value)}
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Email Address *</label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="owner@yourbusiness.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Password * (min 8 chars, letter &amp; number)</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={(e) => updateField('password', e.target.value)}
                      placeholder="Create a strong password"
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Confirm Password *</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Business Information */}
            <div className="pt-4 border-t border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-md bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Building2 size={13} />
                </span>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Business Information
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelClass}>Restaurant / Business Name *</label>
                  <input
                    type="text"
                    required
                    value={form.businessName}
                    onChange={(e) => updateField('businessName', e.target.value)}
                    placeholder="e.g., Hotel Royal Courtyard"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Business Type *</label>
                  <select
                    value={form.businessType}
                    onChange={(e) => updateField('businessType', e.target.value)}
                    className={inputClass}
                  >
                    {BUSINESS_TYPES.map((type) => (
                      <option key={type} value={type} className="dark:bg-[#0D111A]">
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>GST Number (Optional)</label>
                  <input
                    type="text"
                    value={form.gstNumber}
                    onChange={(e) => updateField('gstNumber', e.target.value.toUpperCase())}
                    placeholder="e.g., 09AAACH7409R1ZZ"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Complete Business Address *</label>
                  <textarea
                    rows={2}
                    required
                    value={form.businessAddress}
                    onChange={(e) => updateField('businessAddress', e.target.value)}
                    placeholder="Plot / Building, Street, Area, Landmark"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>City *</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="e.g., Varanasi"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>State *</label>
                    <input
                      type="text"
                      required
                      value={form.state}
                      onChange={(e) => updateField('state', e.target.value)}
                      placeholder="Uttar Pradesh"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>PIN Code *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={form.pinCode}
                      onChange={(e) => updateField('pinCode', e.target.value.replace(/\D/g, ''))}
                      placeholder="221001"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Your password is encrypted by Firebase Authentication and never stored in plain text.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Business Account
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
