import type { PaymentRow } from '../../repositories/paymentRepository.ts';
import { createOrder } from '../../repositories/orderRepository.ts';
import { createReportPurchase } from '../../repositories/reportPurchaseRepository.ts';
import { findAstrologyReportById } from '../../repositories/astrologyReportRepository.ts';
import { findAstrologerById } from '../../repositories/astrologerRepository.ts';
import { creditWallet, findUserById } from '../../repositories/userRepository.ts';
import { extendConsultation, requestConsultation, onWalletTopUp } from '../realtimeStore.ts';
import { claimSlot } from '../../repositories/consultationSlotRepository.ts';
import { bookMeeting } from '../../repositories/meetingAvailabilityRepository.ts';
import type { MeetingDuration, MeetingType } from '../../repositories/meetingAvailabilityRepository.ts';
import { randomUUID } from 'node:crypto';
import { sendInvoiceEmail } from '../notificationService.ts';
import type { OrderItem } from '../../models/order.ts';
import type { ReportBundle } from '../../models/reportPurchase.ts';
import type { ConsultationType } from '../../models/types.ts';

interface StoreOrderPayload {
  items: OrderItem[];
  shipping: { name: string; address: string; city: string; zip: string };
}

interface ReportPurchasePayload {
  reportId: number;
  bundle: ReportBundle;
}

interface ConsultationPayload {
  astrologerId: number;
  category: string;
  type: ConsultationType;
  durationMinutes: number;
  countryCode: string | null;
}

interface ConsultationExtendPayload {
  consultationId: string;
  extraMinutes: number;
}

interface SlotBookingPayload {
  slotId: string;
  bookingDetails?: Record<string, unknown> | null;
}

interface MeetingBookingPayload {
  astrologerId: number;
  startAt: number;
  durationMinutes: MeetingDuration;
  type: MeetingType;
  price: number;
  bookingDetails?: Record<string, unknown> | null;
}

const MEETING_TYPE_LABEL: Record<string, string> = { chat: 'chat', voice: 'voice call', video: 'video call', in_person: 'in-person meeting' };

