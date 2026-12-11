import Layout from "@/components/Layout";
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getSession, logout, fetchSession, saveSession, redirectToCheckout, PRICING_PLANS, CREDIT_PACKS, type UserSession, type LicenseRow } from "@/lib/licenseSystem";
import { getRemainingUses, getUsedCount, getEffectiveLimit } from "@/lib/usageLimit";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { User, CreditCard, Image, LogOut, Zap, Package, RefreshCw, KeyRound } from "lucide-react";

const UserDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [licenses, setLicenses] = useState<LicenseRow[] | null>(null);

  const refresh = async () => {
    const cached = getSession();
    if (!cached) { navigate("/login"); return; }
    setLoading(true);
    try {
      console.log("[DASHBOARD] Refreshing session for:", cached.email);
      const fresh = await fetchSession(cached.id, cached.email);
      setSession(fresh);
      saveSession(fresh);
      const { data } = await supabase
        .from("licenses")
        .select("*")
        .or(`customer_email.ilike.${cached.email},email.ilike.${cached.email}`);
      setLicenses(data as LicenseRow[] | null);
      toast({ title: "Updated", description: "Your account status has been refreshed." });
    } catch (e) {
      console.error("Refresh error", e);
      setSession(cached);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, [navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogout = async () => { await logout(); navigate("/"); };
  const buy = async (planId: string) => {
    if (!session) return;
    toast({ title: "Redirecting", description: "Opening secure Stripe payment page..." });
    await redirectToCheckout(planId, session.email);
  };

  if (loading && !session) return <Layout><div className="py-20 text-center text-sm text-muted-foreground">Loading...</div></Layout>;
  if (!session) return null;

  const isActive = session.status === "active";
  const remaining = getRemainingUses();
  const used = getUsedCount();
  const limit = getEffectiveLimit();

  return (
    <Layout>
      <section className="py-6">
        <div className="container max-w-4xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">My Dashboard</h1>
                <p className="text-xs text-muted-foreground">{session.email}</p>
              </div>
            </div>
            <div className="flex gap-2">
            <button onClick={refresh} disabled={loading} className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm text-secondary-foreground hover:bg-muted transition-colors disabled:opacity-50">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
            <button onClick={handleLogout} className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm text-secondary-foreground hover:bg-muted transition-colors">
              <LogOut className="h-4 w-4" /> Logout
            </button>
            </div>
          </div>

          {/* Current plan */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-6 mb-6">
            <div className="flex items-center gap-3 mb-3">
              <CreditCard className="h-5 w-5 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Your Plan</h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Plan</p>
                <p className="text-lg font-bold text-foreground capitalize">{session.plan}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Credits Remaining</p>
                <p className="text-lg font-bold text-foreground">{session.creditsRemaining.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${isActive ? "bg-green-400" : "bg-destructive"}`} />
                  <p className="text-lg font-bold text-foreground capitalize">{session.status}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Usage today */}
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Image className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">Today's Usage</p>
              </div>
              <p className="text-2xl font-bold text-foreground">{limit >= 999999 ? "Unlimited" : `${used} / ${limit}`}</p>
              <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${limit > 0 ? Math.min(100, (used / limit) * 100) : 0}%` }} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">{remaining} remaining today</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-2 mb-2">
                <KeyRound className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">Licenses</p>
              </div>
              {licenses && licenses.length > 0 ? (
                <ul className="space-y-1">
                  {licenses.map((l) => (
                    <li key={l.license_key} className="text-xs text-foreground flex justify-between gap-2">
                      <span className="font-mono">{l.license_key}</span>
                      <span className="text-muted-foreground capitalize">{l.product_type}{l.expires_at ? ` · until ${new Date(l.expires_at).toLocaleDateString()}` : ""}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground mt-2">No licenses linked to this email.</p>
              )}
              {session.canUseWindows && <p className="text-xs text-primary mt-2">Windows app included</p>}
            </div>
          </div>

          {/* Upgrade options */}
          <div className="rounded-xl border border-border bg-card p-6 mb-6">
            <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" /> {isActive ? "Manage Plan" : "Available Upgrades"}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PRICING_PLANS.map((plan) => (
                <div key={plan.id} className={`rounded-lg border p-3 ${
                  "border-border"
                }`}>
                  <p className="text-sm font-semibold text-foreground">{plan.name}</p>
                  <p className="text-lg font-bold text-primary">€{plan.price}<span className="text-xs text-muted-foreground">/{plan.period}</span></p>
                  <button onClick={() => buy(plan.id)} className="mt-2 w-full rounded bg-primary px-2 py-1 text-xs text-primary-foreground hover:opacity-90">
                    Choose Plan
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Credit packs */}
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <Package className="h-4 w-4 text-primary" /> One-Time Credit Packs
            </h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {CREDIT_PACKS.map((pack) => (
                <div key={pack.id} className="rounded-lg border border-border p-4 text-center">
                  <p className="text-2xl font-bold text-foreground">{pack.amount}</p>
                  <p className="text-xs text-muted-foreground">images</p>
                  <p className="text-lg font-bold text-primary mt-1">€{pack.price}</p>
                  <p className="text-[10px] text-muted-foreground">{pack.perImage} • Never expires</p>
                  <button onClick={() => buy(pack.id)} className="mt-3 w-full rounded bg-secondary px-2 py-1.5 text-xs text-secondary-foreground hover:bg-muted">
                    Buy Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default UserDashboard;
