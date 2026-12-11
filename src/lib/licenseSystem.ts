// License & account system backed by Supabase (auth + `customers` + `licenses` tables).
// Rebuilt from the live build of dithering.laserhuis.com (May 2026).

import { supabase } from "@/integrations/supabase/client";
import { isAdminEmail, STRIPE_LINKS } from "@/lib/config";

const SESSION_KEY = "laserhuis_session";

export type PlanId = "free" | "standard" | "pro" | "lifetime" | "enterprise";
export type PlanStatus = "active" | "expired" | "inactive" | "trial";

export interface UserSession {
  id: string;
  email: string;
  plan: PlanId | string;
  status: PlanStatus | string;
  expiresAt: string | null;
  creditsRemaining: number;
  canUseWindows: boolean;
  totalFreeUses: number;
}

export interface LicenseRow {
  id?: string;
  license_key: string;
  customer_email: string;
  email?: string | null;
  product_type: string;
  is_active: boolean;
  expires_at: string | null;
  can_use_windows: boolean | null;
  created_at?: string;
}

export interface CustomerRow {
  id: string;
  email: string;
  name: string | null;
  credits: number;
  total_free_uses?: number | null;
  account_status?: string | null;
  last_login?: string | null;
  created_at?: string;
}

const isLicenseActive = (l: LicenseRow, now = new Date()) =>
  l.is_active && (!l.expires_at || new Date(l.expires_at) > now);

/** Build the session object for a user from the customers + licenses tables. */
export async function fetchSession(id: string, email: string): Promise<UserSession> {
  console.log("[LICENSE] Fetching session for:", email);
  const admin = isAdminEmail(email);

  let credits = 0;
  let totalFreeUses = 0;
  try {
    const { data: customer } = await supabase.from("customers").select("*").ilike("email", email).maybeSingle();
    if (customer) {
      if ("credits" in customer) credits = customer.credits;
      if ("total_free_uses" in customer) totalFreeUses = customer.total_free_uses;
    }
  } catch {
    /* ignore: user may not have a customer row yet */
  }

  const { data: licenses } = await supabase
    .from("licenses")
    .select("*")
    .ilike("customer_email", email)
    .order("created_at", { ascending: false });

  let plan: string = "free";
  let status: string = "trial";
  let expiresAt: string | null = null;
  let canUseWindows = false;

  if (licenses && licenses.length > 0) {
    const now = new Date();
    const lic = (licenses as LicenseRow[]).find((l) => isLicenseActive(l, now)) || (licenses[0] as LicenseRow);
    status = isLicenseActive(lic, now) ? "active" : "expired";
    expiresAt = lic.expires_at;
    plan = lic.product_type || "standard";
    if (/month|year|6months|standard/i.test(plan)) plan = "standard";
    if (lic.product_type === "lifetime" || lic.can_use_windows === true) canUseWindows = true;
  }

  if (admin) {
    return { id, email, plan: "lifetime", status: "active", expiresAt: null, creditsRemaining: 999999, canUseWindows: true, totalFreeUses };
  }
  return { id, email, plan, status, expiresAt, creditsRemaining: credits, canUseWindows, totalFreeUses };
}

/** Consume one purchased credit. Returns true when a credit was used. */
export async function consumeCredit(email: string): Promise<boolean> {
  try {
    const { data } = await supabase.from("customers").select("credits").ilike("email", email).maybeSingle();
    if (data && data.credits > 0) {
      const { error } = await supabase.from("customers").update({ credits: data.credits - 1 }).ilike("email", email);
      if (!error) {
        console.log(`[CREDITS] Successfully consumed 1 credit for ${email}. Remaining: ${data.credits - 1}`);
        const s = getSession();
        if (s && s.email.toLowerCase() === email.toLowerCase()) {
          s.creditsRemaining = data.credits - 1;
          localStorage.setItem(SESSION_KEY, JSON.stringify(s));
        }
        return true;
      }
    }
    return false;
  } catch (e) {
    console.error("[CREDITS] Error consuming credit:", e);
    return false;
  }
}

export async function login(email: string, password: string): Promise<UserSession | null> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return null;
  await supabase.from("customers").update({ last_login: new Date().toISOString() }).ilike("email", email);
  const session = await fetchSession(data.user.id, data.user.email || "");
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function logout(): Promise<void> {
  await supabase.auth.signOut();
  localStorage.removeItem(SESSION_KEY);
}

export function getSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(s: UserSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
}

export function isLoggedIn(): boolean {
  return getSession() !== null;
}

export function isAdmin(): boolean {
  return isAdminEmail(getSession()?.email);
}

export async function requestPasswordReset(email: string) {
  return supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login` });
}

/** Redirect to the Stripe Payment Link for a plan, with the e-mail prefilled. */
export async function redirectToCheckout(planId: string, email: string): Promise<void> {
  const link = STRIPE_LINKS[planId];
  if (link) {
    window.location.href = `${link}?prefilled_email=${encodeURIComponent(email)}`;
  } else {
    alert("Configuration Error: Missing Stripe Link.");
  }
}

export const PRICING_PLANS = [
  { id: "monthly", name: "Standard Monthly", price: 7, period: "month", features: ["All basic tools", "Standard resolution"], popular: false },
  { id: "biannual", name: "Standard 6-Month", price: 30, period: "6 months", features: ["Save on monthly price", "High resolution"], popular: true },
  { id: "yearly", name: "Standard Yearly", price: 50, period: "year", features: ["Best value", "Unlimited resolution"], popular: false },
  { id: "lifetime", name: "Lifetime Pro", price: 149, period: "one-time", features: ["Lifetime access", "Windows app included"], popular: false },
] as const;

export const CREDIT_PACKS = [
  { id: "credits-25", amount: 25, price: 5, perImage: "€0.20/image" },
  { id: "credits-50", amount: 50, price: 10, perImage: "€0.20/image" },
  { id: "credits-100", amount: 100, price: 20, perImage: "€0.20/image" },
] as const;
