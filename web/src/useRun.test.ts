import { expect, test } from 'vitest'
import { TEXTS } from './i18n/texts'
import { whyOf } from './useRun'

const named = (name: string, cause?: unknown) => Object.assign(new Error('x', { cause }), { name })

test('what a wallet answers is told apart by the name of the error', () => {
  const told = ['WalletCancelled', 'WalletSilent', 'WalletFailed', 'WrongNetwork', 'NoWallet', 'NotThisWallet', 'LowXlm', 'NoUsdc'].map((name) => whyOf(named(name)))
  expect(told).toEqual(['walletCancelled', 'walletSilent', 'walletFailed', 'walletNetwork', 'walletMissing', 'walletOther', 'walletXlm', 'walletUsdc'])
  // None of them is told as a failure of the network or of the test account.
  expect(told).not.toContain('failed')
  // Each one has its own words, in both languages.
  for (const problem of told) expect(TEXTS[problem as keyof typeof TEXTS]).toHaveLength(2)
})

test('the ones there were before keep their answer, also inside the error of a library', () => {
  expect(['NotWhatWasTapped', 'NoAccount', 'NotAllowedError', 'Elsewhere'].map((name) => whyOf(named(name)))).toEqual(['refused', 'unknown', 'cancelled', 'elsewhere'])
  expect(whyOf(named('Error', named('WalletCancelled')))).toBe('walletCancelled')
  expect(whyOf(new Error('anything else'))).toBe('failed')
  expect(whyOf(undefined)).toBe('failed')
})

test('what a wallet did not do never blames the person, and says that nothing was sent', () => {
  // A closed window and a wallet that broke arrive the same way, so the words fit both.
  expect(TEXTS.walletCancelled).toEqual(['No se aprobó en tu wallet y no pasó nada. Podés probar otra vez.', 'It was not approved in your wallet and nothing happened. You can try again.'])
  for (const problem of ['walletSilent', 'walletFailed'] as const) {
    const [spanish, english] = TEXTS[problem]
    expect(spanish.toLowerCase()).toContain('no enviamos nada')
    expect(english.toLowerCase()).toContain('we sent nothing')
    expect(spanish + english).not.toMatch(/cuenta de prueba|test account|en Stellar\.|on Stellar\./)
  }
})

test('a wallet short of test USDC is sent to a button the page really has, by its name', () => {
  // The screen only has the deposit button then. The one that starts again is at the foot of every page.
  const [spanish, english] = TEXTS.walletUsdc
  const [restart, restartEnglish] = TEXTS.restart.map((name) => name.replace(' ↻', ''))
  expect([restart, restartEnglish]).toEqual(['Reiniciar demo para otra persona', 'Restart demo for another person'])
  expect(spanish).toContain(`"${restart}" al pie de la página`)
  expect(english).toContain(`"${restartEnglish}" at the foot of the page`)
  expect(spanish + english).not.toMatch(/compra nueva|new order/)
})
