import { expect, test } from 'vitest'
import { fixedOffer, validOffer } from './fixedOffer'

test('an example price opens an order for fifteen minutes and not one moment more', () => {
  const offer = fixedOffer(1_000)
  expect(offer.expires).toBe(1_000 + 15 * 60_000)
  expect(validOffer(offer, 1_000)).toBe(true)
  expect(validOffer(offer, offer.expires - 1)).toBe(true)
  expect(validOffer(offer, offer.expires)).toBe(false)
  expect(validOffer(offer, offer.expires + 1)).toBe(false)
})

test('a clock that runs behind does not make a price fail', () => {
  expect(validOffer(fixedOffer(1_000_000), 0)).toBe(true)
})

test('a time that is not a number opens nothing', () => {
  expect(validOffer(fixedOffer(1_000), NaN)).toBe(false)
})

test('renewing gives a later moment', () => {
  const [first, second] = [fixedOffer(1_000), fixedOffer(2_000)]
  expect(validOffer(first, first.expires)).toBe(false)
  expect(validOffer(second, first.expires)).toBe(true)
})
