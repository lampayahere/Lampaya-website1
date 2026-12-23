import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ModalBackdrop } from '../common/ModalBackdrop';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Droplets,
  Edit3,
  Eye,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import {
  BottleOrderRecord,
  BUSINESS_TYPES,
  CustomerProfile,
  OrderStatus,
} from '../../types';
import {
  fetchCustomerOrders,
  fetchOrderLogoForAdmin,
  savePendingOrderDraft,
} from '../../services/orderService';
import {
  logoutCustomerAccount,
  updateCustomerProfile,
} from '../../services/customerService';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';

interface CustomerDashboardPageProps {
  user: User | null;
  authReady: boolean;
  profile: CustomerProfile | null;
  onProfileUpdated: (profile: CustomerProfile) => void;
  onNavigate: (path: string) => void;
  onOpenBottlePortal: () => void;
}

type DashboardTab = 'overview' | 'orders' | 'profile';
type OrderFilterGroup = 'All' | 'Pending' | 'Processing' | 'Dispatched' | 'Delivered' | 'Cancelled';

const FILTER_GROUPS: { id: OrderFilterGroup; label: string }[] = [
  { id: 'All', label: 'All Orders' },
  { id: 'Pending', label: 'Pending' },
  { id: 'Processing', label: 'Processing' },
  { id: 'Dispatched', label: 'Dispatched' },
  { id: 'Delivered', label: 'Delivered' },
  { id: 'Cancelled', label: 'Cancelled' },
];

const ACTIVE_STATUSES: OrderStatus[] = [
  'Order Received',
  'Order Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Dispatched',
];

function getStatusBadgeClasses(status: OrderStatus): string {
  switch (status) {
    case 'Order Received':
      return 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-white/10 dark:text-slate-200 dark:border-white/15';
    case 'Order Confirmed':
      return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30';
    case 'Processing':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
    case 'Ready for Dispatch':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30';
    case 'Dispatched':
      return 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30';
    case 'Delivered':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
    case 'Cancelled':
      return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30';
  }
}

function matchesFilterGroup(status: OrderStatus, filter: OrderFilterGroup): boolean {
  if (filter === 'All') return true;
  if (filter === 'Pending') return status === 'Order Received' || status === 'Order Confirmed';
  if (filter === 'Processing') return status === 'Processing' || status === 'Ready for Dispatch';
  if (filter === 'Dispatched') return status === 'Dispatched';
  if (filter === 'Delivered') return status === 'Delivered';
  return status === 'Cancelled';
}

