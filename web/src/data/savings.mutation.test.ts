import { expect, test } from 'vitest'
import { SAVINGS } from './savings'

// The same figures are checked against the shops' prices by scripts/prices.py.
test('the comparison data matches the USDC equivalent of each published price', () => {
  expect(SAVINGS.map(({ id, people, alone, nestra, grouped }) => [id, people, alone, nestra, grouped])).toEqual([
    ['melamine', 4, 20.73, 16.88, 15.44],
    ['mdf-5', 4, 12.81, 7.56, undefined],
    ['mdf-18', 4, 19.02, 15.69, undefined],
    ['acrylic', 6, 28.29, 18.30, undefined],
  ])
})

test('grouped is cheaper than the shared sheet, which is cheaper than alone', () => {
  for (const { alone, nestra, grouped } of SAVINGS) {
    expect(nestra).toBeLessThan(alone)
    if (grouped !== undefined) expect(grouped).toBeLessThan(nestra)
  }
})
