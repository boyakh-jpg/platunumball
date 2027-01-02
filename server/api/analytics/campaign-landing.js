import { getSupabaseAdminClient } from "../_supabaseAuth.js";
import { allowRequestMethod, readJsonBody, sendJson } from "../_supabaseAdmin.js";
import { isCampaignLandingLabel } from "../../../shared/lib/campaignLanding.js";

export function createCampaignLandingHandler(getClient = getSupabaseAdminClient) {
  return async function handler(request, response) {
    if (!allowRequestMethod(request, response, ["POST"])) return;
    const origin = request.headers?.origin;
    const contentType = String(request.headers?.["content-type"] ?? "").split(";")[0].trim();
    const fetchSite = request.headers?.["sec-fetch-site"];
    if (origin !== "https://boxtier.kr" || (fetchSite && fetchSite !== "same-origin")) {
      return sendJson(response, 403, { error: "campaign_origin_not_allowed" });
    }
    if (contentType !== "application/json") {
      return sendJson(response, 415, { error: "campaign_json_required" });
    }
    let body;
    try {
      body = await readJsonBody(request, { maxBytes: 200, maxStringLength: 64 });
    } catch (error) {
      return sendJson(response, error.statusCode || 400, { error: "campaign_invalid_body" });
    }
    if (!body || Object.keys(body).length !== 1 || !isCampaignLandingLabel(body.campaign)) {
      return sendJson(response, 400, { error: "campaign_invalid_label" });
    }
    try {
      const { error } = await getClient().rpc("rankball_record_campaign_landing", {
        p_campaign: body.campaign,
      });
      if (error) throw error;
      return sendJson(response, 200, { ok: true });
    } catch {
      return sendJson(response, 503, { error: "campaign_record_unavailable" });
    }
  };
}

export default createCampaignLandingHandler();
