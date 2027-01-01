import { beforeEach, expect, test, vi } from 'vitest'

/** The three wallets as the library gives them, small ones here. No real wallet is opened. */
const kit = vi.hoisted(() => {
  const one = () => ({
    made: 0,
    available: true,
    address: async (): Promise<{ address: string }> => ({ address: 'GMINE' }),
    network: async (): Promise<{ network: string; networkPassphrase: string }> => { throw { code: -3, message: 'not implemented' } },
    sign: async (_xdr: string, _options?: object): Promise<{ signedTxXdr: string; signerAddress?: string }> => ({ signedTxXdr: 'signed' }),
  })
  const wallets = { varial: one(), xbull: one(), albedo: one() }
  /** What happened, in order. */
  const list: unknown[][] = []
  const module = (id: keyof typeof wallets) => class {
    productId = id
    constructor(...args: unknown[]) { wallets[id].made++; list.push(['new', id, ...args]) }
    isAvailable = async () => { list.push(['available', id]); return wallets[id].available }
    getAddress = (...args: unknown[]) => { list.push(['address', id, ...args]); return wallets[id].address() }
    getNetwork = () => { list.push(['network', id]); return wallets[id].network() }
    signTransaction = (xdr: string, options?: object) => { list.push(['sign', id, xdr, options]); return wallets[id].sign(xdr, options) }
  }
  return { wallets, list, module, one }
})
vi.mock('@creit.tech/stellar-wallets-kit/modules/varial', () => ({ VarialModule: kit.module('varial') }))
vi.mock('@creit.tech/stellar-wallets-kit/modules/xbull', () => ({ xBullModule: kit.module('xbull') }))
vi.mock('@creit.tech/stellar-wallets-kit/modules/albedo', () => ({ AlbedoModule: kit.module('albedo') }))
const { connect, signXdr } = await import('./wallet')

const TESTNET = 'Test SDF Network ; September 2015'
const PUBLIC = 'Public Global Stellar Network ; September 2015'
const mine = { address: 'GMINE', id: 'varial' }
const why = (work: Promise<unknown>) => work.then(() => 'done', (error: Error) => [error.constructor.name, error.name, error.message])

/** Each wallet was made once, when the file arrived, and with nothing of ours. */
const made = [...kit.list]
beforeEach(() => {
  for (const id of ['varial', 'xbull', 'albedo'] as const) Object.assign(kit.wallets[id], kit.one(), { made: kit.wallets[id].made })
  kit.list.length = 0
})

test('the three wallets are made once, and asking again makes no more', async () => {
  expect(made).toEqual([['new', 'varial'], ['new', 'xbull'], ['new', 'albedo']])
  await connect('varial')
  await signXdr(mine, 'xdr', TESTNET)
  expect(Object.values(kit.wallets).map((one) => one.made)).toEqual([1, 1, 1])
})

test('opening a wallet asks that one for its address, and nothing else', async () => {
  kit.wallets.xbull.address = async () => ({ address: 'GXBULL' })
  expect(await connect('xbull')).toBe('GXBULL')
  expect(kit.list).toEqual([['available', 'xbull'], ['address', 'xbull']])
})

test('a wallet that is not in this browser, or one we do not know, is said as missing and is never asked', async () => {
  kit.wallets.varial.available = false
  expect(await why(connect('varial'))).toEqual(['NoWallet', 'NoWallet', 'that wallet is not here'])
  expect(await why(signXdr(mine, 'xdr', TESTNET))).toEqual(['NoWallet', 'NoWallet', 'that wallet is not here'])
  expect(await why(connect('lobstr'))).toEqual(['NoWallet', 'NoWallet', 'that wallet is not here'])
  expect(kit.list.filter(([what]) => what !== 'available')).toEqual([])
})

test('the wallet is asked to sign that transaction for this network and with that account, and what it signed comes back', async () => {
  kit.wallets.varial.network = async () => ({ network: 'TESTNET', networkPassphrase: TESTNET })
  kit.wallets.varial.sign = async (xdr) => ({ signedTxXdr: `${xdr} signed`, signerAddress: 'GMINE' })
  expect(await signXdr(mine, 'xdr', TESTNET)).toBe('xdr signed')
  expect(kit.list).toEqual([['available', 'varial'], ['network', 'varial'], ['sign', 'varial', 'xdr', { networkPassphrase: TESTNET, address: 'GMINE' }]])
})

test('a wallet on another network is not asked to sign', async () => {
  kit.wallets.varial.network = async () => ({ network: 'PUBLIC', networkPassphrase: PUBLIC })
  expect(await why(signXdr(mine, 'xdr', TESTNET))).toEqual(['WrongNetwork', 'WrongNetwork', 'the wallet is on another network'])
  expect(kit.list.filter(([what]) => what === 'sign')).toEqual([])
})

test('a wallet that does not say its network is asked anyway', async () => {
  // xBull and Albedo answer this way. What they sign is compared afterwards by whoever asked.
  for (const id of ['xbull', 'albedo'] as const) {
    kit.list.length = 0
    expect(await signXdr({ address: 'GMINE', id }, 'xdr', TESTNET)).toBe('signed')
    expect(kit.list.map(([what]) => what)).toEqual(['available', 'network', 'sign'])
  }
  // Also one whose question fails before it is even asked.
  kit.wallets.varial.network = () => { throw new Error('no extension') }
  expect(await signXdr(mine, 'xdr', TESTNET)).toBe('signed')
})

test('a person who says no, or closes the window of the wallet, did not approve', async () => {
  for (const code of [-4, -1]) {
    kit.wallets.varial.sign = async () => { throw { code, message: 'The user rejected this request.' } }
    expect(await why(signXdr(mine, 'xdr', TESTNET))).toEqual(['WalletCancelled', 'WalletCancelled', 'The user rejected this request.'])
    kit.wallets.varial.address = async () => { throw { code, message: 'closed' } }
    expect(await why(connect('varial'))).toEqual(['WalletCancelled', 'WalletCancelled', 'closed'])
  }
  kit.wallets.varial.sign = async () => { throw { code: -4 } }
  expect(await why(signXdr(mine, 'xdr', TESTNET))).toEqual(['WalletCancelled', 'WalletCancelled', 'not approved'])
})

test('any other failure of a wallet is an error, and never reads as a no from the person', async () => {
  for (const thrown of [{ code: -2, message: 'the wallet is locked' }, { code: -3, message: 'the wallet is locked' }, { code: 4, message: 'the wallet is locked' }, { message: 'the wallet is locked' }]) {
    kit.wallets.varial.sign = async () => { throw thrown }
    expect(await why(signXdr(mine, 'xdr', TESTNET))).toEqual(['Error', 'Error', 'the wallet is locked'])
  }
  for (const thrown of [undefined, null, {}, 'no']) {
    kit.wallets.varial.address = async () => { throw thrown }
    expect(await why(connect('varial'))).toEqual(['Error', 'Error', 'the wallet failed'])
  }
})
