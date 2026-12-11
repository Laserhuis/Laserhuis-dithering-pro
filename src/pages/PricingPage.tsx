import Layout from "@/components/Layout";
import { useNavigate } from "react-router-dom";
import { PRICING_PLANS, CREDIT_PACKS, getSession, redirectToCheckout } from "@/lib/licenseSystem";
import { GUEST_LIMIT, getDailyLimit } from "@/lib/usageLimit";
import { useToast } from "@/hooks/use-toast";
import { Check, X, Zap, Package, Star, Monitor } from "lucide-react";

const comparisonRows = [
  { feature: "Daily free images (Guest)", free: `${GUEST_LIMIT}/day`, standard: "Unlimited", pro: "Unlimited", enterprise: "Unlimited" },
  { feature: "Daily free images (Registered)", free: `${getDailyLimit()}/day`, standard: "Unlimited", pro: "Unlimited", enterprise: "Unlimited" },
  { feature: "Account required", free: "Optional", standard: true, pro: true, enterprise: true },
  { feature: "All dithering modes", free: true, standard: true, pro: true, enterprise: true },
  { feature: "Material presets", free: true, standard: true, pro: true, enterprise: true },
  { feature: "SVG & vector export", free: true, standard: true, pro: true, enterprise: true },
  { feature: "3D effects", free: true, standard: true, pro: true, enterprise: true },
  { feature: "Priority processing", free: false, standard: false, pro: true, enterprise: true },
  { feature: "Batch processing", free: false, standard: false, pro: true, enterprise: true },
  { feature: "Save custom workflows", free: false, standard: true, pro: true, enterprise: true },
  { feature: "Commercial use license", free: false, standard: false, pro: true, enterprise: true },
];

const faqs = [
  { q: "Can I use Laserhuis for free?", a: "Yes! You get 1 free image process per day as a guest, or 3 per day if you register for a free account." },
  { q: "Do the image packs expire?", a: "No, purchased credits never expire. Use them whenever you need them." },
  { q: "Can I cancel my subscription?", a: "Yes, at any time. You retain access until the end of your billing period." },
  { q: "Which payment methods do you accept?", a: "We accept all major credit cards, Apple Pay, and Google Pay via secure Stripe checkout." },
];

const CheckVal = ({ val }: { val: boolean | string }) => {
  if (typeof val === "string") return <span className="text-sm font-semibold text-foreground">{val}</span>;
  return val ? <Check className="h-4 w-4 text-primary mx-auto" /> : <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />;
};

const PricingPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const buy = async (planId: string) => {
    const session = getSession();
    if (!session) {
      toast({ title: "Please sign in", description: "Create a free account or sign in to continue to checkout." });
      navigate("/login");
      return;
    }
    toast({ title: "Redirecting", description: "Redirecting to secure payment page..." });
    await redirectToCheckout(planId, session.email);
  };

  return (
    <Layout>
      <section className="py-16 section-pattern border-b border-border">
        <div className="container text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-4">Pricing</p>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">Simple, transparent pricing</h1>
          <p className="text-muted-foreground max-w-xl mx-auto mb-6">
            Start for free: {GUEST_LIMIT} image/day for guests, {getDailyLimit()} images/day for registered users. Upgrade for unlimited processing and premium features.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/10 border border-amber-400/30 px-4 py-1.5 text-xs font-medium text-amber-400">
            <Star className="h-3.5 w-3.5 fill-amber-400" />
            Trusted by 10,000+ makers worldwide
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container max-w-5xl">
          <div className="grid md:grid-cols-2 gap-4 mb-10">
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-6 text-center relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary mb-3">
                <Zap className="h-4 w-4" /> Always Free
              </div>
              <h2 className="text-xl font-bold text-foreground mb-1">{GUEST_LIMIT}-{getDailyLimit()} images per day</h2>
              <p className="text-sm text-muted-foreground">{GUEST_LIMIT} for guests, {getDailyLimit()} for registered users. No credit card needed.</p>
            </div>
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-6 text-center relative overflow-hidden group hover:border-blue-500/60 transition-all">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-50" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-4 py-1.5 text-sm font-semibold text-blue-500 mb-3">
                  <Monitor className="h-4 w-4" /> Dithering Pro Windows
                </div>
                <h2 className="text-xl font-bold text-foreground mb-1">Windows User? It's Free!</h2>
                <p className="text-sm text-muted-foreground">Your Windows App license grants full Online access automatically. Just login.</p>
              </div>
            </div>
          </div>

          <h2 className="text-center text-lg font-bold text-foreground mb-1">Subscriptions</h2>
          <p className="text-center text-xs text-muted-foreground mb-6">Unlimited images on every material. Two ruined slate tiles or tumblers cost more than a month of Pro.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {PRICING_PLANS.map((plan) => (
              <div key={plan.id} className="rounded-xl border p-5 flex flex-col relative border-border bg-card shadow-sm hover:border-primary/40 transition-colors">
                <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
                <div className="mt-2 mb-1">
                  <span className="text-3xl font-extrabold text-foreground">€{plan.price.toFixed(2)}</span>
                  <span className="text-sm text-muted-foreground">/{plan.period}</span>
                </div>
                {plan.id === "biannual" && <p className="text-xs font-semibold text-primary">€5.00/month · save 29% vs monthly</p>}
                {plan.id === "yearly" && <p className="text-xs font-semibold text-primary">€4.17/month · save 40% vs monthly</p>}
                {plan.id === "lifetime" && <p className="text-xs font-semibold text-primary">Pays for itself in under 3 years</p>}
                <ul className="space-y-2 mb-6 flex-1 mt-4">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-foreground">
                      <Check className="h-3 w-3 text-primary mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button onClick={() => buy(plan.id)}
                  className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-all bg-primary text-primary-foreground hover:opacity-90 shadow-md">
                  Choose Plan
                </button>
              </div>
            ))}
          </div>

          <div className="mb-12">
            <h2 className="text-center text-lg font-bold text-foreground mb-4">Feature Comparison</h2>
            <div className="rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-4 py-3 text-foreground font-semibold w-48">Feature</th>
                      <th className="text-center px-4 py-3 text-muted-foreground font-semibold">Free</th>
                      <th className="text-center px-4 py-3 text-muted-foreground font-semibold">Standard</th>
                      <th className="text-center px-4 py-3 text-primary font-semibold">Pro</th>
                      <th className="text-center px-4 py-3 text-muted-foreground font-semibold">Enterprise</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonRows.map((row, i) => (
                      <tr key={row.feature} className={`border-b border-border/50 ${i % 2 === 0 ? "bg-card" : "bg-muted/10"}`}>
                        <td className="px-4 py-3 text-foreground text-xs font-medium">{row.feature}</td>
                        <td className="px-4 py-3 text-center"><CheckVal val={row.free} /></td>
                        <td className="px-4 py-3 text-center"><CheckVal val={row.standard} /></td>
                        <td className="px-4 py-3 text-center bg-primary/3"><CheckVal val={row.pro} /></td>
                        <td className="px-4 py-3 text-center"><CheckVal val={row.enterprise} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <h2 className="text-center text-lg font-bold text-foreground mb-2">
            <Package className="inline h-5 w-5 mr-2" />
            Image Packs
          </h2>
          <p className="text-center text-sm text-muted-foreground mb-6">
            No subscription needed. Buy extra credits on top of your 5 free daily images — they never expire.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 max-w-2xl mx-auto mb-12">
            {CREDIT_PACKS.map((pack) => (
              <div key={pack.id} className="rounded-xl border border-border bg-card p-5 text-center hover:border-primary/40 transition-colors">
                <p className="text-3xl font-extrabold text-foreground">{pack.amount}</p>
                <p className="text-sm text-muted-foreground mb-1">images</p>
                <p className="text-2xl font-bold text-primary mb-1">€{pack.price.toFixed(2)}</p>
                <button onClick={() => buy(pack.id)}
                  className="w-full rounded-lg bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-muted transition-colors shadow-sm">
                  Buy Now
                </button>
              </div>
            ))}
          </div>

          <div className="max-w-2xl mx-auto">
            <h2 className="text-lg font-bold text-foreground mb-4 text-center">Questions?</h2>
            <div className="space-y-3">
              {faqs.map((f) => (
                <div key={f.q} className="rounded-lg border border-border bg-card p-4 hover:border-primary/30 transition-colors">
                  <p className="text-sm font-semibold text-foreground">{f.q}</p>
                  <p className="text-sm text-muted-foreground mt-1">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PricingPage;
