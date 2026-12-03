// node web/hash.test.mjs
// Same vector as TestCommitHashVector in sealedauction_test.gno.
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
if (!globalThis.crypto) globalThis.crypto = webcrypto;

const { commitHash, gnotToUgnot, ugnotToGnot, tierFor } = await import("./hash.js");

assert.equal(
  await commitHash("1", "60000000", "00ff", "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5"),
  "0004523f329414ace851d419530256cd0ffa758b4fe88d8624792dd542ce748d",
);
assert.equal(gnotToUgnot("60"), "60000000");
assert.equal(gnotToUgnot("1.5"), "1500000");
assert.equal(gnotToUgnot("0.000001"), "1");
assert.throws(() => gnotToUgnot("1.0000001"));
assert.throws(() => gnotToUgnot("0"));
assert.equal(ugnotToGnot("1500000"), "1.5");
// same expectations as TestStandardDeposits in sealedauction_test.gno
assert.equal(tierFor("21000000"), "50000000");
assert.equal(tierFor("1"), "1000000");
assert.equal(tierFor("20000000"), "20000000");
assert.equal(tierFor("20000000000"), null);
console.log("hash.test.mjs: all good");
