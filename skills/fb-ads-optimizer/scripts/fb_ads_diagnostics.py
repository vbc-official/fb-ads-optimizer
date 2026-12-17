#!/usr/bin/env python3
"""Meta Ads diagnostics, currency offset guard (VND=1 vs USD=100), and SHA-256 CAPI helper."""

import argparse
import hashlib
import json
import sys
from typing import Dict

CURRENCY_OFFSET: Dict[str, int] = {
    "VND": 1,
    "JPY": 1,
    "KRW": 1,
    "USD": 100,
    "EUR": 100,
    "SGD": 100,
}


def to_api_budget(amount: float, currency: str) -> int:
    """Convert human-readable budget amount to Meta Marketing API minor units."""
    code = currency.upper()
    offset = CURRENCY_OFFSET.get(code, 100)
    return round(amount * offset)


def hash_capi_field(value: str) -> str:
    """Normalize and SHA-256 hash PII before sending to Meta Conversions API."""
    normalized = value.strip().lower()
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def diagnose_adset(spend: float, revenue: float, ctr: float, frequency: float, target_roas: float) -> str:
    """Classify adset state into SCALE, HOLD, REFRESH_CREATIVE, or PAUSE."""
    roas = (revenue / spend) if spend > 0 else 0.0
    if frequency >= 3.2 and ctr < 0.01:
        return "REFRESH_CREATIVE"
    if spend > 0 and roas >= target_roas * 1.2:
        return "SCALE"
    if spend > 0 and roas < target_roas * 0.6:
        return "PAUSE"
    return "HOLD"


def main() -> int:
    parser = argparse.ArgumentParser(description="FB Ads Optimizer Python Diagnostics")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_b = sub.add_parser("budget", help="Compute Meta API budget units")
    p_b.add_argument("--amount", type=float, required=True)
    p_b.add_argument("--currency", default="VND")

    p_d = sub.add_parser("diagnose", help="Classify adset optimization action")
    p_d.add_argument("--spend", type=float, required=True)
    p_d.add_argument("--revenue", type=float, required=True)
    p_d.add_argument("--ctr", type=float, default=0.015)
    p_d.add_argument("--frequency", type=float, default=1.8)
    p_d.add_argument("--target-roas", type=float, default=2.5)

    p_h = sub.add_parser("hash-capi", help="SHA-256 hash a normalized CAPI user field")
    p_h.add_argument("value")

    args = parser.parse_args()
    if args.cmd == "budget":
        print(json.dumps({"currency": args.currency.upper(), "apiBudget": to_api_budget(args.amount, args.currency)}))
        return 0
    if args.cmd == "diagnose":
        action = diagnose_adset(args.spend, args.revenue, args.ctr, args.frequency, args.target_roas)
        print(json.dumps({"action": action, "roas": round(args.revenue / args.spend, 2) if args.spend else 0.0}))
        return 0
    if args.cmd == "hash-capi":
        print(hash_capi_field(args.value))
        return 0
    return 1


if __name__ == "__main__":
    sys.exit(main())
