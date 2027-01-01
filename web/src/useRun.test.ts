import { expect, test } from 'vitest'
import { TEXTS } from './i18n/texts'
import { whyOf } from './useRun'

const named = (name: string, cause?: unknown) => Object.assign(new Error('x', { cause }), { name })

test('what a wallet answers is told apart by the name of the error', () => {
  const told = ['WalletCancelled', 'WrongNetwork', 'NoWallet', 'NotThisWallet', 'LowXlm', 'NoUsdc'].map((name) => whyOf(named(name)))
  expect(told).toEqual(['walletCancelled', 'walletNetwork', 'walletMissing', 'walletOther', 'walletXlm', 'walletUsdc'])
  // Each one has its own words, in both languages.
  for (const problem of told) expect(TEXTS[problem as keyof typeof TEXTS]).toHaveLength(2)
})

test('the ones there were before keep their answer, also inside the error of a library', () => {
  expect(['NotWhatWasTapped', 'NoAccount', 'NotAllowedError', 'Elsewhere'].map((name) => whyOf(named(name)))).toEqual(['refused', 'unknown', 'cancelled', 'elsewhere'])
  expect(whyOf(named('Error', named('WalletCancelled')))).toBe('walletCancelled')
  expect(whyOf(new Error('anything else'))).toBe('failed')
  expect(whyOf(undefined)).toBe('failed')
})
