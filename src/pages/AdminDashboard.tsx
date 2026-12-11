import Layout from "@/components/Layout";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getSession, logout, isAdmin, type UserSession, type CustomerRow, type LicenseRow } from "@/lib/licenseSystem";
import { SYSTEM_SETTINGS_EMAIL } from "@/lib/config";
import { setDailyLimit, syncDailyLimit } from "@/lib/usageLimit";
import { Users, CreditCard, LogOut, Shield, Save, Image, RefreshCw, KeyRound, Trash2, Coins, Search } from "lucide-react";

type Tier = "standard" | "pro" | "lifetime" | "enterprise";
type Duration = "month" | "6months" | "year" | "lifetime";

interface AdminRow extends CustomerRow {
  confirmed: boolean;
  tier: string;
  activeLicense?: LicenseRow;
  auth_id?: string;
}

const isActive = (l: LicenseRow) => l.is_active && (!l.expires_at || new Date(l.expires_at) > new Date());

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState<UserSession | null>(null);
  const [dailyLimit, setDailyLimitState] = useState(3);
  const [limitSaved, setLimitSaved] = useState(false);
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "free">("all");
  const [creditAmount, setCreditAmount] = useState(25);
  const [creditUser, setCreditUser] = useState("");
  const [licenseEmail, setLicenseEmail] = useState("");
  const [tier, setTier] = useState<Tier>("standard");
  const [duration, setDuration] = useState<Duration>("month");
  const [windows, setWindows] = useState(false);

  const load = async () => {
    setBusy(true);
    try {
      const { data: customers } = await supabase.from("customers").select("*").order("created_at", { ascending: false });
      const { data: lic } = await supabase.from("licenses").select("*").order("created_at", { ascending: false });
      // Listing auth users needs the service role key; with the public key this returns nothing.
      const { data: authData } = await supabase.auth.admin.listUsers().catch(() => ({ data: null }));
      const authUsers = authData?.users || [];
      if (customers) {
        setRows(
          (customers as CustomerRow[])
            .filter((c) => c.email !== SYSTEM_SETTINGS_EMAIL)
            .map((c) => {
              const auth = authUsers.find((u) => u.email?.toLowerCase() === c.email?.toLowerCase());
              const active = ((lic as LicenseRow[]) || []).find(
                (l) => l.customer_email?.toLowerCase() === c.email.toLowerCase() && isActive(l),
              );
              return { ...c, confirmed: !!auth?.email_confirmed_at, tier: active ? active.product_type : "free", activeLicense: active, auth_id: auth?.id };
            }),
        );
      }
      if (lic) setLicenses(lic as LicenseRow[]);
    } catch (e) {
      console.error(e);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const s = getSession();
    if (!s || !isAdmin()) { navigate("/login"); return; }
    setSession(s);
    load();
    syncDailyLimit().then(setDailyLimitState);
  }, [navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveLimit = async () => {
    setBusy(true);
    await setDailyLimit(dailyLimit);
    setLimitSaved(true);
    setBusy(false);
    setTimeout(() => setLimitSaved(false), 3000);
  };

  const syncAuth = async () => {
    setBusy(true);
    try {
      const { data: authData, error } = await supabase.auth.admin.listUsers();
      if (error) { alert("Sync needs the Supabase service role (not available in the browser)."); return; }
      const authUsers = authData?.users || [];
      const { data: existing } = await supabase.from("customers").select("email");
      const known = new Set((existing || []).map((r: { email: string }) => r.email.toLowerCase()));
      const missing = authUsers.filter((u) => u.email && !known.has(u.email.toLowerCase()));
      if (missing.length === 0) alert("All Auth users already exist in the customer database.");
      else if (confirm(`Found ${missing.length} users in Auth missing from the Database. Add them now?`)) {
        for (const u of missing) {
          await supabase.from("customers").insert([{ id: u.id, email: u.email, name: u.user_metadata?.full_name || "", credits: 0, account_status: "active" }]);
        }
        await load();
      }
    } finally {
      setBusy(false);
    }
  };

  const wipeUser = async (row: AdminRow) => {
    if (!confirm(`This will permanently delete ${row.email} from:\n1. Auth\n2. Customers Table\n3. Licenses Table\n\nARE YOU ABSOLUTELY SURE?`)) return;
    setBusy(true);
    try {
      if (row.auth_id) {
        const { error } = await supabase.auth.admin.deleteUser(row.auth_id);
        if (error) {
          console.warn("Auth deletion failed (might need service role):", error);
          if (!confirm("Auth deletion failed (permissions?). Continue deleting from Database tables?")) return;
        }
      }
      const { error: licErr } = await supabase.from("licenses").delete().ilike("customer_email", row.email);
      if (licErr) console.error("License deletion error:", licErr);
      const { error: custErr } = await supabase.from("customers").delete().eq("id", row.id);
      if (custErr) {
        console.error("Customer record deletion error:", custErr);
        await supabase.from("customers").delete().ilike("email", row.email);
      }
      alert(`User ${row.email} wiped from database.`);
      await load();
    } catch (e) {
      console.error(e);
      alert("Wipe failed. Check console for details.");
    } finally {
      setBusy(false);
    }
  };

  const grantCredits = async () => {
    if (!creditUser) return alert("Please select a user");
    const { data } = await supabase.from("customers").select("credits").ilike("email", creditUser).maybeSingle();
    const current = data?.credits || 0;
    const { error } = await supabase.from("customers").update({ credits: current + creditAmount }).ilike("email", creditUser);
    if (!error) {
      alert(`Added ${creditAmount} credits to ${creditUser}`);
      setCreditUser("");
      await load();
    }
  };

  const grantLicense = async () => {
    if (!licenseEmail) return alert("Please enter an email");
    const rand = () => Math.random().toString(36).substring(2, 10).toUpperCase();
    const key = `${tier.toUpperCase()}-${rand()}-${rand()}`;
    const exp = new Date();
    if (duration === "month") exp.setMonth(exp.getMonth() + 1);
    else if (duration === "6months") exp.setMonth(exp.getMonth() + 6);
    else if (duration === "year") exp.setFullYear(exp.getFullYear() + 1);
    else exp.setFullYear(exp.getFullYear() + 100);
    const { error } = await supabase.from("licenses").insert([{
      license_key: key,
      customer_email: licenseEmail,
      product_type: tier,
      is_active: true,
      expires_at: exp.toISOString(),
      can_use_windows: windows || tier === "lifetime" || tier === "enterprise" || tier === "pro",
    }]);
    if (!error) {
      alert("License granted successfully!");
      setLicenseEmail("");
      await load();
    }
  };

  const handleLogout = async () => { await logout(); navigate("/"); };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return rows.filter((r) => {
      const match = r.email.toLowerCase().includes(q) || (r.name || "").toLowerCase().includes(q);
      if (filter === "active") return match && !!r.activeLicense;
      if (filter === "free") return match && !r.activeLicense;
      return match;
    });
  }, [rows, search, filter]);

  if (!session) return null;

  const creditPool = rows.reduce((sum, r) => sum + (r.credits || 0), 0);
  const freeImages = rows.reduce((sum, r) => sum + (r.total_free_uses || 0), 0);
  const stats = [
    { label: "Total Users", value: rows.length.toLocaleString(), icon: Users, color: "text-blue-500" },
    { label: "Active Licenses", value: licenses.filter(isActive).length.toLocaleString(), icon: KeyRound, color: "text-green-500" },
    { label: "Credit Pool", value: creditPool.toLocaleString(), icon: Coins, color: "text-primary" },
    { label: "Free Images", value: freeImages.toLocaleString(), icon: Image, color: "text-amber-500" },
  ];

  const inputCls = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";

  return (
    <Layout>
      <section className="py-6">
        <div className="container max-w-6xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-xs text-muted-foreground">{session.email}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={load} disabled={busy} className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm text-secondary-foreground hover:bg-muted transition-colors disabled:opacity-50">
                <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} /> Refresh
              </button>
              <button onClick={syncAuth} disabled={busy} className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm text-secondary-foreground hover:bg-muted transition-colors disabled:opacity-50">
                <Users className="h-4 w-4" /> Sync Auth
              </button>
              <button onClick={handleLogout} className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm text-secondary-foreground hover:bg-muted transition-colors">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-3 mb-2">
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-[1fr_320px] gap-6">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-sm font-semibold text-foreground">Users</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search email or name"
                      className="rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-xs text-foreground" />
                  </div>
                  {(["all", "active", "free"] as const).map((f) => (
                    <button key={f} onClick={() => setFilter(f)}
                      className={`px-2 py-1 text-[10px] font-semibold rounded-md transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                      {f.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 text-xs text-muted-foreground font-medium">Email</th>
                      <th className="text-left py-2 text-xs text-muted-foreground font-medium">Tier</th>
                      <th className="text-right py-2 text-xs text-muted-foreground font-medium">Credits</th>
                      <th className="text-right py-2 text-xs text-muted-foreground font-medium">Free uses</th>
                      <th className="text-right py-2 text-xs text-muted-foreground font-medium">Last login</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((u) => (
                      <tr key={u.id} className="border-b border-border/50">
                        <td className="py-2.5 text-foreground">
                          {u.email}
                          {u.name && <span className="block text-[10px] text-muted-foreground">{u.name}</span>}
                        </td>
                        <td className="py-2.5">
                          <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${u.activeLicense ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                            {u.tier}
                          </span>
                        </td>
                        <td className="py-2.5 text-right text-muted-foreground">{u.credits}</td>
                        <td className="py-2.5 text-right text-muted-foreground">{u.total_free_uses || 0}</td>
                        <td className="py-2.5 text-right text-muted-foreground">{u.last_login ? new Date(u.last_login).toLocaleDateString() : "—"}</td>
                        <td className="py-2.5 text-right">
                          <button onClick={() => wipeUser(u)} title="Delete user" className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
                <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Image className="h-4 w-4 text-primary" /> Daily Free Limit
                </h2>
                <p className="text-xs text-muted-foreground mb-3">Free image processes per registered user per day. Guests always get 1.</p>
                <div className="flex items-center gap-2">
                  <input type="number" min={0} value={dailyLimit}
                    onChange={(e) => { setDailyLimitState(Math.max(0, parseInt(e.target.value) || 0)); setLimitSaved(false); }}
                    className="w-20 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
                  <button onClick={saveLimit} disabled={busy}
                    className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors">
                    <Save className="h-3.5 w-3.5" /> UPDATE FREE LIMIT
                  </button>
                </div>
                {limitSaved && <p className="text-xs text-primary mt-2 font-medium">✓ Limit updated to {dailyLimit}</p>}
              </div>

              <div className="rounded-xl border border-border bg-card p-5 space-y-2">
                <h2 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                  <Coins className="h-4 w-4 text-primary" /> Grant Credits
                </h2>
                <select value={creditUser} onChange={(e) => setCreditUser(e.target.value)} className={inputCls}>
                  <option value="">Select user…</option>
                  {rows.map((r) => <option key={r.id} value={r.email}>{r.email}</option>)}
                </select>
                <div className="flex gap-2">
                  <input type="number" min={1} value={creditAmount} onChange={(e) => setCreditAmount(parseInt(e.target.value) || 0)} className={inputCls} />
                  <button onClick={grantCredits} className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground hover:bg-primary/90">Add</button>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 space-y-2">
                <h2 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-primary" /> Grant New License
                </h2>
                <input type="email" placeholder="customer@email.com" value={licenseEmail} onChange={(e) => setLicenseEmail(e.target.value)} className={inputCls} />
                <div className="flex gap-2">
                  <select value={tier} onChange={(e) => setTier(e.target.value as Tier)} className={inputCls}>
                    <option value="standard">Standard</option>
                    <option value="pro">Pro</option>
                    <option value="lifetime">Lifetime</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                  <select value={duration} onChange={(e) => setDuration(e.target.value as Duration)} className={inputCls}>
                    <option value="month">1 month</option>
                    <option value="6months">6 months</option>
                    <option value="year">1 year</option>
                    <option value="lifetime">Lifetime</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={windows} onChange={(e) => setWindows(e.target.checked)} /> Windows app access
                </label>
                <button onClick={grantLicense} className="w-full rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground hover:bg-primary/90">Grant License</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default AdminDashboard;
