import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { TEXTS } from '../i18n/texts'
import { EMILY_DEPOSIT } from './demo'
import { approved, EMILY_DOES, follow, inWallet, type Doing } from './doing'

const play = (steps: Parameters<typeof follow>[0], ...said: Parameters<ReturnType<typeof follow>>[]) => {
  const shown: Doing[] = []
  const say = follow(steps, (doing) => shown.push(doing))
  for (const one of said) say(...one)
  return shown.map(({ what, n, all }) => `${n}/${all} ${what}`)
}

test('each step has its number, and something that was not planned belongs to the one under way', () => {
  expect(play(approved('doingDeposit'), ['doingCheck'], ['doingApprove'], ['doingDeposit'])).toEqual(['1/3 doingCheck', '2/3 doingApprove', '3/3 doingDeposit'])
  expect(play(['doingXlm', 'doingOrder'], ['doingXlm'], ['doingMoreUsdc'], ['doingOrder'])).toEqual(['1/2 doingXlm', '1/2 doingMoreUsdc', '2/2 doingOrder'])
  // The test account already had its XLM: that step was done before, and it still counts.
  expect(play(['doingXlm', 'doingOrder'], ['doingOrder'])).toEqual(['2/2 doingOrder'])
  expect(play([], ['sellerReading'])).toEqual(['1/0 sellerReading'])
})

test('what is on its way says which operation it is, with its amount when it moves money', () => {
  expect(EMILY_DOES.deposited.values).toEqual({ deposit: EMILY_DEPOSIT })
  for (const { doing, values } of Object.values(EMILY_DOES)) {
    for (const text of TEXTS[doing]) expect((text.match(/\{\w+\}/g) ?? []).map((one) => one.slice(1, -1)), text).toEqual(Object.keys(values ?? {}))
  }
})

test('while a wallet is being opened or read, the wait is the person\'s and not the network\'s', () => {
  const doing = (what: Doing['what']): Doing => ({ what, n: 1, all: 1 })
  expect((['doingWalletOpen', 'doingWallet'] as const).map((what) => inWallet(doing(what)))).toEqual([true, true])
  // Everything else waits for the network or for the page, also the steps next to the wallet.
  const rest = (Object.keys(TEXTS) as Doing['what'][]).filter((what) => what.startsWith('doing') && inWallet(doing(what)))
  expect(rest).toEqual(['doingWalletOpen', 'doingWallet'])
  expect([inWallet(doing('doingCheck')), inWallet(doing('doingDeposit')), inWallet(doing('sellerReading')), inWallet(undefined)]).toEqual([false, false, false, false])
})

test('the screens where a wallet signs do not count its wait as a slow network', () => {
  const screen = (name: string) => readFileSync(new URL(`../screens/${name}.tsx`, import.meta.url), 'utf8')
  for (const name of ['LastSpot', 'MyPurchase']) expect(screen(name), name).toMatch(/<Trouble problem=\{problem\} busy=\{busy && !inWallet\(doing\)\}/)
})

test('once the wallet gave its address, looking at its account is a wait for the network and is said so', () => {
  const code = readFileSync(new URL('../visit.tsx', import.meta.url), 'utf8')
  const said = (part: string) => [...part.matchAll(/\bsay\('(\w+)'\)/g)].map(([, what]) => what as Doing['what'])
  const [before, after] = code.split('await openWallet(id)')
  const [between, rest] = after!.split('await getReady(')
  expect(rest).toBeDefined()
  expect(said(before!).at(-1)).toBe('doingWalletOpen')
  // The last thing said before the account is looked at is not the wallet, so a slow network is told as one.
  expect(said(between!)).toEqual(['doingFind'])
  expect(inWallet({ what: said(between!).at(-1)!, n: 1, all: 0 })).toBe(false)
  expect(TEXTS.doingFind).toEqual(['Buscando tu cuenta y tu compra en Stellar…', 'Looking for your account and your order on Stellar…'])
})
