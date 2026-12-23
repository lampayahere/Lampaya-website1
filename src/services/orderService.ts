import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOTTLE_PACKETS,
  db,
  handleFirestoreError,
  normalizeEmailForTracker,
  normalizeMobileForTracker,
  OperationType,
  sha256Hex,
} from '../firebase';
import { buildApiUrl } from '../config/api';
import {
  BottleOrderFormState,
  BottleOrderRecord,
  OrderStatus,
  OrderTrackerRecord,
  PendingBottleOrderDraft,
  ProcessedLogoAsset,
} from '../types';

export interface CreateOrderResult {
  order: BottleOrderRecord;
  notificationMessage: string;
  emailDispatched: boolean;
}

function generateOrderId(): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const bytes = new Uint8Array(3);
  window.crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join('');
  return `LMP-${yy}${mm}${dd}-${suffix}`;
}

function sanitizeString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function timestampToIso(value: unknown): string | undefined {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  return undefined;
}

export async function submitBottleOrder(
  form: BottleOrderFormState,
  logoAsset: ProcessedLogoAsset | null
): Promise<CreateOrderResult> {
  const qty250Packets = Math.max(0, Math.floor(Number(form.qty250Packets) || 0));
  const qty500Packets = Math.max(0, Math.floor(Number(form.qty500Packets) || 0));
  const qty1000Packets = Math.max(0, Math.floor(Number(form.qty1000Packets) || 0));

  const qty250Bottles = qty250Packets * BOTTLE_PACKETS.SIZE_250_ML;
  const qty500Bottles = qty500Packets * BOTTLE_PACKETS.SIZE_500_ML;
  const qty1000Bottles = qty1000Packets * BOTTLE_PACKETS.SIZE_1000_ML;
  const totalBottles = qty250Bottles + qty500Bottles + qty1000Bottles;

  if (totalBottles <= 0) {
    throw new Error('Please enter at least 1 packet for one or more bottle sizes.');
  }

  const activeUid = auth.currentUser?.uid || form.customerUid;
  if (!activeUid) {
    throw new Error('Please log in to your customer account before placing an order.');
  }

  const orderId = generateOrderId();
  const businessName = sanitizeString(form.businessName, 120);
  const contactPerson = sanitizeString(form.contactPerson, 80);
  const mobileNumber = sanitizeString(form.mobileNumber, 20);
  const email = sanitizeString(form.email, 120);
  const deliveryAddress = sanitizeString(form.deliveryAddress, 300);
  const city = sanitizeString(form.city, 80);
  const state = sanitizeString(form.state, 80);
  const pinCode = sanitizeString(form.pinCode, 6);
  const gstNumber = sanitizeString(form.gstNumber || '', 20);
  const customisationInstructions = sanitizeString(form.customisationInstructions || '', 1000);
  const reorderOfOrderId = sanitizeString(form.reorderOfOrderId || '', 32);
  const hasLogo = Boolean(logoAsset);
  const logoFileName = logoAsset ? sanitizeString(logoAsset.fileName, 160) : '';

  const normalizedMobile = normalizeMobileForTracker(mobileNumber);
  const normalizedEmail = normalizeEmailForTracker(email);

  const [mobileTrackerHash, emailTrackerHash] = await Promise.all([
    sha256Hex(`${orderId}:mobile:${normalizedMobile}`),
    sha256Hex(`${orderId}:email:${normalizedEmail}`),
  ]);

  const cityState = `${city}, ${state}`.slice(0, 165);
  const batch = writeBatch(db);

  const orderRef = doc(db, 'bottleOrders', orderId);
  const mobileTrackerRef = doc(db, 'orderTrackers', mobileTrackerHash);
  const emailTrackerRef = doc(db, 'orderTrackers', emailTrackerHash);

  const initialStatus: OrderStatus = 'Order Received';
  const orderPayload: Record<string, unknown> = {
    orderId,
    customerUid: activeUid,
    businessName,
    contactPerson,
    mobileNumber,
    email,
    deliveryAddress,
    city,
    state,
    pinCode,
    gstNumber,
    customisationInstructions,
    qty250Packets,
    qty250Bottles,
    qty500Packets,
    qty500Bottles,
    qty1000Packets,
    qty1000Bottles,
    totalBottles,
    hasLogo,
    logoFileName,
    status: initialStatus,
    statusNote: '',
    mobileTrackerHash,
    emailTrackerHash,
    notificationStatus: 'Recorded in database',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (reorderOfOrderId) {
    orderPayload.reorderOfOrderId = reorderOfOrderId;
  }

  const makeTrackerPayload = (trackerHash: string) => ({
    trackerHash,
    orderId,
    businessName,
    cityState,
    qty250Packets,
    qty500Packets,
    qty1000Packets,
    totalBottles,
    hasLogo,
    status: initialStatus,
    statusNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(orderRef, orderPayload);
  batch.set(mobileTrackerRef, makeTrackerPayload(mobileTrackerHash));
  batch.set(emailTrackerRef, makeTrackerPayload(emailTrackerHash));

  if (logoAsset) {
    const logoRef = doc(db, 'orderLogos', orderId);
    batch.set(logoRef, {
      orderId,
      fileName: logoFileName,
      mimeType: logoAsset.mimeType,
      dataUrl: logoAsset.dataUrl,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `bottleOrders/${orderId}`);
  }

  let notificationMessage = 'Order saved in LAMPAYA order database for immediate team processing.';
  let emailDispatched = false;

  try {
    const notifyRes = await fetch(buildApiUrl('/api/notifications/order'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId,
        businessName,
        contactPerson,
        mobileNumber,
        email,
        deliveryAddress,
        city,
        state,
        pinCode,
        gstNumber,
        customisationInstructions,
        qty250Packets,
        qty250Bottles,
        qty500Packets,
        qty500Bottles,
        qty1000Packets,
        qty1000Bottles,
        totalBottles,
        hasLogo,
      }),
    });

    if (notifyRes.ok) {
      const data = (await notifyRes.json()) as {
        emailDispatched?: boolean;
        message?: string;
      };
      emailDispatched = Boolean(data.emailDispatched);
      if (data.message) {
        notificationMessage = data.message;
      }
    }
  } catch {
    // Non-fatal: DB write already succeeded
  }

  const order: BottleOrderRecord = {
    orderId,
    customerUid: activeUid,
    ...(reorderOfOrderId ? { reorderOfOrderId } : {}),
    businessName,
    contactPerson,
    mobileNumber,
    email,
    deliveryAddress,
    city,
    state,
    pinCode,
    gstNumber,
    customisationInstructions,
    qty250Packets,
    qty250Bottles,
    qty500Packets,
    qty500Bottles,
    qty1000Packets,
    qty1000Bottles,
    totalBottles,
    hasLogo,
    logoFileName,
    status: initialStatus,
    statusNote: '',
    mobileTrackerHash,
    emailTrackerHash,
    notificationStatus: emailDispatched ? 'Emails dispatched' : 'Saved in database',
    createdAtIso: new Date().toISOString(),
    updatedAtIso: new Date().toISOString(),
  };

  return {
    order,
    notificationMessage,
    emailDispatched,
  };
}

export async function trackBottleOrder(
  rawOrderId: string,
  rawVerification: string
): Promise<OrderTrackerRecord | null> {
  const orderId = rawOrderId.trim().toUpperCase();
  const verification = rawVerification.trim();
  if (!orderId || !verification) {
    throw new Error('Please enter both your Order ID and registered Mobile Number or Email.');
  }

  const isEmail = verification.includes('@');
  const hashInput = isEmail
    ? `${orderId}:email:${normalizeEmailForTracker(verification)}`
    : `${orderId}:mobile:${normalizeMobileForTracker(verification)}`;
  const trackerHash = await sha256Hex(hashInput);

  try {
    const snap = await getDoc(doc(db, 'orderTrackers', trackerHash));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();
    return {
      trackerHash: data.trackerHash,
      orderId: data.orderId,
      businessName: data.businessName,
      cityState: data.cityState,
      qty250Packets: data.qty250Packets,
      qty500Packets: data.qty500Packets,
      qty1000Packets: data.qty1000Packets,
      totalBottles: data.totalBottles,
      hasLogo: Boolean(data.hasLogo),
      status: data.status as OrderStatus,
      statusNote: data.statusNote || '',
      createdAtIso: timestampToIso(data.createdAt),
      updatedAtIso: timestampToIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `orderTrackers/${trackerHash}`);
  }
}

function mapDocToBottleOrder(d: Record<string, unknown>): BottleOrderRecord {
  return {
    orderId: String(d.orderId || ''),
    customerUid: typeof d.customerUid === 'string' ? d.customerUid : undefined,
    reorderOfOrderId: typeof d.reorderOfOrderId === 'string' ? d.reorderOfOrderId : undefined,
    businessName: String(d.businessName || ''),
    contactPerson: String(d.contactPerson || ''),
    mobileNumber: String(d.mobileNumber || ''),
    email: String(d.email || ''),
    deliveryAddress: String(d.deliveryAddress || ''),
    city: String(d.city || ''),
    state: String(d.state || ''),
    pinCode: String(d.pinCode || ''),
    gstNumber: String(d.gstNumber || ''),
    customisationInstructions: String(d.customisationInstructions || ''),
    qty250Packets: Number(d.qty250Packets || 0),
    qty250Bottles: Number(d.qty250Bottles || 0),
    qty500Packets: Number(d.qty500Packets || 0),
    qty500Bottles: Number(d.qty500Bottles || 0),
    qty1000Packets: Number(d.qty1000Packets || 0),
    qty1000Bottles: Number(d.qty1000Bottles || 0),
    totalBottles: Number(d.totalBottles || 0),
    hasLogo: Boolean(d.hasLogo),
    logoFileName: String(d.logoFileName || ''),
    status: d.status as OrderStatus,
    statusNote: String(d.statusNote || ''),
    mobileTrackerHash: String(d.mobileTrackerHash || ''),
    emailTrackerHash: String(d.emailTrackerHash || ''),
    notificationStatus: String(d.notificationStatus || ''),
    createdAtIso: timestampToIso(d.createdAt),
    updatedAtIso: timestampToIso(d.updatedAt),
  };
}

export async function fetchCustomerOrders(uid: string): Promise<BottleOrderRecord[]> {
  const path = 'bottleOrders';
  try {
    const q = query(
      collection(db, path),
      where('customerUid', '==', uid),
      limit(100)
    );
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((docSnap) =>
      mapDocToBottleOrder(docSnap.data() as Record<string, unknown>)
    );
    return items.sort((a, b) => {
      const aTime = a.createdAtIso ? new Date(a.createdAtIso).getTime() : 0;
      const bTime = b.createdAtIso ? new Date(b.createdAtIso).getTime() : 0;
      return bTime - aTime;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOrdersForAdmin(): Promise<BottleOrderRecord[]> {
  const path = 'bottleOrders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(250));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) =>
      mapDocToBottleOrder(docSnap.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOrderLogoForAdmin(
  orderId: string
): Promise<{ dataUrl: string; fileName: string; mimeType: string } | null> {
  const path = `orderLogos/${orderId}`;
  try {
    const snap = await getDoc(doc(db, 'orderLogos', orderId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      dataUrl: d.dataUrl,
      fileName: d.fileName,
      mimeType: d.mimeType,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateOrderStatusAsAdmin(
  order: BottleOrderRecord,
  nextStatus: OrderStatus,
  statusNote: string
): Promise<void> {
  const cleanNote = sanitizeString(statusNote, 300);
  const batch = writeBatch(db);
  const nowTs = serverTimestamp();

  batch.update(doc(db, 'bottleOrders', order.orderId), {
    status: nextStatus,
    statusNote: cleanNote,
    updatedAt: nowTs,
  });

  batch.update(doc(db, 'orderTrackers', order.mobileTrackerHash), {
    status: nextStatus,
    statusNote: cleanNote,
    updatedAt: nowTs,
  });

  batch.update(doc(db, 'orderTrackers', order.emailTrackerHash), {
    status: nextStatus,
    statusNote: cleanNote,
    updatedAt: nowTs,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bottleOrders/${order.orderId}`);
  }

  try {
    const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (idToken) {
      headers.Authorization = `Bearer ${idToken}`;
    }
    await fetch(buildApiUrl('/api/notifications/order-status'), {
      method: 'POST',
      headers,
      body: JSON.stringify({
        orderId: order.orderId,
        businessName: order.businessName,
        contactPerson: order.contactPerson,
        email: order.email,
        status: nextStatus,
        statusNote: cleanNote,
        totalBottles: order.totalBottles,
      }),
    });
  } catch {
    // Non-fatal if SMTP module is inactive or offline
  }
}

const PENDING_DRAFT_STORAGE_KEY = 'lampaya_pending_bottle_order_draft_v1';

export function savePendingOrderDraft(draft: PendingBottleOrderDraft): void {
  try {
    sessionStorage.setItem(PENDING_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    try {
      const { logoAsset: _omit, ...withoutLogo } = draft;
      sessionStorage.setItem(PENDING_DRAFT_STORAGE_KEY, JSON.stringify(withoutLogo));
    } catch {
      // Ignore storage quota errors safely
    }
  }
}

export function loadPendingOrderDraft(): PendingBottleOrderDraft | null {
  try {
    const raw = sessionStorage.getItem(PENDING_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PendingBottleOrderDraft;
  } catch {
    return null;
  }
}

export function clearPendingOrderDraft(): void {
  try {
    sessionStorage.removeItem(PENDING_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
