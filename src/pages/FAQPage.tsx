import Layout from "@/components/Layout";
import FAQSection from "@/components/FAQSection";
import { useState } from "react";
import { ALL_FAQS } from "@/seo/faq.js";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const categories = ["All", "Getting Started", "Modes & Tools", "Technical", "Pricing", "Account", "Troubleshooting"];

const allFaqs = ALL_FAQS as { cat: string; q: string; a: string }[];

const FAQPage = () => {
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState("All");

  const filtered = allFaqs.filter((f) => {
    const matchesCat = activeCat === "All" || f.cat === activeCat;
    const matchesSearch = f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const groupedCats = [...new Set(filtered.map((f) => f.cat))];

  return (
    <Layout>
      <section className="py-16 section-pattern">
        <div className="container text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-4">FAQ</p>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-8">Frequently Asked Questions</h1>

          <div className="max-w-md mx-auto mb-6">
            <input
              type="text"
              placeholder="Search questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCat(cat)}
                className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                  activeCat === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-muted"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container max-w-3xl">
          {groupedCats.map((cat) => (
            <div key={cat} className="mb-10">
              <h2 className="text-lg font-bold text-foreground mb-4">{cat}</h2>
              <Accordion type="single" collapsible className="space-y-3">
                {filtered
                  .filter((f) => f.cat === cat)
                  .map((faq, i) => (
                    <AccordionItem
                      key={i}
                      value={`${cat}-${i}`}
                      className="rounded-lg border border-border bg-card px-4"
                    >
                      <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
              </Accordion>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground">No questions match your search.</p>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default FAQPage;