function formatShortDate(iso?: string): string {
  if (!iso) return 'Just now';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const CustomerDashboardPage: React.FC<CustomerDashboardPageProps> = ({
  user,
  authReady,
  profile,
  onProfileUpdated,
  onNavigate,
  onOpenBottlePortal,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [orders, setOrders] = useState<BottleOrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [orderFilter, setOrderFilter] = useState<OrderFilterGroup>('All');
  const [orderSearch, setOrderSearch] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<BottleOrderRecord | null>(null);
  const [logoPreview, setLogoPreview] = useState<{ dataUrl: string; fileName: string } | null>(null);
  const [loadingLogo, setLoadingLogo] = useState(false);
  const [reorderingId, setReorderingId] = useState<string | null>(null);

  // Profile editor state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [profileForm, setProfileForm] = useState({
    fullName: profile?.fullName || user?.displayName || '',
    mobileNumber: profile?.mobileNumber || '',
    businessName: profile?.businessName || '',
    businessType: profile?.businessType || BUSINESS_TYPES[0],
    gstNumber: profile?.gstNumber || '',
    businessAddress: profile?.businessAddress || '',
    city: profile?.city || '',
    state: profile?.state || '',
    pinCode: profile?.pinCode || '',
  });

  useEffect(() => {
    if (profile) {
      setProfileForm({
        fullName: profile.fullName,
        mobileNumber: profile.mobileNumber,
        businessName: profile.businessName,
        businessType: profile.businessType || BUSINESS_TYPES[0],
        gstNumber: profile.gstNumber || '',
        businessAddress: profile.businessAddress,
        city: profile.city,
        state: profile.state,
        pinCode: profile.pinCode,
      });
    } else if (user && !profile) {
      setIsEditingProfile(true);
    }
  }, [profile, user]);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const list = await fetchCustomerOrders(user.uid);
      setOrders(list);
    } catch (err) {
      console.error(err);
      setOrdersError('Unable to load your orders right now. Please refresh.');
    } finally {
      setLoadingOrders(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadOrders();
    } else {
      setOrders([]);
    }
  }, [user, loadOrders]);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.status)).length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const totalBottles = orders.reduce((acc, o) => acc + o.totalBottles, 0);
    const mostRecentOrder = orders[0] || null;
    return { totalOrders, activeOrders, completedOrders, totalBottles, mostRecentOrder };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (!matchesFilterGroup(o.status, orderFilter)) return false;
      const q = orderSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        o.orderId.toLowerCase().includes(q) ||
        o.deliveryAddress.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.businessName.toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, orderSearch]);

  const handleOpenOrderDetails = async (order: BottleOrderRecord) => {
    setSelectedOrder(order);
    setLogoPreview(null);
    if (order.hasLogo) {
      setLoadingLogo(true);
      try {
        const asset = await fetchOrderLogoForAdmin(order.orderId);
        if (asset) {
          setLogoPreview({ dataUrl: asset.dataUrl, fileName: asset.fileName });
        }
      } catch {
        // Non-fatal
      } finally {
        setLoadingLogo(false);
      }
    }
  };

  const handleReorder = async (order: BottleOrderRecord) => {
    setReorderingId(order.orderId);
    let carriedLogo = null;
    if (order.hasLogo) {
      try {
        const logoData = await fetchOrderLogoForAdmin(order.orderId);
        if (logoData) {
          const mime =
            logoData.mimeType === 'image/jpeg' || logoData.mimeType === 'image/webp'
              ? logoData.mimeType
              : 'image/png';
          carriedLogo = {
            fileName: logoData.fileName,
            mimeType: mime as 'image/png' | 'image/jpeg' | 'image/webp',
            dataUrl: logoData.dataUrl,
            width: 0,
            height: 0,
            byteSize: logoData.dataUrl.length,
          };
        }
      } catch {
        // Non-fatal: proceed without logo asset if unavailable
      }
    }

    savePendingOrderDraft({
      qty250Packets: order.qty250Packets,
      qty500Packets: order.qty500Packets,
      qty1000Packets: order.qty1000Packets,
      customisationInstructions: order.customisationInstructions || '',
      deliveryAddress: profile?.businessAddress || order.deliveryAddress,
      city: profile?.city || order.city,
      state: profile?.state || order.state,
      pinCode: profile?.pinCode || order.pinCode,
      contactPerson: profile?.fullName || order.contactPerson,
      mobileNumber: profile?.mobileNumber || order.mobileNumber,
      businessName: profile?.businessName || order.businessName,
      gstNumber: profile?.gstNumber ?? order.gstNumber,
      reorderOfOrderId: order.orderId,
      logoAsset: carriedLogo,
    });

    setReorderingId(null);
    onOpenBottlePortal();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileFeedback(null);

    if (profileForm.fullName.trim().length < 2) {
      setProfileFeedback({ type: 'error', msg: 'Please enter a valid full name.' });
      return;
    }
    if (profileForm.mobileNumber.replace(/\D/g, '').length < 10) {
      setProfileFeedback({ type: 'error', msg: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (!/^[0-9]{6}$/.test(profileForm.pinCode.trim())) {
      setProfileFeedback({ type: 'error', msg: 'PIN Code must be a 6-digit number.' });
      return;
    }

    setProfileSaving(true);
    try {
      let updated: CustomerProfile;
      if (profile) {
        updated = await updateCustomerProfile(user.uid, profileForm);
      } else {
        const cleanEmail = (user.email || '').trim().toLowerCase();
        try {
          await setDoc(doc(db, 'customers', user.uid), {
            uid: user.uid,
            fullName: profileForm.fullName.trim(),
            mobileNumber: profileForm.mobileNumber.trim(),
            email: cleanEmail,
            businessName: profileForm.businessName.trim(),
            businessType: profileForm.businessType || 'Restaurant',
            gstNumber: profileForm.gstNumber.trim().toUpperCase(),
            businessAddress: profileForm.businessAddress.trim(),
            city: profileForm.city.trim(),
            state: profileForm.state.trim(),
            pinCode: profileForm.pinCode.trim(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `customers/${user.uid}`);
        }
        updated = {
          uid: user.uid,
          email: cleanEmail,
          ...profileForm,
          gstNumber: profileForm.gstNumber.trim().toUpperCase(),
          createdAtIso: new Date().toISOString(),
          updatedAtIso: new Date().toISOString(),
        };
      }
      onProfileUpdated(updated);
      setIsEditingProfile(false);
      setProfileFeedback({
        type: 'success',
        msg: 'Business profile saved! Changes will auto-fill future orders while previous orders keep their original snapshot.',
      });
    } catch (err) {
      console.error(err);
      setProfileFeedback({
        type: 'error',
        msg: 'Failed to update profile. Please double-check all required fields.',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#050608] flex items-center justify-center pt-16">
        <Loader2 size={24} className="animate-spin text-blue-600 dark:text-amber-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#050608] text-slate-900 dark:text-slate-100 pt-24 pb-12 px-4">
        <div className="max-w-md mx-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-7 text-center shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-4">
            <UserCheck size={22} />
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Customer Dashboard Access
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 mb-5">
            Please sign in with your business account to view your orders, track deliveries, manage your profile, or reorder custom bottles.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogIn size={14} />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
            >
              Register Business
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#050608] text-slate-900 dark:text-slate-100 pt-20 pb-12 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Compact Dashboard Header */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-5 sm:p-6 mb-5 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-amber-400">
                  Customer Dashboard
                </span>
                {profile?.businessType && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                    {profile.businessType}
                  </span>
                )}
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                Welcome, {profile?.fullName || user.displayName || user.email}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {profile?.businessName || 'Complete your business profile'}
                </span>
                {profile?.city && (
                  <>
                    <span>•</span>
                    <span>
                      {profile.city}, {profile.state}
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenBottlePortal}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Plus size={14} />
                New Bottle Order
              </button>
              <button
                type="button"
                onClick={loadOrders}
                className="p-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                title="Refresh Orders"
              >
                <RefreshCw size={15} className={loadingOrders ? 'animate-spin' : ''} />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logoutCustomerAccount();
                  onNavigate('/');
                }}
                className="px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/80 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white hover:border-rose-600 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut size={14} />
                Log Out
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-slate-200 dark:border-white/10">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'orders', label: `My Orders (${orders.length})` },
                { id: 'profile', label: 'My Profile' },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Incomplete Profile Prompt */}
        {!profile && activeTab !== 'profile' && (
          <div className="mb-5 rounded-xl border border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/25 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-amber-900 dark:text-amber-200">
              <p className="font-bold">Business profile setup needed</p>
              <p className="opacity-85 mt-0.5">
                Save your restaurant/hotel details once to unlock one-click checkout and reorders.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
            >
              Complete Profile
            </button>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Total Orders
                </p>
                <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                  {stats.totalOrders}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Active Orders
                </p>
                <p className="font-display text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1 tabular-nums">
                  {stats.activeOrders}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Completed Orders
                </p>
                <p className="font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                  {stats.completedOrders}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Total Bottles Ordered
                </p>
                <p className="font-display text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
                  {stats.totalBottles.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-4">
              {/* Most Recent Order */}
              <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Most Recent Order
                  </h2>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-blue-600 dark:text-amber-400 hover:underline"
                    >
                      View All Orders
                    </button>
                  )}
                </div>

                {loadingOrders ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    <Loader2 size={20} className="animate-spin mx-auto mb-2 text-blue-600" />
                    Loading your recent orders...
                  </div>
                ) : stats.mostRecentOrder ? (
                  <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                          {stats.mostRecentOrder.orderId}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Placed on {formatShortDate(stats.mostRecentOrder.createdAtIso)}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-md border text-[11px] font-bold ${getStatusBadgeClasses(
                          stats.mostRecentOrder.status
                        )}`}
                      >
                        {stats.mostRecentOrder.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      {stats.mostRecentOrder.qty250Packets > 0 && (
                        <span className="px-2.5 py-1 rounded-md bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 tabular-nums">
                          250 ML: {stats.mostRecentOrder.qty250Packets} pkts ({stats.mostRecentOrder.qty250Bottles})
                        </span>
                      )}
                      {stats.mostRecentOrder.qty500Packets > 0 && (
                        <span className="px-2.5 py-1 rounded-md bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 tabular-nums">
                          500 ML: {stats.mostRecentOrder.qty500Packets} pkts ({stats.mostRecentOrder.qty500Bottles})
                        </span>
                      )}
                      {stats.mostRecentOrder.qty1000Packets > 0 && (
                        <span className="px-2.5 py-1 rounded-md bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 tabular-nums">
                          1000 ML: {stats.mostRecentOrder.qty1000Packets} pkts ({stats.mostRecentOrder.qty1000Bottles})
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 font-bold text-blue-700 dark:text-blue-300 tabular-nums">
                        Total: {stats.mostRecentOrder.totalBottles.toLocaleString('en-IN')} bottles
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5">
                      <MapPin size={13} className="shrink-0 mt-0.5 text-slate-400" />
                      <span>
                        {stats.mostRecentOrder.deliveryAddress}, {stats.mostRecentOrder.city},{' '}
                        {stats.mostRecentOrder.state} - {stats.mostRecentOrder.pinCode}
                      </span>
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        disabled={reorderingId === stats.mostRecentOrder.orderId}
                        onClick={() => handleReorder(stats.mostRecentOrder!)}
                        className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        {reorderingId === stats.mostRecentOrder.orderId ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <RotateCcw size={13} />
                        )}
                        REORDER
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenOrderDetails(stats.mostRecentOrder!)}
                        className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Eye size={13} />
                        Order Details
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-200 dark:border-white/10 p-6 text-center">
                    <Droplets size={24} className="mx-auto text-blue-500 mb-2" />
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      No custom bottle orders yet
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
                      Place your first branded water bottle order in under a minute.
                    </p>
                    <button
                      type="button"
                      onClick={onOpenBottlePortal}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Plus size={14} />
                      Start First Order
                    </button>
                  </div>
                )}
              </div>

              {/* Saved Business Card */}
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Saved Business Details
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('profile');
                        setIsEditingProfile(true);
                      }}
                      className="text-xs font-semibold text-blue-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1"
                    >
                      <Edit3 size={12} />
                      Edit
                    </button>
                  </div>
                  {profile ? (
                    <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                      <p className="font-bold text-sm text-slate-900 dark:text-white">
                        {profile.businessName}
                      </p>
                      <p>{profile.fullName} • {profile.mobileNumber}</p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {profile.businessAddress}, {profile.city}, {profile.state} - {profile.pinCode}
                      </p>
                      {profile.gstNumber && (
                        <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          GST: {profile.gstNumber}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">Profile details pending setup.</p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/10">
                  <button
                    type="button"
                    onClick={onOpenBottlePortal}
                    className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5"
                  >
                    <Droplets size={14} />
                    Order Customised Bottles
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MY ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {FILTER_GROUPS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOrderFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      orderFilter === f.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-64">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search Order ID or city..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {ordersError && (
              <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                <AlertCircle size={15} />
                <span>{ordersError}</span>
              </div>
            )}

            {loadingOrders ? (
              <div className="py-12 text-center text-xs text-slate-500">
                <Loader2 size={22} className="animate-spin mx-auto mb-2 text-blue-600" />
                Loading order history...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                <Package size={24} className="mx-auto mb-2 text-slate-400" />
                No matching orders found in this view.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => (
                  <div
                    key={order.orderId}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                          {order.orderId}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${getStatusBadgeClasses(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                        {order.reorderOfOrderId && (
                          <span className="px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-500/15 border border-purple-200 dark:border-purple-500/30 text-[10px] font-semibold text-purple-700 dark:text-purple-300">
                            Reorder of {order.reorderOfOrderId}
                          </span>
                        )}
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Clock size={11} />
                          {formatShortDate(order.createdAtIso)}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                        {order.qty250Packets > 0 && (
                          <span>
                            250 ML: <strong>{order.qty250Packets} pkts</strong> ({order.qty250Bottles})
                          </span>
                        )}
                        {order.qty500Packets > 0 && (
                          <span>
                            • 500 ML: <strong>{order.qty500Packets} pkts</strong> ({order.qty500Bottles})
                          </span>
                        )}
                        {order.qty1000Packets > 0 && (
                          <span>
                            • 1000 ML: <strong>{order.qty1000Packets} pkts</strong> ({order.qty1000Bottles})
                          </span>
                        )}
                        <span className="font-bold text-blue-600 dark:text-amber-400">
                          • Total: {order.totalBottles.toLocaleString('en-IN')} bottles
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-2xl">
                        {order.deliveryAddress}, {order.city}, {order.state} - {order.pinCode}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenOrderDetails(order)}
                        className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Eye size={13} />
                        Details
                      </button>
                      <button
                        type="button"
                        disabled={reorderingId === order.orderId}
                        onClick={() => handleReorder(order)}
                        className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        {reorderingId === order.orderId ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <RotateCcw size={13} />
                        )}
                        REORDER
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MY PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-200 dark:border-white/10">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 size={18} className="text-blue-600 dark:text-amber-400" />
                  Business & Contact Profile
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Saved details auto-fill every future order. Historical orders always retain their original address snapshot.
                </p>
              </div>
              {profile && !isEditingProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileFeedback(null);
                    setIsEditingProfile(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Edit3 size={13} />
                  Edit Details
                </button>
              )}
            </div>

            {profileFeedback && (
              <div
                className={`mb-4 rounded-xl border p-3 text-xs flex items-start gap-2 ${
                  profileFeedback.type === 'success'
                    ? 'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
                    : 'border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300'
                }`}
              >
                {profileFeedback.type === 'success' ? (
                  <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                )}
                <span>{profileFeedback.msg}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  disabled={!isEditingProfile}
                  value={profileForm.fullName}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] disabled:opacity-75 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Registered Email (Login ID)
                </label>
                <input
                  type="email"
                  disabled
                  value={profile?.email || user.email || ''}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.02] opacity-75 border border-slate-200 dark:border-white/10 text-sm text-slate-600 dark:text-slate-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  disabled={!isEditingProfile}
                  value={profileForm.mobileNumber}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, mobileNumber: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] disabled:opacity-75 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Restaurant / Business Name *
                </label>
                <input
                  type="text"
                  required
                  disabled={!isEditingProfile}
                  value={profileForm.businessName}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, businessName: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] disabled:opacity-75 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Business Type *
                </label>
                <select
                  disabled={!isEditingProfile}
                  value={profileForm.businessType}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, businessType: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] disabled:opacity-75 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                >
                  {BUSINESS_TYPES.map((type) => (
                    <option key={type} value={type} className="dark:bg-[#0D111A]">
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  GST Number (Optional)
                </label>
                <input
                  type="text"
                  disabled={!isEditingProfile}
                  value={profileForm.gstNumber}
                  onChange={(e) =>
                    setProfileForm((prev) => ({
                      ...prev,
                      gstNumber: e.target.value.toUpperCase(),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] disabled:opacity-75 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Complete Business Address *
                </label>
                <textarea
                  rows={2}
                  required
                  disabled={!isEditingProfile}
                  value={profileForm.businessAddress}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, businessAddress: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] disabled:opacity-75 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  disabled={!isEditingProfile}
                  value={profileForm.city}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, city: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] disabled:opacity-75 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!isEditingProfile}
                    value={profileForm.state}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, state: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] disabled:opacity-75 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    disabled={!isEditingProfile}
                    value={profileForm.pinCode}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        pinCode: e.target.value.replace(/\D/g, ''),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] disabled:opacity-75 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {isEditingProfile && (
                <div className="sm:col-span-2 flex justify-end gap-2.5 pt-2">
                  {profile && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingProfile(false);
                        setProfileForm({
                          fullName: profile.fullName,
                          mobileNumber: profile.mobileNumber,
                          businessName: profile.businessName,
                          businessType: profile.businessType,
                          gstNumber: profile.gstNumber,
                          businessAddress: profile.businessAddress,
                          city: profile.city,
                          state: profile.state,
                          pinCode: profile.pinCode,
                        });
                      }}
                      className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    {profileSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    Save Profile
                  </button>
                </div>
              )}
            </form>
          </div>
        )}
      </div>

      {/* ORDER DETAIL MODAL */}
      <ModalBackdrop
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        zIndexClass="z-[80]"
        className="bg-slate-950/70 backdrop-blur-xs p-4"
        ariaLabel={selectedOrder ? `Order ${selectedOrder.orderId} details` : 'Order details'}
      >
        {selectedOrder && (
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D111A] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto overscroll-contain cursor-auto">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-amber-400">
                  Order Details
                </p>
                <h3 className="font-mono text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedOrder.orderId}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Placed on {formatShortDate(selectedOrder.createdAtIso)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300"
              >
                <X size={16} />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-500">Current Status</span>
                <span
                  className={`px-2.5 py-1 rounded-md border font-bold ${getStatusBadgeClasses(
                    selectedOrder.status
                  )}`}
                >
                  {selectedOrder.status}
                </span>
              </div>

              {selectedOrder.statusNote && (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 p-3 text-amber-900 dark:text-amber-200">
                  <p className="font-bold">Dispatch / Admin Note:</p>
                  <p className="mt-0.5">{selectedOrder.statusNote}</p>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 dark:border-white/10 p-3.5 space-y-1.5">
                <p className="font-bold text-slate-900 dark:text-white mb-1">Bottle Quantities</p>
                <div className="flex justify-between tabular-nums">
                  <span>250 ML Bottle ({selectedOrder.qty250Packets} pkts)</span>
                  <strong>{selectedOrder.qty250Bottles.toLocaleString('en-IN')} bottles</strong>
                </div>
                <div className="flex justify-between tabular-nums">
                  <span>500 ML Bottle ({selectedOrder.qty500Packets} pkts)</span>
                  <strong>{selectedOrder.qty500Bottles.toLocaleString('en-IN')} bottles</strong>
                </div>
                <div className="flex justify-between tabular-nums">
                  <span>1000 ML Bottle ({selectedOrder.qty1000Packets} pkts)</span>
                  <strong>{selectedOrder.qty1000Bottles.toLocaleString('en-IN')} bottles</strong>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-white/10 font-bold text-sm text-blue-600 dark:text-amber-400 tabular-nums">
                  <span>Grand Total</span>
                  <span>{selectedOrder.totalBottles.toLocaleString('en-IN')} bottles</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/10 p-3.5 space-y-1">
                <p className="font-bold text-slate-900 dark:text-white">Delivery Snapshot</p>
                <p>{selectedOrder.businessName}</p>
                <p className="text-slate-600 dark:text-slate-400">
                  {selectedOrder.contactPerson} • {selectedOrder.mobileNumber}
                </p>
                <p className="text-slate-600 dark:text-slate-400">
                  {selectedOrder.deliveryAddress}, {selectedOrder.city}, {selectedOrder.state} -{' '}
                  {selectedOrder.pinCode}
                </p>
                {selectedOrder.gstNumber && (
                  <p className="font-mono text-[11px] text-slate-500">GST: {selectedOrder.gstNumber}</p>
                )}
              </div>

              {(selectedOrder.customisationInstructions || selectedOrder.hasLogo) && (
                <div className="rounded-xl border border-slate-200 dark:border-white/10 p-3.5 space-y-2">
                  <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Sparkles size={13} className="text-blue-500" />
                    Label & Customisation
                  </p>
                  {selectedOrder.customisationInstructions && (
                    <p className="text-slate-600 dark:text-slate-300">
                      {selectedOrder.customisationInstructions}
                    </p>
                  )}
                  {selectedOrder.hasLogo && (
                    <div>
                      <p className="text-[11px] text-slate-500 mb-1.5">
                        Logo File: {selectedOrder.logoFileName}
                      </p>
                      {loadingLogo ? (
                        <Loader2 size={15} className="animate-spin text-blue-500" />
                      ) : logoPreview ? (
                        <img
                          src={logoPreview.dataUrl}
                          alt={logoPreview.fileName}
                          className="h-14 w-auto rounded-lg border border-slate-200 dark:border-white/15 bg-white p-1"
                        />
                      ) : null}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedOrder;
                  setSelectedOrder(null);
                  handleReorder(target);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <RotateCcw size={13} />
                REORDER THIS ORDER
              </button>
            </div>
          </div>
        )}
      </ModalBackdrop>
    </div>
  );
};
