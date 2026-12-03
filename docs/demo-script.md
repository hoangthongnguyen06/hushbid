# Hushbid demo video script (about 2:45)

Recorded on the Onyx testnet with four test wallets: seller, Alice, Bob and the keeper bot. Every transaction in the video is real. A scripted signer stands in for the Adena popup so the recording runs unattended. The end card says so.

| # | Scene | On screen | Voiceover |
|---|---|---|---|
| 1 | Title | Logo, "Hushbid", tagline | Hushbid. Sealed-bid NFT auctions on Gno dot land. |
| 2 | Problem | Two bids in a block explorer, one coin apart | On chain, every bid is public. So the winner is whoever waits for the last block and outbids by one coin. |
| 3 | Idea | Commit, Reveal, Settle, Claim | Hushbid fixes that with commit and reveal. You commit a hash of your bid. Nobody can see it. When bidding closes, you reveal, and the realm checks the hash. |
| 4 | Board | Bidding Desk, auctions tab | This is the Bidding Desk. Every lot has its art, its rules and a live countdown. |
| 5 | Sell | Seller finds a relic, lists it | A seller finds a free relic. The art and rarity are generated on chain. Listing it approves the auction house and opens a Vickrey auction in one transaction. |
| 6 | Alice bids | Bid form, standard deposit, Seal and commit | Alice bids three GNOT. Deposits are public, so this auction uses standard deposits. Everyone bidding up to five GNOT deposits exactly five. Her bid is hashed in the browser, her salt is saved, and she can add a calendar reminder for the reveal. |
| 7 | Bob bids | gnoweb lot page with two sealed bids | Bob bids two. On gnoweb, all anyone sees is two sealed bids. |
| 8 | Reveal | Both reveal, leader appears | When bidding closes, both reveal. A wrong bid or salt is rejected, and anyone who never reveals loses ten percent of their deposit. |
| 9 | Settle | SOLD stamp | Our keeper bot settles due auctions every ten minutes. Alice wins, and because this is Vickrey, she pays Bob's bid: two GNOT. |
| 10 | Claim | Refund | Everyone pulls their own refund. No step loops over bidders, so a crowded auction costs the same gas as an empty one. |
| 11 | Billboard | Billboard panel and gnoweb page | The auction logic is a reusable package. The Tavern Billboard uses it, unchanged, to sell a day of ad space above the tavern. |
| 12 | Under the hood | Highlights list | Bidder address and lot are inside the hash, so commitments can't be copied or replayed. Every rule is covered by tests, and everything you saw ran on the Gno dot land testnet. |
| 13 | End | Links | Hushbid. Bid quietly. Win fairly. |
