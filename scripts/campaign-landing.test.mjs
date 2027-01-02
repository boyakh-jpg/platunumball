import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { getCampaignLandingLabel } from "../shared/lib/campaignLanding.js";
import { createCampaignLandingTracker } from "../src/lib/campaignLanding.js";
import { createCampaignLandingHandler } from "../server/api/analytics/campaign-landing.js";

const search = "?utm_source=vibecrew&utm_medium=sidebar_promo&utm_campaign=crew_2027_01&utm_content=boxtier";
const path = "/app/receipt";
const testSearch = search.replace("utm_content=boxtier", "utm_content=boxtier_test");

test("only exact registered banner and isolated test tags are recognized", () => {
  assert.equal(getCampaignLandingLabel(path, search), "vibecrew_2027_01");
  assert.equal(getCampaignLandingLabel(path, testSearch), "vibecrew_2027_01_test");
  assert.equal(getCampaignLandingLabel("/app", search), "");
  assert.equal(getCampaignLandingLabel(path, search.replace("crew_2027_01", "unknown")), "");
  assert.equal(getCampaignLandingLabel(path, search + "&utm_content=boxtier"), "");
  assert.equal(getCampaignLandingLabel(path, ""), "");
});

test("deduplicates concurrent mounts and same-tab refresh without sending a user identifier", async () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  const calls = [];
  const options = {
    hostname: "boxtier.kr", storage,
    fetchImpl: async (url, init) => {
      calls.push([url, init]);
      return { ok: true, json: async () => ({ ok: true }) };
    },
  };
  const track = createCampaignLandingTracker();
  await Promise.all([track(path, search, options), track(path, search, options)]);
  await createCampaignLandingTracker()(path, search, options);
  await track(path, search, { ...options, hostname: "localhost" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], "/api/analytics/campaign-landing");
  assert.deepEqual(JSON.parse(calls[0][1].body), { campaign: "vibecrew_2027_01" });
  assert.equal(calls[0][1].credentials, "omit");
  await track(path, testSearch, options);
  assert.equal(calls.length, 2);
});

test("a rejected request does not mark the tab as recorded", async () => {
  const track = createCampaignLandingTracker();
  const options = { hostname: "boxtier.kr", fetchImpl: async () => ({ ok: false }) };
  assert.equal(await track(path, search, options), false);
  assert.equal(await track(path, search, { ...options, fetchImpl: async () => ({ ok: true, json: async () => ({ ok: true }) }) }), true);
});

function response() {
  return { statusCode: 0, payload: null, setHeader() {}, status(code) { this.statusCode = code; return this; }, json(payload) { this.payload = payload; } };
}

test("server accepts only fixed labels from the production origin, with no private details in RPC", async () => {
  const calls = [];
  const handler = createCampaignLandingHandler(() => ({
    rpc: async (name, args) => { calls.push([name, args]); return { error: null }; },
  }));
  const valid = { method: "POST", headers: { origin: "https://boxtier.kr", "content-type": "application/json", "sec-fetch-site": "same-origin" }, body: { campaign: "vibecrew_2027_01" } };
  for (const [request, expected] of [
    [{ ...valid, method: "GET" }, 405],
    [{ ...valid, headers: { ...valid.headers, origin: "https://other.example" } }, 403],
    [{ ...valid, headers: { ...valid.headers, "sec-fetch-site": "cross-site" } }, 403],
    [{ ...valid, body: { campaign: "unknown" } }, 400],
    [{ ...valid, body: { campaign: "vibecrew_2027_01", user: "fake" } }, 400],
    [valid, 200],
  ]) {
    const result = response();
    await handler(request, result);
    assert.equal(result.statusCode, expected);
  }
  assert.deepEqual(calls, [["rankball_record_campaign_landing", { p_campaign: "vibecrew_2027_01" }]]);
});

test("aggregate migration is private and route is covered by shared public API guard", async () => {
  const sql = await readFile(new URL("../supabase/migrations/20270102025253_campaign_landing_daily.sql", import.meta.url), "utf8");
  const api = await readFile(new URL("../api/index.js", import.meta.url), "utf8");
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /revoke all on function[\s\S]*from public, anon, authenticated/i);
  assert.match(sql, /on conflict \(campaign, landing_date\) do update[\s\S]*landing_count \+ 1/i);
  assert.match(api, /"\/analytics\/campaign-landing", route\(campaignLanding, \["POST"\], "publicRead"\)/);
});
