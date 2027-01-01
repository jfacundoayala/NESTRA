import { Keypair } from '@stellar/stellar-sdk'
import { beforeEach, expect, test, vi } from 'vitest'
import { EMILY, EMILY_DEPOSIT } from '../purchase/demo'
import type { Visit } from '../store'

const s = vi.hoisted(() => ({ pot: 0n, bought: 0, id: undefined as number | undefined, fees: {} as Record<string, bigint>, asAccount: [] as unknown[][], sent: [] as unknown[], readFails: false, /** Who sent each thing, what set up a purchase, the test USDC of anyone but the demo, and what was done about a wallet. */ signers: [] as Asked[], turns: [] as [Asked, unknown][], usdc: 1n, wallet: [] as unknown[][], /** What was asked of the network and of a wallet, in the order it was asked. */ calls: [] as string[] }))
/** Who is asked to sign: a key of this page, or a wallet with what the page will compare. */
interface Asked { publicKey(): string; life?: number; tapped?: { call: unknown; money?: unknown }; told?: { doing?: string; values?: unknown } }
vi.mock('./account', () => ({
  createAccount: async () => ({ address: 'emily', credential: '' }),
  findAccount: async () => ({ address: 'emily', credential: '' }),
  sendAs: async (...args: unknown[]) => { s.asAccount.push(args); return 'by-fingerprint' },
}))
vi.mock('./find', () => ({ findPurchase: async () => s.id }))
vi.mock('./turn', () => ({ sendInTurn: async (signer: Asked, call: () => unknown) => { s.calls.push('set up'); s.turns.push([signer, call()]); return { hash: 'prepared', value: 7 } } }))
vi.mock('./asWallet', () => ({
  NoUsdc: class extends Error { override name = 'NoUsdc' },
  walletReady: async (...args: unknown[]) => { s.calls.push('wallet account'); s.wallet.push(['ready', ...args]) },
  walletSigner: (wallet: { address: string }, tapped: object, { doing, values }: { doing?: string; values?: unknown }) => ({ publicKey: () => wallet.address, life: 300, tapped, told: { doing, values } }),
}))
vi.mock('./contract', () => ({ pay: (from: string, to: string, amount: bigint) => ({ method: 'transfer', args: [from, to, amount] }) }))
vi.mock('./client', () => {
  const same = (value: unknown) => value
  return {
    address: same, u32: same, i128: same, variant: same, net: { nestra: 'nestra', demo: 'demo', usdc: 'usdc' },
    fund: async () => { s.calls.push('test XLM') }, buyUsdc: async () => { s.bought++ },
    chargedFor: async (hash: string) => s.fees[hash]!,
    read: async (_: string, { method, args }: { method: string; args: unknown[] }) => {
      if (method === 'balance') { s.calls.push(args[0] === 'demo' ? 'pot' : 'usdc'); return args[0] === 'demo' ? s.pot : s.usdc }
      throw new Error('asked ' + method)
    },
    send: async (signer: Asked, call: unknown) => { s.signers.push(signer); s.sent.push(call); return { hash: 'sent' } },
  }
})
const { advance, getReady, networkCost, openKnown, prepare, setUp } = await import('./visit')

const LOW_POT = 1_500_0000000n
let visit: Visit
beforeEach(() => {
  Object.assign(s, { pot: 0n, bought: 0, id: undefined, fees: {}, asAccount: [], sent: [], signers: [], turns: [], usdc: 1n, wallet: [], calls: [] })
  visit = { nestra: 'nestra', demo: 'demo', secret: Keypair.random().secret(), account: { address: 'emily', credential: '' }, id: 7, links: {} }
})

test('the demo buys more USDC only below 1,500', async () => {
  s.pot = LOW_POT
  await prepare(visit)
  expect(s.bought).toBe(0)
  s.pot = LOW_POT - 1n
  await prepare(visit)
  expect(s.bought).toBe(1)
})

test('an account without a purchase is at the start, and one with a purchase is read', async () => {
  expect((await openKnown(visit, () => {})).step).toBe('none')
  s.id = 3
  await expect(openKnown(visit, () => {})).rejects.toThrow('asked get')
})

test('the network cost is the sum of what each step cost, and nothing without steps', async () => {
  expect(await networkCost(visit)).toBe(0n)
  s.fees = { a: 3n, b: 4n }
  expect(await networkCost({ ...visit, links: { deposited: 'a', closed: 'b' } as never })).toBe(7n)
})

