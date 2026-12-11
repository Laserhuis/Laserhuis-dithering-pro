import { toast } from "sonner";
import { getSession } from "@/lib/licenseSystem";

/**
 * Friendly, dismissible upgrade prompt shown after a successful download
 * (the moment the user has just received value). Never shown to active
 * subscribers and at most once per browser session. It never blocks anything.
 */
export function showUpgradeNudge() {
  try {
    if (getSession()?.status === "active") return;
    if (sessionStorage.getItem("laserhuis_nudge_shown")) return;
    sessionStorage.setItem("laserhuis_nudge_shown", "1");
  } catch { return; }
  window.setTimeout(() => {
    toast("Happy with the result?", {
      description: "Go unlimited with LaserHuis Pro from €4.17/month (yearly). Two ruined slate tiles cost more than a month of Pro.",
      duration: 9000,
      action: { label: "See plans", onClick: () => { window.location.href = "/pricing?utm_source=app&utm_medium=nudge&utm_campaign=after-download"; } },
    });
  }, 1200);
}
