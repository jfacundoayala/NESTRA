import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { choosesAgain, WALLETS } from './wallets'

/**
 * The id a wallet has in the library, read from the file of the library that is installed. Varial's part
 * is made for a browser and does not load in a test, so the three are read the same way and none is loaded.
 */
function idIn(part: string): string {
  const code = readFileSync(new URL(`../node_modules/@creit.tech/stellar-wallets-kit/esm/sdk/modules/${part}.module.js`, import.meta.url), 'utf8')
  const [, name, id] = code.match(/^export const (\w+_ID) = "(\w+)";$/m)!
  // That id is the one the wallet answers to, which is what stellar/wallet.ts looks it up by.
  expect(code).toMatch(new RegExp(`this, "productId", \\{[^}]*value: ${name}\\s*\\}`))
  return id!
}

test('each wallet the screen names is one the library knows by that same id', () => {
  expect(WALLETS.map(({ id }) => id)).toEqual(['varial', 'xbull', 'albedo'].map(idIn))
})

test('each wallet has a name of its own to tap', () => {
  expect(new Set(WALLETS.map(({ name }) => name)).size).toBe(WALLETS.length)
  for (const { name } of WALLETS) expect(name).toMatch(/\S/)
  // Varial is the name the wallet has now, and Freighter the one many still know it by.
  expect(WALLETS.map(({ name }) => name)).toEqual(['Varial (Freighter)', 'xBull', 'Albedo'])
})

test('a wallet found in the page is chosen again after a reload, unless a NESTRA account acts', () => {
  const wallet = { id: 'sep60', address: 'GA' }
  const account = { address: 'CA' } as never
  expect(choosesAgain({ wallet }, () => undefined)).toBe(true)
  expect(choosesAgain({ wallet }, (address) => address === 'GA')).toBe(false)
  // With an account the wallet signs nothing, and asking for it would hide the buttons of the purchase.
  expect(choosesAgain({ wallet, account }, () => undefined)).toBe(false)
  expect(choosesAgain({ wallet: { id: 'varial', address: 'GA' } }, () => undefined)).toBe(false)
  expect(choosesAgain(undefined, () => undefined)).toBe(false)
})
