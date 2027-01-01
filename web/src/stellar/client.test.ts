import { Account, Contract, Keypair, Networks, rpc, SorobanDataBuilder, StrKey, TransactionBuilder, type Transaction } from '@stellar/stellar-sdk'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

vi.mock('./network', () => ({ network: { rpc: 'https://rpc.test', passphrase: Networks.TESTNET } }))
const { Failed, happened, oldestLedger, send, server, Unsure } = await import('./client')

const me = Keypair.random()
const call = { contract: StrKey.encodeContract(Buffer.alloc(32, 1)), method: 'buy', args: [] }
const at = rpc.Server.prototype
const status = (value: string) => ({ status: value }) as never
const lost = new TypeError('Failed to fetch')

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(at, 'getAccount').mockImplementation(async (who) => new Account(who, '1'))
  vi.spyOn(at, 'prepareTransaction').mockImplementation(async (transaction) => transaction as never)
})
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals() })
async function sent() {
  const answer = send(me, call).then((done) => done.hash, (error) => error)
  await vi.advanceTimersByTimeAsync(90_000)
  return answer
}

test('a call that goes out with others asks for more room and pays for it, and nothing else of it changes', async () => {
  // As the network gives it back: what it measured, and a fee that covers it.
  const measured = (from: Account) => new TransactionBuilder(from, { fee: '100000', networkPassphrase: Networks.TESTNET })
    .addOperation(new Contract(call.contract).call('buy')).setTimeout(60)
    .setSorobanData(new SorobanDataBuilder().setResources(1_000_000, 500, 1_836).setResourceFee(70_000).build()).build()
  const ready = measured(new Account(me.publicKey(), '1'))
  vi.spyOn(at, 'prepareTransaction').mockResolvedValue(ready as never)
  vi.spyOn(at, 'getTransaction').mockResolvedValue(status('SUCCESS'))
  const sending = vi.spyOn(at, 'sendTransaction').mockResolvedValue(status('PENDING'))
  const data = (one: Transaction) => {
    const envelope = one.toEnvelope()
    const ext = envelope.type === 'envelopeTypeTx' ? envelope.value.tx.ext : undefined
    if (ext?.type !== 'sorobanData') throw new Error('no resources')
    const { resources, resourceFee } = ext.value
    return [resources.instructions, resources.diskReadBytes, resources.writeBytes, Number(resourceFee)]
  }
  await send(me, call, { crowded: true })
  const crowded = sending.mock.calls[0]![0] as Transaction
  expect(data(crowded)).toEqual([1_250_000, 4_596, 5_932, 140_000])
  // What is offered to get in stays the same: only the part that pays for the room grew.
  expect(Number(crowded.fee) - 140_000).toBe(Number(ready.fee) - 70_000)
  expect([crowded.sequence, crowded.timeBounds, crowded.operations]).toEqual([ready.sequence, ready.timeBounds, ready.operations])
  // On its own it goes exactly as it was measured.
  await send(me, call)
  expect(data(sending.mock.calls[1]![0] as Transaction)).toEqual([1_000_000, 500, 1_836, 70_000])
})

test('a lost answer is not a lost purchase, and it is the same transaction that is asked for', async () => {
  const sending = vi.spyOn(at, 'sendTransaction').mockRejectedValueOnce(lost).mockResolvedValue(status('DUPLICATE'))
  vi.spyOn(at, 'getTransaction').mockRejectedValueOnce(lost).mockResolvedValueOnce(status('NOT_FOUND')).mockResolvedValue(status('SUCCESS'))
  expect(await sent()).toMatch(/^[0-9a-f]{64}$/)
  const hashes = sending.mock.calls.map(([transaction]) => String(transaction.hash()))
  expect(new Set(hashes).size).toBe(1)
})

test('a second copy that the network refuses does not hide that the first one got in', async () => {
  vi.spyOn(at, 'sendTransaction').mockRejectedValueOnce(lost).mockResolvedValue(status('ERROR'))
  vi.spyOn(at, 'getTransaction').mockResolvedValue(status('SUCCESS'))
  expect(await sent()).toMatch(/^[0-9a-f]{64}$/)
})

test('without any answer it says that it does not know, once the network cannot take it any more', async () => {
  vi.spyOn(at, 'sendTransaction').mockRejectedValue(lost)
  const asked = vi.spyOn(at, 'getTransaction').mockRejectedValue(lost)
  const error = await sent()
  expect(error).toBeInstanceOf(Unsure)
  asked.mockResolvedValue(status('SUCCESS'))
  expect(await happened({ hash: (error as InstanceType<typeof Unsure>).hash, until: Date.now() })).toBe(true)
})

