// Records the live scenes of the Hushbid demo against the real testnet.
// A scripted signer stands in for Adena: the page calls window.adena as
// usual, and each DoContract is signed by gnokey with a test wallet.
import puppeteer from "puppeteer-core";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdirSync, readFileSync } from "node:fs";

const run = promisify(execFile);
const OUT = new URL("./clips/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
mkdirSync(OUT + "downloads", { recursive: true });

const KEYHOME = `${process.env.HOME}/.hushbid-keys`;
const PW = readFileSync(`${KEYHOME}/password.txt`, "utf8").trim();
const RPC = "https://rpc.latest.testnets.gno.land:443";
const NS = "g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz";
const HOUSE = `gno.land/r/${NS}/house/v1`;
const DESK = "https://hoangthongnguyen06.github.io/hushbid/?v=rec";
const GNOWEB = "https://latest.testnets.gno.land";
const WALLETS = {
  seller: { key: "hb-deploy", name: "Seller", address: NS },
  alice: { key: "hb-alice", name: "Alice", address: "g1mz2yangthxus0kq3lf6arv4fxxat6yu2kz3nz2" },
  bob: { key: "hb-bob", name: "Bob", address: "g1m495uvux95xhzykjj4gqpsflx2vgdrygpt6pnt" },
};
let active = WALLETS.seller;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

async function gnokey(args, stdin) {
  return new Promise((resolve) => {
    const p = execFile("gnokey", args, { maxBuffer: 1 << 22 }, (err, stdout, stderr) => resolve({ err, out: stdout + stderr }));
    if (stdin != null) { p.stdin.write(stdin); p.stdin.end(); }
  });
}
async function qrender(pkg, path) {
  const { out } = await gnokey(["query", "vm/qrender", "-data", `${pkg}:${path}`, "-remote", RPC]);
  const m = out.match(/^data: (.*)$/m);
  return m ? m[1] : "";
}
async function sign(msgs) {
  for (const m of msgs) {
    const v = m.value;
    const args = ["maketx", "call", "-home", KEYHOME, "-insecure-password-stdin", "-pkgpath", v.pkg_path, "-func", v.func];
    for (const a of v.args || []) args.push("-args", String(a));
    if (v.send) args.push("-send", v.send);
    args.push("-gas-fee", "200000ugnot", "-gas-wanted", "30000000", "-chainid", "onyx-1", "-remote", RPC, "-broadcast", active.key);
    const { out } = await gnokey(args, PW + "\n");
    log(`  ${active.name} ${v.func}(${(v.args || []).join(", ")})`, out.includes("OK!") ? "OK" : out.split("\n").find((l) => l.startsWith("Data:")));
    if (!out.includes("OK!")) {
      const msg = (out.match(/^Data: (.*)$/m) || [, "transaction failed"])[1];
      return { status: "failure", message: msg };
    }
  }
  return { status: "success", data: { hash: "signed-by-gnokey" } };
}

const SHIM = `
(() => {
  const ui = () => {
    if (document.getElementById("__wallet")) return;
    const w = document.createElement("div");
    w.id = "__wallet";
    w.style.cssText = "position:fixed;top:12px;right:12px;z-index:99999;font:600 13px Inter,system-ui,sans-serif;background:#2b1d12;color:#f6ead8;border:1px solid #c9a36b;border-radius:99px;padding:6px 12px;box-shadow:0 6px 18px rgba(0,0,0,.4);transition:background .2s";
    document.documentElement.appendChild(w);
    const c = document.createElement("div");
    c.id = "__caption";
    c.style.cssText = "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99999;max-width:1040px;width:calc(100% - 80px);font:500 21px/1.4 Inter,system-ui,sans-serif;color:#fff;background:rgba(10,6,3,.82);padding:12px 18px;border-radius:12px;text-align:center;display:none";
    document.documentElement.appendChild(c);
  };
  const paint = async (state) => {
    ui();
    const who = await window.__hbActive();
    const w = document.getElementById("__wallet");
    w.textContent = (state || "👛") + " Test wallet: " + who.name + " · " + who.address.slice(0, 8) + "…";
    w.style.background = state === "✍️" ? "#9c3d17" : state === "✅" ? "#2f6b3a" : "#2b1d12";
  };
  window.__hbPaint = paint;
  window.__hbCaption = (t) => { ui(); const c = document.getElementById("__caption"); c.textContent = t || ""; c.style.display = t ? "block" : "none"; };
  document.addEventListener("DOMContentLoaded", () => paint());
  const ok = (data, type) => ({ status: "success", type, data });
  window.adena = {
    AddEstablish: async () => ({ status: "failure", type: "ALREADY_CONNECTED" }),
    GetNetwork: async () => ok({ chainId: "onyx-1", networkName: "Onyx" }, "GET_NETWORK"),
    SwitchNetwork: async () => ok({}, "SWITCH_NETWORK"),
    AddNetwork: async () => ok({}, "ADD_NETWORK"),
    GetAccount: async () => { const w = await window.__hbActive(); return ok({ address: w.address, chainId: "onyx-1", coins: "" }, "GET_ACCOUNT"); },
    DoContract: async (req) => {
      await paint("✍️");
      const res = await window.__hbSign(JSON.stringify(req.messages));
      await paint(res.status === "success" ? "✅" : "⚠️");
      setTimeout(() => paint(), 2500);
      return res;
    },
  };
})();
`;

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
  args: ["--window-size=1280,720", "--force-color-profile=srgb", "--hide-scrollbars"],
  userDataDir: new URL("./profile/", import.meta.url).pathname,
});
const page = await browser.newPage();
await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
const cdp = await page.createCDPSession();
await cdp.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: OUT + "downloads" });
await page.exposeFunction("__hbActive", () => ({ name: active.name, address: active.address }));
await page.exposeFunction("__hbSign", async (json) => sign(JSON.parse(json)));
await page.evaluateOnNewDocument(SHIM);
page.on("pageerror", (e) => log("pageerror", e.message));

