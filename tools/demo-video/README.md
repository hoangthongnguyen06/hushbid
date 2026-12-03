# Demo video tooling

Re-records the demo against the live testnet.

- `record.mjs` drives the real Bidding Desk in headless Chrome. A scripted signer stands in for the Adena popup and signs each `DoContract` with gnokey and the test wallets in `~/.hushbid-keys`. A badge on screen names the test wallet that signs.
- `slides.mjs` renders the title, problem, idea, tech and end slides.
- `voice.tsv` is the narration. `say -v Samantha` turns it into audio.
- `assemble.py` sizes each scene to its narration, speeding clips up (at most 3x) to skip transaction waits.

```sh
npm install
node record.mjs && node slides.mjs
while IFS=$'\t' read -r k t; do say -v Samantha -r 172 -o voice/$k.aiff "$t"; done < voice.tsv
for f in clips/*.webm; do ffmpeg -y -i "$f" -vf fps=30 -an "${f%.webm}.mp4"; done
python3 assemble.py
```
