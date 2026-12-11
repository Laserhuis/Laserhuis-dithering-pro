import { getRemainingUses, getResetTime, getDailyLimit } from "@/lib/usageLimit";
import { AlertCircle, Zap } from "lucide-react";

const UsageBanner = () => {
  const remaining = getRemainingUses();
  const resetTime = getResetTime();
  const limit = getDailyLimit();

  if (remaining >= Math.min(10, limit)) return null;

  return (
    <div className={`rounded-lg border px-4 py-3 flex items-center gap-3 text-sm ${
      remaining === 0
        ? "border-destructive/40 bg-destructive/10 text-destructive"
        : "border-warning/40 bg-warning/10 text-warning"
    }`}>
      {remaining === 0 ? (
        <>
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>Daily limit reached. Resets in <strong>{resetTime}</strong>.</span>
        </>
      ) : (
        <>
          <Zap className="h-4 w-4 shrink-0" />
          <span><strong>{remaining}</strong> free {remaining === 1 ? "process" : "processes"} remaining today. Resets in {resetTime}.</span>
        </>
      )}
    </div>
  );
};

export default UsageBanner;
