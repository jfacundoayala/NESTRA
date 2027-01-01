import { Keypair } from '@stellar/stellar-sdk'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

/** What goes wrong each time something is sent, in order. After that it goes through. */
const network = vi.hoisted(() => ({ fails: [] as unknown[], sent: [] as unknown[] }))
class Unsure extends Error { override name = 'Unsure' }
class Failed extends Error { override name = 'Failed' }
class WalletCancelled extends Error { override name = 'WalletCancelled' }
// Only what the page mocks elsewhere: there is no `Failed` to import from here.
vi.mock('./client', () => ({
  Unsure,
  send: async (_signer: object, call: unknown) => {
    network.sent.push(call)
    if (network.fails.length) throw network.fails.shift()
    return { hash: 'hash', value: 7 }
  },
}))
const { sendInTurn } = await import('./turn')

const key = Keypair.random()
const wallet = { publicKey: () => key.publicKey(), life: 300, sign: async <T>(transaction: T) => transaction }
let calls = 0
const call = () => ({ contract: 'demo', method: 'prepare', args: [], n: ++calls }) as never

beforeEach(() => { vi.useFakeTimers(); Object.assign(network, { fails: [], sent: [] }); calls = 0 })
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })

async function settle<T>(promise: Promise<T>) {
  const answer = promise.then((done) => done, (error) => error)
  await vi.advanceTimersByTimeAsync(60_000)
  return answer
}

test('a person who says no in their wallet is asked once', async () => {
  const no = new WalletCancelled('closed')
  network.fails = [no]
  expect(await settle(sendInTurn(wallet, call))).toBe(no)
  expect(network.sent).toHaveLength(1)
})

test.each([
  ['the page refusing what the wallet would sign', Object.assign(new Error('not the prepare that was tapped'), { name: 'NotWhatWasTapped' })],
  ['a network that did not take it', Object.assign(new Error('prepare: ERROR'), { name: 'Refused' })],
  ['a contract that said no', Object.assign(new Error('prepare: no answer'), { name: 'NoAnswer' })],
  ['something that is not an error', undefined],
])('a wallet is not asked again after %s', async (_, error) => {
  network.fails = [error]
  expect(await settle(sendInTurn(wallet, call))).toBe(error)
  expect(network.sent).toHaveLength(1)
})

test('a wallet is asked again when the network tried it and it failed, with the call made anew', async () => {
  network.fails = [new Failed('prepare: abc'), new Failed('prepare: def')]
  expect(await settle(sendInTurn(wallet, call))).toEqual({ hash: 'hash', value: 7 })
  expect(network.sent.map((one) => (one as { n: number }).n)).toEqual([1, 2, 3])
})

test('a wallet is asked three times at most', async () => {
  const last = new Failed('third')
  network.fails = [new Failed('first'), new Failed('second'), last, new Failed('fourth')]
  expect(await settle(sendInTurn(wallet, call))).toBe(last)
  expect(network.sent).toHaveLength(3)
})

test('a key of this page keeps its ten tries, whatever went wrong', async () => {
  network.fails = Array.from({ length: 9 }, (_, n) => new Error(`collision ${n}`))
  expect(await settle(sendInTurn(key, call))).toEqual({ hash: 'hash', value: 7 })
  expect(network.sent).toHaveLength(10)
  const last = new Error('tenth')
  Object.assign(network, { fails: [...Array.from({ length: 9 }, () => new Failed('again')), last, new Error('eleventh')], sent: [] })
  expect(await settle(sendInTurn(key, call))).toBe(last)
  expect(network.sent).toHaveLength(10)
})

test.each([['a key of this page', key], ['a wallet', wallet]])('without an answer %s sends nothing more, because it may be done', async (_, signer) => {
  const unsure = new Unsure('hash')
  network.fails = [unsure]
  expect(await settle(sendInTurn(signer, call))).toBe(unsure)
  expect(network.sent).toHaveLength(1)
})

test('between two tries it waits up to 3 seconds, a different time each', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  network.fails = [new Failed('first')]
  const sending = sendInTurn(wallet, call)
  await vi.advanceTimersByTimeAsync(1499)
  expect(network.sent).toHaveLength(1)
  await vi.advanceTimersByTimeAsync(1)
  expect(network.sent).toHaveLength(2)
  await sending
})
