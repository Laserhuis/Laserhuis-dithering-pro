// Daily usage limiter. Guests: 1 free process/day. Registered users: configurable
// (default 3, stored globally in Supabase). Active subscribers: unlimited.
// Purchased credits are consumed once the free processes are used up.

import { supabase } from "@/integrations/supabase/client";
import { SYSTEM_SETTINGS_EMAIL } from "@/lib/config";
import { consumeCredit, getSession } from "@/lib/licenseSystem";

const STORAGE_KEY = "laserhuis-daily-usage";
const LIMIT_KEY = "laserhuis-daily-limit";
const DEFAULT_LIMIT = 3;
export const GUEST_LIMIT = 1;

interface UsageData {
  date: string;
  count: number;
}

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function getUsageData(): UsageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { date: getToday(), count: 0 };
    const data: UsageData = JSON.parse(raw);
    return data.date !== getToday() ? { date: getToday(), count: 0 } : data;
  } catch {
    return { date: getToday(), count: 0 };
  }
}

/** Daily free limit for registered users (cached locally, synced from Supabase). */
export function getDailyLimit(): number {
  try {
    const raw = localStorage.getItem(LIMIT_KEY);
    if (!raw) return DEFAULT_LIMIT;
    const n = parseInt(raw, 10);
    return isNaN(n) || n < 0 ? DEFAULT_LIMIT : n;
  } catch {
    return DEFAULT_LIMIT;
  }
}

/** Limit that applies to the current visitor. */
export function getEffectiveLimit(): number {
  const s = getSession();
  if (!s) return GUEST_LIMIT;
  return s.status === "active" ? 999999 : getDailyLimit();
}

/** Pull the global limit from the system-settings row in Supabase. */
export async function syncDailyLimit(): Promise<number> {
  try {
    const { data } = await supabase.from("customers").select("credits").eq("email", SYSTEM_SETTINGS_EMAIL).maybeSingle();
    if (data && typeof data.credits === "number") {
      cacheLimit(data.credits);
      return data.credits;
    }
  } catch (e) {
    console.error("[LIMIT] Sync failed:", e);
  }
  return getDailyLimit();
}

function cacheLimit(n: number): void {
  localStorage.setItem(LIMIT_KEY, String(Math.max(0, Math.round(n))));
}

/** Admin: set the global daily free limit for registered users. */
export async function setDailyLimit(n: number): Promise<void> {
  const v = Math.max(0, Math.round(n));
  cacheLimit(v);
  try {
    await supabase.from("customers").update({ credits: v }).eq("email", SYSTEM_SETTINGS_EMAIL);
  } catch (e) {
    console.error("[LIMIT] Update failed:", e);
  }
}

export function getUsedCount(): number {
  return getUsageData().count;
}

export function getRemainingUses(): number {
  return Math.max(0, getEffectiveLimit() - getUsageData().count);
}

export function canProcess(): boolean {
  const s = getSession();
  if (s && (s.status === "active" || s.creditsRemaining > 0)) return true;
  return getRemainingUses() > 0;
}

export async function recordUsage(): Promise<void> {
  const s = getSession();
  if (s && s.status === "active" && s.plan !== "free") return;
  if (s && s.creditsRemaining > 0) {
    await consumeCredit(s.email);
    return;
  }
  const data = getUsageData();
  data.count++;
  data.date = getToday();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  if (s) {
    try {
      supabase
        .from("customers")
        .select("total_free_uses")
        .ilike("email", s.email)
        .maybeSingle()
        .then(({ data: row }) => {
          const n = row?.total_free_uses || 0;
          supabase
            .from("customers")
            .update({ total_free_uses: n + 1 })
            .ilike("email", s.email)
            .then(() => console.log(`[USAGE] Incremented lifetime free uses for ${s.email}`));
        });
    } catch (e) {
      console.error("[USAGE] Error incrementing free uses:", e);
    }
  }
}

export function getResetTime(): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const diff = tomorrow.getTime() - now.getTime();
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return `${hours}h ${mins}m`;
}
