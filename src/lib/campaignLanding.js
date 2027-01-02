import { getCampaignLandingLabel } from "../../shared/lib/campaignLanding.js";

export function createCampaignLandingTracker() {
  const pending = new Map();
  const recorded = new Set();

  return async function track(pathname, search, { hostname, storage, fetchImpl }) {
    if (hostname !== "boxtier.kr") return false;
    const campaign = getCampaignLandingLabel(pathname, search);
    if (!campaign) return false;
    const key = `boxtier:campaign-landing:${campaign}`;

    if (recorded.has(campaign)) return false;
    try {
      if (storage?.getItem(key) === "1") return false;
    } catch {
      // Storage may be blocked. Fall back to deduplication in this document.
    }
    if (pending.has(campaign)) return pending.get(campaign);

    const request = Promise.resolve().then(async () => {
      try {
        const response = await fetchImpl("/api/analytics/campaign-landing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ campaign }),
          credentials: "omit",
          mode: "same-origin",
          keepalive: true,
        });
        if (!response.ok) return false;
        const result = await response.json();
        if (result?.ok !== true) return false;
        recorded.add(campaign);
        try { storage?.setItem(key, "1"); } catch { /* optional session storage */ }
        return true;
      } catch {
        // Analytics failure must never interrupt the receipt.
        return false;
      } finally {
        pending.delete(campaign);
      }
    });

    pending.set(campaign, request);
    return request;
  };
}

const track = createCampaignLandingTracker();

export function trackCampaignLanding(pathname, search) {
  if (typeof window === "undefined") return;
  let storage;
  try { storage = window.sessionStorage; } catch { /* storage disabled */ }
  return track(pathname, search, {
    hostname: window.location.hostname,
    storage,
    fetchImpl: window.fetch.bind(window),
  });
}
