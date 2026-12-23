import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ModalBackdrop } from '../common/ModalBackdrop';
import {
  browserLocalPersistence,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Droplets,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  Image as ImageIcon,
  Lock,
  Mail,
  LogOut,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  ORDER_STATUS_FLOW,
  useFirebaseAuth,
} from '../../firebase';
import { formatFirebaseAuthError } from '../../services/customerService';
import {
  fetchConsultationsForAdmin,
  updateConsultationStatusAsAdmin,
} from '../../services/bookingService';
import { fetchAllCustomersForAdmin } from '../../services/customerService';
import {
  fetchOrderLogoForAdmin,
  fetchOrdersForAdmin,
  updateOrderStatusAsAdmin,
} from '../../services/orderService';
import {
  BookingStatus,
  BottleOrderRecord,
  ConsultationSubmission,
  CustomerProfile,
  OrderStatus,
} from '../../types';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AdminTab = 'orders' | 'customers' | 'bookings';

const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  'Order Received',
  'Order Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Dispatched',
];

const BOOKING_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({ isOpen, onClose }) => {
  const { user, authReady, isBootstrappedAdmin } = useFirebaseAuth();
  const [isDocAdmin, setIsDocAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<BottleOrderRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [bookings, setBookings] = useState<ConsultationSubmission[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  // Admin sign-in form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [sendingVerification, setSendingVerification] = useState(false);
  const [refreshingAuth, setRefreshingAuth] = useState(false);

  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null);

  // Draft status edits per order/booking
  const [orderEdits, setOrderEdits] = useState<Record<string, { status: OrderStatus; note: string }>>({});
  const [bookingEdits, setBookingEdits] = useState<Record<string, { status: BookingStatus; note: string }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  // Loaded logos cache
  const [loadedLogos, setLoadedLogos] = useState<
    Record<string, { dataUrl: string; fileName: string; mimeType: string } | null>
  >({});
  const [loadingLogoId, setLoadingLogoId] = useState<string | null>(null);

  const isAuthorizedAdmin = isBootstrappedAdmin || isDocAdmin;

  // Verify admin custom claim or /admins/{uid} when signed-in user isn't the bootstrapped admin email
  useEffect(() => {
    if (!authReady || !user) {
      setIsDocAdmin(false);
      return;
    }
    if (isBootstrappedAdmin) {
      setIsDocAdmin(true);
      return;
    }

    let cancelled = false;
    setCheckingRole(true);
    Promise.all([
      user.getIdTokenResult().then((res) => res.claims.admin === true).catch(() => false),
      getDoc(doc(db, 'admins', user.uid)).then((snap) => snap.exists()).catch(() => false),
    ])
      .then(([hasClaim, hasDoc]) => {
        if (!cancelled) {
          setIsDocAdmin(hasClaim || hasDoc);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCheckingRole(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, isBootstrappedAdmin]);

  const loadAdminRecords = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingData(true);
    setAdminError(null);
    try {
      const [fetchedOrders, fetchedCustomers, fetchedBookings] = await Promise.all([
        fetchOrdersForAdmin(),
        fetchAllCustomersForAdmin(),
        fetchConsultationsForAdmin(),
      ]);
      setOrders(fetchedOrders);
      setCustomers(fetchedCustomers);
      setBookings(fetchedBookings);

      const nextOrderEdits: Record<string, { status: OrderStatus; note: string }> = {};
      fetchedOrders.forEach((o) => {
        nextOrderEdits[o.orderId] = { status: o.status, note: o.statusNote || '' };
      });
      setOrderEdits(nextOrderEdits);

      const nextBookingEdits: Record<string, { status: BookingStatus; note: string }> = {};
      fetchedBookings.forEach((b) => {
        nextBookingEdits[b.bookingId] = { status: b.status, note: b.adminNotes || '' };
      });
      setBookingEdits(nextBookingEdits);
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Unable to fetch records from Firestore.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    if (isOpen && isAuthorizedAdmin) {
      loadAdminRecords();
    }
  }, [isOpen, isAuthorizedAdmin, loadAdminRecords]);

  const isUnverifiedAdminEmail = Boolean(
    user?.email &&
      !user.emailVerified &&
      user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  );

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    setAuthNotice(null);
    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!cleanEmail || !loginPassword) {
      setAdminError('Please enter your administrator email address and password.');
      return;
    }

    setSigningIn(true);
    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithEmailAndPassword(auth, cleanEmail, loginPassword);
      setLoginPassword('');
    } catch (err) {
      setAdminError(formatFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleAdminPasswordReset = async () => {
    setAdminError(null);
    setAuthNotice(null);
    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAdminError('Enter your administrator email address first to receive a password reset link.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setAuthNotice(`Password reset link sent to ${cleanEmail}. Check your inbox and spam folder.`);
    } catch (err) {
      setAdminError(formatFirebaseAuthError(err));
    }
  };

  const handleGoogleSignIn = async () => {
    setAdminError(null);
    setAuthNotice(null);
    setSigningIn(true);
    try {
      await setPersistence(auth, browserLocalPersistence);
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked') {
        setAdminError('Sign-in popup was blocked by the browser. Please allow popups for this site or sign in with Email & Password above.');
      } else if (code === 'auth/popup-closed-by-user') {
        setAdminError('Google Sign-In window was closed before completing.');
      } else if (code === 'auth/unauthorized-domain') {
        setAdminError('This domain is not yet authorized in Firebase Console (Authentication → Settings → Authorized domains).');
      } else {
        setAdminError(formatFirebaseAuthError(err));
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSendAdminVerification = async () => {
    if (!user) return;
    setAdminError(null);
    setAuthNotice(null);
    setSendingVerification(true);
    try {
      await sendEmailVerification(user);
      setAuthNotice(`Verification email sent to ${user.email}. Click the link in your inbox, then press "I've Verified — Refresh".`);
    } catch (err) {
      setAdminError(formatFirebaseAuthError(err));
    } finally {
      setSendingVerification(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!user) return;
    setAdminError(null);
    setAuthNotice(null);
    setRefreshingAuth(true);
    try {
      await user.reload();
      const tokenRes = await user.getIdTokenResult(true);
      const emailMatches =
        user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
      if ((tokenRes.claims.email_verified === true && emailMatches) || tokenRes.claims.admin === true) {
        setIsDocAdmin(true);
      } else {
        setAdminError('Email is still unverified. Please click the verification link sent to your inbox and try again.');
      }
    } catch (err) {
      setAdminError(formatFirebaseAuthError(err));
    } finally {
      setRefreshingAuth(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setOrders([]);
    setCustomers([]);
    setBookings([]);
    setSelectedCustomer(null);
    setLoadedLogos({});
    setAdminError(null);
    setAuthNotice(null);
  };

  const handleInspectLogo = async (orderId: string) => {
    if (loadedLogos[orderId]) return;
    setLoadingLogoId(orderId);
    try {
      const asset = await fetchOrderLogoForAdmin(orderId);
      setLoadedLogos((prev) => ({ ...prev, [orderId]: asset }));
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Could not load uploaded logo.');
    } finally {
      setLoadingLogoId(null);
    }
  };

  const handleSaveOrderStatus = async (order: BottleOrderRecord) => {
    const draft = orderEdits[order.orderId];
    if (!draft) return;
    setSavingId(order.orderId);
    setStatusFeedback(null);
    setAdminError(null);

    try {
      await updateOrderStatusAsAdmin(order, draft.status, draft.note);
      setOrders((prev) =>
        prev.map((item) =>
          item.orderId === order.orderId
            ? { ...item, status: draft.status, statusNote: draft.note }
            : item
        )
      );
      setStatusFeedback(`Updated order ${order.orderId} to "${draft.status}".`);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Failed to update order status.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveBookingStatus = async (booking: ConsultationSubmission) => {
    const draft = bookingEdits[booking.bookingId];
    if (!draft) return;
    setSavingId(booking.bookingId);
    setStatusFeedback(null);
    setAdminError(null);

    try {
      await updateConsultationStatusAsAdmin(booking.bookingId, draft.status, draft.note);
      setBookings((prev) =>
        prev.map((item) =>
          item.bookingId === booking.bookingId
            ? { ...item, status: draft.status, adminNotes: draft.note }
            : item
        )
      );
      setStatusFeedback(`Updated consultation ${booking.bookingId} to "${draft.status}".`);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Failed to update consultation status.');
    } finally {
      setSavingId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'ALL' && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        o.orderId.toLowerCase().includes(q) ||
        o.businessName.toLowerCase().includes(q) ||
        o.contactPerson.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.mobileNumber.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const ordersByCustomerUid = useMemo(() => {
    const map = new Map<string, BottleOrderRecord[]>();
    orders.forEach((order) => {
      if (!order.customerUid) return;
      const list = map.get(order.customerUid) || [];
      list.push(order);
      map.set(order.customerUid, list);
    });
    return map;
  }, [orders]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.businessName.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.mobileNumber.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [customers, customerSearch]);

  const getCustomerStats = useCallback(
    (uid: string) => {
      const list = ordersByCustomerUid.get(uid) || [];
      const totalOrders = list.length;
      const activeOrders = list.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length;
      const completedOrders = list.filter((o) => o.status === 'Delivered').length;
      const totalBottles = list.reduce((sum, o) => sum + o.totalBottles, 0);
      const mostRecent = list[0] || null;
      let orderFrequency = 'No orders yet';
      if (totalOrders === 1) {
        orderFrequency = 'Single order';
      } else if (totalOrders > 1) {
        const newestIso = list[0]?.createdAtIso;
        const oldestIso = list[list.length - 1]?.createdAtIso;
        const newestMs = newestIso ? new Date(newestIso).getTime() : 0;
        const oldestMs = oldestIso ? new Date(oldestIso).getTime() : 0;
        const spanDays = Math.max(1, Math.round((newestMs - oldestMs) / (1000 * 60 * 60 * 24)));
        const avgDays = Math.max(1, Math.round(spanDays / (totalOrders - 1)));
        orderFrequency = `Every ~${avgDays} day${avgDays === 1 ? '' : 's'}`;
      }
      return { list, totalOrders, activeOrders, completedOrders, totalBottles, mostRecent, orderFrequency };
    },
    [ordersByCustomerUid]
  );

  if (!isOpen) return null;

  return (
    <ModalBackdrop
      isOpen={isOpen}
      onClose={onClose}
      zIndexClass="z-[80]"
      className="p-3 sm:p-6 bg-black/75 backdrop-blur-md"
      ariaLabel="Admin operations dashboard"
    >
      <div className="relative w-full max-w-6xl max-h-[92vh] flex flex-col cursor-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70 dark:bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black font-display text-slate-900 dark:text-white">
                LAMPAYA Admin Operations Dashboard
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage custom water bottle orders, uploaded logos, delivery status, and consultation bookings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                <span className="text-slate-500 truncate max-w-[180px]">{user.email}</span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-rose-500 hover:text-rose-600 font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              aria-label="Close Admin Dashboard"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!authReady || checkingRole ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Verifying authentication session...
            </div>
          ) : !user ? (
            <div className="max-w-md mx-auto py-8 space-y-5">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mx-auto">
                  <Lock className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-black font-display text-slate-900 dark:text-white">
                  Administrator Sign-In
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Sign in with your authorized LAMPAYA administrator account using Email &amp; Password or Google.
                </p>
              </div>

              {adminError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs text-left">
                  {adminError}
                </div>
              )}

              {authNotice && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs text-left">
                  {authNotice}
                </div>
              )}

              <form onSubmit={handleEmailSignIn} className="space-y-3 text-left">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={handleAdminPasswordReset}
                      className="text-[11px] font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full py-3 px-6 rounded-xl bg-orange-600 hover:bg-orange-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {signingIn ? 'Signing In...' : 'Sign In with Email'}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink-0 mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  or
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignIn}
                className="w-full py-3 px-6 rounded-xl bg-slate-900 dark:bg-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Continue with Google (Choose Account)
              </button>
            </div>
          ) : isUnverifiedAdminEmail && !isAuthorizedAdmin ? (
            <div className="max-w-md mx-auto py-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
                <Mail className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black font-display text-slate-900 dark:text-white">
                Verify Admin Email Required
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Signed in as <strong className="text-slate-800 dark:text-slate-200">{user.email}</strong>. For security, this email address must be verified before opening the Admin Dashboard.
              </p>
              {adminError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs">
                  {adminError}
                </div>
              )}
              {authNotice && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs">
                  {authNotice}
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
                <button
                  type="button"
                  disabled={sendingVerification}
                  onClick={handleSendAdminVerification}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {sendingVerification ? 'Sending...' : 'Send Verification Link'}
                </button>
                <button
                  type="button"
                  disabled={refreshingAuth}
                  onClick={handleRefreshVerification}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {refreshingAuth ? 'Checking...' : "I've Verified — Refresh"}
                </button>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
              >
                Sign out and switch account
              </button>
            </div>
          ) : !isAuthorizedAdmin ? (
            <div className="max-w-md mx-auto py-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black font-display text-slate-900 dark:text-white">
                Access Restricted
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Signed in as <strong className="text-slate-800 dark:text-slate-200">{user.email}</strong>. This account does not have administrator permissions to manage orders, customers, and bookings.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Switch Account
              </button>
            </div>
          ) : (
            <>
              {/* Toolbar & Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'orders'
                        ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Package className="w-4 h-4" />
                    <span>Bottle Orders ({orders.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('customers')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'customers'
                        ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Customers ({customers.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('bookings')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'bookings'
                        ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Consultations ({bookings.length})</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={loadAdminRecords}
                  disabled={loadingData}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>

              {statusFeedback && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{statusFeedback}</span>
                </div>
              )}

              {adminError && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{adminError}</span>
                </div>
              )}

              {/* Tab 1: Bottle Orders */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-7 relative">
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search by Order ID, business name, city, or phone..."
                        className="w-full px-4 py-2.5 pl-9 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                      />
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                    <div className="sm:col-span-5">
                      <select
                        value={orderStatusFilter}
                        onChange={(e) => setOrderStatusFilter(e.target.value as 'ALL' | OrderStatus)}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                      >
                        <option value="ALL">All Order Statuses</option>
                        {ORDER_STATUS_FLOW.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {loadingData && orders.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500">Loading bottle orders...</div>
                  ) : filteredOrders.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                      No custom bottle orders match your current filter.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredOrders.map((order) => {
                        const edit = orderEdits[order.orderId] || {
                          status: order.status,
                          note: order.statusNote || '',
                        };
                        const logoAsset = loadedLogos[order.orderId];

                        return (
                          <div
                            key={order.orderId}
                            className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-sm font-black text-orange-600 dark:text-orange-400">
                                    {order.orderId}
                                  </span>
                                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-500/15 text-orange-600 dark:text-orange-400">
                                    {order.status}
                                  </span>
                                  {order.customerUid && (
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                      Customer Account Linked
                                    </span>
                                  )}
                                  {order.reorderOfOrderId && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400">
                                      <RotateCcw className="w-2.5 h-2.5" />
                                      Reorder of {order.reorderOfOrderId}
                                    </span>
                                  )}
                                </div>
                                <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                                  {order.businessName}
                                </h4>
                                <span className="text-xs text-slate-500">
                                  {order.contactPerson} · {order.mobileNumber} · {order.email}
                                </span>
                              </div>

                              <div className="text-left sm:text-right text-xs">
                                <div className="font-mono font-black text-slate-900 dark:text-white text-sm">
                                  {order.totalBottles.toLocaleString()} Total Bottles
                                </div>
                                {order.createdAtIso && (
                                  <span className="text-[11px] text-slate-400">
                                    {new Date(order.createdAtIso).toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                              <div className="space-y-1">
                                <span className="font-bold uppercase text-[10px] text-slate-400">
                                  Delivery Address
                                </span>
                                <p className="text-slate-700 dark:text-slate-200">
                                  {order.deliveryAddress}, {order.city}, {order.state} — {order.pinCode}
                                </p>
                                {order.gstNumber && (
                                  <p className="font-mono text-slate-500">GST: {order.gstNumber}</p>
                                )}
                              </div>

                              <div className="space-y-1">
                                <span className="font-bold uppercase text-[10px] text-slate-400 flex items-center gap-1">
                                  <Droplets className="w-3 h-3 text-orange-500" />
                                  <span>Bottle Quantities</span>
                                </span>
                                <div className="font-mono text-slate-700 dark:text-slate-200 space-y-0.5">
                                  {order.qty250Packets > 0 && (
                                    <div>250 ML: {order.qty250Packets} pkts ({order.qty250Bottles} btls)</div>
                                  )}
                                  {order.qty500Packets > 0 && (
                                    <div>500 ML: {order.qty500Packets} pkts ({order.qty500Bottles} btls)</div>
                                  )}
                                  {order.qty1000Packets > 0 && (
                                    <div>1000 ML: {order.qty1000Packets} pkts ({order.qty1000Bottles} btls)</div>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <span className="font-bold uppercase text-[10px] text-slate-400">
                                  Customisation & Logo
                                </span>
                                <p className="text-slate-600 dark:text-slate-300">
                                  {order.customisationInstructions || 'No customisation notes'}
                                </p>
                                {order.hasLogo && (
                                  <div>
                                    {!logoAsset ? (
                                      <button
                                        type="button"
                                        onClick={() => handleInspectLogo(order.orderId)}
                                        disabled={loadingLogoId === order.orderId}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-bold hover:bg-orange-500 transition-colors cursor-pointer"
                                      >
                                        <ImageIcon className="w-3.5 h-3.5" />
                                        <span>
                                          {loadingLogoId === order.orderId ? 'Loading Logo...' : 'View Uploaded Logo'}
                                        </span>
                                      </button>
                                    ) : /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(
                                        logoAsset.dataUrl
                                      ) ? (
                                      <div className="flex items-center gap-3 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                                        <img
                                          src={logoAsset.dataUrl}
                                          alt={`${order.businessName} Logo`}
                                          className="w-12 h-12 object-contain rounded-lg"
                                        />
                                        <a
                                          href={logoAsset.dataUrl}
                                          download={logoAsset.fileName}
                                          className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 hover:underline"
                                        >
                                          <Download className="w-3.5 h-3.5" />
                                          <span>Download</span>
                                        </a>
                                      </div>
                                    ) : (
                                      <span className="text-[11px] font-semibold text-rose-500">
                                        Unsupported logo file format
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Status Update Bar */}
                            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                              <div className="sm:col-span-4">
                                <select
                                  value={edit.status}
                                  onChange={(e) =>
                                    setOrderEdits((prev) => ({
                                      ...prev,
                                      [order.orderId]: {
                                        ...edit,
                                        status: e.target.value as OrderStatus,
                                      },
                                    }))
                                  }
                                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
                                >
                                  {ORDER_STATUS_FLOW.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="sm:col-span-6">
                                <input
                                  type="text"
                                  maxLength={300}
                                  value={edit.note}
                                  onChange={(e) =>
                                    setOrderEdits((prev) => ({
                                      ...prev,
                                      [order.orderId]: { ...edit, note: e.target.value },
                                    }))
                                  }
                                  placeholder="Delivery progress or courier tracking note (visible in customer tracker)..."
                                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <button
                                  type="button"
                                  disabled={savingId === order.orderId}
                                  onClick={() => handleSaveOrderStatus(order)}
                                  className="w-full py-2 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                                >
                                  {savingId === order.orderId ? 'Saving...' : 'Update'}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Customer Management */}
              {activeTab === 'customers' && (
                <div className="space-y-4">
                  <div className="relative">
                    <input
                      type="text"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Search customers by restaurant/business name, contact person, mobile, email, or city..."
                      className="w-full px-4 py-2.5 pl-9 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  </div>

                  {loadingData && customers.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500">Loading registered customers...</div>
                  ) : filteredCustomers.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                      No registered customer accounts match your search.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredCustomers.map((customer) => {
                        const cStats = getCustomerStats(customer.uid);
                        return (
                          <div
                            key={customer.uid}
                            className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                    {customer.businessType}
                                  </span>
                                  <h4 className="text-base font-black text-slate-900 dark:text-white mt-1">
                                    {customer.businessName}
                                  </h4>
                                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                    {customer.fullName} · {customer.mobileNumber}
                                  </p>
                                  <p className="text-[11px] font-mono text-slate-500">{customer.email}</p>
                                </div>
                                {customer.createdAtIso && (
                                  <span className="text-[10px] text-slate-400 shrink-0">
                                    Joined {new Date(customer.createdAtIso).toLocaleDateString('en-IN')}
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {customer.businessAddress}, {customer.city}, {customer.state} — {customer.pinCode}
                              </p>
                              {customer.gstNumber && (
                                <p className="text-[11px] font-mono text-slate-500">GST: {customer.gstNumber}</p>
                              )}
                            </div>

                            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-3 tabular-nums">
                                <span>
                                  Total: <strong>{cStats.totalOrders}</strong>
                                </span>
                                <span className="text-blue-600 dark:text-blue-400">
                                  Active: <strong>{cStats.activeOrders}</strong>
                                </span>
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  Completed: <strong>{cStats.completedOrders}</strong>
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedCustomer(customer)}
                                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                              >
                                <History className="w-3.5 h-3.5" />
                                <span>Order History</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Consultation Bookings */}
              {activeTab === 'bookings' && (
                <div className="space-y-4">
                  {loadingData && bookings.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500">Loading bookings...</div>
                  ) : bookings.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                      No consultation bookings submitted yet.
                    </div>
                  ) : (
                    bookings.map((booking) => {
                      const edit = bookingEdits[booking.bookingId] || {
                        status: booking.status,
                        note: booking.adminNotes || '',
                      };
                      const mapsUrl = booking.hasCoordinates
                        ? `https://www.google.com/maps/search/?api=1&query=${booking.latitude},${booking.longitude}`
                        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            [booking.businessLocation, booking.city, booking.state].filter(Boolean).join(', ')
                          )}`;

                      return (
                        <div
                          key={booking.bookingId}
                          className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-700">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-sm font-black text-orange-600 dark:text-orange-400">
                                  {booking.bookingId}
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                                  {booking.status}
                                </span>
                              </div>
                              <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                                {booking.fullName} {booking.brandName ? `(${booking.brandName})` : ''}
                              </h4>
                              <span className="text-xs text-slate-500">
                                {booking.email} · {booking.phone}
                              </span>
                            </div>

                            <div className="text-left sm:text-right text-xs">
                              <div className="font-bold text-orange-600 dark:text-orange-400">{booking.service}</div>
                              <div className="font-mono text-slate-700 dark:text-slate-200">
                                {booking.preferredDate} at {booking.preferredTime} IST
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div className="space-y-1">
                              <span className="font-bold uppercase text-[10px] text-slate-400 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-orange-500" />
                                <span>Customer Location</span>
                              </span>
                              <p className="text-slate-700 dark:text-slate-200 font-medium">
                                {booking.businessLocation}
                              </p>
                              {(booking.city || booking.state || booking.pinCode) && (
                                <p className="text-slate-500">
                                  {[booking.city, booking.state, booking.pinCode].filter(Boolean).join(', ')}
                                </p>
                              )}
                              {booking.hasCoordinates && (
                                <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                                  Coords: {booking.latitude}, {booking.longitude}
                                </p>
                              )}
                              <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 font-bold hover:underline pt-1"
                              >
                                <span>Open Location in Google Maps</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>

                            <div className="space-y-1">
                              <span className="font-bold uppercase text-[10px] text-slate-400">
                                Project Brief
                              </span>
                              <p className="text-slate-700 dark:text-slate-200">
                                {booking.projectDescription}
                              </p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                            <div className="sm:col-span-4">
                              <select
                                value={edit.status}
                                onChange={(e) =>
                                  setBookingEdits((prev) => ({
                                    ...prev,
                                    [booking.bookingId]: {
                                      ...edit,
                                      status: e.target.value as BookingStatus,
                                    },
                                  }))
                                }
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
                              >
                                {BOOKING_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st.toUpperCase()}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="sm:col-span-6">
                              <input
                                type="text"
                                maxLength={500}
                                value={edit.note}
                                onChange={(e) =>
                                  setBookingEdits((prev) => ({
                                    ...prev,
                                    [booking.bookingId]: { ...edit, note: e.target.value },
                                  }))
                                }
                                placeholder="Internal admin notes..."
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <button
                                type="button"
                                disabled={savingId === booking.bookingId}
                                onClick={() => handleSaveBookingStatus(booking)}
                                className="w-full py-2 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                              >
                                {savingId === booking.bookingId ? 'Saving...' : 'Update'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Customer-Wise Order History Modal */}
      <ModalBackdrop
        isOpen={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        zIndexClass="z-[90]"
        className="p-4 bg-black/70 backdrop-blur-xs"
        ariaLabel={selectedCustomer ? `${selectedCustomer.businessName} order history` : 'Customer order history'}
      >
        {selectedCustomer && (
          <div className="w-full max-w-3xl max-h-[88vh] flex flex-col cursor-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 bg-slate-50 dark:bg-slate-950/60">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  Customer Order History · {selectedCustomer.businessType}
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white font-display mt-0.5">
                  {selectedCustomer.businessName}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedCustomer.fullName} · {selectedCustomer.mobileNumber} · {selectedCustomer.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                aria-label="Close customer history"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const detailStats = getCustomerStats(selectedCustomer.uid);
              return (
                <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] uppercase text-slate-500 block">Total Orders</span>
                      <strong className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                        {detailStats.totalOrders}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] uppercase text-slate-500 block">Total Bottles</span>
                      <strong className="text-base font-black text-orange-600 dark:text-orange-400 tabular-nums">
                        {detailStats.totalBottles.toLocaleString('en-IN')}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] uppercase text-slate-500 block">Active</span>
                      <strong className="text-base font-black text-blue-600 dark:text-blue-400 tabular-nums">
                        {detailStats.activeOrders}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] uppercase text-slate-500 block">Completed</span>
                      <strong className="text-base font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {detailStats.completedOrders}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 col-span-2 sm:col-span-1">
                      <span className="text-[10px] uppercase text-slate-500 block">Frequency</span>
                      <strong className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {detailStats.orderFrequency}
                      </strong>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-1">
                    <span className="font-bold uppercase text-[10px] text-slate-400 block">
                      Registered Business Profile
                    </span>
                    <p className="text-slate-700 dark:text-slate-200">
                      {selectedCustomer.businessAddress}, {selectedCustomer.city}, {selectedCustomer.state} — {selectedCustomer.pinCode}
                    </p>
                    <div className="flex flex-wrap gap-4 text-slate-500 pt-1">
                      <span>GST: {selectedCustomer.gstNumber || 'Not provided'}</span>
                      <span>
                        Registered:{' '}
                        {selectedCustomer.createdAtIso
                          ? new Date(selectedCustomer.createdAtIso).toLocaleDateString('en-IN')
                          : 'N/A'}
                      </span>
                      {detailStats.mostRecent?.createdAtIso && (
                        <span>
                          Most Recent Order:{' '}
                          {new Date(detailStats.mostRecent.createdAtIso).toLocaleDateString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h4 className="font-bold uppercase tracking-wider text-slate-500 text-[11px]">
                      Orders Placed ({detailStats.list.length})
                    </h4>
                    {detailStats.list.length === 0 ? (
                      <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-slate-500">
                        This customer has registered their account and not placed an order yet.
                      </div>
                    ) : (
                      detailStats.list.map((ord) => (
                        <div
                          key={ord.orderId}
                          className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-orange-600 dark:text-orange-400">
                                {ord.orderId}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 font-bold text-[11px]">
                                {ord.status}
                              </span>
                              {ord.reorderOfOrderId && (
                                <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                                  (Reorder of {ord.reorderOfOrderId})
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {ord.createdAtIso
                                ? new Date(ord.createdAtIso).toLocaleString('en-IN')
                                : 'Recent'}
                            </span>
                          </div>
                          <div className="font-mono text-slate-700 dark:text-slate-200 tabular-nums">
                            {[
                              ord.qty250Packets > 0 ? `250ML: ${ord.qty250Packets}p` : null,
                              ord.qty500Packets > 0 ? `500ML: ${ord.qty500Packets}p` : null,
                              ord.qty1000Packets > 0 ? `1000ML: ${ord.qty1000Packets}p` : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}{' '}
                            — <strong>{ord.totalBottles.toLocaleString('en-IN')} bottles</strong>
                          </div>
                          <p className="text-slate-500">
                            Delivered to: {ord.deliveryAddress}, {ord.city}, {ord.state} — {ord.pinCode}
                          </p>
                          {ord.statusNote && (
                            <p className="text-amber-600 dark:text-amber-400">Note: {ord.statusNote}</p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </ModalBackdrop>
    </ModalBackdrop>
  );
};
