const VIBECREW_UTM = Object.freeze({
  utm_source: "vibecrew",
  utm_medium: "sidebar_promo",
  utm_campaign: "crew_2027_01",
});

export const CAMPAIGN_LANDING_LABELS = Object.freeze([
  "vibecrew_2027_01",
  "vibecrew_2027_01_test",
]);

export function isCampaignLandingLabel(value) {
  return CAMPAIGN_LANDING_LABELS.includes(value);
}

export function getCampaignLandingLabel(pathname, search) {
  if (pathname !== "/app/receipt" && pathname !== "/app/receipt/") return "";
  const params = new URLSearchParams(search);
  for (const [key, value] of Object.entries(VIBECREW_UTM)) {
    const values = params.getAll(key);
    if (values.length !== 1 || values[0] !== value) return "";
  }
  const contents = params.getAll("utm_content");
  if (contents.length !== 1) return "";
  if (contents[0] === "boxtier") return CAMPAIGN_LANDING_LABELS[0];
  if (contents[0] === "boxtier_test") return CAMPAIGN_LANDING_LABELS[1];
  return "";
}