// Called once a payment has actually flipped CREATED -> PAID (see
// markPaymentPaid's idempotency guard) — turns the stored intent payload
// into the real side effect. Never trusts a second client request; the
// payload was fixed server-side when the intent was created in payments.routes.ts.
export async function fulfillPayment(payment: PaymentRow): Promise<void> {
  switch (payment.purpose) {
    case 'STORE_ORDER': {
      const p = payment.payload as StoreOrderPayload;
      await createOrder({
        userId: payment.user_id,
        items: p.items,
        amount: payment.amount,
        shippingName: p.shipping.name,
        shippingAddress: p.shipping.address,
        shippingCity: p.shipping.city,
        shippingZip: p.shipping.zip,
      });
      const orderUser = await findUserById(payment.user_id);
      if (orderUser) {
        await sendInvoiceEmail({
          user: { email: orderUser.email, name: orderUser.name },
          title: 'Store Order',
          invoiceId: payment.id,
          lines: p.items.map(i => ({ label: `${i.name} x${i.quantity}`, amount: i.price * i.quantity })),
          total: payment.amount,
          walletBalance: orderUser.wallet_balance,
        });
      }
      return;
    }
    case 'REPORT_PURCHASE': {
      const p = payment.payload as ReportPurchasePayload;
      await createReportPurchase(payment.user_id, p.reportId, p.bundle, payment.amount);
      const [reportUser, report] = await Promise.all([findUserById(payment.user_id), findAstrologyReportById(p.reportId)]);
      if (reportUser) {
        await sendInvoiceEmail({
          user: { email: reportUser.email, name: reportUser.name },
          title: `Report Purchase — ${report?.title ?? 'Astrology Report'}`,
          invoiceId: payment.id,
          lines: [{ label: `${report?.title ?? 'Astrology Report'} (${p.bundle})`, amount: payment.amount }],
          total: payment.amount,
          walletBalance: reportUser.wallet_balance,
        });
      }
      return;
    }
    case 'WALLET_RECHARGE': {
      const newBalance = await creditWallet(payment.user_id, payment.amount);
      // Recharging mid-call is now how a consultation gets "extended" (the
      // old CONSULTATION_EXTEND pay-per-block flow is retired) — see
      // onWalletTopUp's own comment.
      const user = await findUserById(payment.user_id);
      if (user) {
        await onWalletTopUp(user.email);
        await sendInvoiceEmail({
          user: { email: user.email, name: user.name },
          title: 'Wallet Recharge',
          invoiceId: payment.id,
          lines: [{ label: 'Wallet Top-up', amount: payment.amount }],
          total: payment.amount,
          walletBalance: newBalance,
          previousWalletBalance: newBalance - payment.amount,
        });
      }
      return;
    }
    case 'CONSULTATION': {
      const p = payment.payload as ConsultationPayload;
      const user = await findUserById(payment.user_id);
      if (!user) return;
      // Reusing the payment id as the requestId piggybacks on
      // requestConsultation's own idempotency guard (processedRequests) —
      // a retried webhook/status-poll can never double-book this payment.
      const result = await requestConsultation({
        requestId: payment.id,
        astrologerId: p.astrologerId,
        userEmail: user.email,
        userName: user.name,
        category: p.category,
        type: p.type,
        durationMinutes: p.durationMinutes,
        countryCode: p.countryCode,
      });
      // Astrologer went offline/unreachable in the gap between payment and
      // fulfillment — nothing was booked, so refund to wallet rather than
      // silently keeping the user's money for a consultation that never happened.
      if (result.outcome === 'UNAVAILABLE') {
        await creditWallet(payment.user_id, payment.amount);
      } else {
        const astro = await findAstrologerById(p.astrologerId);
        await sendInvoiceEmail({
          user: { email: user.email, name: user.name },
          title: `Consultation — ${astro?.name ?? 'Astrologer'}`,
          invoiceId: payment.id,
          lines: [{ label: `${p.type} consultation with ${astro?.name ?? 'Astrologer'} (${p.durationMinutes} min)`, amount: payment.amount }],
          total: payment.amount,
          walletBalance: user.wallet_balance,
        });
      }
      return;
    }
    case 'CONSULTATION_EXTEND': {
      const p = payment.payload as ConsultationExtendPayload;
      const user = await findUserById(payment.user_id);
      if (!user) return;
      try {
        await extendConsultation(p.consultationId, user.email, p.extraMinutes);
        await sendInvoiceEmail({
          user: { email: user.email, name: user.name },
          title: 'Consultation Extension',
          invoiceId: payment.id,
          lines: [{ label: `+${p.extraMinutes} min extension`, amount: payment.amount }],
          total: payment.amount,
          walletBalance: user.wallet_balance,
        });
      } catch {
        // Consultation ended (or was ended by the other party) in the gap
        // between paying and this fulfillment running — refund rather than
        // charge for a top-up that couldn't actually be applied.
        await creditWallet(payment.user_id, payment.amount);
      }
      return;
    }
    case 'MEETING_BOOKING': {
      const p = payment.payload as MeetingBookingPayload;
      // Same race as SLOT_BOOKING: bookMeeting re-checks the time is still
      // free inside a per-astrologer lock and claims it atomically. If it
      // isn't (someone else paid first, or staff removed the window in the
      // gap), the money goes back to the wallet instead of being kept.
      const booked = await bookMeeting({
        id: randomUUID(), astrologerId: p.astrologerId, startAt: p.startAt, durationMinutes: p.durationMinutes, type: p.type,
        price: payment.amount, userId: payment.user_id, now: Date.now(), bookingDetails: p.bookingDetails ?? null,
      });
      if (!booked) { await creditWallet(payment.user_id, payment.amount); return; }
      const meetUser = await findUserById(payment.user_id);
      if (meetUser) {
        const astro = await findAstrologerById(booked.astrologerId);
        const dateStr = new Date(booked.scheduledAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
        await sendInvoiceEmail({
          user: { email: meetUser.email, name: meetUser.name },
          title: `Appointment Confirmed — ${astro?.name ?? 'Astrologer'}`,
          invoiceId: payment.id,
          lines: [{ label: `${MEETING_TYPE_LABEL[booked.type] ?? booked.type} with ${astro?.name ?? 'Astrologer'} (${booked.durationMinutes === 480 ? 'full day, 8 hours' : `${booked.durationMinutes} min`})`, amount: payment.amount }],
          total: payment.amount,
          walletBalance: meetUser.wallet_balance,
          intro: `Dear ${meetUser.name}, congratulations! Your appointment with ${astro?.name ?? 'the astrologer'} on ${dateStr} IST has been booked.`,
        });
      }
      return;
    }
    case 'SLOT_BOOKING': {
      const p = payment.payload as SlotBookingPayload;
      // Same race as CONSULTATION above: someone else could have paid for
      // and claimed this exact slot in the gap between this payment being
      // created and now. claimSlot's UPDATE...WHERE booked_by_user_id IS
      // NULL is the atomic guard; losing that race means a refund, not a
      // silently-kept charge for a slot this user doesn't actually have.
      const claimed = await claimSlot(p.slotId, payment.user_id, Date.now(), p.bookingDetails ?? null);
      if (!claimed) { await creditWallet(payment.user_id, payment.amount); return; }
      const slotUser = await findUserById(payment.user_id);
      if (slotUser) {
        const astro = await findAstrologerById(claimed.astrologerId);
        const dateStr = new Date(claimed.scheduledAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
        await sendInvoiceEmail({
          user: { email: slotUser.email, name: slotUser.name },
          title: `Appointment Confirmed — ${astro?.name ?? 'Astrologer'}`,
          invoiceId: payment.id,
          lines: [{ label: `${claimed.type} consultation with ${astro?.name ?? 'Astrologer'} (${claimed.durationMinutes} min)`, amount: payment.amount }],
          total: payment.amount,
          walletBalance: slotUser.wallet_balance,
          intro: `Dear ${slotUser.name}, congratulations! Your appointment with ${astro?.name ?? 'the astrologer'} on ${dateStr} has been booked.`,
        });
      }
      return;
    }
  }
}