test('whoever has to look for it after a reload hears of it before it leaves', async () => {
  const order: unknown[] = []
  vi.spyOn(at, 'sendTransaction').mockImplementation(async () => { order.push('sent'); return status('PENDING') })
  vi.spyOn(at, 'getTransaction').mockResolvedValue(status('SUCCESS'))
  const answer = send(me, call, { leaving: (one) => order.push(one) })
  await vi.advanceTimersByTimeAsync(5000)
  // The network takes it for a minute, and it is looked for a little longer.
  expect(order).toEqual([{ hash: (await answer).hash, until: expect.any(Number) }, 'sent'])
  expect((order[0] as { until: number }).until - Date.now()).toBeGreaterThan(60_000)
})

test('what was sent before a reload is not called lost while it can still get in', async () => {
  const until = Date.now() + 30_000
  const asking = vi.spyOn(at, 'getTransaction').mockResolvedValue(status('NOT_FOUND'))
  let answer: boolean | undefined
  void happened({ hash: 'h', until }).then((got) => { answer = got })
  await vi.advanceTimersByTimeAsync(20_000)
  expect(answer).toBeUndefined()
  asking.mockResolvedValue(status('SUCCESS'))
  await vi.advanceTimersByTimeAsync(2000)
  expect(answer).toBe(true)
  // Once it cannot get in, one answer is enough.
  asking.mockResolvedValue(status('NOT_FOUND'))
  expect(await happened({ hash: 'h', until: Date.now() })).toBe(false)
})

test('an end that a wrong clock left hours away does not keep the page waiting, and it is not taken for a no', async () => {
  const asking = vi.spyOn(at, 'getTransaction').mockResolvedValue(status('NOT_FOUND'))
  const look = () => happened({ hash: 'h', until: Date.now() + 3_600_000 }).catch((error: Error) => error)
  let answer: unknown
  void look().then((got) => { answer = got })
  await vi.advanceTimersByTimeAsync(85_000)
  expect(answer).toBeUndefined()
  await vi.advanceTimersByTimeAsync(10_000)
  expect(answer).toBeInstanceOf(Unsure)
  asking.mockResolvedValue(status('SUCCESS'))
  expect(await look()).toBe(true)
})

/** A phone that is put away: the page stops and the clock goes on. */
const asleep = (ms: number) => { vi.setSystemTime(Date.now() + ms) }

test('a phone that was put away asks again when it wakes up, before saying that it does not know', async () => {
  vi.spyOn(at, 'sendTransaction').mockResolvedValue(status('PENDING'))
  vi.spyOn(at, 'getTransaction')
    .mockImplementationOnce(async () => { asleep(90_000); throw lost })
    .mockRejectedValueOnce(lost) // awake, and without network yet
    .mockResolvedValue(status('SUCCESS'))
  expect(await sent()).toMatch(/^[0-9a-f]{64}$/)
})

test('after that, one answer that does not know the transaction is enough to stop', async () => {
  vi.spyOn(at, 'sendTransaction').mockResolvedValue(status('PENDING'))
  const asking = vi.spyOn(at, 'getTransaction').mockImplementationOnce(async () => { asleep(90_000); throw lost }).mockResolvedValue(status('NOT_FOUND'))
  expect(await sent()).toBeInstanceOf(Unsure)
  expect(asking).toHaveBeenCalledTimes(2)
})

test('one account does one thing at a time, and another one does not wait for it', async () => {
  let land = () => {}
  const asking = vi.spyOn(at, 'getAccount')
  vi.spyOn(at, 'sendTransaction').mockResolvedValue(status('PENDING'))
  vi.spyOn(at, 'getTransaction').mockImplementationOnce(() => new Promise((done) => { land = () => done(status('SUCCESS')) })).mockResolvedValue(status('SUCCESS'))
  const mine = [send(me, call), send(me, call)]
  await vi.advanceTimersByTimeAsync(0)
  await send(Keypair.random(), call)
  expect(asking).toHaveBeenCalledTimes(2) // mine once, and theirs
  land()
  await Promise.all(mine)
  expect(asking).toHaveBeenCalledTimes(3)
})

test('refused or failed are sure answers: nothing moved', async () => {
  vi.spyOn(at, 'getTransaction').mockResolvedValue(status('FAILED'))
  vi.spyOn(at, 'sendTransaction').mockResolvedValue(status('PENDING'))
  expect(await sent()).toBeInstanceOf(Failed)
  vi.spyOn(at, 'sendTransaction').mockResolvedValue(status('ERROR'))
  expect(String(await sent())).toContain('buy: ERROR')
})

