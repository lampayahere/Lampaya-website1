import React, { useEffect, useMemo, useRef, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Droplets,
  Edit3,
  FileText,
  Image as ImageIcon,
  LogIn,
  Mail,
  MapPin,
  MessageSquare,
  Minus,
  Package,
  Phone,
  Plus,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  Upload,
  User,
} from 'lucide-react';
import { BOTTLE_PACKETS } from '../../firebase';
import { getWhatsAppUrl, SITE_CONFIG } from '../../config/siteConfig';
import {
  clearPendingOrderDraft,
  CreateOrderResult,
  loadPendingOrderDraft,
  savePendingOrderDraft,
  submitBottleOrder,
  trackBottleOrder,
} from '../../services/orderService';
import {
  BottleOrderFormState,
  CustomerProfile,
  OrderStatus,
  OrderTrackerRecord,
  ProcessedLogoAsset,
} from '../../types';
import { processUploadedLogo } from '../../utils/logoProcessor';
import { AppRoute } from './ExploreServicesPage';
import { Interactive3DCard } from '../common/Interactive3DCard';
import diningBottleImg from '../../assets/images/restaurant_dining_water_bottle_1797593040506.jpg';
import bottleLineupImg from '../../assets/images/restaurant_custom_bottles_lineup_1797593038687.jpg';

type PageView = 'order' | 'track';
type WizardStep = 1 | 2 | 3;

interface CustomisedBottlesPageProps {
  user: FirebaseUser | null;
  customerProfile: CustomerProfile | null;
  onRequestAuthForOrder: () => void;
  onDraftChange?: (hasDraft: boolean) => void;
  onNavigate: (path: AppRoute, hashId?: string) => void;
}

const INITIAL_FORM: BottleOrderFormState = {
  businessName: '',
  contactPerson: '',
  mobileNumber: '',
  email: '',
  deliveryAddress: '',
  city: '',
  state: '',
  pinCode: '',
  gstNumber: '',
  customisationInstructions: '',
  qty250Packets: 0,
  qty500Packets: 0,
  qty1000Packets: 0,
};

const ACTIVE_TRACK_STEPS: OrderStatus[] = [
  'Order Received',
  'Order Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Dispatched',
  'Delivered',
];

