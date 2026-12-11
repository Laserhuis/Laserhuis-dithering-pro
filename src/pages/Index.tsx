import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Layout from "@/components/Layout";
import HeroSection from "@/components/HeroSection";
import StatsBar from "@/components/StatsBar";
import WorkflowsSection from "@/components/WorkflowsSection";
import ComparisonSection from "@/components/ComparisonSection";
import BrandsMarquee from "@/components/BrandsMarquee";
import UseCasesSection from "@/components/UseCasesSection";
import FAQSection from "@/components/FAQSection";

const Index = () => {
  const [showStickyCTA, setShowStickyCTA] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowStickyCTA(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Layout>
      <HeroSection />
      <StatsBar />
      <WorkflowsSection />
      <ComparisonSection />
      <BrandsMarquee />
      <UseCasesSection />
      <FAQSection limit={6} />

      {/* Sticky mobile CTA */}
      {showStickyCTA && (
        <div className="mobile-sticky-cta md:hidden">
          <Link to="/laser-image-preparation/one-click"
            className="inline-flex items-center gap-2 rounded-full shadow-2xl px-6 py-3 text-sm font-bold text-primary-foreground hero-cta-btn">
            Try it free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </Layout>
  );
};

export default Index;