/** The network itself, and not our questions to it. `answer` gets how many times the same question has come. */
function network(answer: (times: number) => Response | Promise<Response>) {
  const asked: string[] = []
  vi.stubGlobal('fetch', async (_: string, { body }: { body: string }) => {
    const { method } = JSON.parse(body) as { method: string }
    asked.push(method)
    return answer(asked.filter((one) => one === method).length)
  })
  return asked
}
const busy = () => new Response('', { status: 429 })

test('a question that a busy network refuses is asked again up to three times, and a transaction is not', async () => {
  const asked = network((times) => (times < 3 ? busy() : Response.json({ jsonrpc: '2.0', id: 1, result: { oldestLedger: 5 } })))
  const oldest = oldestLedger()
  await vi.advanceTimersByTimeAsync(5000)
  expect([await oldest, asked]).toEqual([5, ['getHealth', 'getHealth', 'getHealth']])

  const sending = server.sendTransaction({ toXdr: () => 'x' } as never).catch((error: Error) => error.message)
  await vi.advanceTimersByTimeAsync(5000)
  expect([await sending, asked.slice(3)]).toEqual(['Request failed with status code 429', ['sendTransaction']])
})

test('a server with its queue full says it inside a normal answer, and is asked again too', async () => {
  const full = () => Response.json({ jsonrpc: '2.0', id: 1, error: { code: -32004, message: 'preflight queue full; retry later' } })
  const asked = network((times) => (times < 3 ? full() : Response.json({ jsonrpc: '2.0', id: 1, result: { oldestLedger: 5 } })))
  const oldest = oldestLedger()
  await vi.advanceTimersByTimeAsync(5000)
  expect([await oldest, asked]).toEqual([5, ['getHealth', 'getHealth', 'getHealth']])
})

test('a network that does not answer is asked once, because three times would be a wait of 45 seconds', async () => {
  const asked = network(() => new Promise((_, lost) => setTimeout(() => lost(new Error('timeout')), 15_000)))
  const oldest = oldestLedger().catch(() => 'nothing')
  await vi.advanceTimersByTimeAsync(20_000)
  expect([await oldest, asked]).toEqual(['nothing', ['getHealth']])
})

/** A wallet: it signs when it is asked, and a person takes a while to read. */
function wallet(key = Keypair.random()) {
  const sign = vi.fn(async (transaction: Transaction) => { transaction.sign(key); return transaction })
  return { key, sign, signer: { publicKey: () => key.publicKey(), life: 300, sign } }
}
const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
/** The network takes it at once, and says what it got and how many seconds it would still have taken it. */
function taking() {
  const got: { sent: Transaction; life: number }[] = []
  vi.spyOn(at, 'sendTransaction').mockImplementation(async (transaction) => {
    const sent = transaction as Transaction
    got.push({ sent, life: Number(sent.timeBounds!.maxTime) - Math.floor(Date.now() / 1000) })
    return status('PENDING')
  })
  vi.spyOn(at, 'getTransaction').mockResolvedValue(status('SUCCESS'))
  return got
}

test('somebody who signs outside gets 5 minutes to read, is asked once, and what is sent carries their signature', async () => {
  vi.setSystemTime(new Date(Date.UTC(2027, 0, 1)))
  const { key, sign, signer } = wallet()
  const got = taking()
  const answer = send(signer, call)
  await vi.advanceTimersByTimeAsync(5000)
  expect(got).toHaveLength(1)
  const { sent, life } = got[0]!
  expect((await answer).hash).toBe(hex(sent.hash()))
  expect(sign).toHaveBeenCalledTimes(1)
  expect(life).toBe(300)
  expect(sent.source).toBe(key.publicKey())
  expect(sent.signatures).toHaveLength(1)
  expect(key.verify(sent.hash(), sent.signatures[0]!.signature)).toBe(true)
})

test('when they do not sign, nothing is sent and nobody is told that something is leaving', async () => {
  const no = new Error('closed the wallet')
  const sending = vi.spyOn(at, 'sendTransaction')
  const leaving = vi.fn()
  const answer = send({ ...wallet().signer, sign: async () => { throw no } }, call, { leaving }).catch((error) => error)
  await vi.advanceTimersByTimeAsync(5000)
  expect(await answer).toBe(no)
  expect(sending).not.toHaveBeenCalled()
  expect(leaving).not.toHaveBeenCalled()
})

test('a key of this page still gets one minute, and signs without being asked', async () => {
  vi.setSystemTime(new Date(Date.UTC(2027, 0, 1)))
  const got = taking()
  const answer = send(me, call)
  await vi.advanceTimersByTimeAsync(5000)
  await answer
  const { sent, life } = got[0]!
  expect(life).toBe(60)
  expect(me.verify(sent.hash(), sent.signatures[0]!.signature)).toBe(true)
})