const caption = (t) => page.evaluate((t) => window.__hbCaption?.(t), t);
const as = async (who) => { active = WALLETS[who]; await page.evaluate(() => window.__hbPaint?.()).catch(() => {}); };
async function scene(name, fn) {
  log("scene", name);
  const rec = await page.screencast({ path: `${OUT}${name}.webm` });
  try { await fn(); } finally { await sleep(600); await rec.stop(); }
}
const click = async (sel) => { await page.waitForSelector(sel, { visible: true, timeout: 30000 }); await page.click(sel); };
const clickText = async (text, root = "body") => {
  const ok = await page.evaluate((text, root) => {
    const el = [...document.querySelector(root).querySelectorAll("button, [role=tab], a")].find((b) => b.offsetParent && b.textContent.trim().startsWith(text));
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.dataset.__go = "1";
    return true;
  }, text, root);
  if (!ok) throw new Error("no button " + text);
  await sleep(500);
  await page.click('[data-__go="1"]');
  await page.evaluate(() => document.querySelectorAll('[data-__go]').forEach((e) => delete e.dataset.__go));
};
const waitToast = async (re, ms = 60000) => {
  await page.waitForFunction((re) => new RegExp(re).test(document.getElementById("toast")?.textContent || ""), { timeout: ms, polling: 300 }, re);
};
const cardSel = (lot) => `#lots .card[data-lot="${lot}"]`;
async function typeSlow(sel, text) { await page.click(sel, { clickCount: 3 }); for (const ch of text) { await page.keyboard.type(ch); await sleep(140); } }
async function connect() {
  await page.goto(DESK, { waitUntil: "networkidle2" });
  await sleep(1200);
  await page.click("#connect");
  await page.waitForFunction(() => /onyx-1/.test(document.getElementById("who").textContent), { timeout: 20000 });
}
async function lotPhase(lot) {
  const j = await qrender(HOUSE, `api/lot/${lot}`);
  return j ? JSON.parse(j).phase : "";
}

// ------------------------------------------------------------------ scenes
let LOT = "";

await as("seller");
await connect();
await scene("04-board", async () => {
  await caption("The Bidding Desk: every lot has its art, its rules and a live countdown.");
  await sleep(2500);
  await page.evaluate(() => window.scrollTo({ top: 380, behavior: "smooth" }));
  await sleep(3500);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await sleep(1500);
});

await scene("05-sell", async () => {
  await caption("A seller finds a free relic. Art and rarity are generated on chain.");
  await clickText("Sell a relic");
  await sleep(1500);
  const before = await page.$$eval("#relics .card", (c) => c.length);
  await clickText("Find a relic");
  await waitToast("Find a relic: done");
  await page.waitForFunction((n) => document.querySelectorAll("#relics .card").length > n, { timeout: 30000 }, before);
  await sleep(2500);
  await caption("Listing it approves the house and opens a Vickrey auction in one transaction.");
  const cards = await page.$$("#relics .card");
  const card = cards[cards.length - 1];
  await card.evaluate((c) => c.scrollIntoView({ block: "center", behavior: "smooth" }));
  await sleep(800);
  await (await card.$("button.ghost")).click();
  await sleep(700);
  const inputs = await card.$$("input");
  for (const [i, v] of [[1, "3"], [2, "2"]]) { await inputs[i].click({ clickCount: 3 }); await inputs[i].type(v, { delay: 120 }); }
  await sleep(1200);
  const listBtn = (await card.$$("button")).at(-1);
  await listBtn.click();
  await waitToast("List for auction: done");
  await sleep(4000);
  const lots = JSON.parse(await qrender(HOUSE, "api/lots")).lots;
  LOT = lots.find((l) => l.seller === NS && l.phase === "commit").id;
  log("new lot", LOT);
  await page.reload({ waitUntil: "networkidle2" });
  await sleep(800);
  await clickText("Auctions");
  await page.waitForSelector(cardSel(LOT), { timeout: 30000 });
  await page.$eval(cardSel(LOT), (c) => c.scrollIntoView({ block: "center", behavior: "smooth" }));
  await sleep(3000);
});

