import Layout from "@/components/Layout";
import { useState } from "react";
import { Mail, Clock, Video, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const subjects = [
  "Please select a topic",
  "General Question",
  "Technical Support",
  "Billing & Subscription",
  "Feedback & Suggestions",
  "Partnership Inquiry",
  "Other",
];

const ContactPage = () => {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", orderNumber: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.subject || form.subject === subjects[0] || !form.message) {
      toast({ title: "Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    setSubmitted(true);
    toast({ title: "Message Sent!", description: "We'll get back to you within 24 hours." });
  };

  return (
    <Layout>
      <section className="py-16 section-pattern">
        <div className="container text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-4">Contact Us</p>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">Contact Us</h1>
          <p className="text-muted-foreground">Have a question or need help? We're here for you.</p>
        </div>
      </section>

      <section className="py-12">
        <div className="container max-w-5xl">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              {submitted ? (
                <div className="rounded-xl border border-border bg-card p-8 text-center">
                  <h2 className="text-xl font-bold text-foreground mb-2">Message Sent!</h2>
                  <p className="text-muted-foreground mb-4">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                  <button
                    onClick={() => { setSubmitted(false); setForm({ name: "", email: "", subject: "", orderNumber: "", message: "" }); }}
                    className="text-sm font-semibold text-primary hover:opacity-80"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6 space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Your Name <span className="text-destructive">*</span></label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Your Email <span className="text-destructive">*</span></label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    <p className="text-xs text-muted-foreground mt-1">We'll never share your email with anyone else.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Subject <span className="text-destructive">*</span></label>
                    <select
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      {subjects.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Order Number <span className="text-muted-foreground">(optional)</span></label>
                    <input
                      type="text"
                      placeholder="e.g. ORD-12345"
                      value={form.orderNumber}
                      onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
                      className="w-full rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    <p className="text-xs text-muted-foreground mt-1">If applicable, this helps us assist you faster.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Your Message <span className="text-destructive">*</span></label>
                    <textarea
                      placeholder="Please describe your question or issue in detail..."
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-6">
              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="font-semibold text-foreground mb-4">Other Ways to Reach Us</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Email</p>
                      <p className="text-sm text-muted-foreground">info@laserhuis.com</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Response Time</p>
                      <p className="text-sm text-muted-foreground">Usually within 24 hours</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Video className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Video Tutorials</p>
                      <p className="text-sm text-muted-foreground">Click here</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="font-semibold text-foreground mb-2">Before You Write</h3>
                <p className="text-sm text-muted-foreground mb-4">Check if your question is already answered:</p>
                <div className="space-y-2">
                  <Link to="/faq" className="flex items-center gap-2 text-sm text-primary hover:opacity-80 transition-opacity">
                    <ArrowRight className="h-3 w-3" /> Getting Started Guide
                  </Link>
                  <Link to="/faq" className="flex items-center gap-2 text-sm text-primary hover:opacity-80 transition-opacity">
                    <ArrowRight className="h-3 w-3" /> Frequently Asked Questions
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ContactPage;
