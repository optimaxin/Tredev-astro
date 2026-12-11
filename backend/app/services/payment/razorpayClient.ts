import crypto from 'node:crypto';
import { config } from '../../core/config.ts';

// Thin wrapper over Razorpay's Orders API + signature verification — paired
// with Checkout.js on the frontend (see paymentService.ts), which opens an
// in-page popup instead of redirecting the whole tab to a separate hosted
// page. The Order is created here (server-side, from a trusted amount);
// Checkout.js just needs its id + the public key_id to open the popup.
const BASE_URL = 'https://api.razorpay.com/v1';

function authHeader() {
  if (!config.razorpay.keyId || !config.razorpay.keySecret) {
    throw new Error('Razorpay is not configured (missing RAZORPAY_KEY_ID/RAZORPAY_KEY_SECRET)');
  }
  const basic = Buffer.from(`${config.razorpay.keyId}:${config.razorpay.keySecret}`).toString('base64');
  return { Authorization: `Basic ${basic}`, 'Content-Type': 'application/json' };
}

export interface RazorpayOrder {
  id: string;
  amount: number; // paise
  currency: string;
}

export async function createOrder(referenceId: string, amount: number): Promise<RazorpayOrder> {
  const res = await fetch(`${BASE_URL}/orders`, {
    method: 'POST',
    headers: authHeader(),
    body: JSON.stringify({
      // Razorpay wants the amount in paise (currency subunits) — this
      // codebase's `amount` fields are always integer rupees, hence the
      // *100 here only.
      amount: amount * 100,
      currency: 'INR',
      receipt: referenceId,
    }),
  });
  const body = await res.json() as { error?: { description?: string } } & Partial<RazorpayOrder>;
  if (!res.ok) throw new Error(body?.error?.description || `Razorpay order creation failed (${res.status})`);
  return body as RazorpayOrder;
}

// Checkout.js's success handler hands back {razorpay_order_id,
// razorpay_payment_id, razorpay_signature} — this is what actually proves
// that response came from Razorpay and wasn't forged client-side before
// marking anything paid. Per Razorpay's own spec: signature =
// HMAC_SHA256(key_secret, order_id + "|" + payment_id).
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
  if (!config.razorpay.keySecret) return false;
  const expected = crypto.createHmac('sha256', config.razorpay.keySecret).update(`${orderId}|${paymentId}`).digest('hex');
  const expectedBuf = Buffer.from(expected);
  const actualBuf = Buffer.from(signature);
  return expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);
}

// Fallback for GET /orders/:id/status (payments.routes.ts) — covers the rare
// case where the popup's success handler never fires (tab closed, network
// drop) right as a payment actually went through; a captured/authorized
// payment against this order is the real signal, same trust level as the
// signature check above (both are direct Razorpay API truth, never the
// client's own say-so).
export async function fetchOrderPayments(orderId: string): Promise<{ id: string; status: string }[]> {
  const res = await fetch(`${BASE_URL}/orders/${encodeURIComponent(orderId)}/payments`, { headers: authHeader() });
  const body = await res.json() as { error?: { description?: string } } & { items?: { id: string; status: string }[] };
  if (!res.ok) throw new Error(body?.error?.description || `Could not fetch Razorpay order payments (${res.status})`);
  return body.items || [];
}
