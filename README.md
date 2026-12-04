<p align="center"><img src="brand/logo.svg" width="120" alt="Hushbid logo: a wax seal stamped with an auction gavel" /></p>

# Hushbid — sealed-bid NFT auctions on Gno.land

Hushbid is a quiet auction house for GRC721 NFTs. Bidders **commit** a hash of their bid, then **reveal** it after bidding closes. Nobody can see a bid early, so nobody can outbid by one coin at the last block or read the room. It supports first-price and **Vickrey** (second-price) auctions.

Built for the [Gnome Tavern hackathon](https://dorahacks.io/hackathon/gnome-tavern).

| Piece | Path | What it is |
|---|---|---|
| `sealedauction` | `gno.land/p/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/sealedauction/v1` | Pure, reusable commit-reveal auction logic. No coins, no tokens: any realm can import it. |
| `house` | `gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house/v1` | The auction house realm. Escrows NFTs and GNOT deposits, renders the board. |
| `relics` | `gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/relics/v1` | **Tavern Relics**, a demo GRC721 collection: free minting, generated SVG art, three rarities. |
| `billboard` | `gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/billboard/v1` | **Tavern Billboard**: one line and one link above the tavern for 24h, sold by sealed-bid Vickrey auction. The second app built on `sealedauction`. |
| keeper | [`scripts/keeper.sh`](scripts/keeper.sh), [workflow](.github/workflows/keeper.yml) | A GitHub Actions bot that checks every 5 minutes, settles due lots and keeps a billboard slot open. |
| web helper | [`web/`](web/) | The **Bidding Desk**: browse lots, list a relic, bid and reveal. Hashes locally, signs with Adena. |

[![Watch the Hushbid demo](https://img.youtube.com/vi/mYLl83VZoCw/maxresdefault.jpg)](https://youtu.be/mYLl83VZoCw)

## Live on Gno.land testnet (Onyx, `onyx-1`)

- **Bidding Desk: https://hoangthongnguyen06.github.io/hushbid/**
- Auction board on gnoweb: [https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house/v1](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house/v1)
- Tavern Relics gallery: [https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/relics/v1](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/relics/v1)
- Tavern Billboard: [https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/billboard/v1](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/billboard/v1)
- Auction logic package: [https://latest.testnets.gno.land/p/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/sealedauction/v1](https://latest.testnets.gno.land/p/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/sealedauction/v1)
- **Demo video (2 min): https://youtu.be/mYLl83VZoCw**

**Already run end to end on chain** (first version, `house` without `/v1`):

- [Lot #1](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house:lot/1): a Vickrey auction with 3 CLI wallets. Alice deposited 5 GNOT and Bob 3, both sealed. Alice first tried to reveal a different bid and the chain rejected it (`bid and salt do not match the commitment`). Then Alice revealed 3 and Bob revealed 2. Alice won and paid **2 GNOT, the second price**. Everyone claimed their refund and the escrow ended at 0.
- [Lot #2](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house:lot/2): bid through the Bidding Desk with a real Adena wallet. The sealed 1.5 GNOT bid won and paid 1.2 GNOT (second price), and 1.8 GNOT came back on Claim.

**And on `house/v1`:**

- [Lot #2](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house/v1:lot/2): the penalty, for real. An Adena bidder deposited 1.95 GNOT and never revealed. The keeper settled the lot with no sale, the bidder claimed back 1.755 GNOT, and the 10% went to the seller.
- [Lot #3](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house/v1:lot/3): a relic listed from the **Sell a relic** tab with Adena (approve + list in one signature), standard deposits on. A single sealed bid of 1.5 GNOT won and paid the 1 GNOT reserve.
- [Lot #4](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house/v1:lot/4): the auction in the demo video. Alice bid 3 and Bob 2, both depositing a standard tier; Alice won and paid **2 GNOT**, Bob's bid.
- **Open now:** lots [#6](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house/v1:lot/6), [#7](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house/v1:lot/7) and [#8](https://latest.testnets.gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house/v1:lot/8), with bidding open for 3, 5 and 7 days. Grab test GNOT from the faucet and place a sealed bid on the [Bidding Desk](https://hoangthongnguyen06.github.io/hushbid/).

## How an auction works

```
 seller                 house realm                          bidders
   │ Approve(house, id)     │                                    │
   │ CreateAuction ───────▶ │ NFT escrowed       ◀── Commit(hash) + deposit
   │                        │  ── commit window closes ──        │
   │                        │ checks sha256      ◀── Reveal(bid, salt)
   │                        │  ── reveal window closes ──        │
   │      ◀── price ─────── │ Settle (anyone)  ── NFT ──▶ winner │
   │                        │                  ◀── Claim (each bidder)
```

1. **Commit.** A bidder sends `sha256("hushbid/v1|<lot>|<bid>|<salt>|<bidder address>")` plus a deposit.
2. **Reveal.** After the commit window the bidder sends `bid` and `salt`. The realm recomputes the hash.
3. **Settle.** Anyone can close the auction. The highest valid bid wins; ties go to whoever committed first. In Vickrey mode the winner pays the second-highest bid, or the reserve if no other bid reached it.
4. **Claim.** Each bidder pulls their own refund: winner gets `deposit − price`, other revealers get their full deposit, and non-revealers get `deposit − 10%`.

## Design decisions (the interesting part)

**Over-deposit hides the bid.** Coins sent with a transaction are public. If the deposit had to equal the bid, the "sealed" bid would be readable on chain. So the deposit only has to be *at least* the bid: bid 60, deposit 100, get 40 back. Observers learn an upper bound, nothing more. The web helper defaults the deposit to 1.5× the bid and shows how much cover it gives.

**Standard deposits close the remaining leak (optional per auction).** Even with over-depositing, a deposit is an upper bound on the bid. With `standardDeposits` on, the realm only accepts deposits from a fixed 1-2-5 series (1, 2, 5, 10, 20, 50… GNOT). Everyone bidding between 21 and 50 GNOT sends exactly 50, so deposits reveal only a band that every bidder in it shares. The Bidding Desk picks the tier for you.

| What an observer sees | Plain sealed bid | Over-deposit | Standard deposits |
|---|---|---|---|
| The bid itself | hidden | hidden | hidden |
| Upper bound on the bid | = bid | your chosen deposit | shared band (e.g. ≤ 50) |
| Bids in the same band tell apart? | yes | yes, by deposit | **no** |

**The bidder's address is inside the hash.** Commitments are public. Without the address, someone could copy your hash and reveal it as theirs after you reveal. With it, a copied hash can never be opened by anyone else (`TestCopiedCommitCannotBeRevealed`).

**The lot ID is inside the hash too.** A commitment from one auction cannot be replayed in another.

**Not revealing costs 10%.** Without a penalty, a griefer could commit huge fake deposits to scare others off and walk away for free. The forfeited 10% goes to the seller.

**A reveal above the deposit is rejected.** Otherwise someone could commit a high bid with a tiny deposit and win without being able to pay.

**No loops over bidders.** The leader and the second price are updated with constant work on each reveal (plus one tree lookup), and the penalty pool is a running sum. `Settle` never iterates, and refunds are pulled by each bidder with `Claim`, so a crowded auction can't push settlement out of gas. A hard cap of 50 bidders per lot keeps `Render` bounded too. [Measured below](#gas-with-1-10-and-50-bidders).

### Gas with 1, 10 and 50 bidders

[`bench/`](bench/) runs three full Vickrey auctions (1, 10 and 50 bidders) on an in-memory gno.land node from gnolang/gno's integration harness (`chain/mainnet` branch, the code Onyx runs), and records `GAS USED` for every transaction. Each bid is higher than the one before, so every reveal takes the lead: the worst case for `Reveal`.

| Action | 1 bidder | 10 bidders | 50 bidders | 1 → 50 |
|---|---:|---:|---:|---:|
| Commit (first bid) | 8,079,939 | 7,927,910 | 8,627,234 | +7% |
| Commit (last bid) | 8,079,939 | 9,867,842 | 11,527,348 | +43% |
| Reveal (first) | 7,957,605 | 8,578,662 | 9,727,847 | +22% |
| Reveal (last) | 7,957,605 | 9,174,613 | 10,523,649 | +32% |
| **Settle** | 14,037,309 | 15,355,554 | 16,439,839 | **+17%** |
| Claim (loser) | – | 7,221,367 | 7,669,570 | |
| Claim (winner) | 6,628,860 | 7,222,366 | 7,668,050 | +16% |

50× the bidders costs 1.2–1.4× the gas, the slow growth of an AVL tree lookup. A settlement that looped over bidders would grow about 50×. The heaviest call, `Settle` with 50 bidders, uses 16.4M gas: about half the 30M gas the Bidding Desk asks for.

Reproduce it with a gnolang/gno checkout:

```sh
python3 bench/gen_gas_txtar.py
bench/run.sh ~/src/gno        # about 5 minutes; writes bench/results.md
```

**Only direct user calls can commit.** `unsafe.OriginSend()` describes coins that really reached the realm only when an EOA calls it directly; `Commit` rejects anything else.

**Relic art is generated on chain.** Each relic's SVG card (item, background, sparkles, rarity frame) is derived from `sha256(token id)`. gnoweb shows it as a `data:image/svg+xml` image, the Bidding Desk reads it from `Render("svg/<id>")`, and the rarity (Common, ✨ Rare ~18%, 👑 Legendary ~4%) is fixed before anyone mints.

**"What do I own?" without scanning.** A grc721 extension hook keeps an owner → tokens index current on every mint and transfer, including transfers into and out of auction escrow. The Bidding Desk's sell tab is one lookup.

**A JSON API through `Render`.** `house:api/lots`, `house:api/lot/<id>`, `relics:api/owner/<addr>` and `relics:svg/<id>` serve the web app over plain `vm/qrender` queries, with no indexer. Sealed bid amounts never appear in them (`TestStandardDepositsAndAPI`).

**Any GRC721 collection can plug in.** A collection realm registers itself once with `house.RegisterCollection(cross(cur), Token)`. The house checks the token was created by the calling realm, so nobody can register someone else's collection. Escrow uses the standard approve-then-`RealmTeller` flow from `p/nt/grc721/v0`.

**Hashing never touches a node.** gnoweb can't compute a hash, and asking a node to compute it (`HashFor` via a query) would leak your bid to that node. The web helper hashes with WebCrypto in your browser, saves the salt locally *before* sending, and downloads a backup file.

### Known limits

- Deposits are public, so the deposit is an upper bound on the bid. Bid with generous cover.
- The number of bidders and commit timing are public.
- In Vickrey mode a seller could reveal a shill bid from another wallet to raise the second price. They lock their own deposit to do it, and the shill bid could win. This is a known limit of on-chain second-price auctions.
- Commit is `maketx call` only (no `maketx run` or realm-to-realm commits), on purpose.

## One package, two products

`sealedauction` knows nothing about NFTs. The auction house uses it to sell GRC721 tokens. The **Tavern Billboard** uses it, unchanged, to sell 24 hours of ad space:

| | Auction house | Tavern Billboard |
|---|---|---|
| What is sold | a GRC721 token | one line + one https link for 24h |
| Escrow | NFT + GNOT deposits | GNOT deposits only |
| Who opens an auction | any NFT holder | anyone, once the previous slot is settled |
| Proceeds | the seller | the Hushbid project |
| Shared code | `sealedauction` commit, reveal, Vickrey, penalties, standard deposits | same |

The billboard renders the winner's text as escaped plain text and only accepts `https://` links without markdown-breaking characters, so a winner cannot inject markup into gnoweb (`TestBillboardSlot`).

## Keeper bot and reveal reminders

Two chores used to need a human: someone has to call `Settle` after the reveal window, and bidders forget to come back and reveal.

- **Keeper.** [`.github/workflows/keeper.yml`](.github/workflows/keeper.yml) runs [`scripts/keeper.sh`](scripts/keeper.sh) every 5 minutes. GitHub's cron is best effort, so each run keeps watch for about 5.5 hours and then starts the next one itself; a cron every 2 hours restarts the chain if a hand-over ever fails. It reads `api/lots` and `api/state` through `vm/qrender`, settles every lot that is due, settles the billboard slot and opens the next one. After a slot closes with no bids it waits 6 hours before opening another, so an empty billboard doesn't burn gas all day; anyone can open one sooner from the Bidding Desk. It only makes calls anyone could make, using its own low-balance key (a GitHub secret), so the worst a leaked key can do is waste a little gas.
- **Reminders.** After you commit, the Bidding Desk offers **📅 Add reveal reminder**: an `.ics` calendar event covering your reveal window, with an alarm when it opens.

The penalty still works when people forget. On v1 lot #2 a bidder never revealed, the keeper settled it, and 10% of their deposit went to the seller.

## Using it

### Sell
On the [Bidding Desk](https://hoangthongnguyen06.github.io/hushbid/), open **Sell a relic**, press **Find a relic (free)**, pick it, set the reserve and timings, then **List for auction**. Approve and CreateAuction go out as one transaction with one signature.

From the CLI: `relics.Mint()`, then `relics.Approve(<house address>, <id>)`, then `house.CreateAuction("<relics realm>.RELIC", "<id>", <reserve ugnot>, <commit min>, <reveal min>, <vickrey>, <standardDeposits>)`.

### Bid
On the **Auctions** tab, press **Place a sealed bid** on a lot, enter your bid, then **Seal & commit**. The deposit is filled in for you: the standard tier, or 1.5× your bid. The salt is saved in the browser and downloaded as a backup. Before asking Adena to sign, the desk checks your balance covers the deposit and fee. When the lot reaches reveal, the card shows **Reveal my bid**. After settlement it shows **Claim my refund**. Reveal, Settle and Claim also work from gnoweb's buttons on each lot page.

New to Gno.land? The Auctions tab opens with a three-step checklist (install Adena, connect to `onyx-1`, get free test GNOT from the faucet). Each step ticks itself off, and the checklist goes away once your wallet can bid.

### Keep your salts safe
Without its salt a bid can't be revealed, and 10% of the deposit goes to the seller. So the desk never keeps a salt in one place only:

- **On commit** a backup file downloads before the transaction is sent.
- **My bids → Back up and restore** downloads every bid at once, or copies a **recovery code** (`hushbid1:…`) you can paste into a notes app or a message to yourself. Paste it on another device to restore. Restores are checked against the commit hash, so a mistyped or edited backup is refused.
- **Lost-salt warning.** If the chain shows a sealed bid from your address that this browser has no salt for, the lot card tells you to restore your backup while there is still time to reveal.

### From the CLI
```sh
# commit: hash computed locally (any sha256 tool works)
HASH=$(printf 'hushbid/v1|1|60000000|mysalt|g1you...' | shasum -a 256 | cut -d' ' -f1)
gnokey maketx call -pkgpath gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/house/v1 -func Commit -args 1 -args $HASH \
  -send 100000000ugnot -gas-fee 1000000ugnot -gas-wanted 20000000 \
  -chainid onyx-1 -remote https://rpc.latest.testnets.gno.land:443 -broadcast mykey
gnokey maketx call ... -func Reveal -args 1 -args 60000000 -args mysalt ...
gnokey maketx call ... -func Settle -args 1 ...
gnokey maketx call ... -func Claim  -args 1 ...
```

## Develop

```sh
# tests (Gno): unit tests + end-to-end auctions with escrow, refunds, standard deposits, API and art
cd gno.land && gno test ./...
# hash parity between Gno and the web helper
node web/hash.test.mjs
# serve the web helper
python3 -m http.server -d web 8080
```

The end-to-end test ([`relics/v1/relics_test.gno`](gno.land/r/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/relics/v1/relics_test.gno)) walks through a whole Vickrey auction: mint, approve, escrow, three sealed bids (one never revealed), a bad reveal rejected, settlement, NFT to the winner, seller paid price + penalty, every refund claimed, and escrow ends at exactly 0.

Tested against the `master` and `chain/mainnet` branches of gnolang/gno. Onyx testnet runs the `chain/mainnet` code.

## Deploy

`hushbid` is a local namespace. On testnet, deploy under your address (no registration needed) or a name you registered:

```sh
scripts/set-namespace.sh g1youraddress   # rewrites every path, import and the web default
KEY=mykey scripts/deploy.sh               # sealedauction → house → relics
```

## Reusing `sealedauction`

```go
import "gno.land/p/g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz/sealedauction/v1"

a, _ := sealedauction.New(id, seller, reserve, commitEnd, revealEnd, true /* vickrey */, 50)
a.Commit(time.Now(), bidder, hash, deposit)  // you escrow the deposit
a.Reveal(time.Now(), bidder, bid, salt)
r, _ := a.Settle(time.Now())                  // you hand over the item and pay r.SellerProceeds
refund, _ := a.Claim(bidder)                  // you pay refund
```

It works for anything a realm can escrow: names, ad slots, game items.
