import unittest
from decimal import Decimal
from urllib.parse import parse_qs
from anchor_prices import USD, USDC, amount, compare


def response(path):
    if path == "/info":
        return {"assets": [{"asset": USDC},
                           {"asset": USD, "sell_delivery_methods": [{"name": "WIRE"}]}]}
    assert path.startswith("/price?")
    query = parse_qs(path.split("?")[1])
    assert query["sell_asset"] == [USD] and query["buy_asset"] == [USDC]
    assert query["sell_delivery_method"] == ["WIRE"]
    buy = query["buy_amount"][0]
    cost = Decimal(buy) * Decimal("1.02") + 1
    return {"price": "1.02", "total_price": format(cost / Decimal(buy), ".10f"),
            "buy_amount": buy, "sell_amount": str(cost),
            "fee": {"asset": USD, "total": "1.00"}}


class AnchorTest(unittest.TestCase):
    def test_full_cost_includes_fee_once(self):
        solo, group, saving = compare(20, 14, response)
        self.assertEqual((solo, group), (Decimal("21.40"), Decimal("15.28")))
        self.assertEqual(round(saving, 2), Decimal("28.60"))

    def test_documented_mdf_example_keeps_full_precision(self):
        solo, shared, saving = compare(Decimal("19.02"), Decimal("15.69"), response)
        self.assertEqual(solo - shared, Decimal("3.3966"))
        self.assertEqual(round(saving, 2), Decimal("16.65"))

    def test_negative_savings_are_visible(self):
        self.assertLess(compare(14, 20, response)[2], 0)

    def test_unavailable_corridor(self):
        with self.assertRaises(ValueError):
            compare(20, 14, lambda _: {"assets": []})

    def test_wrong_amount_asset_or_rates(self):
        for change in [{"buy_amount": "9"}, {"fee": {"asset": USDC, "total": "1"}},
                       {"price": "0"}, {"sell_amount": "0.50"}, {"total_price": "100"}]:
            def invalid(path):
                return response(path) if path == "/info" else response(path) | change
            with self.subTest(change=change), self.assertRaises(ValueError):
                compare(20, 14, invalid)

    def test_bad_amount(self):
        for value in ["-1", "NaN", "Infinity", None]:
            with self.assertRaises(ValueError):
                amount(value)
        for value in [0, Decimal("0.00000001")]:
            with self.assertRaises(ValueError):
                compare(20, value, response)


if __name__ == "__main__":
    unittest.main()
