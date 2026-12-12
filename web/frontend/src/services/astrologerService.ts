// Thin client for the astrologer discovery/catalog API
// (backend/app/api/astrologers.routes.ts). Adapts the backend's response
// shape into the field names the existing astrologer-display components
// already use, so those components didn't need to change at all.

import { API_URL } from './apiUrl';

export interface ApiAstrologerProfile {
  id: number;
  name: string;
  title: string;
  bio: string;
  avatar: string;
  languages: string[];
  categories: string[];
  expertise: string[];
  consultationTypes: string[];
  chatPrice: number;
  callPrice: number;
  videoPrice: number;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  consultationCount: number;
  activeOfferPercent: number;
  featuredReview: { text: string; rating: number; authorName: string } | null;
}

export interface UiAstrologer {
  id: number;
  name: string;
  title: string;
  rating: number;
  reviews: number;
  experience: number;
  consultations: number;
  languages: string[];
  price: number;
  // Voice/video are genuinely different rates from chat (price) — kept
  // separate rather than assuming one flat per-minute rate for every format.
  // See ConsultationBookingPage's format cards, which used to just show
  // `price` (the chat rate) mislabeled under Voice/Video Call too.
  callPrice: number;
  videoPrice: number;
  avatar: string;
  about: string;
  category: string[];
  specialization: string[];
  activeOfferPercent: number;
  // Staff-curated (see admin's Astrologers page) — null means nothing to
  // show, not "not loaded yet".
  featuredReview: { text: string; rating: number; authorName: string } | null;
}

function adapt(p: ApiAstrologerProfile): UiAstrologer {
  return {
    id: p.id,
    name: p.name,
    title: p.title,
    rating: p.rating,
    reviews: p.reviewCount,
    experience: p.experienceYears,
    consultations: p.consultationCount,
    languages: p.languages,
    price: p.chatPrice,
    callPrice: p.callPrice,
    videoPrice: p.videoPrice,
    avatar: p.avatar,
    about: p.bio,
    category: p.categories,
    specialization: p.expertise,
    activeOfferPercent: p.activeOfferPercent,
    featuredReview: p.featuredReview,
  };
}

export interface AstrologerListParams {
  category?: string;
  sort?: 'rating' | 'experience' | 'price' | 'relevance';
  page?: number;
  limit?: number;
}

export class AstrologerApiError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

async function authedRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('auth_access_token');
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
    });
  } catch {
    throw new AstrologerApiError('NETWORK_ERROR', 'Could not reach the server. Please check your connection.');
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new AstrologerApiError(body?.error?.code || 'UNKNOWN', body?.error?.message || 'Something went wrong.');
  }
  return body.data as T;
}

export interface NewAstrologerApplication {
  fullName: string;
  phoneNumber: string;
  email: string;
  expertise: string;
  experience: string;
  languages: string;
  bio: string;
  resumeData: string | null;
  driveLink: string | null;
  phoneIdToken: string;
}

export interface AstrologerPhoto {
  id: string;
  astrologerId: number;
  url: string;
  caption: string | null;
  createdAt: number;
}

export interface ConsultationSlot {
  id: string;
  astrologerId: number;
  scheduledAt: number;
  durationMinutes: number;
  type: MeetingType;
  price: number;
  isBooked: boolean;
}

export type MeetingType = 'chat' | 'voice' | 'video' | 'in_person';
// 480 minutes = the full-day (8 working hours) in-person meeting.
export interface MeetingRate { type: MeetingType; durationMinutes: 30 | 60 | 480; price: number }
export interface MeetingBlock {
  startAt: number;
  endAt: number;
  halves: { startAt: number; free: boolean }[];
  hourFree: boolean;
}
export interface MeetingAvailability { rates: MeetingRate[]; blocks: MeetingBlock[]; fullDays: { startAt: number; endAt: number }[] }

export interface MyConsultationSlot {
  id: string;
  astrologerId: number;
  astrologerName: string;
  astrologerTitle: string;
  scheduledAt: number;
  durationMinutes: number;
  type: MeetingType;
  price: number;
}

