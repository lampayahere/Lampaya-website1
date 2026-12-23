import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  UserPlus,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  formatFirebaseAuthError,
  loginCustomerAccount,
  loginOrSignUpCustomerWithGoogle,
  logoutCustomerAccount,
  sendCustomerPasswordReset,
} from '../../services/customerService';
import { GoogleMark } from '../common/GoogleMark';

interface LoginPageProps {
  user: User | null;
  hasPendingDraft: boolean;
  onNavigate: (path: string) => void;
  onAuthComplete?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  user,
  hasPendingDraft,
  onNavigate,
  onAuthComplete,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);

  const [isResetMode, setIsResetMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginCustomerAccount(email, password, rememberSession);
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

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setGoogleSubmitting(true);
    try {
      await loginOrSignUpCustomerWithGoogle(rememberSession);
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

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter your registered email address first.');
      return;
    }

    setSubmitting(true);
    try {
      await sendCustomerPasswordReset(email);
      setInfoMsg(
        `Password reset instructions have been sent to ${email.trim()}. Please check your inbox and spam folder.`
      );
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#050608] text-slate-900 dark:text-slate-100 pt-20 pb-12 transition-colors">
      <div className="max-w-md mx-auto px-4">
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
              <p className="font-bold">Your bottle order selection is saved</p>
              <p className="text-blue-800/80 dark:text-blue-300/80 mt-0.5">
                Log in or create your business account to complete your order immediately.
              </p>
            </div>
          </div>
        )}

        {user && (
          <div className="mb-4 rounded-xl border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/90 dark:bg-emerald-950/30 p-4 text-xs text-emerald-900 dark:text-emerald-200">
            <p className="font-bold">Already signed in as {user.email}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button
                type="button"
                onClick={() => onNavigate(hasPendingDraft ? '/customised-bottles' : '/dashboard')}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors"
              >
                {hasPendingDraft ? 'Continue to Bottle Order' : 'Go to My Dashboard'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logoutCustomerAccount();
                }}
                className="px-3.5 py-2 rounded-lg border border-emerald-300 dark:border-emerald-700 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
              >
                Switch Account
              </button>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-6 sm:p-7 shadow-sm">
          <div className="mb-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-amber-400">
              LAMPAYA Customer Portal
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {isResetMode ? 'Reset Your Password' : 'Customer Sign In'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              {isResetMode
                ? 'Enter your registered email address to receive a password reset link.'
                : 'Sign in with your business account to place orders, track deliveries, and reorder quickly.'}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 rounded-xl border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-950/30 p-3 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
              <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {isResetMode ? (
            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@restaurant.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}
                Send Password Reset Link
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsResetMode(false);
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="w-full py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Back to Sign In
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <button
                type="button"
                disabled={submitting || googleSubmitting}
                onClick={handleGoogleLogin}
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
                    Continue with Google
                  </>
                )}
              </button>

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
                <span className="shrink-0 mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  or continue with email
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@restaurant.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsResetMode(true);
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className="text-xs font-semibold text-blue-600 dark:text-amber-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="rounded border-slate-300 dark:border-white/20 text-blue-600 focus:ring-blue-500"
                />
                <span>Keep me signed in on this device</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
              </form>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 text-xs">
            <span className="text-slate-500 dark:text-slate-400">New to LAMPAYA?</span>
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="inline-flex items-center gap-1.5 font-bold text-blue-600 dark:text-amber-400 hover:underline"
            >
              <UserPlus size={14} />
              Register Business Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
