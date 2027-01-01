"""Compare two USDC funding estimates through Stellar's test anchor. Read-only."""
import json
import re
from decimal import Decimal
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

BASE = "https://testanchor.stellar.org/sep38"
NETWORK = Path(__file__).resolve().parents[1] / "deployments/testnet.json"
USDC = "stellar:USDC:" + json.loads(NETWORK.read_text(encoding="utf8"))["usdcIssuer"]
USD = "iso4217:USD"


def fetch(path):
    request = Request(BASE + path, headers={"User-Agent": "NESTRA-Testnet/1.0", "Accept": "application/json"})
    with urlopen(request, timeout=12) as response:
        return json.load(response)


def amount(value):
    if not isinstance(value, str) or not re.fullmatch(r'[0-9]{1,10}(?:\.[0-9]{1,18})?', value):
        raise ValueError("Expected a decimal string")
    number = Decimal(value)
    if not number.is_finite() or number < 0 or number > 10**9:
        raise ValueError("Invalid amount")
    return number


def estimate(buy, get):
    query = urlencode(dict(context="sep6", sell_asset=USD, buy_asset=USDC,
                           buy_amount=str(buy), sell_delivery_method="WIRE"))
    data = get("/price?" + query)
    fee = data["fee"]
    cost = amount(data["sell_amount"])
    rate = amount(data["price"])
    if amount(data["buy_amount"]) != buy or fee["asset"] != USD or rate <= 0:
        raise ValueError("Unexpected amount, rate or fee currency")
    # sell_amount already includes the fee. Never add it twice.
    if abs(cost - (buy * rate + amount(fee["total"]))) > Decimal("0.005"):
        raise ValueError("Inconsistent estimate")
    if abs(cost - buy * amount(data["total_price"])) > Decimal("0.005"):
        raise ValueError("Inconsistent effective rate")
    return cost


def compare(alone, shared, get=fetch):
    if any(n <= 0 or n != Decimal(n).quantize(Decimal('0.0000001')) for n in (alone, shared)):
        raise ValueError("Use positive USDC amounts with at most seven decimal places")
    assets = {a["asset"]: a for a in get("/info")["assets"]}
    if USDC not in assets or not any(m["name"] == "WIRE" for m in
                                      assets.get(USD, {}).get("sell_delivery_methods", [])):
        raise ValueError("Requested test corridor unavailable")
    solo, group = estimate(alone, get), estimate(shared, get)
    if solo <= 0 or group <= 0:
        raise ValueError("Missing funding cost")
    return solo, group, (solo - group) * 100 / solo


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--alone", default="19.02")
    parser.add_argument("--shared", default="15.69")
    args = parser.parse_args()
    try:
        a, b = amount(args.alone), amount(args.shared)
        solo, group, savings = compare(a, b)
    except (OSError, ValueError, KeyError, TypeError, AttributeError, ArithmeticError) as error:
        raise SystemExit(f"Test estimate unavailable: {error}") from error
    print("Stellar test anchor | indicative USD wire estimates including anchor fees")
    print(f"Material savings before conversion: {(a-b)*100/a:.2f}%")
    print(f"Alone  {a} USDC costs {solo:f} USD")
    print(f"Shared {b} USDC costs {group:f} USD")
    print(f"Funding difference: {solo-group:f} USD ({savings:.2f}%)")
    print("No rate locked. No funds moved. External bank charges excluded.")
