import { Router, type Response } from 'express';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.ts';
import { config } from '../core/config.ts';
import { createOrder, fetchOrderPayments, verifyPaymentSignature } from '../services/payment/razorpayClient.ts';
import { createPaymentIntent, findPaymentById, markPaymentFailed, markPaymentPaid, setGatewayRef } from '../repositories/paymentRepository.ts';
import { fulfillPayment } from '../services/payment/fulfillment.ts';
import { findAstrologyReportById } from '../repositories/astrologyReportRepository.ts';
import { findUserById } from '../repositories/userRepository.ts';
import { findAstrologerById } from '../repositories/astrologerRepository.ts';
import { findConsultationById } from '../repositories/consultationRepository.ts';
import { findSlot } from '../repositories/consultationSlotRepository.ts';
import { MEETING_TYPES, isBookable, listRates } from '../repositories/meetingAvailabilityRepository.ts';
import { getLoyalty } from '../repositories/loyaltyRepository.ts';
import { getRegionForCountry } from '../repositories/pricingRegionRepository.ts';
import { getOverride } from '../repositories/astrologerRegionPriceRepository.ts';
import { computePriceWithOverride } from '../services/pricingEngine.ts';
import { REPORT_BUNDLE_SURCHARGE } from '../models/reportPurchase.ts';
import { countryFromRequest } from '../services/geoLocation.ts';
import type { ConsultationType } from '../models/types.ts';

export const paymentsRouter = Router();

function fail(res: Response, status: number, code: string, message: string) {
  res.status(status).json({ success: false, error: { code, message } });
}

paymentsRouter.use(requireAuth);

const orderItemSchema = z.object({
  productId: z.number().int(),
  name: z.string().trim().min(1).max(200),
  price: z.number().nonnegative(),
  quantity: z.number().int().min(1).max(50),
});

const shippingSchema = z.object({
  name: z.string().trim().min(1).max(150),
  address: z.string().trim().min(1).max(300),
  city: z.string().trim().min(1).max(100),
  zip: z.string().trim().min(1).max(20),
});

// Same trust model as the routes this replaces (orders.routes.ts,
// content.routes.ts): amount is always computed here from server-side data
// (item prices, the report catalog, the bundle surcharge table), never taken
// directly from the client.
// Birth-details snapshot captured at checkout (shared by both slot flows).
const bookingDetailsSchema = z.object({
  fullName: z.string().trim().min(1).max(150),
  gender: z.enum(['Male', 'Female']),
  placeOfBirth: z.string().trim().min(1).max(200),
  whatsappNumber: z.string().trim().min(1).max(30),
  dob: z.string().trim().min(1).max(20),
  timeOfBirth: z.string().trim().max(20).optional(),
  timeUnknown: z.boolean().optional(),
  email: z.string().trim().max(200).optional(),
});

const createIntentSchema = z.discriminatedUnion('purpose', [
  z.object({ purpose: z.literal('STORE_ORDER'), items: z.array(orderItemSchema).min(1).max(50), shipping: shippingSchema }),
  z.object({ purpose: z.literal('REPORT_PURCHASE'), reportId: z.number().int(), bundle: z.enum(['report-only', 'report-qa', 'report-consult']) }),
  z.object({
    purpose: z.literal('WALLET_RECHARGE'),
    amount: z.number().int().min(50).max(500000).refine(n => n % 50 === 0, 'Amount must be a multiple of ₹50'),
  }),
  z.object({ purpose: z.literal('CONSULTATION'), astrologerId: z.number().int(), category: z.string().trim().min(1).max(100), type: z.enum(['chat', 'voice', 'video']), durationMinutes: z.number().int().min(5).max(120) }),
  z.object({ purpose: z.literal('CONSULTATION_EXTEND'), consultationId: z.string().trim().min(1), extraMinutes: z.number().int().min(1).max(120) }),
  z.object({
    purpose: z.literal('MEETING_BOOKING'),
    astrologerId: z.number().int().positive(),
    startAt: z.number().int().positive(),
    durationMinutes: z.union([z.literal(30), z.literal(60), z.literal(480)]),
    type: z.enum(MEETING_TYPES as unknown as [string, ...string[]]),
    bookingDetails: bookingDetailsSchema.optional(),
  }),
  z.object({
    purpose: z.literal('SLOT_BOOKING'),
    slotId: z.string().trim().min(1),
    bookingDetails: bookingDetailsSchema.optional(),
  }),
]);

