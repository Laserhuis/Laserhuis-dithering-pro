import { useEffect, useRef, useState } from "react";

const stats = [
  { value: "20+", label: "Dithering algorithms", numeric: 20, suffix: "+" },
  { value: "22", label: "Material presets", numeric: 22, suffix: "" },
  { value: "70+", label: "Image tools", numeric: 70, suffix: "+" },
  { value: "Free", label: "3 images/day", numeric: null, suffix: "" },
  { value: "10s", label: "Avg. processing time", numeric: 10, suffix: "s" },
];

function useCountUp(target: number | null, duration = 1200, started: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started || target === null) return;
    let start = 0;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, started]);
  return count;
}

const StatItem = ({ stat, started }: { stat: typeof stats[0]; started: boolean }) => {
  const count = useCountUp(stat.numeric, 1000, started);
  const display = stat.numeric === null ? stat.value : `${count}${stat.suffix}`;

  return (
    <div className="flex flex-col items-center px-8 group">
      <span className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
        {display}
      </span>
      <span className="text-xs text-muted-foreground text-center">{stat.label}</span>
    </div>
  );
};

const StatsBar = () => {
  const ref = useRef<HTMLElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect(); } },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="border-y border-border bg-stats-bg py-6 relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <div className="container flex flex-wrap items-center justify-center gap-8 md:gap-0 md:divide-x divide-border">
        {stats.map((stat) => (
          <StatItem key={stat.label} stat={stat} started={started} />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
    </section>
  );
};

export default StatsBar;
