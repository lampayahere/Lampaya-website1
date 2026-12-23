import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { buildApiUrl } from '../config/api';
import {
  BookingStatus,
  ConsultationFormState,
  ConsultationSubmission,
} from '../types';

function generateBookingId(): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const bytes = new Uint8Array(3);
  window.crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join('');
  return `LAM-${yy}${mm}${dd}-${suffix}`;
}

function sanitizeString(val: string, maxLen: number): string {
  return (val || '').trim().slice(0, maxLen);
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  return new Date().toISOString();
}

export interface ReverseGeocodeResult {
  formattedAddress: string;
  placeName: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: number;
  longitude: number;
}

export async function reverseGeocodeCoordinates(
  lat: number,
  lng: number
): Promise<ReverseGeocodeResult> {
  const res = await fetch(
    buildApiUrl(
      `/api/reverse-geocode?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}`
    )
  );
  if (!res.ok) {
    throw new Error('Address lookup unavailable; coordinates were still captured.');
  }
  return (await res.json()) as ReverseGeocodeResult;
}

export async function submitConsultationBooking(
  form: ConsultationFormState
): Promise<ConsultationSubmission> {
  const bookingId = generateBookingId();

  const payload = {
    bookingId,
    fullName: sanitizeString(form.fullName, 100),
    brandName: sanitizeString(form.brandName, 120),
    email: sanitizeString(form.email, 120),
    phone: sanitizeString(form.phone, 20),
    service: sanitizeString(form.service, 100),
    businessLocation: sanitizeString(form.businessLocation, 250),
    placeName: sanitizeString(form.placeName, 140),
    city: sanitizeString(form.city, 80),
    state: sanitizeString(form.state, 80),
    pinCode: sanitizeString(form.pinCode, 10),
    latitude: form.hasCoordinates && Number.isFinite(form.latitude) ? Number(form.latitude.toFixed(6)) : 0,
    longitude: form.hasCoordinates && Number.isFinite(form.longitude) ? Number(form.longitude.toFixed(6)) : 0,
    hasCoordinates: Boolean(form.hasCoordinates),
    locationSource: form.locationSource === 'geolocation' ? 'geolocation' : 'manual',
    projectDescription: sanitizeString(form.projectDescription, 1500),
    preferredDate: sanitizeString(form.preferredDate, 10),
    preferredTime: sanitizeString(form.preferredTime, 5),
    status: 'pending' as BookingStatus,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'consultations', bookingId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `consultations/${bookingId}`);
  }

  let notificationMessage = 'Consultation request recorded in LAMPAYA database.';
  let emailDispatched = false;
  try {
    const notifyRes = await fetch(buildApiUrl('/api/notifications/booking'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (notifyRes.ok) {
      const data = (await notifyRes.json()) as {
        message?: string;
        emailDispatched?: boolean;
      };
      if (data.message) notificationMessage = data.message;
      emailDispatched = Boolean(data.emailDispatched);
    }
  } catch {
    // Non-fatal
  }

  return {
    ...form,
    id: bookingId,
    bookingId,
    submittedAt: new Date().toISOString(),
    status: 'pending',
    adminNotes: '',
    notificationMessage,
    emailDispatched,
  };
}

export async function fetchConsultationsForAdmin(): Promise<ConsultationSubmission[]> {
  const path = 'consultations';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: d.bookingId,
        bookingId: d.bookingId,
        fullName: d.fullName,
        brandName: d.brandName || '',
        email: d.email,
        phone: d.phone,
        service: d.service,
        businessLocation: d.businessLocation,
        placeName: d.placeName || '',
        city: d.city || '',
        state: d.state || '',
        pinCode: d.pinCode || '',
        latitude: typeof d.latitude === 'number' ? d.latitude : 0,
        longitude: typeof d.longitude === 'number' ? d.longitude : 0,
        hasCoordinates: Boolean(d.hasCoordinates),
        locationSource: d.locationSource === 'geolocation' ? 'geolocation' : 'manual',
        projectDescription: d.projectDescription,
        preferredDate: d.preferredDate,
        preferredTime: d.preferredTime,
        status: (d.status || 'pending') as BookingStatus,
        adminNotes: d.adminNotes || '',
        submittedAt: timestampToIso(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateConsultationStatusAsAdmin(
  bookingId: string,
  status: BookingStatus,
  adminNotes: string
): Promise<void> {
  const path = `consultations/${bookingId}`;
  try {
    await updateDoc(doc(db, 'consultations', bookingId), {
      status,
      adminNotes: sanitizeString(adminNotes, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
