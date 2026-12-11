import Layout from "@/components/Layout";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { isAdmin, login, requestPasswordReset } from "@/lib/licenseSystem";
import { useToast } from "@/hooks/use-toast";
import { CircleHelp, LogIn } from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const session = await login(email, password);
      if (session) {
        toast({ title: "Welcome!", description: `Logged in as ${session.email}` });
        navigate(isAdmin() ? "/admin" : "/dashboard");
      } else {
        toast({ title: "Login Failed", description: "Invalid email or password.", variant: "destructive" });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!email) {
      toast({ title: "Enter your email", description: "Fill in your email address first.", variant: "destructive" });
      return;
    }
    const { error } = await requestPasswordReset(email);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else toast({ title: "Check your email", description: "We sent you a link to reset your password." });
  };

  return (
    <Layout>
      <section className="py-20">
        <div className="container max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-2">Sign In</h1>
            <p className="text-sm text-muted-foreground">Access your dashboard and subscription</p>
          </div>
          <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-sm">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email" className={inputClass} />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="block text-sm font-medium text-foreground">Password</label>
                <button type="button" onClick={handleForgot} className="text-xs text-primary hover:underline">
                  Forgot Password?
                </button>
              </div>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" autoComplete="current-password" className={inputClass} />
            </div>
            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50">
              <LogIn className="h-4 w-4" />
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
          <div className="mt-6 text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/signup" className="text-primary font-semibold hover:underline">Create Account</Link>
            </p>
            <div className="flex items-center gap-2 justify-center p-3 rounded-lg bg-primary/5 border border-primary/10">
              <CircleHelp className="h-4 w-4 text-primary shrink-0" />
              <p className="text-[10px] text-muted-foreground text-left">
                <strong>Windows Users:</strong> Simply "Create Account" using your license email. Your subscription will link automatically.
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default LoginPage;
