import React, { useEffect, useMemo, useRef, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Edit3,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  Truck,
  Upload,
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
import bottle250Img from '../../assets/images/lampaya_bottle_250ml_studio_1798021567976.jpg';
import bottle500Img from '../../assets/images/lampaya_bottle_500ml_studio_1798021569818.jpg';
import bottle1000Img from '../../assets/images/lampaya_bottle_1000ml_studio_1798021568134.jpg';

type PageView = 'order' | 'track';
type SizeFilter = 'all' | 'b250' | 'b500' | 'b1000';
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

const LOGO_SRC = '/assets/aistudio/lampaya_logo_without_name_c23e8ede.png';

export const CustomisedBottlesPage: React.FC<CustomisedBottlesPageProps> = ({
  user,
  customerProfile,
  onRequestAuthForOrder,
  onDraftChange,
  onNavigate,
}) => {
  const [activeView, setActiveView] = useState<PageView>('order');
  const [sizeFilter, setSizeFilter] = useState<SizeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [wizardStep, setWizardStep] = useState<WizardStep>(1);

  const [form, setForm] = useState<BottleOrderFormState>(INITIAL_FORM);
  const [logoAsset, setLogoAsset] = useState<ProcessedLogoAsset | null>(null);
  const [isProcessingLogo, setIsProcessingLogo] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedResult, setConfirmedResult] = useState<CreateOrderResult | null>(null);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const [editingOrderAddress, setEditingOrderAddress] = useState(false);
  const [restoredDraftBanner, setRestoredDraftBanner] = useState<string | null>(null);

  // Order Tracker state
  const [trackOrderId, setTrackOrderId] = useState('');
  const [trackVerification, setTrackVerification] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] = useState<OrderTrackerRecord | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  // Hydrate pending order draft (guest redirect or dashboard reorder) & auto-fill customer profile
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
        gstNumber:
          draft?.gstNumber !== undefined
            ? draft.gstNumber
            : prev.gstNumber || customerProfile.gstNumber || '',
        qty250Packets: draft ? draft.qty250Packets : prev.qty250Packets,
        qty500Packets: draft ? draft.qty500Packets : prev.qty500Packets,
        qty1000Packets: draft ? draft.qty1000Packets : prev.qty1000Packets,
        customisationInstructions: draft
          ? draft.customisationInstructions
          : prev.customisationInstructions,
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
          `Loaded items from Order #${draft.reorderOfOrderId}. Adjust packets below and continue to checkout.`
        );
      } else if (user) {
        setRestoredDraftBanner('Your bottle selection is ready. Confirm delivery details to place your order.');
        setWizardStep(2);
      }
      if (user) {
        clearPendingOrderDraft();
        onDraftChange?.(false);
        setTimeout(() => {
          workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    }
  }, [user, customerProfile, onDraftChange]);

  // Live packet math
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
        shortLabel: '250 ML',
        title: 'LAMPAYA 250 ML Water Bottle',
        packLabel: 'Pack of 48',
        perPacket: BOTTLE_PACKETS.SIZE_250_ML,
        packets: packets250,
        totalBottles: bottles250,
        field: 'qty250Packets' as const,
        image: bottle250Img,
        cardHeightClass: 'h-[58%]',
        heroHeightClass: 'h-[100px] sm:h-[160px] lg:h-[190px]',
        searchText: '250 ml small mini cafe event wedding pack of 48',
      },
      {
        key: 'b500' as const,
        shortLabel: '500 ML',
        title: 'LAMPAYA 500 ML Water Bottle',
        packLabel: 'Pack of 24',
        perPacket: BOTTLE_PACKETS.SIZE_500_ML,
        packets: packets500,
        totalBottles: bottles500,
        field: 'qty500Packets' as const,
        image: bottle500Img,
        cardHeightClass: 'h-[76%]',
        heroHeightClass: 'h-[135px] sm:h-[210px] lg:h-[255px]',
        searchText: '500 ml medium restaurant hotel standard pack of 24',
      },
      {
        key: 'b1000' as const,
        shortLabel: '1000 ML',
        title: 'LAMPAYA 1000 ML Water Bottle',
        packLabel: 'Pack of 12',
        perPacket: BOTTLE_PACKETS.SIZE_1000_ML,
        packets: packets1000,
        totalBottles: bottles1000,
        field: 'qty1000Packets' as const,
        image: bottle1000Img,
        cardHeightClass: 'h-[96%]',
        heroHeightClass: 'h-[170px] sm:h-[260px] lg:h-[320px]',
        searchText: '1000 ml 1 litre 1l large dining banquet suite pack of 12',
      },
    ],
    [packets250, packets500, packets1000, bottles250, bottles500, bottles1000]
  );

  const visibleBottles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bottleCatalog.filter((item) => {
      if (sizeFilter !== 'all' && item.key !== sizeFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.packLabel.toLowerCase().includes(q) ||
        item.searchText.includes(q)
      );
    });
  }, [bottleCatalog, sizeFilter, searchQuery]);

  const updatePacketCount = (
    field: 'qty250Packets' | 'qty500Packets' | 'qty1000Packets',
    nextVal: number
  ) => {
    const clamped = Math.max(0, Math.min(100000, Math.floor(Number.isFinite(nextVal) ? nextVal : 0)));
    setFormError(null);
    setForm((prev) => ({ ...prev, [field]: clamped }));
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
      return 'Select at least 1 packet to continue.';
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
      return 'GST Number should be 10–20 alphanumeric characters (no spaces).';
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

  const scrollToWorkspace = () => {
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleGoToStep = (targetStep: WizardStep) => {
    setFormError(null);
    if (targetStep === 1) {
      setWizardStep(1);
      scrollToWorkspace();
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
      scrollToWorkspace();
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
      scrollToWorkspace();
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
          colors: ['#DC6D10', '#F6B042', '#10B981', '#0E0F11'],
        });
      } catch {
        // Ignore confetti failures in headless environments
      }
      scrollToWorkspace();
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
    setActiveView('order');
    setWizardStep(1);
    setSizeFilter('all');
  };

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackedOrder(null);

    if (!trackOrderId.trim() || !trackVerification.trim()) {
      setTrackError('Enter both your Order ID and registered Mobile Number or Email.');
      return;
    }

    setIsTracking(true);
    try {
      const record = await trackBottleOrder(trackOrderId, trackVerification);
      if (!record) {
        setTrackError('No matching order found. Please check your Order ID and mobile/email.');
      } else {
        setTrackedOrder(record);
      }
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Unable to look up order status right now.');
    } finally {
      setIsTracking(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#F7F6F2] dark:bg-[#1C1F26] border border-[#E5E2D9] dark:border-[#2C303A] text-sm text-[#0E0F11] dark:text-[#F5F2EA] focus:outline-none focus:border-[#DC6D10] transition-colors';
  const labelClass = 'block text-xs font-semibold text-[#4A4842] dark:text-[#C8C3B8] mb-1.5';

  /* ------------------------------------------------------------------------ */
  /* Order Confirmed Screen                                                   */
  /* ------------------------------------------------------------------------ */
  const renderConfirmedScreen = () => {
    if (!confirmedResult) return null;
    const { order, notificationMessage } = confirmedResult;
    const whatsappOrderMsg = `Hello LAMPAYA! I have placed Custom Water Bottle Order #${order.orderId} for "${order.businessName}" (${order.city}, ${order.state}). Total: ${order.totalBottles} bottles (250ML: ${order.qty250Packets} pkts, 500ML: ${order.qty500Packets} pkts, 1000ML: ${order.qty1000Packets} pkts).`;

    return (
      <div className="max-w-3xl mx-auto rounded-3xl bg-white dark:bg-[#14161B] p-6 sm:p-10 shadow-xl shadow-black/[0.04] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#ECE9E1] dark:border-[#26282E]">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-2xl font-bold font-display text-[#0E0F11] dark:text-[#F5F2EA]">
                Order Placed
              </h2>
              <p className="text-sm text-[#5C5952] dark:text-[#B6B2A8] mt-1">{notificationMessage}</p>
            </div>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <span className="text-[11px] text-[#7A766E] block">Order ID</span>
            <span className="text-lg font-mono font-bold text-[#DC6D10] tabular-nums">
              {order.orderId}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#7A766E]">Delivering to</p>
            <p className="font-semibold text-[#0E0F11] dark:text-[#F5F2EA]">{order.businessName}</p>
            <p className="text-[#4A4842] dark:text-[#C8C3B8] text-xs leading-relaxed">
              {order.contactPerson} · {order.mobileNumber}
              <br />
              {order.deliveryAddress}, {order.city}, {order.state} — {order.pinCode}
            </p>
          </div>
          <div className="space-y-1.5 sm:text-right tabular-nums">
            <p className="text-xs font-semibold text-[#7A766E]">Items</p>
            {order.qty250Packets > 0 && (
              <p className="text-xs text-[#4A4842] dark:text-[#C8C3B8]">
                250 ML · {order.qty250Packets} pkts ({order.qty250Bottles.toLocaleString()} bottles)
              </p>
            )}
            {order.qty500Packets > 0 && (
              <p className="text-xs text-[#4A4842] dark:text-[#C8C3B8]">
                500 ML · {order.qty500Packets} pkts ({order.qty500Bottles.toLocaleString()} bottles)
              </p>
            )}
            {order.qty1000Packets > 0 && (
              <p className="text-xs text-[#4A4842] dark:text-[#C8C3B8]">
                1000 ML · {order.qty1000Packets} pkts ({order.qty1000Bottles.toLocaleString()} bottles)
              </p>
            )}
            <p className="text-base font-bold text-[#DC6D10] pt-1">
              {order.totalBottles.toLocaleString()} bottles total
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#ECE9E1] dark:border-[#26282E] flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => window.open(getWhatsAppUrl(whatsappOrderMsg), '_blank', 'noopener,noreferrer')}
            className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            WhatsApp Copy
          </button>
          <button
            type="button"
            onClick={() => setActiveView('track')}
            className="px-5 py-2.5 rounded-full bg-[#DC6D10] hover:bg-[#B8580B] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Truck className="w-3.5 h-3.5" />
            Track Order
          </button>
          <a
            href={`mailto:${SITE_CONFIG.social.email}?subject=${encodeURIComponent(`Custom Bottle Order ${order.orderId} - ${order.businessName}`)}&body=${encodeURIComponent(whatsappOrderMsg)}`}
            className="px-4 py-2.5 rounded-full bg-[#F2EFE8] dark:bg-[#23262E] text-[#0E0F11] dark:text-[#F5F2EA] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            Email Copy
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-full bg-[#F2EFE8] dark:bg-[#23262E] text-[#0E0F11] dark:text-[#F5F2EA] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={handleResetOrder}
            className="text-xs font-semibold text-[#5C5952] dark:text-[#B6B2A8] hover:text-[#DC6D10] underline underline-offset-4 sm:ml-auto cursor-pointer"
          >
            Order Again
          </button>
        </div>
      </div>
    );
  };

  /* ------------------------------------------------------------------------ */
  /* Step 2: Streamlined Delivery & Logo Form                                 */
  /* ------------------------------------------------------------------------ */
  const renderStep2Delivery = () => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleGoToStep(3);
      }}
      noValidate
      className="max-w-4xl mx-auto rounded-3xl bg-white dark:bg-[#14161B] p-6 sm:p-8 shadow-xl shadow-black/[0.04] space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECE9E1] dark:border-[#26282E]">
        <button
          type="button"
          onClick={() => handleGoToStep(1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5952] dark:text-[#B6B2A8] hover:text-[#DC6D10] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Bottles
        </button>
        <div className="text-xs font-medium text-[#7A766E] tabular-nums">
          <span>1. Bottles</span>
          <span className="mx-2">·</span>
          <span className="font-bold text-[#DC6D10]">2. Delivery</span>
          <span className="mx-2">·</span>
          <span>3. Confirm</span>
        </div>
      </div>

      {/* Selected summary line */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A4842] dark:text-[#C8C3B8] tabular-nums">
        <span>
          {[
            packets250 > 0 ? `250 ML (${packets250} pkts)` : null,
            packets500 > 0 ? `500 ML (${packets500} pkts)` : null,
            packets1000 > 0 ? `1000 ML (${packets1000} pkts)` : null,
          ]
            .filter(Boolean)
            .join('  ·  ')}
        </span>
        <span className="font-bold text-[#0E0F11] dark:text-[#F5F2EA]">
          {grandTotalBottles.toLocaleString()} bottles total
        </span>
      </div>

      {customerProfile && !editingOrderAddress ? (
        <div className="p-5 rounded-2xl bg-[#F7F6F2] dark:bg-[#1C1F26] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1 text-sm">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Saved business address
            </p>
            <p className="font-bold text-[#0E0F11] dark:text-[#F5F2EA]">{form.businessName}</p>
            <p className="text-xs text-[#5C5952] dark:text-[#B6B2A8]">
              {form.contactPerson} · {form.mobileNumber} · {form.email}
            </p>
            <p className="text-xs text-[#4A4842] dark:text-[#C8C3B8] flex items-start gap-1.5 pt-1">
              <MapPin className="w-3.5 h-3.5 text-[#DC6D10] shrink-0 mt-0.5" />
              <span>
                {form.deliveryAddress}, {form.city}, {form.state} — {form.pinCode}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditingOrderAddress(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC6D10] hover:underline shrink-0 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Change address
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold font-display text-[#0E0F11] dark:text-[#F5F2EA]">
              Delivery Details
            </h2>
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
                className="text-xs font-semibold text-[#DC6D10] hover:underline cursor-pointer"
              >
                Use saved address
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Business / Hotel Name *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                placeholder="e.g. Royal Courtyard Hotel"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Contact Person *</label>
              <input
                type="text"
                required
                maxLength={80}
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                placeholder="Full name"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Mobile Number *</label>
              <input
                type="tel"
                required
                maxLength={20}
                value={form.mobileNumber}
                onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                placeholder="+91 98765 43210"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Email Address *</label>
              <input
                type="email"
                required
                maxLength={120}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="orders@yourbusiness.com"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Delivery Address *</label>
              <input
                type="text"
                required
                maxLength={300}
                value={form.deliveryAddress}
                onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
                placeholder="Building, street, area, landmark"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>City *</label>
              <input
                type="text"
                required
                maxLength={80}
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Varanasi"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>State *</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                  placeholder="221001"
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>GST Number (Optional)</label>
              <input
                type="text"
                maxLength={20}
                value={form.gstNumber}
                onChange={(e) => setForm({ ...form, gstNumber: e.target.value.toUpperCase().trim() })}
                placeholder="e.g. 09AAACH7409R1ZZ"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
        </div>
      )}

      {/* Optional Logo Upload & Short Note */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#ECE9E1] dark:border-[#26282E]">
        <div>
          <label className={labelClass}>Your Brand Logo (Optional)</label>
          {!logoAsset ? (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F7F6F2] dark:bg-[#1C1F26] border border-dashed border-[#D3CFC4] dark:border-[#3A3E4A]">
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
                className="px-3.5 py-2 rounded-lg bg-[#0E0F11] dark:bg-[#F5F2EA] text-white dark:text-[#0E0F11] hover:bg-[#DC6D10] dark:hover:bg-[#F6B042] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                {isProcessingLogo ? 'Optimizing...' : 'Upload Logo'}
              </label>
              <span className="text-xs text-[#7A766E]">PNG, JPG or WEBP</span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-emerald-500/8 border border-emerald-500/25">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={logoAsset.dataUrl}
                  alt="Uploaded logo preview"
                  className="w-10 h-10 object-contain rounded-lg bg-white p-1 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0E0F11] dark:text-[#F5F2EA] truncate flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{logoAsset.fileName}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLogoAsset(null)}
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                aria-label="Remove logo"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div>
          <label className={labelClass}>Label Note (Optional)</label>
          <textarea
            rows={2}
            maxLength={1000}
            value={form.customisationInstructions}
            onChange={(e) => setForm({ ...form, customisationInstructions: e.target.value })}
            placeholder="Brand colour, tagline, or phone number for label..."
            className={`${inputClass} resize-none`}
          />
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => handleGoToStep(1)}
          className="text-xs font-semibold text-[#5C5952] dark:text-[#B6B2A8] hover:text-[#DC6D10] cursor-pointer"
        >
          Edit Quantities
        </button>
        <button
          type="submit"
          className="w-full sm:w-auto px-8 py-3 rounded-full bg-[#DC6D10] hover:bg-[#B8580B] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          Review Order
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );

  /* ------------------------------------------------------------------------ */
  /* Step 3: Clean Review & Place Order                                       */
  /* ------------------------------------------------------------------------ */
  const renderStep3Review = () => (
    <div className="max-w-4xl mx-auto rounded-3xl bg-white dark:bg-[#14161B] p-6 sm:p-8 shadow-xl shadow-black/[0.04] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECE9E1] dark:border-[#26282E]">
        <button
          type="button"
          onClick={() => handleGoToStep(2)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5952] dark:text-[#B6B2A8] hover:text-[#DC6D10] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Edit Details
        </button>
        <div className="text-xs font-medium text-[#7A766E] tabular-nums">
          <span>1. Bottles</span>
          <span className="mx-2">·</span>
          <span>2. Delivery</span>
          <span className="mx-2">·</span>
          <span className="font-bold text-[#DC6D10]">3. Confirm</span>
        </div>
      </div>

      <h2 className="text-2xl font-bold font-display text-[#0E0F11] dark:text-[#F5F2EA]">
        Review Your Order
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4 text-sm">
          <div>
            <p className="text-xs font-semibold text-[#7A766E] mb-1">Business &amp; Delivery</p>
            <p className="font-bold text-[#0E0F11] dark:text-[#F5F2EA]">{form.businessName}</p>
            <p className="text-xs text-[#4A4842] dark:text-[#C8C3B8] mt-1 leading-relaxed">
              {form.contactPerson} · {form.mobileNumber}
              <br />
              {form.email}
              <br />
              {form.deliveryAddress}, {form.city}, {form.state} — {form.pinCode}
              {form.gstNumber.trim() && (
                <>
                  <br />
                  GST: <span className="font-mono">{form.gstNumber.trim()}</span>
                </>
              )}
            </p>
          </div>

          {form.customisationInstructions.trim() && (
            <div>
              <p className="text-xs font-semibold text-[#7A766E] mb-1">Label Note</p>
              <p className="text-xs text-[#4A4842] dark:text-[#C8C3B8] leading-relaxed">
                {form.customisationInstructions.trim()}
              </p>
            </div>
          )}

          {logoAsset && (
            <div className="flex items-center gap-3 pt-1">
              <img
                src={logoAsset.dataUrl}
                alt="Logo preview"
                className="w-12 h-12 object-contain rounded-xl bg-[#F7F6F2] p-1"
              />
              <span className="text-xs text-[#4A4842] dark:text-[#C8C3B8] truncate">
                {logoAsset.fileName}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="divide-y divide-[#ECE9E1] dark:divide-[#26282E] tabular-nums">
            {bottleCatalog
              .filter((row) => row.packets > 0)
              .map((row) => (
                <div key={row.key} className="py-3 flex items-center justify-between gap-4 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={row.image}
                      alt={row.title}
                      className="w-11 h-14 object-cover rounded-lg bg-[#FAF9F6] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0E0F11] dark:text-[#F5F2EA] truncate">
                        {row.shortLabel} Bottle
                      </p>
                      <p className="text-xs text-[#7A766E]">
                        {row.packets} {row.packets === 1 ? 'packet' : 'packets'} × {row.perPacket}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-[#0E0F11] dark:text-[#F5F2EA] shrink-0">
                    {row.totalBottles.toLocaleString()}
                  </span>
                </div>
              ))}
            <div className="pt-4 flex items-center justify-between text-base font-bold">
              <span className="text-[#0E0F11] dark:text-[#F5F2EA]">Total Bottles</span>
              <span className="text-[#DC6D10]">{grandTotalBottles.toLocaleString()}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handlePlaceOrder}
            className="w-full py-3.5 px-8 rounded-full bg-[#DC6D10] hover:bg-[#B8580B] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>{isSubmitting ? 'Placing Order...' : 'Place Order'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  /* ------------------------------------------------------------------------ */
  /* Clean Order Tracker                                                      */
  /* ------------------------------------------------------------------------ */
  const renderTracker = () => {
    const activeIdx = trackedOrder ? ACTIVE_TRACK_STEPS.indexOf(trackedOrder.status) : -1;

    return (
      <div className="max-w-4xl mx-auto rounded-3xl bg-white dark:bg-[#14161B] p-6 sm:p-8 shadow-xl shadow-black/[0.04] space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-display text-[#0E0F11] dark:text-[#F5F2EA]">
            Track Your Order
          </h2>
          <p className="text-sm text-[#5C5952] dark:text-[#B6B2A8] mt-1">
            Enter your Order ID and registered mobile number or email.
          </p>
        </div>

        <form onSubmit={handleTrackSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className={labelClass}>Order ID</label>
            <input
              type="text"
              value={trackOrderId}
              onChange={(e) => setTrackOrderId(e.target.value.toUpperCase())}
              placeholder="LMP-..."
              className={`${inputClass} font-mono`}
            />
          </div>
          <div className="md:col-span-5">
            <label className={labelClass}>Mobile Number or Email</label>
            <input
              type="text"
              value={trackVerification}
              onChange={(e) => setTrackVerification(e.target.value)}
              placeholder="Registered mobile or email"
              className={inputClass}
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={isTracking}
              className="w-full h-[42px] px-5 rounded-full bg-[#DC6D10] hover:bg-[#B8580B] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              {isTracking ? 'Checking...' : 'Track'}
            </button>
          </div>
        </form>

        {trackError && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{trackError}</span>
          </div>
        )}

        {trackedOrder && (
          <div className="pt-5 border-t border-[#ECE9E1] dark:border-[#26282E] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#7A766E]">#{trackedOrder.orderId}</p>
                <h3 className="text-lg font-bold text-[#0E0F11] dark:text-[#F5F2EA]">
                  {trackedOrder.businessName}
                </h3>
                <p className="text-xs text-[#5C5952] dark:text-[#B6B2A8]">{trackedOrder.cityState}</p>
              </div>
              <div className="text-left sm:text-right tabular-nums">
                <p className="text-sm font-bold text-[#DC6D10]">{trackedOrder.status}</p>
                <p className="text-xs text-[#5C5952] dark:text-[#B6B2A8]">
                  {trackedOrder.totalBottles.toLocaleString()} bottles total
                </p>
              </div>
            </div>

            {trackedOrder.status === 'Cancelled' ? (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                This order is cancelled. {trackedOrder.statusNote || ''}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {ACTIVE_TRACK_STEPS.map((step, idx) => {
                  const completed = activeIdx >= idx;
                  const current = activeIdx === idx;
                  return (
                    <div
                      key={step}
                      className={`p-3 rounded-xl text-xs transition-colors ${
                        current
                          ? 'bg-[#DC6D10] text-white font-semibold'
                          : completed
                            ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-medium'
                            : 'bg-[#F7F6F2] dark:bg-[#1C1F26] text-[#8E8A82]'
                      }`}
                    >
                      <div className="text-[10px] opacity-75 tabular-nums">0{idx + 1}</div>
                      <div className="mt-0.5 leading-snug">{step}</div>
                    </div>
                  );
                })}
              </div>
            )}

            {trackedOrder.statusNote && (
              <p className="text-xs text-[#5C5952] dark:text-[#B6B2A8]">{trackedOrder.statusNote}</p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#0A0B0D] transition-colors">
      {/* 1. Full-Width Clean Studio Hero Banner — all 3 bottles completely visible in ascending order */}
      <section className="relative w-full pt-16 overflow-hidden bg-gradient-to-b from-[#F0EEE8] via-[#EAE7E0] to-[#DFDCD4] dark:from-[#16191F] dark:via-[#121419] dark:to-[#0C0D10]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 sm:pt-10 pb-6 sm:pb-8 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center">
          <div className="md:col-span-4 space-y-3 text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-[3.1rem] font-semibold leading-[1.06] tracking-[-0.02em] text-[#171614] dark:text-[#F5F2EA] font-display text-balance">
              LAMPAYA Customised Water
            </h1>
            <p className="text-sm sm:text-base text-[#4A4842] dark:text-[#C8C3B8] leading-relaxed">
              Your logo on every sealed circular bottle.
            </p>
          </div>

          <div className="md:col-span-8 flex justify-center md:justify-end">
            <div className="w-full max-w-[660px] flex items-end justify-center gap-2 sm:gap-3 lg:gap-4 px-2 sm:px-6 pt-4 pb-3 dark:rounded-3xl dark:bg-[#F3F0E9] dark:pt-6 dark:pb-4">
              {bottleCatalog.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveView('order');
                    setWizardStep(1);
                    setSizeFilter('all');
                    updatePacketCount(item.field, Math.max(1, item.packets));
                    scrollToWorkspace();
                  }}
                  aria-label={`Select ${item.title}`}
                  className="flex flex-col items-center justify-end min-w-0 shrink group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC6D10] rounded-xl"
                >
                  {!failedImgs[item.key] ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImgs((p) => ({ ...p, [item.key]: true }))}
                      className={`${item.heroHeightClass} w-auto max-w-full object-contain object-bottom mix-blend-multiply transition-transform duration-300 group-hover:-translate-y-1`}
                    />
                  ) : (
                    <Droplets className="w-10 h-10 text-[#DC6D10]" />
                  )}
                  <span className="mt-1.5 text-[10px] sm:text-[11px] font-semibold text-[#5A564E] tracking-wide tabular-nums whitespace-nowrap">
                    {item.shortLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Slim Filter & Search Bar (direct reference rhythm) */}
      <div
        ref={workspaceRef}
        className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 pb-4 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-3 sm:px-4 rounded-full bg-white dark:bg-[#14161B] shadow-sm shadow-black/[0.04]">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', label: 'All Sizes' },
                { id: 'b250', label: '250 ML' },
                { id: 'b500', label: '500 ML' },
                { id: 'b1000', label: '1000 ML' },
              ] as const
            ).map((tab) => {
              const isActive = activeView === 'order' && sizeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveView('order');
                    setWizardStep(1);
                    setConfirmedResult(null);
                    setSizeFilter(tab.id);
                  }}
                  className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#DC6D10] text-white'
                      : 'text-[#4A4842] dark:text-[#B6B2A8] hover:text-[#0E0F11] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setActiveView('track')}
              className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeView === 'track'
                  ? 'bg-[#DC6D10] text-white'
                  : 'text-[#4A4842] dark:text-[#B6B2A8] hover:text-[#0E0F11] dark:hover:text-white'
              }`}
            >
              Track Order
            </button>
          </div>

          <div className="relative w-full sm:w-52 shrink-0">
            <Search className="w-3.5 h-3.5 text-[#8E8A82] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeView !== 'order' || wizardStep !== 1) {
                  setActiveView('order');
                  setWizardStep(1);
                }
              }}
              placeholder="Find bottle size"
              aria-label="Find bottle size"
              className="w-full h-8 pl-8 pr-3 rounded-full bg-[#F5F4F0] dark:bg-[#1C1F26] text-xs text-[#0E0F11] dark:text-[#F5F2EA] placeholder:text-[#8E8A82] focus:outline-none focus:ring-1 focus:ring-[#DC6D10]"
            />
          </div>
        </div>
      </div>

      {/* 3. Main Workspace: Clean 3-Column Bottle Grid OR Checkout OR Tracker */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6 space-y-6">
        {restoredDraftBanner && activeView === 'order' && !confirmedResult && (
          <div className="max-w-4xl mx-auto px-4 py-3 rounded-2xl bg-[#FFF7ED] dark:bg-[#231910] text-[#9A4909] dark:text-[#F6B042] text-xs font-medium flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              {form.reorderOfOrderId && <RotateCcw className="w-3.5 h-3.5 shrink-0" />}
              {restoredDraftBanner}
            </span>
            <button
              type="button"
              onClick={() => setRestoredDraftBanner(null)}
              className="text-xs font-semibold underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {formError && activeView === 'order' && !confirmedResult && (
          <div className="max-w-4xl mx-auto px-4 py-3 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {activeView === 'track' ? (
          renderTracker()
        ) : confirmedResult ? (
          renderConfirmedScreen()
        ) : wizardStep === 2 ? (
          renderStep2Delivery()
        ) : wizardStep === 3 ? (
          renderStep3Review()
        ) : (
          <>
            {/* Clean Centered 3-Column Bottle Grid */}
            {visibleBottles.length === 0 ? (
              <div className="py-16 text-center text-sm text-[#6E6A62] dark:text-[#A9A49A]">
                No bottle size matches &ldquo;{searchQuery}&rdquo;.{' '}
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSizeFilter('all');
                  }}
                  className="text-[#DC6D10] font-semibold underline cursor-pointer"
                >
                  Show all sizes
                </button>
              </div>
            ) : (
              <div
                className={`grid gap-6 lg:gap-8 mx-auto ${
                  visibleBottles.length === 1
                    ? 'grid-cols-1 max-w-sm'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl'
                }`}
              >
                {visibleBottles.map((item) => {
                  const isSelected = item.packets > 0;
                  return (
                    <article
                      key={item.key}
                      className={`group rounded-[26px] bg-white dark:bg-[#14161B] p-5 sm:p-6 flex flex-col items-center text-center transition-all duration-200 hover:-translate-y-1 shadow-md shadow-black/[0.04] hover:shadow-xl hover:shadow-black/[0.07] ${
                        isSelected ? 'ring-2 ring-[#DC6D10]' : ''
                      }`}
                    >
                      {/* Clean studio bottle showcase — ascending smaller → bigger on a shared baseline */}
                      <div className="w-full aspect-[3/4] rounded-[18px] bg-[#FAF9F6] overflow-hidden flex items-end justify-center px-4 pt-3 pb-4 mb-5">
                        {!failedImgs[item.key] ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            onError={() => setFailedImgs((p) => ({ ...p, [item.key]: true }))}
                            className={`${item.cardHeightClass} w-auto max-w-full object-contain object-bottom mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04]`}
                          />
                        ) : (
                          <Droplets className="w-10 h-10 text-[#DC6D10] mb-8" />
                        )}
                      </div>

                      {/* Minimal title + pack count (just like reference image) */}
                      <h2 className="text-[17px] font-semibold leading-snug text-[#1F242C] dark:text-[#F5F2EA] font-display max-w-[230px]">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                        ({item.packLabel})
                      </p>

                      {/* Primary action: ORDER button OR clean inline packet stepper */}
                      <div className="mt-5 w-full flex flex-col items-center gap-1.5">
                        {!isSelected ? (
                          <button
                            type="button"
                            onClick={() => updatePacketCount(item.field, 1)}
                            className="min-w-[128px] px-6 py-2.5 rounded-full bg-[#DC6D10] hover:bg-[#B8580B] text-white text-xs font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                          >
                            Order
                          </button>
                        ) : (
                          <>
                            <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-[#F5F4F0] dark:bg-[#1C1F26]">
                              <button
                                type="button"
                                onClick={() => updatePacketCount(item.field, item.packets - 1)}
                                aria-label={`Decrease ${item.shortLabel} packets`}
                                className="w-8 h-8 rounded-full bg-white dark:bg-[#262A34] text-[#0E0F11] dark:text-[#F5F2EA] flex items-center justify-center hover:bg-[#DC6D10] hover:text-white transition-colors cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <input
                                type="number"
                                min={0}
                                max={100000}
                                value={item.packets}
                                onChange={(e) => updatePacketCount(item.field, Number(e.target.value))}
                                aria-label={`${item.shortLabel} packets`}
                                className="w-14 text-center text-sm font-bold text-[#0E0F11] dark:text-[#F5F2EA] bg-transparent focus:outline-none tabular-nums"
                              />
                              <button
                                type="button"
                                onClick={() => updatePacketCount(item.field, item.packets + 1)}
                                aria-label={`Increase ${item.shortLabel} packets`}
                                className="w-8 h-8 rounded-full bg-[#DC6D10] text-white flex items-center justify-center hover:bg-[#B8580B] transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-xs font-medium text-[#DC6D10] tabular-nums">
                              {item.totalBottles.toLocaleString()} bottles
                            </p>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Calm Checkout Strip (only appears once user picks at least 1 packet) */}
            {grandTotalBottles > 0 && (
              <div className="max-w-5xl mx-auto mt-8 px-6 py-4 rounded-2xl bg-[#0E0F11] dark:bg-[#171A21] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl shadow-black/15">
                <div className="tabular-nums">
                  <p className="text-xs text-white/65">Selected order</p>
                  <p className="text-base sm:text-lg font-bold">
                    {grandTotalPackets.toLocaleString()}{' '}
                    {grandTotalPackets === 1 ? 'packet' : 'packets'} ·{' '}
                    <span className="text-[#F6B042]">
                      {grandTotalBottles.toLocaleString()} bottles
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleGoToStep(2)}
                  className="px-7 py-3 rounded-full bg-[#DC6D10] hover:bg-[#F6B042] hover:text-[#0E0F11] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  <span>{user ? 'Continue to Checkout' : 'Sign In & Checkout'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* 4. Clean Bottom Brand Callout Strip (inspired by attached reference footer banner) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-8 pt-6 pb-16">
        <div className="rounded-2xl bg-gradient-to-r from-[#ECEAE4] via-[#E5E2DB] to-[#D8D4CC] dark:from-[#16191F] dark:via-[#1B1E26] dark:to-[#14171D] px-6 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-12 rounded-xl bg-[#0E0F11] flex items-center justify-center p-2 shrink-0">
              <img
                src={LOGO_SRC}
                alt="LAMPAYA logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-display text-[#0E0F11] dark:text-[#F5F2EA]">
                Ready to brand your own bottles?
              </h3>
              <p className="text-xs sm:text-sm text-[#55524B] dark:text-[#A9A49A]">
                Custom labels printed for restaurants, hotels, cafés and events across India.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeView === 'track') {
                setActiveView('order');
                setWizardStep(1);
              } else {
                onNavigate('/explore');
              }
            }}
            className="px-5 py-2.5 rounded-full bg-white dark:bg-[#0E0F11] text-[#0E0F11] dark:text-[#F5F2EA] hover:bg-[#DC6D10] hover:text-white dark:hover:bg-[#DC6D10] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {activeView === 'track' ? 'Browse Bottles' : 'Explore Services'}
          </button>
        </div>
      </section>
    </div>
  );
};
