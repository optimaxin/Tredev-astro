// Thin client for backend/app/api/payments.routes.ts. Razorpay is the only
// payment gateway this app uses.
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
export type SlotBookingIntent = { purpose: 'SLOT_BOOKING'; slotId: string };
export type PaymentIntent = StoreOrderIntent | ReportPurchaseIntent | WalletRechargeIntent | ConsultationIntent | ConsultationExtendIntent | SlotBookingIntent;

export interface PaymentStatusResult {
  status: 'CREATED' | 'PAID' | 'FAILED';
  purpose: 'STORE_ORDER' | 'REPORT_PURCHASE' | 'WALLET_RECHARGE' | 'CONSULTATION' | 'CONSULTATION_EXTEND' | 'SLOT_BOOKING';
  amount: number;
}

// Creates the payment intent server-side, then sends the whole browser tab
// to Razorpay's hosted Payment Link page. This never resolves on success:
// the browser navigates away before that can happen. Whatever comes after
// `await paymentService.pay(...)` in a caller only ever runs for a failure
// that happened BEFORE the redirect (e.g. the intent couldn't be created) —
// the actual paid/declined outcome is decided later, when Razorpay redirects
// back to `/?payment_id=...` and AppContext's bootstrap effect calls
// getStatus() to find out what happened.
export async function payWithGateway(intent: PaymentIntent): Promise<void> {
  const result = await request<{ paymentId: string; gateway: 'razorpay'; redirectUrl: string }>('/orders', {
    method: 'POST',
    body: JSON.stringify(intent),
  });

  // Stash where the user actually was — the upcoming redirect is a full
  // browser navigation away and back, which wipes every bit of React state
  // (AppContext's bootstrap effect reads this back on return to land the
  // visitor back on the same page instead of 'home'). `window.history.state`
  // already carries {page, selectedId, concern}, kept in sync by AppContext.
  try {
    const { page, selectedId } = (window.history.state || {}) as { page?: string; selectedId?: number | string | null };
    if (page) localStorage.setItem('pending_payment_return', JSON.stringify({ page, selectedId }));
  } catch {
    // Best-effort — worst case the visitor lands on home after paying.
  }

  window.location.href = result.redirectUrl;
}

export const paymentService = {
  pay: payWithGateway,
  getStatus: (paymentId: string) => request<PaymentStatusResult>(`/orders/${paymentId}/status`),
  getWalletBalance: () => request<{ balance: number }>('/wallet'),
};
