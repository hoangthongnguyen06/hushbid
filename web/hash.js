// Commitment helpers shared by the page and the test.
// Must match sealedauction.CommitHash in Gno:
//   hex(sha256("hushbid/v1|<auctionID>|<bid>|<salt>|<bidder>"))

export const HASH_DOMAIN = "hushbid/v1";

export async function commitHash(auctionId, bidUgnot, salt, bidder) {
  const pre = [HASH_DOMAIN, String(auctionId), String(bidUgnot), salt, bidder].join("|");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pre));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function newSalt(bytes = 16) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// "1.5" GNOT -> "1500000" ugnot, without floating point.
export function gnotToUgnot(input) {
  const s = String(input).trim();
  if (!/^\d+(\.\d{1,6})?$/.test(s)) throw new Error("Use a number with at most 6 decimals");
  const [whole, frac = ""] = s.split(".");
  const u = BigInt(whole) * 1000000n + BigInt((frac + "000000").slice(0, 6));
  if (u <= 0n) throw new Error("Amount must be positive");
  return u.toString();
}

export function ugnotToGnot(u) {
  const v = BigInt(u);
  const whole = v / 1000000n;
  const frac = (v % 1000000n).toString().padStart(6, "0").replace(/0+$/, "");
  return frac ? `${whole}.${frac}` : `${whole}`;
}

// Mirrors sealedauction.StandardTiers (ugnot).
export const STANDARD_TIERS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].map((g) => BigInt(g) * 1000000n);

// Smallest standard deposit that covers the bid, or null.
export function tierFor(bidUgnot) {
  const b = BigInt(bidUgnot);
  return STANDARD_TIERS.find((t) => t >= b)?.toString() ?? null;
}
