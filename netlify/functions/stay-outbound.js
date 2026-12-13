// This is an outbound-click event. It does not observe availability or a booking.
const listings = new Set(["studio-terrasse", "terrasse-vue-mer", "les-arenes-862"]);
const sources = new Set(["facebook", "instagram", "tiktok", "youtube", "google", "site", "autre", "non-tague"]);
const done = statusCode => ({ statusCode, headers: { "Cache-Control": "no-store" }, body: "" });

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return done(405);
  const origin = event.headers?.origin;
  let ownOrigin;
  try { ownOrigin = new URL(event.rawUrl).origin; } catch { return done(403); }
  if (origin !== ownOrigin) return done(403);
  if (event.isBase64Encoded || typeof event.body !== "string" || event.body.length > 128) return done(400);
  let payload;
  try { payload = JSON.parse(event.body); } catch { return done(400); }
  if (!payload || typeof payload !== "object" || Object.keys(payload).length !== 2 ||
      !listings.has(payload.logement) || !sources.has(payload.source)) return done(400);
  console.log(JSON.stringify({ event: "airbnb_outbound_click", logement: payload.logement, source: payload.source }));
  return done(204);
};
