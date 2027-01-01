import type { TextKey } from '../i18n/texts'

/**
 * What docs/business-model.md compares. Reference values for tests only. The demo uses separate Testnet prices.
 * Prices published by Argentine shops, read on 23 December 2026, converted to USDC at the fixed rate documented in docs/business-model.md.
 * We start with sheets for 4 people: fewer spots fill up sooner.
 * The sums are in scripts/prices.py, which stops if a number here is not the
 * same: each one pays for the part of the sheet they use, plus the cutting and
 * the 4 % service fee.
 */
export const SAVINGS: { id: string; /** Which picture it has. */ material: string; name: TextKey; piece: string; people: number; alone: number; nestra: number; grouped?: number }[] = [
  // `grouped`: the same shared sheet, when it is one of the 10 of a larger order.
  { id: 'melamine', material: 'melamine', name: 'savingsMelamine', piece: '136 × 90 cm', people: 4, alone: 20.73, nestra: 16.88, grouped: 15.44 },
  { id: 'mdf-5', material: 'mdf', name: 'savingsMdf5', piece: '128,5 × 90 cm', people: 4, alone: 12.81, nestra: 7.56 },
  { id: 'mdf-18', material: 'mdf', name: 'savingsMdf18', piece: '136 × 90 cm', people: 4, alone: 19.02, nestra: 15.69 },
  { id: 'acrylic', material: 'acrylic', name: 'savingsAcrylic', piece: '59 × 59 cm', people: 6, alone: 28.29, nestra: 18.30 },
]