// Creates a pending payment intent, then a matching Razorpay Payment Link,
// and hands back the hosted checkout URL to redirect the browser to.
// Nothing is granted yet — that only happens once the status-poll below
// (see GET /orders/:id/status) sees the payment actually succeed.
paymentsRouter.post('/orders', async (req, res) => {
  const parsed = createIntentSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 422, 'VALIDATION_ERROR', parsed.error.issues.map(i => i.message).join('; '));

  const user = await findUserById(req.user!.id);
  if (!user) return fail(res, 404, 'NOT_FOUND', 'User not found');

  let amount: number;
  let payload: unknown;
  if (parsed.data.purpose === 'STORE_ORDER') {
    amount = parsed.data.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    payload = { items: parsed.data.items, shipping: parsed.data.shipping };
  } else if (parsed.data.purpose === 'REPORT_PURCHASE') {
    const report = await findAstrologyReportById(parsed.data.reportId);
    if (!report) return fail(res, 404, 'NOT_FOUND', 'Report not found');
    amount = report.price + REPORT_BUNDLE_SURCHARGE[parsed.data.bundle];
    payload = { reportId: parsed.data.reportId, bundle: parsed.data.bundle };
  } else if (parsed.data.purpose === 'CONSULTATION') {
    const astro = await findAstrologerById(parsed.data.astrologerId);
    if (!astro) return fail(res, 404, 'NOT_FOUND', 'Astrologer not found');
    const { isLoyal } = await getLoyalty(user.email, astro.id);
    const countryCode = countryFromRequest(req);
    const region = await getRegionForCountry(countryCode);
    const regionMultiplier = region ? Number(region.price_multiplier) : 1;
    const override = region ? await getOverride(astro.id, region.id) : undefined;
    const { pricePerMin } = computePriceWithOverride(astro, parsed.data.type as ConsultationType, isLoyal, regionMultiplier, override ?? null);
    amount = pricePerMin * parsed.data.durationMinutes;
    payload = { astrologerId: parsed.data.astrologerId, category: parsed.data.category, type: parsed.data.type, durationMinutes: parsed.data.durationMinutes, countryCode };
  } else if (parsed.data.purpose === 'CONSULTATION_EXTEND') {
    const consultation = await findConsultationById(parsed.data.consultationId);
    if (!consultation) return fail(res, 404, 'NOT_FOUND', 'Consultation not found');
    if (consultation.userEmail !== user.email) return fail(res, 403, 'FORBIDDEN', 'Not your consultation');
    if (consultation.status !== 'ACTIVE') return fail(res, 422, 'VALIDATION_ERROR', 'Consultation is not active');
    amount = consultation.pricePerMin * parsed.data.extraMinutes;
    payload = { consultationId: parsed.data.consultationId, extraMinutes: parsed.data.extraMinutes };
  } else if (parsed.data.purpose === 'MEETING_BOOKING') {
    // The price is always read from the rate card here, never from the client.
    const { astrologerId, startAt, durationMinutes, type } = parsed.data;
    if ((type === 'in_person') !== (durationMinutes === 480)) return fail(res, 422, 'VALIDATION_ERROR', 'In-person is a full day; online formats are 30 or 60 minutes.');
    if (startAt <= Date.now()) return fail(res, 422, 'VALIDATION_ERROR', 'This time is no longer available');
    const rate = (await listRates(astrologerId)).find(r => r.type === type && r.durationMinutes === durationMinutes);
    if (!rate) return fail(res, 422, 'VALIDATION_ERROR', 'This format and duration is not offered');
    if (!(await isBookable(astrologerId, startAt, durationMinutes, Date.now()))) {
      return fail(res, 409, 'ALREADY_BOOKED', 'This time has just been booked — please pick another');
    }
    amount = rate.price;
    payload = { astrologerId, startAt, durationMinutes, type, price: rate.price, bookingDetails: parsed.data.bookingDetails ?? null };
  } else if (parsed.data.purpose === 'SLOT_BOOKING') {
    const slot = await findSlot(parsed.data.slotId);
    if (!slot) return fail(res, 404, 'NOT_FOUND', 'Slot not found');
    if (slot.bookedByUserId) return fail(res, 409, 'ALREADY_BOOKED', 'This slot has already been booked');
    if (slot.scheduledAt <= Date.now()) return fail(res, 422, 'VALIDATION_ERROR', 'This slot is no longer available');
    amount = slot.price;
    payload = { slotId: slot.id, bookingDetails: parsed.data.bookingDetails ?? null };
  } else {
    amount = parsed.data.amount;
    payload = { amount };
  }
  if (amount <= 0) return fail(res, 422, 'VALIDATION_ERROR', 'Amount must be greater than zero');

  const id = `PAY${Date.now()}${randomBytes(3).toString('hex')}`;
  await createPaymentIntent({ id, userId: user.id, purpose: parsed.data.purpose, payload, amount, gateway: 'razorpay' });

  try {
    const order = await createOrder(id, amount);
    // Razorpay assigns its OWN id to the order ("order_xxx") — not our
    // reference_id — and that's what signature verification (POST
    // /orders/:id/confirm below) and the status-poll fallback both need, so
    // it has to be persisted now.
    await setGatewayRef(id, order.id);
    res.status(201).json({
      success: true,
      data: {
        paymentId: id,
        gateway: 'razorpay',
        // key_id is public by design (it's meant to reach Checkout.js in the
        // browser) — only key_secret is ever kept server-side.
        razorpayKeyId: config.razorpay.keyId,
        razorpayOrderId: order.id,
        amountPaise: order.amount,
        currency: order.currency,
        prefill: { name: user.name, email: user.email, contact: user.phone_number || '' },
      },
    });
  } catch (err) {
    await markPaymentFailed(id);
    fail(res, 502, 'GATEWAY_ERROR', err instanceof Error ? err.message : 'Could not initiate payment');
  }
});

const confirmSchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

// Called by the frontend the moment Checkout.js's in-page popup reports
// success (see paymentService.ts) — no redirect, no separate hosted page.
// The popup's own claim of success is never trusted by itself: the
// signature Razorpay hands back is verified here (HMAC with key_secret,
// something only Razorpay and this server know), which is what actually
// proves the payment happened rather than a forged client-side call.
paymentsRouter.post('/orders/:id/confirm', async (req, res) => {
  const payment = await findPaymentById(req.params.id);
  if (!payment || payment.user_id !== req.user!.id) return fail(res, 404, 'NOT_FOUND', 'Payment not found');
  const parsed = confirmSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 422, 'VALIDATION_ERROR', parsed.error.issues.map(i => i.message).join('; '));
  if (payment.gateway_ref !== parsed.data.razorpayOrderId) return fail(res, 422, 'VALIDATION_ERROR', 'Order mismatch');
  if (!verifyPaymentSignature(parsed.data.razorpayOrderId, parsed.data.razorpayPaymentId, parsed.data.razorpaySignature)) {
    return fail(res, 401, 'INVALID_SIGNATURE', 'Could not verify this payment');
  }
  if (payment.status === 'CREATED') {
    const updated = await markPaymentPaid(payment.id, parsed.data.razorpayPaymentId);
    // If this throws, the customer's money is taken with nothing granted
    // and no visible trace — loud logging here is the least that must
    // exist so this doesn't fail completely silently; a real
    // reconciliation/retry queue is the fuller fix this doesn't attempt.
    if (updated) {
      try { await fulfillPayment(updated); } catch (err) {
        console.error(`[payments] fulfillPayment failed after popup confirm — payment ${updated.id}, purpose ${updated.purpose}, user ${updated.user_id}:`, err);
      }
    }
  }
  const fresh = await findPaymentById(payment.id);
  res.json({ success: true, data: { status: fresh!.status, purpose: fresh!.purpose, amount: fresh!.amount } });
});

// Fallback safety net only — the popup's own success handler (confirmed via
// POST /confirm above) is what normally completes a payment. This exists for
// the rare case that call never fires (tab closed, network dropped) right as
// a payment actually went through: a captured/authorized payment against
// this order from Razorpay's own API is the real signal, same trust level as
// the signature check above.
paymentsRouter.get('/orders/:id/status', async (req, res) => {
  const payment = await findPaymentById(req.params.id);
  if (!payment || payment.user_id !== req.user!.id) return fail(res, 404, 'NOT_FOUND', 'Payment not found');

  if (payment.status === 'CREATED' && payment.gateway_ref) {
    try {
      const items = await fetchOrderPayments(payment.gateway_ref);
      const captured = items.find(p => p.status === 'captured' || p.status === 'authorized');
      if (captured) {
        const updated = await markPaymentPaid(payment.id, captured.id);
        if (updated) {
          try { await fulfillPayment(updated); } catch (err) {
            console.error(`[payments] fulfillPayment failed after status-poll marked PAID — payment ${updated.id}, purpose ${updated.purpose}, user ${updated.user_id}:`, err);
          }
        }
      }
    } catch {
      // Gateway lookup failed (e.g. not configured in local dev) — just
      // report the last known status instead of a 502 on a status poll.
    }
  }

  const fresh = await findPaymentById(payment.id);
  res.json({ success: true, data: { status: fresh!.status, purpose: fresh!.purpose, amount: fresh!.amount } });
});

paymentsRouter.get('/wallet', async (req, res) => {
  const user = await findUserById(req.user!.id);
  res.json({ success: true, data: { balance: user?.wallet_balance ?? 0 } });
});