test('paying in needs her fingerprint and moves exactly her deposit into seat 2 of the first sheet', async () => {
  expect(await advance(visit, 'deposited')).toBe('by-fingerprint')
  const [, , call, { money }] = s.asAccount[0] as [unknown, unknown, { method: string; args: unknown[] }, { money: unknown }]
  expect(call).toMatchObject({ method: 'take', args: [7, 0, EMILY, 'emily', EMILY_DEPOSIT] })
  expect(money).toEqual({ method: 'transfer', args: ['emily', 'nestra', EMILY_DEPOSIT] })
})

test('reporting needs her fingerprint and moves no money; closing does not need it', async () => {
  await advance(visit, 'reported')
  expect((s.asAccount[0]![3] as { money?: unknown }).money).toBeUndefined()
  expect(await advance(visit, 'closed')).toBe('sent')
  expect(s.asAccount).toHaveLength(1)
  // Without an account, the key of the browser sends everything.
  expect(await advance({ ...visit, account: undefined }, 'deposited')).toBe('sent')
  expect(s.asAccount).toHaveLength(1)
})

/** Somebody who came with a wallet they already had, and no account made with a fingerprint. */
const GWALLET = Keypair.random().publicKey()
const withWallet = (): Visit => ({ ...visit, account: undefined, wallet: { address: GWALLET, id: 'varial' } })

test('with a wallet, paying in asks the wallet for exactly her deposit from her own account', async () => {
  s.usdc = EMILY_DEPOSIT
  expect(await advance(withWallet(), 'deposited')).toBe('sent')
  expect(s.asAccount).toEqual([])
  const [signer] = s.signers
  expect([signer!.publicKey(), signer!.life]).toEqual([GWALLET, 300])
  const take = { method: 'take', args: [7, 0, EMILY, GWALLET, EMILY_DEPOSIT] }
  expect(s.sent).toEqual([expect.objectContaining(take)])
  // What the page will compare with what the wallet signs is the call that is sent, and the one payment it may make.
  expect(signer!.tapped!.call).toBe(s.sent[0])
  expect(signer!.tapped!.money).toEqual({ method: 'transfer', args: [GWALLET, 'nestra', EMILY_DEPOSIT] })
  expect(signer!.told).toEqual({ doing: 'doingDeposit', values: { deposit: EMILY_DEPOSIT } })
})

test('with a wallet, reporting and confirming ask the wallet and move no money', async () => {
  for (const [step, method, doing] of [['reported', 'dispute', 'doingReport'], ['picked', 'confirm', 'doingPicked']] as const) {
    Object.assign(s, { signers: [], sent: [] })
    await advance(withWallet(), step)
    expect(s.signers[0]!.publicKey()).toBe(GWALLET)
    expect(s.sent).toEqual([expect.objectContaining({ method, args: [7, GWALLET] })])
    expect(s.signers[0]!.tapped).toEqual({ call: s.sent[0], money: undefined })
    expect(s.signers[0]!.told!.doing).toBe(doing)
  }
})

test('with a wallet, what anyone can send goes with the key of the browser, and the money is claimed for the wallet', async () => {
  const mine = withWallet()
  const browser = Keypair.fromSecret(mine.secret).publicKey()
  const said: unknown[] = []
  for (const step of ['closed', 'ready'] as const) await advance(mine, step, (what) => said.push(what))
  expect(s.signers.map((one) => [one.publicKey(), one.life])).toEqual([[browser, undefined], [browser, undefined]])
  expect(s.sent).toEqual([expect.objectContaining({ method: 'settle', args: [7] }), expect.objectContaining({ method: 'ready', args: [7] })])
  // These say their step here, because no wallet is asked.
  expect(said).toEqual(['doingClose', 'doingReady'])
  // Taking the change back reads the contract first, so here it stops at that question: what it asks is for the wallet.
  for (const step of ['refunded', 'returned'] as const) await expect(advance(mine, step)).rejects.toThrow('asked claim')
})

test('with a wallet, the step is said by whoever asks the wallet, and not before', async () => {
  s.usdc = EMILY_DEPOSIT
  const say = vi.fn()
  await advance(withWallet(), 'deposited', say)
  expect(say).not.toHaveBeenCalled()
})