export interface MeetingRequest {
  id: string;
  astrologerId: number;
  userId: string;
  requestedAt: number;
  durationMinutes: number;
  type: 'chat' | 'voice' | 'video';
  note: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  confirmedSlotId: string | null;
  staffNote: string | null;
  createdAt: number;
  decidedAt: number | null;
}

export interface MyMeetingRequest extends MeetingRequest {
  astrologerName: string;
  astrologerTitle: string;
}

export interface Review {
  id: string;
  astrologerId: number;
  rating: number;
  text: string;
  createdAt: number;
  authorName: string;
}

export const astrologerService = {
  // A logged-in astrologer's own catalog profile (id, pricing, rating) —
  // needed to query their own consultations/reviews/earnings.
  getMyProfile: () => authedRequest<ApiAstrologerProfile>('/api/astrologers/me').then(adapt),

  async list(params: AstrologerListParams = {}): Promise<{ data: UiAstrologer[]; total: number }> {
    const qs = new URLSearchParams();
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.sort) qs.set('sort', params.sort);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const res = await fetch(`${API_URL}/api/astrologers/catalog?${qs.toString()}`);
    const body = await res.json();
    if (!body.success) throw new Error(body.error?.message || 'Failed to load astrologers');
    return { data: (body.data as ApiAstrologerProfile[]).map(adapt), total: body.pagination.total };
  },

  // The site's current Featured/Celebrity Astrologer — admin-configurable
  // (see Admin's own Featured Astrologer panel), not a hardcoded id. null
  // means none is set; callers should degrade gracefully, not assume one.
  async getFeaturedId(): Promise<number | null> {
    const res = await fetch(`${API_URL}/api/astrologers/featured`);
    const body = await res.json();
    if (!body.success) return null;
    return body.data.astrologerId as number | null;
  },

  async get(id: number): Promise<UiAstrologer | null> {
    const res = await fetch(`${API_URL}/api/astrologers/catalog/${id}`);
    if (res.status === 404) return null;
    const body = await res.json();
    if (!body.success) throw new Error(body.error?.message || 'Failed to load astrologer');
    return adapt(body.data as ApiAstrologerProfile);
  },

  // Unadapted — the admin edit form needs fields (consultationTypes,
  // categories) that UiAstrologer/`adapt` drops.
  async getRaw(id: number): Promise<ApiAstrologerProfile | null> {
    const res = await fetch(`${API_URL}/api/astrologers/catalog/${id}`);
    if (res.status === 404) return null;
    const body = await res.json();
    if (!body.success) throw new Error(body.error?.message || 'Failed to load astrologer');
    return body.data as ApiAstrologerProfile;
  },

  // ── 1:1 scheduled slots (consultation_slots) ────────────────────────
  // Real, pay-up-front appointment times — distinct from the live
  // chat/voice queue every other astrologer card books into.
  async getMeetingAvailability(astrologerId: number): Promise<MeetingAvailability> {
    const res = await fetch(`${API_URL}/api/astrologers/${astrologerId}/meeting-availability`);
    const body = await res.json();
    if (!body.success) throw new Error(body.error?.message || 'Failed to load availability');
    return body.data as MeetingAvailability;
  },
  async listSlots(astrologerId: number): Promise<ConsultationSlot[]> {
    const res = await fetch(`${API_URL}/api/astrologers/${astrologerId}/slots`);
    const body = await res.json();
    if (!body.success) throw new Error(body.error?.message || 'Failed to load slots');
    return body.data as ConsultationSlot[];
  },
  listMySlots: () => authedRequest<MyConsultationSlot[]>('/api/astrologers/slots/mine'),

  // ── Meeting requests — propose your own date/time instead of picking
  // from the pre-made slots above; a staff member reviews it before any
  // real, payable slot exists (see RaghavBookingPage's request flow). ─────
  requestMeeting: (astrologerId: number, input: { requestedAt: number; durationMinutes: number; type: 'chat' | 'voice' | 'video'; note?: string }) =>
    authedRequest<MeetingRequest>(`/api/astrologers/${astrologerId}/meeting-requests`, { method: 'POST', body: JSON.stringify(input) }),
  listMyMeetingRequests: () => authedRequest<MyMeetingRequest[]>('/api/astrologers/meeting-requests/mine'),

  // Public photo gallery (see admin's Raghav page) — [] for an astrologer
  // with none yet, so callers fall back to their own placeholder images.
  async listPhotos(astrologerId: number): Promise<AstrologerPhoto[]> {
    const res = await fetch(`${API_URL}/api/astrologers/${astrologerId}/photos`);
    const body = await res.json();
    if (!body.success) return [];
    return body.data as AstrologerPhoto[];
  },

  // ── Reviews ──────────────────────────────────────────────────────────
  listReviews: (astrologerId: number) => authedRequest<Review[]>(`/api/astrologers/${astrologerId}/reviews`),
  submitReview: (astrologerId: number, consultationId: string, rating: number, text: string) =>
    authedRequest<Review>(`/api/astrologers/${astrologerId}/reviews`, { method: 'POST', body: JSON.stringify({ consultationId, rating, text }) }),

  // ── Favorites ────────────────────────────────────────────────────────
  isFavorite: (astrologerId: number) => authedRequest<{ favorited: boolean }>(`/api/astrologers/${astrologerId}/favorite`),
  addFavorite: (astrologerId: number) => authedRequest<{ favorited: boolean }>(`/api/astrologers/${astrologerId}/favorite`, { method: 'POST' }),
  removeFavorite: (astrologerId: number) => authedRequest<{ favorited: boolean }>(`/api/astrologers/${astrologerId}/favorite`, { method: 'DELETE' }),
  listFavorites: (): Promise<UiAstrologer[]> =>
    authedRequest<ApiAstrologerProfile[]>('/api/favorites').then(rows => rows.map(adapt)),

  // ── Become an astrologer/pandit ──────────────────────────────────────
  submitApplication: (input: NewAstrologerApplication) =>
    authedRequest<{ id: string; status: string }>('/api/astrologers/applications', { method: 'POST', body: JSON.stringify(input) }),
  myApplication: () => authedRequest<{ id: string; status: 'PENDING' | 'APPROVED' | 'REJECTED' } | null>('/api/astrologers/applications/mine'),

  // ── Offers (percentage discounts, astrologer self-service) ──────────
  setMyOffer: (percent: 0 | 20 | 50 | 75) =>
    authedRequest<ApiAstrologerProfile>('/api/astrologers/me/offer', { method: 'PATCH', body: JSON.stringify({ percent }) }),

  // ── Boost (visibility feature, astrologer self-service) ─────────────
  getMyBoost: () => authedRequest<BoostStatus>('/api/astrologers/me/boost'),
  activateMyBoost: () => authedRequest<BoostSummary>('/api/astrologers/me/boost', { method: 'POST' }),

  // The exact price a booking would lock in right now — offer/loyalty
  // adjusted. Works logged-out too (shows the advertised, non-loyal rate).
  getEffectivePrice: (astrologerId: number, type: 'chat' | 'voice' | 'video') =>
    authedRequest<EffectivePrice>(`/api/astrologers/${astrologerId}/effective-price?type=${type}`),
};

export interface EffectivePrice {
  pricePerMin: number;
  appliedOfferPercent: number;
  isLoyal: boolean;
}

export interface BoostSummary {
  id: number;
  displayId: string;
  startedAt: number;
  endsAt: number;
  payoutSharePercent: number;
}

export interface BoostStatus {
  active: BoostSummary | null;
  history: BoostSummary[];
  // What activating right now would pay — this astrologer's own override if
  // staff set one, else the platform default. Shown in the "are you sure?"
  // confirmation before POSTing /me/boost.
  pendingPayoutSharePercent: number;
}
