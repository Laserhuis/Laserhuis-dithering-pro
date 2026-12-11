

## Plan: Admin-Configurable Free Image Limit

### What changes
1. **`src/lib/usageLimit.ts`** — Replace hardcoded `100` with a `getDailyLimit()` function that reads from `localStorage` key `laserhuis-daily-limit` (default: 3). Add `setDailyLimit(n)` and `getDailyLimit()` exports. Update `getRemainingUses()` to use `getDailyLimit()`.

2. **`src/pages/AdminDashboard.tsx`** — Add a "Free Daily Limit" card in the quick actions sidebar with a number input and save button. On save, calls `setDailyLimit(n)`. Shows current value on load.

3. **`src/components/UsageBanner.tsx`** — Replace hardcoded `10` threshold with `getDailyLimit()` so the banner logic adapts dynamically.

4. **`src/pages/UserDashboard.tsx`** — Replace hardcoded `100` references with `getDailyLimit()` so the usage bar and text show the correct limit (e.g., "5 / 25").

### Technical detail
- `getDailyLimit()`: reads `localStorage.getItem("laserhuis-daily-limit")`, parses as int, defaults to 3 if missing/invalid.
- `setDailyLimit(n: number)`: writes to same key.
- All display points (`UsageBanner`, `UserDashboard`, tool pages) will show `used / limit` dynamically.
- Since this is localStorage-based, the admin sets it on their browser and it applies system-wide on that machine. This matches the existing client-side architecture.