export const CustomisedBottlesPage: React.FC<CustomisedBottlesPageProps> = ({
  user,
  customerProfile,
  onRequestAuthForOrder,
  onDraftChange,
  onNavigate,
}) => {
  const [activeView, setActiveView] = useState<PageView>('order');
  const [wizardStep, setWizardStep] = useState<WizardStep>(1);
  const [form, setForm] = useState<BottleOrderFormState>(INITIAL_FORM);
  const [logoAsset, setLogoAsset] = useState<ProcessedLogoAsset | null>(null);
  const [isProcessingLogo, setIsProcessingLogo] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedResult, setConfirmedResult] = useState<CreateOrderResult | null>(null);
  const [failedHeroImgs, setFailedHeroImgs] = useState<Record<string, boolean>>({});
  const [editingOrderAddress, setEditingOrderAddress] = useState(false);
  const [restoredDraftBanner, setRestoredDraftBanner] = useState<string | null>(null);

  // Order Tracker state
  const [trackOrderId, setTrackOrderId] = useState('');
  const [trackVerification, setTrackVerification] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] = useState<OrderTrackerRecord | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const calculatorRef = useRef<HTMLDivElement | null>(null);

  // Hydrate pending order draft (from unauth login redirect or Customer Dashboard Reorder) & auto-fill customer profile
  useEffect(() => {
    const draft = loadPendingOrderDraft();

    if (customerProfile) {
      setForm((prev) => ({
        ...prev,
        customerUid: customerProfile.uid,
        businessName: draft?.businessName || prev.businessName || customerProfile.businessName,
        contactPerson: draft?.contactPerson || prev.contactPerson || customerProfile.fullName,
        mobileNumber: draft?.mobileNumber || prev.mobileNumber || customerProfile.mobileNumber,
        email: customerProfile.email,
        deliveryAddress: draft?.deliveryAddress || prev.deliveryAddress || customerProfile.businessAddress,
        city: draft?.city || prev.city || customerProfile.city,
        state: draft?.state || prev.state || customerProfile.state,
        pinCode: draft?.pinCode || prev.pinCode || customerProfile.pinCode,
        gstNumber: draft?.gstNumber !== undefined ? draft.gstNumber : (prev.gstNumber || customerProfile.gstNumber || ''),
        qty250Packets: draft ? draft.qty250Packets : prev.qty250Packets,
        qty500Packets: draft ? draft.qty500Packets : prev.qty500Packets,
        qty1000Packets: draft ? draft.qty1000Packets : prev.qty1000Packets,
        customisationInstructions: draft ? draft.customisationInstructions : prev.customisationInstructions,
        reorderOfOrderId: draft?.reorderOfOrderId || prev.reorderOfOrderId,
      }));
    } else if (draft) {
      setForm((prev) => ({
        ...prev,
        qty250Packets: draft.qty250Packets,
        qty500Packets: draft.qty500Packets,
        qty1000Packets: draft.qty1000Packets,
        customisationInstructions: draft.customisationInstructions,
        reorderOfOrderId: draft.reorderOfOrderId,
        ...(user?.email ? { email: user.email } : {}),
        ...(user?.uid ? { customerUid: user.uid } : {}),
      }));
    }

    if (draft) {
      if (draft.logoAsset) {
        setLogoAsset(draft.logoAsset);
      }
      if (draft.reorderOfOrderId) {
        setRestoredDraftBanner(
          `Loaded items from Order #${draft.reorderOfOrderId}. Adjust quantities or delivery address below, then submit as a new order.`
        );
      } else if (user) {
        setRestoredDraftBanner(
          'Your saved bottle selection is ready. Confirm your delivery address to place the order.'
        );
        setWizardStep(2);
      }
      if (user) {
        clearPendingOrderDraft();
        onDraftChange?.(false);
        setTimeout(() => {
          calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    }
  }, [user, customerProfile, onDraftChange]);

  // Instant quantity math (defaults to 0 packets for all three sizes)
  const packets250 = Math.max(0, Math.floor(form.qty250Packets || 0));
  const packets500 = Math.max(0, Math.floor(form.qty500Packets || 0));
  const packets1000 = Math.max(0, Math.floor(form.qty1000Packets || 0));

  const bottles250 = packets250 * BOTTLE_PACKETS.SIZE_250_ML;
  const bottles500 = packets500 * BOTTLE_PACKETS.SIZE_500_ML;
  const bottles1000 = packets1000 * BOTTLE_PACKETS.SIZE_1000_ML;

  const grandTotalPackets = packets250 + packets500 + packets1000;
  const grandTotalBottles = bottles250 + bottles500 + bottles1000;

  const bottleCatalog = useMemo(
    () => [
      {
        key: 'b250' as const,
        sizeHeading: '250 ML',
        label: '250 ML Bottle',
        packetInfo: '48 bottles per packet',
        perPacket: BOTTLE_PACKETS.SIZE_250_ML,
        packets: packets250,
        totalBottles: bottles250,
        field: 'qty250Packets' as const,
        idealFor: 'Cafés, quick-service tables, conferences, weddings & curated events',
      },
      {
        key: 'b500' as const,
        sizeHeading: '500 ML',
        label: '500 ML Bottle',
        packetInfo: '24 bottles per packet',
        perPacket: BOTTLE_PACKETS.SIZE_500_ML,
        packets: packets500,
        totalBottles: bottles500,
        field: 'qty500Packets' as const,
        idealFor: 'Restaurants, boutique hotels, lounges & daily hospitality service',
      },
      {
        key: 'b1000' as const,
        sizeHeading: '1000 ML / 1 LITRE',
        label: '1000 ML (1 Litre) Bottle',
        packetInfo: '12 bottles per packet',
        perPacket: BOTTLE_PACKETS.SIZE_1000_ML,
        packets: packets1000,
        totalBottles: bottles1000,
        field: 'qty1000Packets' as const,
        idealFor: 'Fine dining tables, luxury hotel rooms, banquets & executive suites',
      },
    ],
    [packets250, packets500, packets1000, bottles250, bottles500, bottles1000]
  );

  const updatePacketCount = (
    field: 'qty250Packets' | 'qty500Packets' | 'qty1000Packets',
    nextVal: number
  ) => {
    const clamped = Math.max(0, Math.min(100000, Math.floor(Number.isFinite(nextVal) ? nextVal : 0)));
    setFormError(null);
    setForm((prev) => ({ ...prev, [field]: clamped }));
  };

  const scrollToCalculator = (focusField?: 'qty250Packets' | 'qty500Packets' | 'qty1000Packets') => {
    setActiveView('order');
    if (confirmedResult) {
      handleResetOrder();
    }
    setWizardStep(1);
    setTimeout(() => {
      calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (focusField) {
        const input = document.getElementById(`input-${focusField}`);
        input?.focus();
      }
    }, 60);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setIsProcessingLogo(true);
    try {
      const processed = await processUploadedLogo(file);
      setLogoAsset(processed);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to process logo file.');
    } finally {
      setIsProcessingLogo(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const validateStep1 = (): string | null => {
    if (grandTotalBottles <= 0) {
      return 'Please select at least 1 packet for one or more bottle sizes to continue.';
    }
    return null;
  };

  const validateStep2 = (): string | null => {
    if (form.businessName.trim().length < 2) {
      return 'Please enter your Restaurant, Hotel, or Business Name.';
    }
    if (form.contactPerson.trim().length < 2) {
      return 'Please enter the Contact Person name.';
    }
    const mobileClean = form.mobileNumber.trim();
    if (!/^[0-9+\-\s()]{10,20}$/.test(mobileClean) || mobileClean.replace(/\D/g, '').length < 10) {
      return 'Please enter a valid 10+ digit Mobile Number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Please enter a valid Email Address.';
    }
    if (form.deliveryAddress.trim().length < 5) {
      return 'Please enter your complete Delivery Address.';
    }
    if (form.city.trim().length < 2) {
      return 'Please enter your City.';
    }
    if (form.state.trim().length < 2) {
      return 'Please enter your State.';
    }
    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      return 'Please enter a valid 6-digit PIN Code.';
    }
    if (form.gstNumber.trim() && !/^[A-Za-z0-9]{10,20}$/.test(form.gstNumber.trim())) {
      return 'If provided, GST Number should be 10–20 alphanumeric characters (no spaces).';
    }
    return null;
  };

  const redirectGuestToLoginWithDraft = () => {
    savePendingOrderDraft({
      qty250Packets: packets250,
      qty500Packets: packets500,
      qty1000Packets: packets1000,
      customisationInstructions: form.customisationInstructions || '',
      reorderOfOrderId: form.reorderOfOrderId,
      logoAsset,
    });
    onDraftChange?.(true);
    onRequestAuthForOrder();
  };

  const handleGoToStep = (targetStep: WizardStep) => {
    setFormError(null);
    if (targetStep === 1) {
      setWizardStep(1);
      return;
    }
    if (targetStep === 2) {
      const s1Err = validateStep1();
      if (s1Err) {
        setFormError(s1Err);
        return;
      }
      if (!user) {
        redirectGuestToLoginWithDraft();
        return;
      }
      setWizardStep(2);
      calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (targetStep === 3) {
      const s1Err = validateStep1();
      if (s1Err) {
        setFormError(s1Err);
        setWizardStep(1);
        return;
      }
      if (!user) {
        redirectGuestToLoginWithDraft();
        return;
      }
      const s2Err = validateStep2();
      if (s2Err) {
        setFormError(s2Err);
        setWizardStep(2);
        return;
      }
      setWizardStep(3);
      calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;
    if (!user) {
      redirectGuestToLoginWithDraft();
      return;
    }
    const s1Err = validateStep1();
    if (s1Err) {
      setFormError(s1Err);
      setWizardStep(1);
      return;
    }
    const s2Err = validateStep2();
    if (s2Err) {
      setFormError(s2Err);
      setWizardStep(2);
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const payload: BottleOrderFormState = {
        ...form,
        customerUid: user.uid,
        qty250Packets: packets250,
        qty500Packets: packets500,
        qty1000Packets: packets1000,
      };
      const result = await submitBottleOrder(payload, logoAsset);
      clearPendingOrderDraft();
      onDraftChange?.(false);
      setRestoredDraftBanner(null);
      setConfirmedResult(result);
      setTrackOrderId(result.order.orderId);
      setTrackVerification(result.order.mobileNumber);

      try {
        confetti({
          particleCount: 85,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FF5500', '#FFAA00', '#10B981', '#1E293B'],
        });
      } catch {
        // Ignore confetti failures in headless environments
      }
    } catch (submitErr) {
      setFormError(
        submitErr instanceof Error
          ? 'Could not confirm order in database. Please verify your details and try again.'
          : 'Order submission failed. Please retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetOrder = () => {
    clearPendingOrderDraft();
    onDraftChange?.(false);
    setRestoredDraftBanner(null);
    setEditingOrderAddress(false);
    setForm({
      ...INITIAL_FORM,
      ...(customerProfile
        ? {
            customerUid: customerProfile.uid,
            businessName: customerProfile.businessName,
            contactPerson: customerProfile.fullName,
            mobileNumber: customerProfile.mobileNumber,
            email: customerProfile.email,
            deliveryAddress: customerProfile.businessAddress,
            city: customerProfile.city,
            state: customerProfile.state,
            pinCode: customerProfile.pinCode,
            gstNumber: customerProfile.gstNumber || '',
          }
        : {}),
    });
    setLogoAsset(null);
    setConfirmedResult(null);
    setFormError(null);
    setWizardStep(1);
  };

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackedOrder(null);

    if (!trackOrderId.trim() || !trackVerification.trim()) {
      setTrackError('Enter both your Order ID (e.g. LMP-...) and registered Mobile Number or Email.');
      return;
    }

    setIsTracking(true);
    try {
      const record = await trackBottleOrder(trackOrderId, trackVerification);
      if (!record) {
        setTrackError('No matching order was found. Please check your Order ID and verification mobile/email.');
      } else {
        setTrackedOrder(record);
      }
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Unable to look up order status right now.');
    } finally {
      setIsTracking(false);
    }
  };

  const renderConfirmedScreen = () => {
    if (!confirmedResult) return null;
    const { order, notificationMessage } = confirmedResult;

    const whatsappOrderMsg = `Hello LAMPAYA! I have placed Custom Water Bottle Order #${order.orderId} for "${order.businessName}" (${order.city}, ${order.state}). Total: ${order.totalBottles} bottles (250ML: ${order.qty250Packets} pkts, 500ML: ${order.qty500Packets} pkts, 1000ML: ${order.qty1000Packets} pkts).`;

    return (
      <div className="p-6 sm:p-10 rounded-3xl bg-emerald-500/5 border border-emerald-500/30 space-y-6 animate-in zoom-in-95 duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-500/20 pb-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-9 h-9 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Database Confirmed · {order.status}
              </span>
              <h3 className="text-2xl font-black font-display text-slate-900 dark:text-white mt-0.5">
                Custom Water Bottle Order Placed!
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {notificationMessage}
              </p>
            </div>
          </div>

          <div className="px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-left sm:text-right shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
              Unique Order ID
            </span>
            <span className="text-lg font-mono font-black text-orange-600 dark:text-orange-400">
              {order.orderId}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-slate-400 mb-2">
              Business &amp; Delivery Summary
            </h4>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Business Name:</span>
              <span className="font-semibold text-slate-900 dark:text-white text-right">{order.businessName}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Contact Person:</span>
              <span className="font-semibold text-slate-900 dark:text-white text-right">{order.contactPerson}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Mobile / Email:</span>
              <span className="font-mono text-slate-900 dark:text-white text-right">
                {order.mobileNumber} · {order.email}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Delivery Address:</span>
              <span className="text-slate-900 dark:text-white text-right">
                {order.deliveryAddress}, {order.city}, {order.state} - {order.pinCode}
              </span>
            </div>
            {order.gstNumber && (
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">GST Number:</span>
                <span className="font-mono text-slate-900 dark:text-white">{order.gstNumber}</span>
              </div>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-slate-400">
              Bottle Quantity Summary
            </h4>
            <div className="space-y-1.5">
              {order.qty250Packets > 0 && (
                <div className="flex justify-between">
                  <span>250 ML ({order.qty250Packets} pkts × 48)</span>
                  <span className="font-mono font-bold">{order.qty250Bottles.toLocaleString()} bottles</span>
                </div>
              )}
              {order.qty500Packets > 0 && (
                <div className="flex justify-between">
                  <span>500 ML ({order.qty500Packets} pkts × 24)</span>
                  <span className="font-mono font-bold">{order.qty500Bottles.toLocaleString()} bottles</span>
                </div>
              )}
              {order.qty1000Packets > 0 && (
                <div className="flex justify-between">
                  <span>1000 ML ({order.qty1000Packets} pkts × 12)</span>
                  <span className="font-mono font-bold">{order.qty1000Bottles.toLocaleString()} bottles</span>
                </div>
              )}
            </div>
            <div className="pt-2.5 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center text-sm font-black text-orange-600 dark:text-orange-400">
              <span>Grand Total</span>
              <span className="font-mono">{order.totalBottles.toLocaleString()} bottles</span>
            </div>
            {order.hasLogo && logoAsset && (
              <div className="pt-2 flex items-center gap-3 border-t border-slate-100 dark:border-slate-700">
                <img
                  src={logoAsset.dataUrl}
                  alt="Uploaded Business Logo"
                  className="w-10 h-10 object-contain rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1"
                />
                <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                  Logo Attached: {order.logoFileName}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 text-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>
            Save your Order ID <strong className="text-orange-400 font-mono">{order.orderId}</strong>. You can track dispatch status anytime using your Order ID and registered Mobile Number or Email.
          </span>
          <button
            type="button"
            onClick={() => setActiveView('track')}
            className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider shrink-0 cursor-pointer"
          >
            Open Live Tracker
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.open(getWhatsAppUrl(whatsappOrderMsg), '_blank', 'noopener,noreferrer')}
            className="py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Share on WhatsApp</span>
          </button>

          <a
            href={`mailto:${SITE_CONFIG.social.email}?subject=${encodeURIComponent(`Custom Bottle Order ${order.orderId} - ${order.businessName}`)}&body=${encodeURIComponent(whatsappOrderMsg)}`}
            className="py-3 px-5 rounded-xl bg-slate-900 hover:bg-orange-500 dark:bg-slate-800 dark:hover:bg-orange-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            <span>Email Copy</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="py-3 px-5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-xs flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Summary</span>
          </button>

          <button
            type="button"
            onClick={handleResetOrder}
            className="py-3 px-5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-orange-500 font-semibold text-xs cursor-pointer sm:ml-auto"
          >
            Place Another Order
          </button>
        </div>
      </div>
    );
  };

  const renderStepperHeader = () => {
    const steps: { id: WizardStep; code: string; label: string }[] = [
      { id: 1, code: 'STEP 1', label: 'Select Bottles' },
      {
        id: 2,
        code: 'STEP 2',
        label: user ? 'Delivery & Customisation' : 'Sign In & Details',
      },
      { id: 3, code: 'STEP 3', label: 'Review & Place Order' },
    ];

    return (
      <div className="mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {steps.map((step) => {
            const isActive = wizardStep === step.id;
            const isCompleted = wizardStep > step.id;
            const canClick =
              step.id === 1 ||
              (step.id === 2 && grandTotalBottles > 0) ||
              (step.id === 3 && wizardStep === 3);

            return (
              <button
                key={step.id}
                type="button"
                disabled={!canClick}
                onClick={() => canClick && handleGoToStep(step.id)}
                className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                  isActive
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-lg'
                    : isCompleted
                      ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-700 dark:text-emerald-300 cursor-pointer hover:border-emerald-500'
                      : canClick
                        ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer hover:border-orange-500'
                        : 'bg-slate-50 dark:bg-slate-800/30 border-slate-200/70 dark:border-slate-800 text-slate-400 cursor-not-allowed'
                }`}
              >
                <div>
                  <span
                    className={`text-[10px] font-mono font-bold uppercase tracking-widest block ${
                      isActive ? 'text-orange-400 dark:text-orange-600' : ''
                    }`}
                  >
                    {step.code}
                  </span>
                  <span className="text-sm font-black font-display block mt-0.5">{step.label}</span>
                </div>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                    isActive
                      ? 'bg-orange-500 text-white'
                      : isCompleted
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : step.id}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderStep1SelectBottles = () => (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
            Step 1 of 3 · Select Bottle Sizes &amp; Packets
          </span>
          <h3 className="text-2xl font-black font-display text-slate-900 dark:text-white mt-0.5">
            Enter Packet Quantities
          </h3>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          All bottle sizes start at 0 packets · Instant real-time calculation
        </span>
      </div>

      {/* Interactive Quantity Cards (3D & Movable) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {bottleCatalog.map((item) => {
          const isSelected = item.packets > 0;
          return (
            <Interactive3DCard
              key={item.key}
              maxTilt={8}
              dragRange={12}
              className={`rounded-2xl p-5 border transition-all duration-200 flex flex-col justify-between ${
                isSelected
                  ? 'bg-orange-50/70 dark:bg-orange-500/[0.08] border-orange-500 shadow-lg shadow-orange-500/5'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div style={{ transform: 'translateZ(14px)' }}>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-orange-500 text-white'
                          : 'bg-orange-500/10 text-orange-500'
                      }`}
                    >
                      <Droplets className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-base text-slate-900 dark:text-white font-display">
                        {item.sizeHeading}
                      </h4>
                      <span className="text-[11px] font-mono font-bold text-orange-600 dark:text-orange-400">
                        {item.packetInfo}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{item.idealFor}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-slate-700/80" style={{ transform: 'translateZ(18px)' }}>
                <label
                  htmlFor={`input-${item.field}`}
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Number of Packets
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updatePacketCount(item.field, item.packets - 1)}
                    className="w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:border-orange-500 text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
                    aria-label={`Decrease ${item.label} packets`}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id={`input-${item.field}`}
                    type="number"
                    min={0}
                    max={100000}
                    value={item.packets}
                    onChange={(e) => updatePacketCount(item.field, Number(e.target.value))}
                    className="w-full h-11 px-3 text-center font-mono font-bold text-base rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    aria-label={`${item.label} packets`}
                  />
                  <button
                    type="button"
                    onClick={() => updatePacketCount(item.field, item.packets + 1)}
                    className="w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:border-orange-500 text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
                    aria-label={`Increase ${item.label} packets`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500">Total Bottles:</span>
                  <span className="font-mono font-black text-slate-900 dark:text-white text-sm">
                    {item.totalBottles.toLocaleString()} bottles
                  </span>
                </div>
              </div>
            </Interactive3DCard>
          );
        })}
      </div>

      {/* Live Calculation Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50/70 dark:bg-slate-800/30">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Bottle Size</th>
                <th className="py-3 px-4">Packets</th>
                <th className="py-3 px-4">Bottles per Packet</th>
                <th className="py-3 px-4 text-right">Total Bottles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {bottleCatalog.map((row) => (
                <tr key={row.key} className={row.packets === 0 ? 'opacity-50' : ''}>
                  <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{row.label}</td>
                  <td className="py-2.5 px-4 font-mono">{row.packets}</td>
                  <td className="py-2.5 px-4 font-mono">{row.perPacket}</td>
                  <td className="py-2.5 px-4 font-mono font-bold text-right text-slate-900 dark:text-white">
                    {row.totalBottles.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-orange-50 dark:bg-slate-800 border-t border-orange-200 dark:border-slate-700 text-slate-900 dark:text-white">
              <tr>
                <td className="py-3.5 px-4 font-black uppercase tracking-wider text-xs">Grand Total</td>
                <td className="py-3.5 px-4 font-mono font-bold text-orange-600 dark:text-orange-400">
                  {grandTotalPackets.toLocaleString()} pkts
                </td>
                <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 text-xs">Auto-calculated</td>
                <td className="py-3.5 px-4 font-mono font-black text-right text-base sm:text-lg text-orange-600 dark:text-orange-400">
                  {grandTotalBottles.toLocaleString()} bottles
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Continue to Step 2 / Sign In Gate */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {grandTotalBottles > 0 ? (
            <span>
              Selected <strong className="text-slate-900 dark:text-white font-mono">{grandTotalPackets} packets</strong> ({grandTotalBottles.toLocaleString()} bottles)
              {!user && ' · Sign in at checkout to submit'}
            </span>
          ) : (
            <span>Increase any bottle size packet quantity above 0 to continue.</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => handleGoToStep(2)}
          className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer"
        >
          {user ? (
            <>
              <span>{customerProfile ? 'CONFIRM DELIVERY ADDRESS' : 'CONTINUE TO DETAILS'}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            <>
              <LogIn className="w-4 h-4" />
              <span>PROCEED TO CHECKOUT</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  const renderStep2EnterDetails = () => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleGoToStep(3);
      }}
      noValidate
      className="space-y-5 animate-in fade-in duration-200"
    >
      {/* Selected Order Bar */}
      <div className="p-3.5 rounded-xl bg-orange-500/5 border border-orange-500/25 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs">
          <span className="font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 block">
            Selected Quantities
          </span>
          <span className="font-semibold text-slate-900 dark:text-white">
            {[
              packets250 > 0 ? `250 ML (${packets250} pkts)` : null,
              packets500 > 0 ? `500 ML (${packets500} pkts)` : null,
              packets1000 > 0 ? `1000 ML (${packets1000} pkts)` : null,
            ]
              .filter(Boolean)
              .join(' · ')}{' '}
            — <strong className="font-mono">{grandTotalBottles.toLocaleString()} Bottles</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleGoToStep(1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-orange-500 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Edit Quantities</span>
        </button>
      </div>

      {customerProfile && !editingOrderAddress ? (
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Auto-Filled From Your Business Profile
              </span>
              <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                {form.businessName}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {form.contactPerson} • {form.mobileNumber} • {form.email}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                <span>
                  {form.deliveryAddress}, {form.city}, {form.state} — {form.pinCode}
                </span>
              </p>
              {form.gstNumber && (
                <p className="text-[11px] font-mono text-slate-500 mt-1">GST: {form.gstNumber}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setEditingOrderAddress(true)}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-orange-500 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Change Address for This Order</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Need delivery at a different branch or event venue? Changing address here only affects this order and will not overwrite your saved profile.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                Step 2 of 3 · Delivery &amp; Contact Details
              </span>
              <h3 className="text-lg sm:text-xl font-black font-display text-slate-900 dark:text-white mt-0.5">
                Confirm Business &amp; Delivery Address
              </h3>
            </div>
            {customerProfile && editingOrderAddress && (
              <button
                type="button"
                onClick={() => {
                  setEditingOrderAddress(false);
                  setForm((prev) => ({
                    ...prev,
                    businessName: customerProfile.businessName,
                    contactPerson: customerProfile.fullName,
                    mobileNumber: customerProfile.mobileNumber,
                    email: customerProfile.email,
                    deliveryAddress: customerProfile.businessAddress,
                    city: customerProfile.city,
                    state: customerProfile.state,
                    pinCode: customerProfile.pinCode,
                    gstNumber: customerProfile.gstNumber || '',
                  }));
                }}
                className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
              >
                Use Saved Business Address
              </button>
            )}
          </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            Restaurant / Hotel / Business Name <span className="text-orange-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              required
              maxLength={120}
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              placeholder="e.g. Royal Spice Courtyard Hotel"
              className="w-full px-4 py-3 pl-10 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <Building2 className="w-4 h-4 text-orange-500 absolute left-3.5 top-3.5 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            Contact Person <span className="text-orange-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              required
              maxLength={80}
              value={form.contactPerson}
              onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
              placeholder="Authorized contact name"
              className="w-full px-4 py-3 pl-10 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <User className="w-4 h-4 text-orange-500 absolute left-3.5 top-3.5 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            Mobile Number <span className="text-orange-500">*</span>
          </label>
          <div className="relative">
            <input
              type="tel"
              required
              maxLength={20}
              value={form.mobileNumber}
              onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
              placeholder="+91 9XXXXXXXXX"
              className="w-full px-4 py-3 pl-10 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <Phone className="w-4 h-4 text-orange-500 absolute left-3.5 top-3.5 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            Email Address <span className="text-orange-500">*</span>
          </label>
          <div className="relative">
            <input
              type="email"
              required
              maxLength={120}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="orders@yourhotel.com"
              className="w-full px-4 py-3 pl-10 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <Mail className="w-4 h-4 text-orange-500 absolute left-3.5 top-3.5 pointer-events-none" />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            Delivery Address <span className="text-orange-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              required
              maxLength={300}
              value={form.deliveryAddress}
              onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
              placeholder="Building, Street, Landmark, Area"
              className="w-full px-4 py-3 pl-10 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <MapPin className="w-4 h-4 text-orange-500 absolute left-3.5 top-3.5 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            City <span className="text-orange-500">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={80}
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="e.g. Varanasi"
            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            State <span className="text-orange-500">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={80}
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            placeholder="e.g. Uttar Pradesh"
            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            PIN Code <span className="text-orange-500">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={6}
            value={form.pinCode}
            onChange={(e) => setForm({ ...form, pinCode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
            placeholder="6-digit PIN"
            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            GST Number <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <div className="relative">
            <input
              type="text"
              maxLength={20}
              value={form.gstNumber}
              onChange={(e) => setForm({ ...form, gstNumber: e.target.value.toUpperCase().trim() })}
              placeholder="22AAAAA0000A1Z5"
              className="w-full px-4 py-3 pl-10 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
          </div>
        </div>

        {/* Logo Upload */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            Restaurant / Business Logo Upload <span className="text-slate-400 font-normal">(PNG, JPG, WEBP)</span>
          </label>

          {!logoAsset ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-dashed border-slate-300 dark:border-slate-700">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
                id="lampaya-logo-upload"
              />
              <label
                htmlFor="lampaya-logo-upload"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors shrink-0"
              >
                <Upload className="w-4 h-4" />
                <span>{isProcessingLogo ? 'Optimizing Logo...' : 'Upload Logo File'}</span>
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                We print your restaurant name or uploaded logo directly onto your bottle labels.
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/30">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={logoAsset.dataUrl}
                  alt="Uploaded Restaurant Logo"
                  className="w-12 h-12 object-contain rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="truncate">{logoAsset.fileName}</span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {logoAsset.width}×{logoAsset.height}px · {(logoAsset.byteSize / 1024).toFixed(0)} KB
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLogoAsset(null)}
                className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                aria-label="Remove uploaded logo"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
            Customisation Instructions <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <textarea
            rows={2}
            maxLength={1000}
            value={form.customisationInstructions}
            onChange={(e) => setForm({ ...form, customisationInstructions: e.target.value })}
            placeholder="Share label tagline, brand colour preference, QR code note, contact phone to print on bottle, or delivery schedule details..."
            className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
          />
        </div>
      </div>
      </div>
      )}

      {customerProfile && !editingOrderAddress && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Business Logo Upload <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            {!logoAsset ? (
              <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-dashed border-slate-300 dark:border-slate-700">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="lampaya-logo-upload-compact"
                />
                <label
                  htmlFor="lampaya-logo-upload-compact"
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isProcessingLogo ? 'Optimizing...' : 'Upload Logo'}</span>
                </label>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  PNG, JPG, or WEBP
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/30">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={logoAsset.dataUrl}
                    alt="Uploaded Restaurant Logo"
                    className="w-10 h-10 object-contain rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {logoAsset.fileName}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLogoAsset(null)}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  aria-label="Remove uploaded logo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Customisation Notes <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              maxLength={1000}
              value={form.customisationInstructions}
              onChange={(e) => setForm({ ...form, customisationInstructions: e.target.value })}
              placeholder="Label tagline, brand colours, QR note, or delivery timing..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
            />
          </div>
        </div>
      )}

      <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleGoToStep(1)}
          className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Select Bottles</span>
        </button>

        <button
          type="submit"
          className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white font-black text-xs uppercase tracking-wider transition-all shadow-xl shadow-orange-500/30 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>REVIEW &amp; PLACE ORDER</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );

  const renderStep3Review = () => (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
            Step 3 of 3 · Review &amp; Confirm
          </span>
          <h3 className="text-2xl font-black font-display text-slate-900 dark:text-white">
            Review Your Custom Bottle Order
          </h3>
        </div>
        <button
          type="button"
          onClick={() => handleGoToStep(2)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Edit Customer Details</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Customer & Delivery Details */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3 text-sm">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-orange-500" />
            <span>Customer &amp; Delivery Information</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
            <div>
              <span className="text-slate-400 block">Business / Hotel Name</span>
              <span className="font-bold text-slate-900 dark:text-white">{form.businessName}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Contact Person</span>
              <span className="font-bold text-slate-900 dark:text-white">{form.contactPerson}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Mobile Number</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">{form.mobileNumber}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Email Address</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white break-all">{form.email}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-400 block">Delivery Address</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {form.deliveryAddress}, {form.city}, {form.state} — PIN {form.pinCode}
              </span>
            </div>
            {form.gstNumber.trim() && (
              <div>
                <span className="text-slate-400 block">GST Number</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">{form.gstNumber.trim()}</span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2 text-xs">
            <span className="text-slate-400 block">Customisation Requirements</span>
            <p className="text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
              {form.customisationInstructions.trim() || 'No additional label customisation notes specified.'}
            </p>
          </div>

          {logoAsset && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center gap-4">
              <img
                src={logoAsset.dataUrl}
                alt="Restaurant Logo Preview"
                className="w-16 h-16 object-contain rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1.5"
              />
              <div className="text-xs">
                <span className="text-slate-400 block">Uploaded Business Logo</span>
                <span className="font-semibold text-slate-900 dark:text-white block">{logoAsset.fileName}</span>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                  Verified ({logoAsset.width}×{logoAsset.height}px)
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Bottle Breakdown Table & Place Order Action */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Package className="w-4 h-4 text-orange-500" />
                <span>Order Quantity Breakdown</span>
              </h4>
              <button
                type="button"
                onClick={() => handleGoToStep(1)}
                className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
              >
                Edit Sizes
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Bottle Size</th>
                    <th className="py-2.5 px-3">Packets</th>
                    <th className="py-2.5 px-3">Per Packet</th>
                    <th className="py-2.5 px-3 text-right">Total Bottles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {bottleCatalog
                    .filter((r) => r.packets > 0)
                    .map((row) => (
                      <tr key={row.key}>
                        <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{row.label}</td>
                        <td className="py-3 px-3 font-mono">{row.packets}</td>
                        <td className="py-3 px-3 font-mono text-slate-500">{row.perPacket}</td>
                        <td className="py-3 px-3 font-mono font-bold text-right text-slate-900 dark:text-white">
                          {row.totalBottles.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                </tbody>
                <tfoot className="bg-orange-500/10 border-t border-orange-500/20">
                  <tr>
                    <td className="py-3 px-3 font-black text-slate-900 dark:text-white">Grand Total</td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-700 dark:text-slate-300">
                      {grandTotalPackets} pkts
                    </td>
                    <td className="py-3 px-3 text-slate-400">—</td>
                    <td className="py-3 px-3 font-mono font-black text-right text-base text-orange-600 dark:text-orange-400">
                      {grandTotalBottles.toLocaleString()} bottles
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="pt-4 space-y-3">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handlePlaceOrder}
              className="w-full py-4 px-8 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-black text-sm uppercase tracking-wider shadow-xl shadow-orange-500/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Confirming Order in Database...' : 'PLACE ORDER'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Order confirmation appears only after database verification</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTracker = () => {
    const activeIdx = trackedOrder ? ACTIVE_TRACK_STEPS.indexOf(trackedOrder.status) : -1;

    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
            Secure Customer Tracking
          </span>
          <h3 className="text-2xl font-black font-display text-slate-900 dark:text-white mt-0.5">
            Track Your Custom Bottle Order
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Verify using your Order ID along with the Mobile Number or Email used during order placement.
          </p>
        </div>

        <form onSubmit={handleTrackSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Order ID <span className="text-orange-500">*</span>
            </label>
            <input
              type="text"
              value={trackOrderId}
              onChange={(e) => setTrackOrderId(e.target.value.toUpperCase())}
              placeholder="e.g. LMP-261218-A1B2C3"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="md:col-span-5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Registered Mobile Number or Email <span className="text-orange-500">*</span>
            </label>
            <input
              type="text"
              value={trackVerification}
              onChange={(e) => setTrackVerification(e.target.value)}
              placeholder="Enter registered mobile or email"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={isTracking}
              className="w-full py-3.5 px-5 rounded-xl bg-slate-900 hover:bg-orange-500 dark:bg-white dark:text-slate-900 dark:hover:bg-orange-500 dark:hover:text-white text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              <span>{isTracking ? 'Checking...' : 'Track Order'}</span>
            </button>
          </div>
        </form>

        {trackError && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-600 dark:text-rose-400 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{trackError}</span>
          </div>
        )}

        {trackedOrder && (
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
              <div>
                <span className="text-[11px] font-mono text-slate-500 block">
                  Order #{trackedOrder.orderId}
                </span>
                <h4 className="text-lg font-black text-slate-900 dark:text-white font-display">
                  {trackedOrder.businessName}
                </h4>
                <span className="text-xs text-slate-500">{trackedOrder.cityState}</span>
              </div>

              <div className="text-left sm:text-right">
                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold ${
                    trackedOrder.status === 'Cancelled'
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      : trackedOrder.status === 'Delivered'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>{trackedOrder.status}</span>
                </span>
                <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 mt-1">
                  {trackedOrder.totalBottles.toLocaleString()} Bottles Total
                </div>
              </div>
            </div>

            {trackedOrder.status === 'Cancelled' ? (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-300">
                This order has been marked as <strong>Cancelled</strong>.{' '}
                {trackedOrder.statusNote ? `Note: ${trackedOrder.statusNote}` : ''}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {ACTIVE_TRACK_STEPS.map((step, idx) => {
                  const completed = activeIdx >= idx;
                  const current = activeIdx === idx;
                  return (
                    <div
                      key={step}
                      className={`p-3 rounded-xl border text-xs transition-all ${
                        current
                          ? 'bg-orange-500 text-white border-orange-500 shadow-md'
                          : completed
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                      }`}
                    >
                      <div className="text-[10px] font-mono opacity-80">0{idx + 1}</div>
                      <div className="font-bold mt-0.5 leading-tight">{step}</div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-slate-400 font-bold uppercase text-[10px]">Quantity Summary</span>
                <div className="text-slate-700 dark:text-slate-200 font-mono">
                  {trackedOrder.qty250Packets > 0 && (
                    <div>250 ML: {trackedOrder.qty250Packets} pkts ({trackedOrder.qty250Packets * 48} bottles)</div>
                  )}
                  {trackedOrder.qty500Packets > 0 && (
                    <div>500 ML: {trackedOrder.qty500Packets} pkts ({trackedOrder.qty500Packets * 24} bottles)</div>
                  )}
                  {trackedOrder.qty1000Packets > 0 && (
                    <div>1000 ML: {trackedOrder.qty1000Packets} pkts ({trackedOrder.qty1000Packets * 12} bottles)</div>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-slate-400 font-bold uppercase text-[10px]">Dispatch &amp; Status Note</span>
                <p className="text-slate-700 dark:text-slate-200">
                  {trackedOrder.statusNote || 'Your custom bottle order is verified in our production pipeline.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Breadcrumb & Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hover:text-orange-500 transition-colors cursor-pointer"
          >
            Home
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => onNavigate('/explore')}
            className="hover:text-orange-500 transition-colors cursor-pointer"
          >
            Explore What We Do
          </button>
          <span>/</span>
          <span className="text-slate-900 dark:text-white font-bold">Customised Water Bottles</span>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate('/explore')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Services</span>
        </button>
      </div>

      {/* Section A: Introduction — Your Brand. Your Bottle. */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-10">
        <div className="lg:col-span-6 space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[11px] font-semibold uppercase tracking-wider border border-orange-500/20">
            <Sparkles className="w-3 h-3" />
            <span>Custom Branded Packaged Drinking Water</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display leading-[1.04]">
            Your Brand.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">
              Your Bottle.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Turn every bottle into an opportunity to showcase your brand. LAMPAYA provides customised packaged drinking water bottles featuring your restaurant or business identity.
          </p>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            We print your restaurant, hotel, café, resort, or business name and logo directly onto sealed packaged drinking water labels—turning everyday guest hospitality into memorable brand recall.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToCalculator()}
              className="px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-orange-500/25 flex items-center gap-2 cursor-pointer"
            >
              <span>SELECT BOTTLES &amp; ORDER</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveView('track');
                setTimeout(() => calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
              }}
              className="px-5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 text-slate-800 dark:text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              Track Existing Order
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl aspect-[4/5] relative">
            {!failedHeroImgs['dining'] ? (
              <img
                src={diningBottleImg}
                alt="Restaurant-branded packaged drinking water bottle on dining table"
                referrerPolicy="no-referrer"
                onError={() => setFailedHeroImgs((p) => ({ ...p, dining: true }))}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-500/10 to-slate-100 dark:to-slate-800 p-6 text-center">
                <Droplets className="w-10 h-10 text-orange-500" />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent text-white">
              <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400">Table Presence</div>
              <div className="text-xs font-semibold">Custom Labelled for Restaurants &amp; Cafés</div>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl aspect-[4/5] relative">
            {!failedHeroImgs['lineup'] ? (
              <img
                src={bottleLineupImg}
                alt="Customised 250 ML, 500 ML, and 1000 ML packaged water bottle size options"
                referrerPolicy="no-referrer"
                onError={() => setFailedHeroImgs((p) => ({ ...p, lineup: true }))}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-500/10 to-slate-100 dark:to-slate-800 p-6 text-center">
                <Package className="w-10 h-10 text-orange-500" />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent text-white">
              <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400">Three Sizes</div>
              <div className="text-xs font-semibold">250 ML · 500 ML · 1000 ML (1 Litre)</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section B: Bottle Options Showcase (Compact 3D & Movable Cards) */}
      <section className="mb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              Bottle Options
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display mt-1">
              Choose Your Customised Bottle Sizes
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Select one, two, or all three bottle sizes · Hover or drag to explore in 3D
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {bottleCatalog.map((item) => (
            <Interactive3DCard
              key={item.key}
              maxTilt={9}
              dragRange={13}
              onClick={() => scrollToCalculator(item.field)}
              ariaLabel={`Order ${item.sizeHeading} bottle`}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 shadow-md hover:shadow-xl hover:border-orange-500/50 transition-all flex flex-col justify-between"
            >
              <div style={{ transform: 'translateZ(16px)' }}>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                    <Droplets className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-orange-200/60 dark:border-slate-700">
                    {item.packetInfo}
                  </span>
                </div>

                <h3 className="text-xl font-black text-slate-900 dark:text-white font-display">
                  {item.sizeHeading}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.idealFor}
                </p>
              </div>

              <button
                type="button"
                onClick={() => scrollToCalculator(item.field)}
                className="mt-5 w-full py-2.5 px-4 rounded-xl bg-orange-50 dark:bg-slate-800 hover:bg-orange-500 dark:hover:bg-orange-500 hover:text-white text-orange-700 dark:text-slate-100 border border-orange-200/70 dark:border-slate-700 hover:border-orange-500 font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                style={{ transform: 'translateZ(20px)' }}
              >
                <span>Order {item.sizeHeading}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Interactive3DCard>
          ))}
        </div>
      </section>

      {/* Sections C, D, E: 3-Step Ordering Portal & Order Tracker */}
      <section
        ref={calculatorRef}
        id="bottle-order-portal"
        className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-7 lg:p-8 shadow-xl overflow-hidden scroll-mt-20"
      >
        {/* Top Mode Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 mb-6 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                LAMPAYA Direct Order Portal
              </span>
              {form.reorderOfOrderId && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-500/15 border border-purple-200 dark:border-purple-500/30 text-[10px] font-bold text-purple-700 dark:text-purple-300">
                  <RotateCcw className="w-3 h-3" />
                  Reorder of #{form.reorderOfOrderId}
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-display mt-0.5">
              {activeView === 'track' ? 'Track Custom Bottle Order' : 'Configure & Place Your Bottle Order'}
            </h2>
          </div>

          <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start">
            <button
              type="button"
              onClick={() => setActiveView('order')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeView === 'order'
                  ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Order Custom Bottles
            </button>
            <button
              type="button"
              onClick={() => setActiveView('track')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeView === 'track'
                  ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Track Order
            </button>
          </div>
        </div>

        {activeView === 'track' ? (
          renderTracker()
        ) : confirmedResult ? (
          renderConfirmedScreen()
        ) : (
          <div>
            {restoredDraftBanner && (
              <div className="mb-4 p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-between gap-3 text-blue-800 dark:text-blue-200 text-xs font-semibold">
                <span>{restoredDraftBanner}</span>
                <button
                  type="button"
                  onClick={() => setRestoredDraftBanner(null)}
                  className="text-[11px] font-bold underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {renderStepperHeader()}

            {formError && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-600 dark:text-rose-400 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {wizardStep === 1 && renderStep1SelectBottles()}
            {wizardStep === 2 && renderStep2EnterDetails()}
            {wizardStep === 3 && renderStep3Review()}
          </div>
        )}
      </section>
    </div>
  );
};
