// Thin client for the public content API (backend/app/api/content.routes.ts):
// journal posts, testimonials, and the paid-report catalog. Same fetch
// pattern as calculatorService.ts.

import { API_URL } from './apiUrl';

export class ContentApiError extends Error {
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
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
    });
  } catch {
    throw new ContentApiError('NETWORK_ERROR', 'Could not reach the server. Please check your connection.');
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new ContentApiError(body?.error?.code || 'UNKNOWN', body?.error?.message || 'Something went wrong.');
  }
  return body.data as T;
}

export interface BlogPost {
  id: number;
  title: string;
  category: string;
  readTime: string;
  excerpt: string;
  content: string;
  tag: string;
  featured: boolean;
  date: string;
}

export interface Testimonial {
  id: number;
  name: string;
  location: string;
  service: string;
  rating: number;
  text: string;
  avatar: string;
}

export interface AstrologyReport {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  pages: number;
  sections: number;
  price: number;
  originalPrice: number | null;
  popular: boolean;
  color: string;
  icon: string;
  category: string;
  coverColor: string | null;
  coverPattern: string | null;
  coverImage: string | null;
}

export interface Broadcast {
  id: number;
  message: string;
  createdAt: number;
  active: boolean;
}

export type ReportBundle = 'report-only' | 'report-qa' | 'report-consult';

export interface ReportPurchase {
  id: string;
  reportId: number;
  reportTitle: string;
  bundle: ReportBundle;
  amount: number;
  purchasedAt: number;
}

/** The Panchang card's footer line for one day, or null if staff haven't set one. */
export interface DailyShlok {
  date: string;
  textEn: string;
  textHi: string;
}

// Cover artwork that ships with the site. These reports always use it, whatever cover
// value (or broken upload) the database happens to hold for them.
const BUNDLED_COVERS: { match: (r: AstrologyReport) => boolean; src: string }[] = [
  { match: r => r.category.trim().toLowerCase() === 'career' || /^career intelligence/i.test(r.title.trim()), src: '/images/career-report-cover.png' },
  { match: r => r.category.trim().toLowerCase() === 'love' || /^love\s*(&|and)\s*relationships/i.test(r.title.trim()), src: '/images/love-report-cover.png' },
  { match: r => r.category.trim().toLowerCase() === 'finance' || /^fortune\s*(&|and)\s*wealth/i.test(r.title.trim()), src: '/images/fortune-report-cover.png' },
  { match: r => r.category.trim().toLowerCase() === 'spirituality' || /^soul\s*purpose/i.test(r.title.trim()), src: '/images/soul-purpose-report-cover.png' },
  // Title only: Year Ahead shares the "General" category with Premium Kundli.
  { match: r => /^year\s*ahead/i.test(r.title.trim()), src: '/images/year-ahead-report-cover.png' },
];

const withCoverUrl = (r: AstrologyReport): AstrologyReport => {
  const bundled = BUNDLED_COVERS.find(c => c.match(r));
  if (bundled) return { ...r, coverImage: bundled.src };
  if (r.coverImage && r.coverImage.startsWith('/api/')) return { ...r, coverImage: `${API_URL}${r.coverImage}` };
  return r;
};

export const contentService = {
  getDailyShlok: (date: string) => request<DailyShlok | null>(`/api/daily-shlok?date=${encodeURIComponent(date)}`),
  listBlogPosts: () => request<BlogPost[]>('/api/blog'),
  getBlogPost: (id: number) => request<BlogPost>(`/api/blog/${id}`),
  listTestimonials: () => request<Testimonial[]>('/api/testimonials'),
  // The API now serves a heavy cover as a URL path (/api/reports/:id/cover) instead of an
  // inline base64 data URI (one report was ~1.5 MB of JSON); resolve it against the API origin.
  listReports: async () => (await request<AstrologyReport[]>('/api/reports')).map(withCoverUrl),
  getReport: async (id: number) => withCoverUrl(await request<AstrologyReport>(`/api/reports/${id}`)),
  listActiveBroadcasts: () => request<Broadcast[]>('/api/broadcasts/active'),
  // Purchasing moved to paymentService.pay({ purpose: 'REPORT_PURCHASE', ... })
  // — a real Razorpay payment now gates it (see payments.routes.ts).
  listMyReportPurchases: () => request<ReportPurchase[]>('/api/reports/mine'),
  // Staff/admin-edited site text + image overrides — merged over every
  // hardcoded default in AppContext's t() at bootstrap (see admin's Content page).
  getContentOverrides: () => request<Record<string, string>>('/api/content/overrides'),
};
