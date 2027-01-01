import { afterEach, beforeEach, expect, test, vi } from 'vitest'

/**
 * The three wallets as the library gives them, small ones here. No real wallet is opened.
 * What one of them fails with goes through the library's own `parseError`, as in the real ones,
 * so a failure arrives here with the code the library really puts on it.
 */
const kit = await vi.hoisted(async () => {
  const { parseError } = await import('../../node_modules/@creit.tech/stellar-wallets-kit/esm/sdk/utils.js' as string) as { parseError: (error: unknown) => { code: number; message: string } }
  const asTheLibrary = async <T>(work: () => Promise<T>): Promise<T> => {
    try {
      return await work()
    } catch (error) {
      throw parseError(error)
    }
  }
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
    getAddress = (...args: unknown[]) => { list.push(['address', id, ...args]); return asTheLibrary(() => wallets[id].address()) }
    getNetwork = () => { list.push(['network', id]); return wallets[id].network() }
    signTransaction = (xdr: string, options?: object) => { list.push(['sign', id, xdr, options]); return asTheLibrary(() => wallets[id].sign(xdr, options)) }
  }
  return { wallets, list, module, one, parseError }
})
vi.mock('@creit.tech/stellar-wallets-kit/modules/varial', () => ({ VarialModule: kit.module('varial') }))
vi.mock('@creit.tech/stellar-wallets-kit/modules/xbull', () => ({ xBullModule: kit.module('xbull') }))
vi.mock('@creit.tech/stellar-wallets-kit/modules/albedo', () => ({ AlbedoModule: kit.module('albedo') }))
const { connect, signXdr } = await import('./wallet')

const TESTNET = 'Test SDF Network ; September 2015'
const PUBLIC = 'Public Global Stellar Network ; September 2015'
const mine = { address: 'GMINE', id: 'varial' }
/** Seconds the wallet has to sign, which whoever asks gives. */
const LIFE = 300
const why = (work: Promise<unknown>) => work.then(() => 'done', (error: Error) => [error.constructor.name, error.name, error.message])

/** Each wallet was made once, when the file arrived, and with nothing of ours. */
const made = [...kit.list]
beforeEach(() => {
  for (const id of ['varial', 'xbull', 'albedo'] as const) Object.assign(kit.wallets[id], kit.one(), { made: kit.wallets[id].made })
  kit.list.length = 0
})
afterEach(() => { vi.useRealTimers() })

test('the three wallets are made once, and asking again makes no more', async () => {
  expect(made).toEqual([['new', 'varial'], ['new', 'xbull'], ['new', 'albedo']])
  await connect('varial', TESTNET)
  await signXdr(mine, 'xdr', TESTNET, LIFE)
  expect(Object.values(kit.wallets).map((one) => one.made)).toEqual([1, 1, 1])
})

test('opening a wallet asks that one for its address and its network, and nothing else', async () => {
  kit.wallets.xbull.address = async () => ({ address: 'GXBULL' })
  expect(await connect('xbull', TESTNET)).toBe('GXBULL')
  expect(kit.list).toEqual([['available', 'xbull'], ['address', 'xbull'], ['network', 'xbull']])
})

test('a wallet on another network is told when it is opened, and it is asked for nothing more', async () => {
  kit.wallets.varial.network = async () => ({ network: 'PUBLIC', networkPassphrase: PUBLIC })
  expect(await why(connect('varial', TESTNET))).toEqual(['WrongNetwork', 'WrongNetwork', 'the wallet is on another network'])
  expect(kit.list).toEqual([['available', 'varial'], ['address', 'varial'], ['network', 'varial']])
  // One on this network opens.
  kit.wallets.varial.network = async () => ({ network: 'TESTNET', networkPassphrase: TESTNET })
  expect(await connect('varial', TESTNET)).toBe('GMINE')
})

test('a wallet that does not say its network still opens', async () => {
  // xBull and Albedo answer this way. What they sign is compared afterwards by whoever asked.
  for (const id of ['xbull', 'albedo'] as const) {
    kit.list.length = 0
    expect(await connect(id, TESTNET)).toBe('GMINE')
    expect(kit.list.map(([what]) => what)).toEqual(['available', 'address', 'network'])
  }
  // Also one whose question fails before it is even asked.
  kit.wallets.varial.network = () => { throw new Error('no extension') }
  expect(await connect('varial', TESTNET)).toBe('GMINE')
})

test('a wallet that is not in this browser, or one we do not know, is said as missing and is never asked', async () => {
  kit.wallets.varial.available = false
  expect(await why(connect('varial', TESTNET))).toEqual(['NoWallet', 'NoWallet', 'that wallet is not here'])
  expect(await why(signXdr(mine, 'xdr', TESTNET, LIFE))).toEqual(['NoWallet', 'NoWallet', 'that wallet is not here'])
  expect(await why(connect('lobstr', TESTNET))).toEqual(['NoWallet', 'NoWallet', 'that wallet is not here'])
  expect(kit.list.filter(([what]) => what !== 'available')).toEqual([])
})

test('the wallet is asked to sign that transaction for this network and with that account, and what it signed comes back', async () => {
  kit.wallets.varial.network = async () => ({ network: 'TESTNET', networkPassphrase: TESTNET })
  kit.wallets.varial.sign = async (xdr) => ({ signedTxXdr: `${xdr} signed`, signerAddress: 'GMINE' })
  expect(await signXdr(mine, 'xdr', TESTNET, LIFE)).toBe('xdr signed')
  expect(kit.list).toEqual([['available', 'varial'], ['network', 'varial'], ['sign', 'varial', 'xdr', { networkPassphrase: TESTNET, address: 'GMINE' }]])
})

