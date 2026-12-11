import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown, Zap, User } from "lucide-react";
import { getRemainingUses, getDailyLimit, getEffectiveLimit, syncDailyLimit } from "@/lib/usageLimit";
import { getSession, isAdmin } from "@/lib/licenseSystem";

const navItems = [
  { label: "Home", path: "/" },
  {
    label: "Prepare Image",
    children: [
      { label: "Auto", path: "/laser-image-preparation/one-click", desc: "Instant results" },
      { label: "Guided", path: "/laser-image-preparation/easy-mode", desc: "Simple sliders" },
      { label: "Expert", path: "/laser-image-preparation/advanced-mode", desc: "Full control" },
    ],
  },
  { label: "Toolset", path: "/toolset" },
  { label: "Pricing", path: "/pricing" },
  { label: "Tutorial", path: "/tutorial" },
  { label: "FAQ", path: "/faq" },
  { label: "Contact", path: "/contact" },
];

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();
  const [, setLimitVersion] = useState(0);
  useEffect(() => {
    syncDailyLimit().then(() => setLimitVersion((v) => v + 1));
  }, []);
  const remaining = getRemainingUses();
  const unlimited = getEffectiveLimit() >= 999999;
  const session = getSession();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-14 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Zap className="h-4 w-4 text-primary" />
          </div>
          <span className="text-lg font-bold text-foreground tracking-tight">Laserhuis</span>
        </Link>

        <nav className="hidden md:flex items-center gap-0.5">
          {navItems.map((item) =>
            item.children ? (
              <div key={item.label} className="relative" onMouseEnter={() => setDropdownOpen(true)} onMouseLeave={() => setDropdownOpen(false)}>
                <button className="flex items-center gap-1 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted/50">
                  {item.label}
                  <ChevronDown className="h-3 w-3" />
                </button>
                {dropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-56 rounded-xl border border-border bg-card p-1.5 shadow-xl">
                    {item.children.map((child) => (
                      <Link key={child.path} to={child.path}
                        className="flex flex-col rounded-lg px-3 py-2.5 hover:bg-muted transition-colors">
                        <span className="text-sm font-medium text-foreground">{child.label}</span>
                        <span className="text-xs text-muted-foreground">{child.desc}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link key={item.path} to={item.path!}
                className={`px-3 py-2 text-sm rounded-md transition-colors ${
                  location.pathname === item.path ? "text-foreground font-medium bg-muted/50" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}>{item.label}</Link>
            )
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a href="https://laserhuis.com" target="_blank" rel="noopener noreferrer"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #f97316, #ea580c)",
              boxShadow: "0 0 12px rgba(249,115,22,0.5), 0 0 24px rgba(249,115,22,0.2)",
            }}
            onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 0 18px rgba(249,115,22,0.7), 0 0 36px rgba(249,115,22,0.35)")}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 12px rgba(249,115,22,0.5), 0 0 24px rgba(249,115,22,0.2)")}>
            Main website
          </a>
          <div className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground">
            <div className={`h-1.5 w-1.5 rounded-full ${remaining > 0 ? "bg-green-400" : "bg-destructive"}`} />
            {unlimited ? "Unlimited" : `${remaining}/${getDailyLimit()}`} today
          </div>
          {session ? (
            <Link to={isAdmin() ? "/admin" : "/dashboard"}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
              <User className="h-3.5 w-3.5" />
              {isAdmin() ? "Admin" : "Dashboard"}
            </Link>
          ) : (
            <Link to="/login"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
              Sign In
            </Link>
          )}
        </div>

        <button className="md:hidden text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-3 space-y-1">
          {navItems.map((item) =>
            item.children ? (
              <div key={item.label}>
                <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.label}</p>
                {item.children.map((child) => (
                  <Link key={child.path} to={child.path} onClick={() => setMobileOpen(false)}
                    className="block pl-6 py-2 text-sm text-muted-foreground hover:text-foreground">{child.label}</Link>
                ))}
              </div>
            ) : (
              <Link key={item.path} to={item.path!} onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 text-sm text-muted-foreground hover:text-foreground">{item.label}</Link>
            )
          )}
          <a href="https://laserhuis.com" target="_blank" rel="noopener noreferrer"
            className="block mx-3 mt-1 rounded-lg px-4 py-2 text-sm font-semibold text-white text-center"
            style={{
              background: "linear-gradient(135deg, #f97316, #ea580c)",
              boxShadow: "0 0 12px rgba(249,115,22,0.5), 0 0 24px rgba(249,115,22,0.2)",
            }}>
            Main website
          </a>
          <div className="px-3 pt-2 border-t border-border mt-2">
            <div className="text-xs text-muted-foreground">{unlimited ? "Unlimited free processes" : `${remaining}/${getDailyLimit()} free processes remaining today`}</div>
            {session ? (
              <Link to={isAdmin() ? "/admin" : "/dashboard"} onClick={() => setMobileOpen(false)}
                className="block mt-2 text-sm text-primary font-medium">Dashboard</Link>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)}
                className="block mt-2 text-sm text-primary font-medium">Sign In</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