test('a wallet with too little test USDC is told so before it is asked, and nothing is sent', async () => {
  s.usdc = EMILY_DEPOSIT - 1n
  const noted = vi.fn(() => vi.fn())
  const short = await advance(withWallet(), 'deposited', undefined, noted).catch((error: Error) => error)
  expect([(short as Error).name, (short as Error).message]).toEqual(['NoUsdc', 'no test USDC'])
  expect([s.sent, s.signers]).toEqual([[], []])
  // Exactly the deposit is enough, and only the deposit looks at it.
  s.usdc = EMILY_DEPOSIT
  expect(await advance(withWallet(), 'deposited')).toBe('sent')
  s.usdc = 0n
  expect(await advance(withWallet(), 'picked')).toBe('sent')
})

test('each step of a wallet is written down before it leaves, under the address of the wallet', async () => {
  s.usdc = EMILY_DEPOSIT
  const noted: unknown[] = []
  await advance(withWallet(), 'deposited', undefined, (call, step, purchase, buyer) => { noted.push([call.method, step, purchase, buyer]); return () => {} })
  expect(noted).toEqual([['take', 'deposited', 7, GWALLET]])
})

test('the account made with a fingerprint comes before a wallet', async () => {
  s.usdc = 0n
  const both: Visit = { ...visit, wallet: { address: GWALLET, id: 'varial' } }
  expect(await advance(both, 'deposited')).toBe('by-fingerprint')
  expect((s.asAccount[0]![2] as { args: unknown[] }).args).toEqual([7, 0, EMILY, 'emily', EMILY_DEPOSIT])
  expect(s.signers).toEqual([])
  s.pot = LOW_POT
  await setUp(both, 'LastSpot')
  expect(s.wallet).toEqual([])
  const [[signer, call]] = s.turns as [[Asked, { args: unknown[] }]]
  expect([signer.life, call.args]).toEqual([undefined, ['emily', 'LastSpot']])
})

test('with a wallet, the purchase is set up for the wallet, which signs it once its account is ready', async () => {
  s.pot = LOW_POT
  const mine = withWallet()
  const said: unknown[] = []
  const say = (what: string) => { said.push(what) }
  expect((await setUp(mine, 'LastSpot', say)).value).toBe(7)
  expect(s.wallet).toEqual([['ready', mine.wallet, say]])
  const [[signer, call]] = s.turns
  expect(call).toMatchObject({ contract: 'demo', method: 'prepare', args: [GWALLET, 'LastSpot'] })
  expect([signer.publicKey(), signer.life]).toEqual([GWALLET, 300])
  // The demo may open the USDC of the wallet inside the same call, and nothing else.
  expect(signer.tapped).toEqual({ call, money: { contract: 'usdc', method: 'trust', args: [GWALLET] } })
  expect(signer.told!.doing).toBe('doingOrder')
  expect(said).toEqual(['doingOrder'])
})

test('opening a wallet asks for the test XLM and looks at its account, and nothing is sent or signed yet', async () => {
  const mine = withWallet()
  const say = () => {}
  expect(await getReady(mine, say)).toBe(mine.wallet)
  expect(s.calls).toEqual(['test XLM', 'wallet account'])
  expect(s.wallet).toEqual([['ready', mine.wallet, say]])
  expect([s.turns, s.sent, s.signers]).toEqual([[], [], []])
})

test('setting up after a wallet was opened looks at its account again, and only then at the pot and the order', async () => {
  s.pot = LOW_POT
  const mine = withWallet()
  await getReady(mine)
  await setUp(mine, 'LastSpot')
  expect(s.calls).toEqual(['test XLM', 'wallet account', 'test XLM', 'wallet account', 'pot', 'set up'])
  expect(s.turns).toHaveLength(1)
})

test('without a wallet, getting ready only asks for the test XLM of the key of the browser', async () => {
  expect(await getReady({ ...visit, account: undefined })).toBeUndefined()
  expect(await getReady({ ...visit, wallet: { address: GWALLET, id: 'varial' } })).toBeUndefined()
  expect(s.calls).toEqual(['test XLM', 'test XLM'])
  expect(s.wallet).toEqual([])
})

test('without a wallet, the key of the browser sets up its own purchase and no wallet is looked at', async () => {
  s.pot = LOW_POT
  const mine = { ...visit, account: undefined }
  await setUp(mine, 'LastSpot')
  const [[signer, call]] = s.turns as [[Asked, { args: unknown[] }]]
  const browser = Keypair.fromSecret(mine.secret).publicKey()
  expect([signer.publicKey(), signer.life, call.args]).toEqual([browser, undefined, [browser, 'LastSpot']])
  expect(s.wallet).toEqual([])
})