test('a wallet on another network is not asked to sign', async () => {
  kit.wallets.varial.network = async () => ({ network: 'PUBLIC', networkPassphrase: PUBLIC })
  expect(await why(signXdr(mine, 'xdr', TESTNET, LIFE))).toEqual(['WrongNetwork', 'WrongNetwork', 'the wallet is on another network'])
  expect(kit.list.filter(([what]) => what === 'sign')).toEqual([])
})

test('a wallet that does not say its network is asked anyway', async () => {
  // xBull and Albedo answer this way. What they sign is compared afterwards by whoever asked.
  for (const id of ['xbull', 'albedo'] as const) {
    kit.list.length = 0
    expect(await signXdr({ address: 'GMINE', id }, 'xdr', TESTNET, LIFE)).toBe('signed')
    expect(kit.list.map(([what]) => what)).toEqual(['available', 'network', 'sign'])
  }
  // Also one whose question fails before it is even asked.
  kit.wallets.varial.network = () => { throw new Error('no extension') }
  expect(await signXdr(mine, 'xdr', TESTNET, LIFE)).toBe('signed')
})

test('a person who says no, or closes the window of the wallet, did not approve', async () => {
  for (const code of [-4, -1]) {
    kit.wallets.varial.sign = async () => { throw { code, message: 'The user rejected this request.' } }
    expect(await why(signXdr(mine, 'xdr', TESTNET, LIFE))).toEqual(['WalletCancelled', 'WalletCancelled', 'The user rejected this request.'])
    kit.wallets.varial.address = async () => { throw { code, message: 'closed' } }
    expect(await why(connect('varial', TESTNET))).toEqual(['WalletCancelled', 'WalletCancelled', 'closed'])
  }
  // A wallet that answers inside an `error`, as Freighter does.
  kit.wallets.varial.sign = async () => { throw { error: { code: -4, message: 'The user rejected this request.' } } }
  expect(await why(signXdr(mine, 'xdr', TESTNET, LIFE))).toEqual(['WalletCancelled', 'WalletCancelled', 'The user rejected this request.'])
})

test('the library gives a failure without a code the same code as a closed window, so it reads as not approved and never as a no from the person', async () => {
  // xBull closes its window with a plain error, and that is also how a wallet that broke inside arrives.
  expect(kit.parseError(new Error('Request rejected from the wallet'))).toEqual({ code: -1, message: 'Request rejected from the wallet', ext: undefined })
  for (const thrown of [new Error('Request rejected from the wallet'), { message: 'Request rejected from the wallet' }, 'Request rejected from the wallet']) {
    kit.wallets.xbull.sign = async () => { throw thrown }
    expect(await why(signXdr({ address: 'GMINE', id: 'xbull' }, 'xdr', TESTNET, LIFE))).toEqual(['WalletCancelled', 'WalletCancelled', 'Request rejected from the wallet'])
  }
  for (const thrown of [undefined, null, {}, { code: -4 }]) {
    kit.wallets.varial.address = async () => { throw thrown }
    expect(await why(connect('varial', TESTNET))).toEqual(['WalletCancelled', 'WalletCancelled', 'Unhandled error from the wallet'])
  }
})

test('a wallet that says what failed is told as a failure of the wallet, not as a no and not as a failure of the network', async () => {
  for (const code of [-2, -3, 4]) {
    kit.wallets.varial.sign = async () => { throw { code, message: 'the wallet is locked' } }
    expect(await why(signXdr(mine, 'xdr', TESTNET, LIFE))).toEqual(['WalletFailed', 'WalletFailed', 'the wallet is locked'])
    kit.wallets.albedo.address = async () => { throw { error: { code, message: 'no account' } } }
    expect(await why(connect('albedo', TESTNET))).toEqual(['WalletFailed', 'WalletFailed', 'no account'])
  }
})

/** A wallet whose window the browser blocked, or that was left open: it never says anything. */
const never = () => new Promise<never>(() => {})
/** How it ended so far, without waiting for it. */
const soFar = (work: Promise<unknown>) => {
  const seen = { ended: 'waiting' as unknown }
  void why(work).then((ended) => { seen.ended = ended })
  return seen
}

test('a wallet that never gives its address is waited for 2 minutes and no more', async () => {
  vi.useFakeTimers()
  kit.wallets.xbull.address = never
  const opening = soFar(connect('xbull', TESTNET))
  await vi.advanceTimersByTimeAsync(119_999)
  expect(opening.ended).toBe('waiting')
  await vi.advanceTimersByTimeAsync(1)
  expect(opening.ended).toEqual(['WalletSilent', 'WalletSilent', 'the wallet did not answer'])
})

test('a wallet that never signs is waited for as long as whoever asks says, and no more', async () => {
  vi.useFakeTimers()
  kit.wallets.albedo.sign = never
  const signing = soFar(signXdr({ address: 'GMINE', id: 'albedo' }, 'xdr', TESTNET, 45))
  await vi.advanceTimersByTimeAsync(44_999)
  expect(signing.ended).toBe('waiting')
  await vi.advanceTimersByTimeAsync(1)
  expect(signing.ended).toEqual(['WalletSilent', 'WalletSilent', 'the wallet did not answer'])
})

test('a wallet that answers in time leaves nothing waiting behind it', async () => {
  vi.useFakeTimers()
  expect(await connect('varial', TESTNET)).toBe('GMINE')
  expect(await signXdr(mine, 'xdr', TESTNET, LIFE)).toBe('signed')
  kit.wallets.varial.sign = async () => { throw { code: -4, message: 'no' } }
  expect(await why(signXdr(mine, 'xdr', TESTNET, LIFE))).toEqual(['WalletCancelled', 'WalletCancelled', 'no'])
  expect(vi.getTimerCount()).toBe(0)
})
