// Thin client for backend/app/api/payments.routes.ts, plus the Razorpay
// Checkout.js loader — the only payment gateway this app uses, and the only
// payment UI: an in-page popup, never a redirect to a separate page.
import { API_URL } from './apiUrl';

export class PaymentApiError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('auth_access_token');
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/payments${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
    });
  } catch {
    throw new PaymentApiError('NETWORK_ERROR', 'Could not reach the server. Please check your connection.');
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new PaymentApiError(body?.error?.code || 'UNKNOWN', body?.error?.message || 'Something went wrong.');
  }
  return body.data as T;
}

export type StoreOrderIntent = { purpose: 'STORE_ORDER'; items: { productId: number; name: string; price: number; quantity: number }[]; shipping: { name: string; address: string; city: string; zip: string } };
export type ReportPurchaseIntent = { purpose: 'REPORT_PURCHASE'; reportId: number; bundle: 'report-only' | 'report-qa' | 'report-consult' };
export type WalletRechargeIntent = { purpose: 'WALLET_RECHARGE'; amount: number };
export type ConsultationIntent = { purpose: 'CONSULTATION'; astrologerId: number; category: string; type: 'chat' | 'voice' | 'video'; durationMinutes: number };
export type ConsultationExtendIntent = { purpose: 'CONSULTATION_EXTEND'; consultationId: string; extraMinutes: number };
export interface SlotBookingDetails {
  fullName: string; gender: 'Male' | 'Female'; placeOfBirth: string; whatsappNumber: string;
  dob: string; timeOfBirth?: string; timeUnknown?: boolean; email?: string;
}
export type SlotBookingIntent = { purpose: 'SLOT_BOOKING'; slotId: string; bookingDetails?: SlotBookingDetails };
export type MeetingBookingIntent = {
  purpose: 'MEETING_BOOKING'; astrologerId: number; startAt: number; durationMinutes: 30 | 60 | 480;
  type: 'chat' | 'voice' | 'video' | 'in_person'; bookingDetails?: SlotBookingDetails;
};
export type PaymentIntent = MeetingBookingIntent | StoreOrderIntent | ReportPurchaseIntent | WalletRechargeIntent | ConsultationIntent | ConsultationExtendIntent | SlotBookingIntent;

export interface PaymentStatusResult {
  status: 'CREATED' | 'PAID' | 'FAILED';
  purpose: 'STORE_ORDER' | 'REPORT_PURCHASE' | 'WALLET_RECHARGE' | 'CONSULTATION' | 'CONSULTATION_EXTEND' | 'SLOT_BOOKING' | 'MEETING_BOOKING';
  amount: number;
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (event: 'payment.failed', handler: (resp: { error?: { description?: string } }) => void) => void;
}
interface RazorpayCheckoutCtor {
  new (options: Record<string, unknown>): RazorpayCheckoutInstance;
}

let checkoutSdk: Promise<RazorpayCheckoutCtor> | null = null;

function loadCheckoutSdk(): Promise<RazorpayCheckoutCtor> {
  if (!checkoutSdk) {
    checkoutSdk = new Promise((resolve, reject) => {
      const existing = (window as unknown as { Razorpay?: RazorpayCheckoutCtor }).Razorpay;
      if (existing) return resolve(existing);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve((window as unknown as { Razorpay: RazorpayCheckoutCtor }).Razorpay);
      script.onerror = () => reject(new PaymentApiError('SDK_LOAD_FAILED', 'Could not load the payment SDK. Please check your connection.'));
      document.head.appendChild(script);
    });
  }
  return checkoutSdk;
}

// Thrown when the visitor closes the popup without completing payment —
// distinct from every other failure so a caller can tell "changed their
// mind" apart from "something actually went wrong" and skip showing an
// error for the former.
export const USER_CANCELLED = 'USER_CANCELLED';

// Creates the payment intent server-side, then opens Razorpay's Checkout.js
// as an in-page popup — the visitor never leaves this page. Resolves once
// the popup's success callback fires AND the backend has verified Razorpay's
// signature (POST /orders/:id/confirm) and fulfilled the payment; rejects on
// any failure, or with PaymentApiError(USER_CANCELLED) if the popup is
// closed without paying.
export async function payWithGateway(intent: PaymentIntent): Promise<PaymentStatusResult> {
  const order = await request<{
    paymentId: string;
    gateway: 'razorpay';
    razorpayKeyId: string;
    razorpayOrderId: string;
    amountPaise: number;
    currency: string;
    prefill: { name: string; email: string; contact: string };
  }>('/orders', { method: 'POST', body: JSON.stringify(intent) });

  const Razorpay = await loadCheckoutSdk();

  return new Promise<PaymentStatusResult>((resolve, reject) => {
    const rzp = new Razorpay({
      key: order.razorpayKeyId,
      order_id: order.razorpayOrderId,
      amount: order.amountPaise,
      currency: order.currency,
      name: 'TredevaAstro',
      prefill: order.prefill,
      theme: { color: '#b58a3b' },
      modal: {
        ondismiss: () => reject(new PaymentApiError(USER_CANCELLED, 'Payment cancelled.')),
      },
      handler: (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        request<PaymentStatusResult>(`/orders/${order.paymentId}/confirm`, {
          method: 'POST',
          body: JSON.stringify({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          }),
        }).then(resolve).catch(reject);
      },
    });
    rzp.on('payment.failed', resp => {
      reject(new PaymentApiError('PAYMENT_FAILED', resp.error?.description || 'Payment failed. Please try again.'));
    });
    rzp.open();
  });
}

export const paymentService = {
  pay: payWithGateway,
  getStatus: (paymentId: string) => request<PaymentStatusResult>(`/orders/${paymentId}/status`),
  getWalletBalance: () => request<{ balance: number }>('/wallet'),
};
