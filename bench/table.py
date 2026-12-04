#!/usr/bin/env python3
"""Turns the $WORK/out files of bench/gas.txtar into a markdown table."""
import re, sys
from pathlib import Path

d = Path(sys.argv[1])
gas = {f.stem: int(re.search(r"GAS USED:\s*(\d+)", f.read_text()).group(1)) for f in d.glob("*.txt")}
sizes = {"1": 1, "2": 10, "3": 50}
fmt = lambda v: f"{v:,}" if v is not None else "–"

print("| Action | 1 bidder | 10 bidders | 50 bidders |")
print("|---|---:|---:|---:|")
def row(name, key):
    print(f"| {name} | " + " | ".join(fmt(gas.get(key(l, n))) for l, n in sizes.items()) + " |")
row("Commit (first bid)", lambda l, n: f"commit_{l}_1")
row("Commit (last bid)", lambda l, n: f"commit_{l}_{n}")
row("Reveal (first)", lambda l, n: f"reveal_{l}_1")
row("Reveal (last)", lambda l, n: f"reveal_{l}_{n}")
row("Settle", lambda l, n: f"settle_{l}")
row("Claim (loser)", lambda l, n: f"claim_{l}_1" if n > 1 else None)
row("Claim (winner)", lambda l, n: f"claim_{l}_{n}")