async function bid(who, amount, sceneName, lines) {
  await as(who);
  await connect();
  await scene(sceneName, async () => {
    await caption(lines[0]);
    await page.waitForSelector(cardSel(LOT), { timeout: 30000 });
    await page.$eval(cardSel(LOT), (c) => c.scrollIntoView({ block: "center", behavior: "smooth" }));
    await sleep(1500);
    await clickText("Place a sealed bid", cardSel(LOT));
    await sleep(600);
    await page.$eval(`${cardSel(LOT)} .bidform input`, (i) => i.focus());
    for (const ch of amount) { await page.keyboard.type(ch); await sleep(180); }
    await sleep(2200);
    await caption(lines[1]);
    await sleep(2500);
    await clickText("Seal & commit", cardSel(LOT));
    await waitToast("Seal & commit: done");
    await sleep(3500);
    if (lines[2]) { await caption(lines[2]); await sleep(3000); }
  });
}

await bid("alice", "3", "06-alice", [
  "Alice bids 3 GNOT. Deposits are public, so this auction uses standard deposits.",
  "Everyone bidding up to 5 GNOT deposits exactly 5: the deposit reveals nothing.",
  "Her bid is hashed in the browser, the salt is saved, and she can add a reveal reminder.",
]);
await bid("bob", "2", "07-bob", [
  "Bob bids 2 GNOT.",
  "His standard deposit is 2 GNOT.",
]);

await scene("07b-gnoweb", async () => {
  await page.goto(`${GNOWEB}/r/${NS}/house/v1:lot/${LOT}`, { waitUntil: "networkidle2" });
  await sleep(800);
  await caption("On gnoweb, all anyone can see is two sealed bids.");
  await page.evaluate(() => { const t = document.querySelector("table"); if (t) t.scrollIntoView({ block: "center", behavior: "smooth" }); });
  await sleep(5000);
});

log("waiting for reveal phase");
while ((await lotPhase(LOT)) !== "reveal") await sleep(5000);

for (const [who, name] of [["alice", "08-reveal-alice"], ["bob", "08-reveal-bob"]]) {
  await as(who);
  await connect();
  await scene(name, async () => {
    await caption(who === "alice" ? "Bidding closed. Now each bidder reveals bid and salt; the realm checks the hash." : "A wrong bid or salt is rejected. Anyone who never reveals loses 10% of their deposit.");
    await page.$eval(cardSel(LOT), (c) => c.scrollIntoView({ block: "center", behavior: "smooth" }));
    await sleep(1500);
    await clickText("Reveal my", cardSel(LOT));
    await waitToast("Reveal: done");
    await sleep(3000);
    await page.reload({ waitUntil: "networkidle2" });
    await page.waitForSelector(cardSel(LOT));
    await page.$eval(cardSel(LOT), (c) => c.scrollIntoView({ block: "center", behavior: "smooth" }));
    await sleep(3000);
  });
}

log("waiting for settle phase");
while ((await lotPhase(LOT)) !== "settle") await sleep(5000);

await as("alice");
await connect();
await scene("09-settle", async () => {
  await caption("Our keeper bot settles due auctions every 10 minutes. Here it runs now.");
  await page.$eval(cardSel(LOT), (c) => c.scrollIntoView({ block: "center", behavior: "smooth" }));
  await sleep(2500);
  const { out } = await run("bash", [`${process.env.HOME}/Desktop/hushbid/scripts/keeper.sh`], {
    env: { ...process.env, KEY: "hb-keeper", GNOKEY_HOME: KEYHOME, PASSWORD_FILE: `${KEYHOME}/password.txt` },
  }).then((r) => ({ out: r.stdout })).catch((e) => ({ out: String(e.stdout || e) }));
  log("keeper:", out.trim().replace(/\n/g, " | "));
  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector(`${cardSel(LOT)} .sold`, { timeout: 30000 });
  await page.$eval(cardSel(LOT), (c) => c.scrollIntoView({ block: "center", behavior: "smooth" }));
  await caption("Alice wins. It's Vickrey, so she pays the second-highest bid: Bob's 2 GNOT.");
  await sleep(5000);
});

await scene("10-claim", async () => {
  await caption("Everyone pulls their own refund. No step loops over bidders.");
  await clickText("Claim my refund", cardSel(LOT));
  await waitToast("Claim refund: done");
  await sleep(3500);
});

await scene("11-billboard", async () => {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await caption("The auction logic is a reusable package. The Tavern Billboard uses it, unchanged, to sell a day of ad space.");
  await sleep(4500);
  await page.goto(`${GNOWEB}/r/${NS}/billboard/v1`, { waitUntil: "networkidle2" });
  await sleep(800);
  await caption("Same sealed bids, same Vickrey price, same tests: a second product from one package.");
  await sleep(4500);
});

await as("bob");
await connect();
await clickText("Claim my refund", cardSel(LOT)).catch(() => {});
await waitToast("Claim refund: done").catch(() => {});
log("done. lot", LOT);
await browser.close();
