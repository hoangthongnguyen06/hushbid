// Renders the static slides of the demo to PNG (1280x720).
import puppeteer from "puppeteer-core";
import { readFileSync, mkdirSync } from "node:fs";

const OUT = new URL("./slides/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const logo = "data:image/svg+xml;base64," + Buffer.from(readFileSync(`${process.env.HOME}/Desktop/hushbid/brand/logo.svg`)).toString("base64");

const base = `
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,800&family=Inter:wght@400;500;600&family=JetBrains+Mono&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box} html,body{margin:0;width:1280px;height:720px;overflow:hidden}
  body{background:radial-gradient(circle at 28% 30%,#3a2516,#1c120b 60%,#110a06);color:#f6ead8;font:400 26px/1.45 Inter,system-ui,sans-serif;padding:72px 96px}
  h1{font:800 92px/1 Fraunces,Georgia,serif;margin:0} h2{font:700 54px/1.1 Fraunces,Georgia,serif;margin:0 0 34px}
  .muted{color:#b59d84} .gold{color:#e7b98a} .mono{font-family:"JetBrains Mono",monospace}
  .row{display:flex;gap:22px;align-items:center}
  .steps4{display:grid;grid-template-columns:1fr auto 1fr auto 1fr auto 1fr;gap:14px;align-items:stretch}
  .steps4 .arrow{align-self:center}
  .steps4 .mono{font-size:19px;word-break:break-all}
  .step{flex:1;min-width:0;background:#211912;border:1px solid #3a2c20;border-radius:18px;padding:24px 22px;min-height:230px}
  .step b{display:block;font:700 30px Fraunces,Georgia,serif;margin:10px 0 8px;color:#f6ead8}
  .num{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#9c3d17;color:#fff;font-weight:600}
  .arrow{color:#c9a36b;font-size:34px}
  .tx{display:grid;grid-template-columns:200px 1fr 220px;gap:16px;padding:18px 22px;border-bottom:1px solid #3a2c20;font-size:24px}
  .panel{background:#211912;border:1px solid #3a2c20;border-radius:18px;overflow:hidden}
  ul{margin:0;padding:0;list-style:none} li{padding:14px 0;border-bottom:1px solid #3a2c20;display:flex;gap:16px} li span:first-child{width:44px;flex:none}
  .bad{color:#f08a8a} .good{color:#7fc28b}
</style>`;

const slides = {
  "01-title": `<div style="display:flex;flex-direction:column;justify-content:center;height:100%;gap:26px">
    <img src="${logo}" width="150" height="150">
    <h1>Hushbid</h1>
    <div class="gold" style="font-size:38px">Sealed-bid NFT auctions on Gno.land</div>
    <div class="muted">Commit a hash. Reveal later. Nobody sees a bid early.</div></div>`,
  "02-problem": `<h2>On-chain auctions leak every bid</h2>
    <div class="panel">
      <div class="tx muted" style="font-size:19px"><span>BLOCK</span><span>CALL</span><span>BID</span></div>
      <div class="tx"><span class="mono">1,204,550</span><span>Alice · Bid(lot 7)</span><span>59 GNOT</span></div>
      <div class="tx"><span class="mono">1,204,551</span><span>Carol · Bid(lot 7)</span><span>59.5 GNOT</span></div>
      <div class="tx" style="border:0"><span class="mono bad">1,204,552</span><span class="bad">Sniper · Bid(lot 7) — last block</span><span class="bad">59.6 GNOT 🏆</span></div>
    </div>
    <p class="muted" style="margin-top:30px">Everyone sees every bid, so the winner is whoever waits for the last block and adds one coin.</p>`,
  "03-idea": `<h2>Commit, then reveal</h2>
    <div class="steps4">
      <div class="step"><span class="num">1</span><b>Commit</b><span class="muted">send <span class="mono gold">sha256(lot | bid | salt | you)</span> + a deposit</span></div><span class="arrow">→</span>
      <div class="step"><span class="num">2</span><b>Reveal</b><span class="muted">send bid + salt; the realm re-hashes and checks</span></div><span class="arrow">→</span>
      <div class="step"><span class="num">3</span><b>Settle</b><span class="muted">anyone closes it; highest bid wins (Vickrey: pays 2nd)</span></div><span class="arrow">→</span>
      <div class="step"><span class="num">4</span><b>Claim</b><span class="muted">each bidder pulls their refund</span></div>
    </div>
    <p class="muted" style="margin-top:34px">Until reveal, the chain holds only a hash. No bid to read, no bid to snipe.</p>`,
  "12-tech": `<h2>Under the hood</h2><ul>
    <li><span>🔒</span><span>Address and lot are inside the hash: commitments can't be copied or replayed.</span></li>
    <li><span>🪙</span><span>Standard deposits (1, 2, 5, 10… GNOT): a deposit only reveals a shared band.</span></li>
    <li><span>⚖️</span><span>Never reveal? 10% to the seller. Reveal above your deposit? Rejected.</span></li>
    <li><span>⚡</span><span>O(1) per action, pull refunds: a crowded auction costs the same gas.</span></li>
    <li><span>📦</span><span>One package <span class="mono gold">sealedauction</span>, two products: NFT house + Billboard.</span></li>
    <li style="border:0"><span>🤖</span><span>Keeper bot, on-chain SVG art, JSON API via Render, tests for every rule.</span></li></ul>`,
  "13-end": `<div style="display:flex;flex-direction:column;justify-content:center;height:100%;gap:22px">
    <div class="row"><img src="${logo}" width="96" height="96"><h1 style="font-size:76px">Hushbid</h1></div>
    <div class="gold" style="font-size:36px">Bid quietly. Win fairly.</div>
    <div style="font-size:24px;line-height:1.8">🖥 hoangthongnguyen06.github.io/hushbid<br>💻 github.com/hoangthongnguyen06/hushbid<br>⛓ latest.testnets.gno.land/r/g1gk2p…jrnz/house/v1</div>
    <div class="muted" style="font-size:18px;margin-top:18px">Recorded live on the Gno.land Onyx testnet with test wallets. A scripted signer stands in for the Adena popup; every transaction shown is real.</div></div>`,
};

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true, defaultViewport: { width: 1280, height: 720 },
  userDataDir: new URL("./profile-slides/", import.meta.url).pathname,
});
const page = await browser.newPage();
for (const [name, body] of Object.entries(slides)) {
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8">${base}</head><body>${body}</body></html>`, { waitUntil: "load", timeout: 60000 });
  await page.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: `${OUT}${name}.png` });
  console.log("slide", name);
}
await browser.close();
