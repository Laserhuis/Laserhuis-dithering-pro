// Site configuration that differs per environment. Set these in .env / Vercel.

/** Comma-separated list of admin e-mail addresses (VITE_ADMIN_EMAILS). */
export const ADMIN_EMAILS: string[] = (import.meta.env.VITE_ADMIN_EMAILS ?? "")
  .split(",")
  .map((e: string) => e.trim().toLowerCase())
  .filter(Boolean);

export const isAdminEmail = (email?: string | null): boolean =>
  !!email && ADMIN_EMAILS.includes(email.toLowerCase());

/** Row in the `customers` table whose `credits` column stores the global daily free limit. */
export const SYSTEM_SETTINGS_EMAIL = "system-settings@laserhuis.com";

/**
 * Stripe Payment Links, keyed by plan id. The live site uses 7 links
 * (4 subscriptions + 3 image packs). The mapping below follows the order in
 * which they appear in the live build; verify each one in the Stripe dashboard.
 */
export const STRIPE_LINKS: Record<string, string> = {
  monthly: "https://buy.stripe.com/eVq5kF87VgwD5sE2yu0Fi00",
  biannual: "https://buy.stripe.com/3cIeVf87VbcjbR2flg0Fi01",
  yearly: "https://buy.stripe.com/eVq7sNag32FN9IUehc0Fi02",
  lifetime: "https://buy.stripe.com/8x214p5ZNa8f4oA1uq0Fi03",
  "credits-25": "https://buy.stripe.com/28E4gB5ZNeovf3ea0W0Fi04",
  "credits-50": "https://buy.stripe.com/dRm3cx87VcgnbR26OK0Fi05",
  "credits-100": "https://buy.stripe.com/dRm14pcob3JR1co7SO0Fi06",
};
