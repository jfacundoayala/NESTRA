import { Keypair, Networks, TransactionBuilder, type Transaction } from '@stellar/stellar-sdk'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { TextKey } from '../i18n/texts'
import { EMILY_DEAL, snapshot } from '../purchase/demo'

/**
 * The fixed-price order from its first tap to the last check. The network and the wallet are small ones here.
 * What a wallet is asked to sign goes through the real checks of asWallet.ts and guard.ts.
 */
const world = vi.hoisted(() => ({
  /** Stellar's clock, in seconds. */
  now: 0,
  /** What happened, in order. */
  list: [] as string[],
  /** Every call that was sent: who signed it, and for how long the network takes it when somebody outside the page signs. */
  sent: [] as { who: string; method: string; args: unknown[]; life?: number }[],
  /** The one classic transaction that funds the accounts. */
  funding: undefined as unknown,
  /** When the order closes, as the page asked for it. */
  deadline: 0,
  price: 0n,
  /** Whether the wallet's account can hold this USDC. */
  holds: true,
  /** What the wallet gives back for what it is asked to sign. */
  sign: async (_xdr: string): Promise<string> => '',
  /** What the network answers to the wallet's deposit once it is signed, and how many seconds went by meanwhile. */
  refuse: undefined as { error: Error; after: number } | undefined,
  /** Stroops that a network that lies adds to what the deposit moves. */
  more: 0n,
  /** Says no to a call before the network takes it, by throwing. */
  before: undefined as ((method: string, who: string) => void) | undefined,
  /** Loses the answer to a call the network did take, by throwing. */
  after: undefined as ((method: string, who: string) => void) | undefined,
  /** Keeps a call on its way for a while. */
  hold: undefined as ((method: string) => Promise<void>) | undefined,
  /** How many of the next questions about the time Stellar leaves unanswered. */
  silent: 0,
  /** What the network says when asked whether something that was sent got in. An error: it does not answer. */
  got: true as boolean | Error,
  /** The order is not on the network. */
  missing: false,
}))
vi.mock('./wallet', () => ({
  signXdr: async (_wallet: unknown, xdr: string) => { world.list.push('wallet'); return world.sign(xdr) },
}))
vi.mock('./client', async () => {
  const { Account, Address, Asset, Keypair, nativeToScVal, Networks, Operation, scValToNative, StrKey, TransactionBuilder, xdr } = await import('@stellar/stellar-sdk')
  type Call = { contract: string; method: string; args: import('@stellar/stellar-sdk').xdr.ScVal[] }
  type Signer = import('@stellar/stellar-sdk').Keypair | { publicKey(): string; life: number; sign(transaction: Transaction): Promise<Transaction> }
  class NoAnswer extends Error { override name = 'NoAnswer' }
  class Unsure extends Error { override name = 'Unsure' }
  const usdcIssuer = Keypair.random().publicKey()
  const net = { network: 'testnet', passphrase: Networks.TESTNET, usdcIssuer, usdc: new Asset('USDC', usdcIssuer).contractId(Networks.TESTNET), nestra: StrKey.encodeContract(Buffer.alloc(32, 1)) }
  const invocation = ({ contract, method, args }: Call, subInvocations: import('@stellar/stellar-sdk').xdr.SorobanAuthorizedInvocation[] = []) => new xdr.SorobanAuthorizedInvocation({
    function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(new xdr.InvokeContractArgs({ contractAddress: new Address(contract).toScAddress(), functionName: method, args })),
    subInvocations,
  })
  /** What the network asks the account that sends to approve. A deposit moves its USDC to the contract, as `take` does (contracts/nestra/src/lib.rs). */
  const asked = (call: Call) => new xdr.SorobanAuthorizationEntry({
    credentials: xdr.SorobanCredentials.sorobanCredentialsSourceAccount(),
    rootInvocation: invocation(call, call.method === 'take' ? [invocation({ contract: net.usdc, method: 'transfer', args: [call.args[3]!, nativeToScVal(net.nestra, { type: 'address' }), nativeToScVal((scValToNative(call.args[4]!) as bigint) + world.more, { type: 'i128' })] })] : []),
  })
  return {
    net,
    NoAnswer,
    Unsure,
    u32: (value: number) => nativeToScVal(value, { type: 'u32' }),
    i128: (value: bigint) => nativeToScVal(value, { type: 'i128' }),
    address: (value: string) => nativeToScVal(value, { type: 'address' }),
    symbol: (value: string) => nativeToScVal(value, { type: 'symbol' }),
    records: async () => [],
    server: {
      getLatestLedger: async () => {
        if (world.silent > 0) { world.silent--; throw new Error('no answer') }
        return { closeTime: world.now }
      },
      getNetwork: async () => ({ passphrase: Networks.TESTNET }),
      getAccount: async (who: string) => new Account(who, '5'),
      getAccountEntry: async (who: string) => { world.list.push(`account ${who}`); return { balance: 1_000_000_000n, numSubEntries: 1 } },
    },
    fund: async () => { world.list.push('fund') },
    submit: async (signer: import('@stellar/stellar-sdk').Keypair, transaction: Transaction, what: string) => {
      transaction.sign(signer)
      world.list.push(what)
      world.funding = transaction
      return { hash: what, result: {} }
    },
    happened: async ({ hash }: { hash: string }) => {
      world.list.push(`happened ${hash}`)
      if (world.got instanceof Error) throw world.got
      // By the time the network answers that the last deposit is in, the group's time ran out, as below.
      if (world.got) world.now = world.deadline
      return world.got
    },
    async send(signer: Signer, call: Call, extra?: { leaving?: (sent: { hash: string; until: number }) => void }) {
      const who = signer.publicKey()
      const hash = `${call.method} ${world.sent.filter((one) => one.method === call.method).length + 1}`
      const life = 'life' in signer ? signer.life : undefined
      if ('life' in signer) {
        // Built as the page builds it, with what the network would ask that account to approve.
        const transaction = new TransactionBuilder(new Account(who, '5'), { fee: '100000', networkPassphrase: Networks.TESTNET })
          .addOperation(Operation.invokeContractFunction({ contract: call.contract, function: call.method, args: call.args, auth: [asked(call)] })).setTimeout(signer.life).build()
        await signer.sign(transaction)
        if (call.method === 'take' && world.refuse) { world.now += world.refuse.after; throw world.refuse.error }
      }
      // As the page's own `submit`: whoever asked hears of it once it is signed and before it leaves.
      extra?.leaving?.({ hash, until: Date.now() })
      if (world.hold) { world.list.push(`${hash} leaves`); await world.hold(call.method) }
      world.before?.(call.method, who)
      world.sent.push({ who, method: call.method, args: call.args.map((one) => scValToNative(one)), life })
      world.list.push(call.method)
      world.after?.(call.method, who)
      if (call.method === 'create') { world.deadline = Number(scValToNative(call.args[4]!)); return { hash, value: 77 } }
      if (call.method === 'settle') return { hash, value: ['Settled', world.price] }
      if (call.method === 'claim') return { hash, value: world.sent.find((one) => one.method === 'take' && one.args[3] === scValToNative(call.args[1]!))!.args[4] }
      // Once the last deposit is in, the group's time runs out, so no test waits for it.
      if (hash === 'take 3') world.now = world.deadline
      return { hash, value: undefined }
    },
    async read(_reader: string, call: Call) {
      if (call.method === 'balance') {
        world.list.push('balance')
        if (!world.holds) throw new NoAnswer('balance: no answer')
        return 0n
      }
      if (world.missing) throw new NoAnswer('get: no answer')
      // The order as the contract would tell it: each one who joined or took a spot, with the money inside (state 0) until they
      // confirm the pickup (state 2) or it goes back to them (state 3).
      const did = (method: string, who: unknown) => world.sent.some((one) => one.method === method && one.args[1] === who)
      const row = (who: unknown) => ({ buyer: who, state: did('confirm', who) ? 2 : did('claim', who) ? 3 : 0, returned: did('claim', who) ? 146_848_000n : 0n })
      const sent = (method: string) => world.sent.some((one) => one.method === method)
      return {
        status: sent('settle') ? ['Settled', world.price] : ['Open'],
        deadline: BigInt(world.deadline), delivery_secs: 600n, review_until: sent('deliver') ? BigInt(world.deadline + 300) : 0n,
        orders: world.sent.filter((one) => one.method === 'join').map((one) => row(one.args[1])),
        shared: [{ seats: world.sent.filter((one) => one.method === 'take').map((one) => row(one.args[3])) }],
      }
    },
  }
})
const { net, NoAnswer: NoAnswerOfClient, Unsure } = await import('./client') as unknown as typeof import('./client') & { NoAnswer: new (message: string) => Error; Unsure: new (message: string) => Error }
const { depositExact, heldAt, recoverExact, walletAsks } = await import('./exact')
const { held } = await import('../purchase/exactHeld')
const { WalletCancelled } = await import('./asWallet')

const key = Keypair.random()
const wallet = { address: key.publicKey(), id: 'varial' }
const say = (what: TextKey) => { world.list.push(`say ${what}`) }
const own = { wallet, say }
const offer = () => ({ expires: Date.now() + 60_000 })
type Told = Parameters<Parameters<typeof depositExact>[0]>[0]
/** What the screen was told, in order. */
function screen() {
  const told: Told[] = []
  return { told, update: (data: Told) => { told.push(data) } }
}
const methods = () => world.sent.map((one) => one.method)
/** The operations of the funding transaction, as a person would read them. */
function funding() {
  const transaction = world.funding as Transaction
  const of = (type: string) => transaction.operations.filter((one) => one.type === type) as unknown as { source?: string; destination: string; amount: string; startingBalance: string }[]
  return { transaction, created: of('createAccount'), trusts: of('changeTrust'), payments: of('payment') }
}
const started = Math.floor(Date.now() / 1000)

beforeEach(() => { for (const one of held.get()) held.forget(one.id) })
beforeEach(() => Object.assign(world, {
  now: started, list: [], sent: [], funding: undefined, deadline: 0, price: snapshot(true).price, holds: true, refuse: undefined, more: 0n,
  before: undefined, after: undefined, hold: undefined, silent: 0, got: true, missing: false,
  sign: async (xdr: string) => {
    const transaction = TransactionBuilder.fromXDR(xdr, Networks.TESTNET) as Transaction
    transaction.sign(key)
    return transaction.toXDR()
  },
}))

test('without a wallet the page deposits for the five at once, with a 60-second deadline, and no wallet is asked anything', async () => {
  const { told, update } = screen()
  const collect = await depositExact(update, offer())
  expect(methods()).toEqual(['create', 'set_workshop', 'open_shared', 'join', 'join', 'take', 'take', 'take', 'settle', 'deliver'])
  expect(world.deadline - started).toBe(60)
  // Every step is signed by a key of the page.
  expect(world.sent.map((one) => one.life)).toEqual(Array(10).fill(undefined))
  expect(world.list.filter((one) => /^wallet|^account|^balance|^say/.test(one))).toEqual([])
  // One transaction makes the workshop and the five buyers, lets the seven accounts hold USDC and pays each buyer what they owe.
  const { transaction, created, trusts, payments } = funding()
  expect([created.length, trusts.length, transaction.signatures.length]).toEqual([6, 7, 7])
  expect(payments.map((one) => one.amount)).toEqual(['81.1200000', '81.1200000', '44.9280000', '21.5072000', '14.6848000'])
  const people = payments.map((one) => one.destination)
  expect(created.map((one) => one.destination).slice(1)).toEqual(people)
  // Mary is the last of the five, and she deposits exactly her price.
  const mary = people[4]!
  expect(world.sent[7]).toEqual({ who: mary, method: 'take', args: [77, 0, 2, mary, EMILY_DEAL.cost], life: undefined })
  expect(EMILY_DEAL.cost).toBe(146_848_000n)
  expect(told).toEqual([{ id: 77 }, { deposit: 'take 3', doing: undefined }, { seconds: 0, settlement: 'settle 1' }])

  await collect()
  // Mary confirms first, then the other four, and the five positions are checked.
  expect(world.sent.slice(10).map((one) => [one.method, one.who])).toEqual([mary, ...people.slice(0, 4)].map((one) => ['confirm', one]))
  expect(told.at(-1)).toEqual({ pickup: 'confirm 1', doing: undefined })
  expect(world.list).not.toContain('wallet')
})

test('a wallet that holds the USDC signs exactly twice, the deposit and the pickup, and each is asked at its own step', async () => {
  const { told, update } = screen()
  const deposit = await depositExact(update, offer(), own)
  // The order is open with the other four in it, and the wallet was asked nothing yet.
  expect(methods()).toEqual(['create', 'set_workshop', 'open_shared', 'join', 'join', 'take', 'take'])
  expect(world.list).not.toContain('wallet')
  // It stays open for four minutes, so a person has time to read in their wallet.
  expect(world.deadline - started).toBe(240)
  // The page makes and signs for the other six accounts only. The wallet's account is paid its exact price and signs nothing of this.
  const { transaction, created, trusts, payments } = funding()
  expect([created.length, trusts.length, transaction.signatures.length]).toEqual([5, 6, 6])
  expect(payments.at(-1)).toMatchObject({ destination: wallet.address, amount: '14.6848000' })
  expect(transaction.operations.filter((one) => one.source === wallet.address || ('destination' in one && one.type === 'createAccount' && one.destination === wallet.address))).toEqual([])
  expect(transaction.signatures.some((one) => key.verify(transaction.hash(), one.signature))).toBe(false)
  // The spot is kept for the wallet's address.
  expect((world.sent[2]!.args[1] as { reserved: string }[])[2]!.reserved).toBe(wallet.address)
  // The screen hears until when the deposit can still arrive: 15 seconds before the group closes.
  const { payBy } = told.at(-1)!
  expect(Math.abs(payBy! - (Date.now() + 225_000))).toBeLessThan(2_000)

  world.list.length = 0
  const collect = await deposit()
  // The page checks the whole transaction, the wallet signs, and only then the deposit is said to be on its way.
  expect(world.list.slice(0, 5)).toEqual(['say doingCheck', 'say doingWallet', 'wallet', 'say doingDeposit', 'take'])
  expect(world.sent[7]).toEqual({ who: wallet.address, method: 'take', args: [77, 0, 2, wallet.address, 146_848_000n], life: 240 })
  expect(methods().slice(8)).toEqual(['settle', 'deliver'])
  expect(told.slice(-2)).toEqual([{ deposit: 'take 3', doing: undefined }, { seconds: 0, settlement: 'settle 1' }])

  world.list.length = 0
  await collect!()
  expect(world.list.slice(0, 5)).toEqual(['say doingCheck', 'say doingWallet', 'wallet', 'say doingPicked', 'confirm'])
  expect(world.sent[10]).toEqual({ who: wallet.address, method: 'confirm', args: [77, wallet.address], life: 300 })
  // Two signatures in the whole run, and nobody asks for anything back.
  expect(world.sent.filter((one) => one.life !== undefined).map((one) => one.method)).toEqual(['take', 'confirm'])
  expect(methods().filter((one) => one === 'claim' || one === 'trust')).toEqual([])
  expect(methods().filter((one) => one === 'confirm')).toHaveLength(5)
})

test('a wallet whose account cannot hold the USDC yet signs once more, first, and before any account is funded', async () => {
  world.holds = false
  const { told, update } = screen()
  const deposit = await depositExact(update, offer(), own)
  const first = world.list.slice(0, world.list.indexOf('fund'))
  expect(first).toEqual([`account ${wallet.address}`, 'balance', 'say doingCheck', 'say doingWallet', 'wallet', 'say exactTrusting', 'trust'])
  expect(world.sent[0]).toEqual({ who: wallet.address, method: 'trust', args: [wallet.address], life: 300 })
  // From here the screen says two, the ones that are left.
  expect(told[0]).toEqual({ asks: 2, doing: undefined })
  await (await deposit())!()
  expect(world.sent.filter((one) => one.life !== undefined).map((one) => one.method)).toEqual(['trust', 'take', 'confirm'])
})

test('a deposit that would move one stroop more than the price never reaches the wallet', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  // The network answers that the deposit moves more than what was tapped. The page compares before asking.
  world.more = 1n
  world.list.length = 0
  await expect(deposit()).rejects.toThrow('not the take that was tapped')
  expect(world.list).toEqual(['say doingCheck'])
  expect(methods()).toHaveLength(7)
})

test('the deposit is not asked for once the group closed, and the wallet hears nothing', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  world.list.length = 0
  world.now = world.deadline
  await expect(deposit()).rejects.toThrow('Closed order')
  expect(world.list).toEqual([])
  expect(methods()).toHaveLength(7)
})

test('a deposit signed with little time left lives only until the group closes, and one the network no longer takes is told as a closed order', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  world.now = world.deadline - 40
  // The person approved after the group closed: the network did not take it, so nothing left their account.
  world.refuse = { error: Object.assign(new Error('take: ERROR'), { name: 'Refused' }), after: 41 }
  let seen = 0
  const sign = world.sign
  world.sign = async (xdr) => { seen = Number((TransactionBuilder.fromXDR(xdr, Networks.TESTNET) as Transaction).timeBounds!.maxTime) - Math.floor(Date.now() / 1000); return sign(xdr) }
  await expect(deposit()).rejects.toThrow('Closed order')
  expect(Math.abs(seen - 40)).toBeLessThanOrEqual(1)
  // Refused while the group is still open is not a closed order: it goes on as what it is.
  world.now = world.deadline - 40
  world.refuse = { error: Object.assign(new Error('take: ERROR'), { name: 'Refused' }), after: 0 }
  await expect(deposit()).rejects.toThrow('take: ERROR')
  // A network that did not answer says nothing about the deposit, closed or not.
  world.refuse = { error: Object.assign(new Error('hash'), { name: 'Unsure' }), after: 41 }
  await expect(deposit()).rejects.toThrow('hash')
})

test('a no in the wallet leaves the same step to be asked again, and nothing was sent', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  world.sign = async () => { throw new WalletCancelled('closed') }
  await expect(deposit()).rejects.toBeInstanceOf(WalletCancelled)
  expect(methods()).toHaveLength(7)
  world.sign = async (xdr) => {
    const transaction = TransactionBuilder.fromXDR(xdr, Networks.TESTNET) as Transaction
    transaction.sign(key)
    return transaction.toXDR()
  }
  const collect = await deposit()
  expect(methods().slice(7)).toEqual(['take', 'settle', 'deliver'])
  world.sign = async () => { throw new WalletCancelled('closed') }
  await expect(collect!()).rejects.toBeInstanceOf(WalletCancelled)
  expect(methods()).toHaveLength(10)
})

test('a price that Stellar says is out of date opens nothing, with or without a wallet', async () => {
  world.now = started + 3600
  await expect(depositExact(screen().update, offer(), own)).rejects.toThrow('Expired quote')
  await expect(depositExact(screen().update, offer())).rejects.toThrow('Expired quote')
  expect(world.list).toEqual([])
})

test('the screen can say how many times the wallet signs before anything is asked of it', async () => {
  expect(await walletAsks(wallet, say)).toBe(2)
  world.holds = false
  expect(await walletAsks(wallet, say)).toBe(3)
  expect(world.list).toEqual([`account ${wallet.address}`, 'balance', `account ${wallet.address}`, 'balance'])
  expect(net.network).toBe('testnet')
})

/** Fails once, at that call. `name`: the kind of error, as the page's own errors are named. */
const once = (method: string, name = 'Error') => {
  let left = 1
  return (now: string) => { if (now === method && left-- > 0) throw Object.assign(new Error(`${method}: lost`), { name }) }
}
const count = (method: string) => methods().filter((one) => one === method).length
afterEach(() => { vi.useRealTimers() })

test('the order, the account and the deadline are kept before the wallet is asked for the deposit, and forgotten when it says no', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  expect(held.get()).toEqual([])
  const mine = { id: 77, buyer: wallet.address, deadline: world.deadline }
  let kept: unknown
  world.sign = async () => { kept = held.get(); throw new WalletCancelled('closed') }
  await expect(deposit()).rejects.toBeInstanceOf(WalletCancelled)
  expect(kept).toEqual([mine])
  expect(held.get()).toEqual([])
  // Nothing of a key is ever kept: the three public facts and no more.
  expect(Object.keys((kept as object[])[0]!)).toEqual(['id', 'buyer', 'deadline'])
})

test('without a wallet nothing is kept, because the page holds every key of that run', async () => {
  await (await depositExact(screen().update, offer()))()
  expect(held.get()).toEqual([])
  expect(world.list.filter((one) => one.startsWith('happened'))).toEqual([])
})

test('the deposit stays kept through the run and is forgotten once the wallet confirmed the pickup', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  const collect = await deposit()
  expect(held.get()).toEqual([{ id: 77, buyer: wallet.address, deadline: world.deadline }])
  await collect!()
  expect(held.get()).toEqual([])
})

test('questions that Stellar leaves unanswered while the group closes do not stop the run', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout'] })
  const { told, update } = screen()
  const deposit = await depositExact(update, offer(), own)
  // Three in a row right after the deposit got in.
  world.after = (method, who) => { if (method === 'take' && who === wallet.address) world.silent = 3 }
  const going = deposit()
  await vi.advanceTimersByTimeAsync(12_000)
  await going
  expect(methods().slice(7)).toEqual(['take', 'settle', 'deliver'])
  expect(told.slice(-2)).toEqual([{ deposit: 'take 3', doing: undefined }, { seconds: 0, settlement: 'settle 1' }])
})

test('a network that stays silent for minutes stops the run, and the same step then goes on without asking the wallet again', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout'] })
  const deposit = await depositExact(screen().update, offer(), own)
  world.after = (method, who) => { if (method === 'take' && who === wallet.address) world.silent = 1000 }
  const going = deposit()
  const failed = expect(going).rejects.toThrow('no answer')
  await vi.advanceTimersByTimeAsync(90_000)
  await failed
  expect(count('take')).toBe(3)
  expect(count('settle')).toBe(0)
  // The deposit is inside and the screen knows which order holds it.
  expect(held.get()).toEqual([{ id: 77, buyer: wallet.address, deadline: world.deadline }])

  world.silent = 0
  world.after = undefined
  world.list.length = 0
  const collect = await deposit()
  expect(world.list).toEqual(['settle', 'deliver'])
  expect(count('take')).toBe(3)
  world.list.length = 0
  await collect!()
  expect(world.list.filter((one) => one === 'wallet')).toHaveLength(1)
})

test('a close or a ready notice that failed is taken up from where the contract says the order stands', async () => {
  const { told, update } = screen()
  const deposit = await depositExact(update, offer(), own)
  // The network never took the close.
  world.before = once('settle')
  await expect(deposit()).rejects.toThrow('settle: lost')
  world.list.length = 0
  // It took the second one and lost the answer.
  world.after = once('settle', 'Unsure')
  await expect(deposit()).rejects.toThrow('settle: lost')
  expect(count('settle')).toBe(1)
  // The order is closed already, so it is not closed twice, and the screen still gets its receipt.
  world.after = once('deliver', 'Unsure')
  await expect(deposit()).rejects.toThrow('deliver: lost')
  expect(told.at(-1)).toEqual({ seconds: 0, settlement: 'settle 1' })
  // And it is marked ready already, so that is not sent twice either.
  const collect = await deposit()
  expect([count('take'), count('settle'), count('deliver')]).toEqual([3, 1, 1])
  expect(world.list).not.toContain('wallet')
  expect(typeof collect).toBe('function')
})

test('a close that settled at another price stops the run when it is taken up again', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  world.after = once('settle', 'Unsure')
  await expect(deposit()).rejects.toThrow('settle: lost')
  world.price += 1n
  await expect(deposit()).rejects.toThrow('Unexpected settlement')
  expect(count('deliver')).toBe(0)
})

test('a pickup that stopped half way is finished without asking anybody who already confirmed', async () => {
  const { told, update } = screen()
  const collect = (await (await depositExact(update, offer(), own))())!
  // The wallet's confirmation got in and its answer was lost.
  world.after = once('confirm', 'Unsure')
  await expect(collect()).rejects.toThrow('confirm: lost')
  expect(count('confirm')).toBe(1)
  world.list.length = 0
  // The third of the other four fails before it is taken.
  let seen = 0
  world.before = (method) => { if (method === 'confirm' && ++seen === 3) throw new Error('confirm: down') }
  await expect(collect()).rejects.toThrow('confirm: down')
  expect(world.list).not.toContain('wallet')
  expect(told.at(-1)).toEqual({ pickup: 'confirm 1', doing: undefined })
  expect(held.get()).toEqual([])
  await collect()
  expect(world.list).not.toContain('wallet')
  // Each of the five confirmed exactly once.
  const confirmed = world.sent.filter((one) => one.method === 'confirm').map((one) => one.who)
  expect(confirmed).toHaveLength(5)
  expect(new Set(confirmed).size).toBe(5)
})

test('a deposit that left without an answer is asked about, and one that got in goes on with its receipt and no second signature', async () => {
  const { told, update } = screen()
  const deposit = await depositExact(update, offer(), own)
  world.after = once('take', 'Unsure')
  world.list.length = 0
  const collect = await deposit()
  expect(world.list.filter((one) => one === 'wallet' || one.startsWith('happened'))).toEqual(['wallet', 'happened take 3'])
  expect(told.slice(-3)).toEqual([{ unsure: 'take 3', doing: undefined }, { deposit: 'take 3', unsure: undefined, doing: undefined }, { seconds: 0, settlement: 'settle 1' }])
  expect(count('take')).toBe(3)
  expect(typeof collect).toBe('function')
})

test('while nobody can say whether the deposit got in, the order stays kept and the wallet is not asked again', async () => {
  const { told, update } = screen()
  const deposit = await depositExact(update, offer(), own)
  world.after = once('take', 'Unsure')
  world.got = Object.assign(new Error('take 3'), { name: 'Unsure' })
  await expect(deposit()).rejects.toThrow('take 3')
  expect(told.at(-1)).toEqual({ unsure: 'take 3', doing: undefined })
  expect(held.get()).toEqual([{ id: 77, buyer: wallet.address, deadline: world.deadline }])
  // Still silent at the next tap: nothing is signed.
  world.list.length = 0
  await expect(deposit()).rejects.toThrow('take 3')
  expect(world.list).toEqual(['happened take 3'])
  // Then it answers that it got in.
  world.got = true
  world.list.length = 0
  await deposit()
  expect(world.list).toEqual(['happened take 3', 'settle', 'deliver'])
  expect(told.slice(-2)).toEqual([{ deposit: 'take 3', unsure: undefined, doing: undefined }, { seconds: 0, settlement: 'settle 1' }])
})

test('a deposit that left and did not get in is forgotten, and the wallet can be asked again while the group is open', async () => {
  const { told, update } = screen()
  const deposit = await depositExact(update, offer(), own)
  world.before = once('take', 'Unsure')
  world.got = false
  await expect(deposit()).rejects.toThrow('take: lost')
  expect(held.get()).toEqual([])
  expect(told.at(-1)).toEqual({ unsure: undefined })
  expect(count('take')).toBe(2)
  world.list.length = 0
  await deposit()
  expect(world.list.filter((one) => one === 'wallet')).toHaveLength(1)
  expect(world.list.filter((one) => one.startsWith('happened'))).toEqual([])
  expect(count('take')).toBe(3)
  // And once the group closed, that is what is said.
  world.now = started
  const second = await depositExact(screen().update, offer(), own)
  world.before = (method) => { if (method === 'take') { world.now = world.deadline; throw Object.assign(new Error('take: lost'), { name: 'Unsure' }) } }
  await expect(second()).rejects.toThrow('Closed order')
  expect(held.get()).toEqual([])
})

test('a deposit the network refused after the wallet signed leaves nothing kept', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  world.before = once('take', 'Failed')
  await expect(deposit()).rejects.toThrow('take: lost')
  expect(held.get()).toEqual([])
  expect(world.list.filter((one) => one.startsWith('happened'))).toEqual([])
})

test('the other four come in at once, and so do their pickups, while Mary is always on her own', async () => {
  // How many calls of each kind were on their way at the same moment. Each one is held until the page has nothing else to send.
  const most: Record<string, number> = {}
  const flying = new Map<string, number>()
  world.hold = async (method) => {
    const now = (flying.get(method) ?? 0) + 1
    flying.set(method, now)
    most[method] = Math.max(most[method] ?? 0, now)
    await new Promise((done) => setTimeout(done, 5))
    flying.set(method, now - 1)
  }
  const collect = await depositExact(screen().update, offer())
  expect([most.join, most.take]).toEqual([2, 2])
  const mary = world.sent[7]!.who
  // Her deposit leaves once the other four are in.
  expect(world.list.indexOf('take 3 leaves')).toBeGreaterThan(world.list.lastIndexOf('join'))
  await collect()
  expect(most.confirm).toBe(4)
  expect(world.sent.find((one) => one.method === 'confirm')!.who).toBe(mary)
})

test('a call that the network tried and failed is sent once more, and a second failure stops the run', async () => {
  world.before = once('join', 'Failed')
  await depositExact(screen().update, offer())
  expect(count('join')).toBe(2)
  world.now = started
  world.before = (method) => { if (method === 'join') throw Object.assign(new Error('join: lost'), { name: 'Failed' }) }
  await expect(depositExact(screen().update, offer())).rejects.toThrow('join: lost')
})

test('an order whose number somebody else took is opened again with the whole time ahead, and not for ever', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout'] })
  let taken = 2
  world.before = (method) => {
    if (method === 'create' && taken-- > 0) { world.now += 6; throw Object.assign(new Error('create: lost'), { name: 'Failed' }) }
  }
  const going = depositExact(screen().update, offer())
  await vi.advanceTimersByTimeAsync(20_000)
  await going
  expect(count('create')).toBe(1)
  expect(world.deadline - started).toBe(12 + 60)
  // Ten times in a row is not somebody else. And a create without an answer may be in, so it is not sent again.
  for (const [error, times] of [[Object.assign(new Error('create: lost'), { name: 'Failed' }), 10], [new Unsure('create: lost'), 1]] as const) {
    world.now = started
    let tries = 0
    world.before = (method) => { if (method === 'create') { tries++; throw error } }
    const failed = expect(depositExact(screen().update, offer())).rejects.toThrow('create: lost')
    await vi.advanceTimersByTimeAsync(40_000)
    await failed
    expect(tries).toBe(times)
  }
})

test('a call without an answer is never sent twice, because it may be in', async () => {
  world.after = once('join', 'Unsure')
  await expect(depositExact(screen().update, offer())).rejects.toThrow('join: lost')
  expect(count('join')).toBe(2)
  // Mary deposits nothing into a group that is not complete.
  expect(count('take')).toBe(2)
})

test('a deposit that stayed inside can be asked for from ten minutes after the group closes, unless the shop marked the order ready', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  world.before = once('settle')
  await expect(deposit()).rejects.toThrow('settle: lost')
  const [mine] = held.get()
  expect(mine).toEqual({ id: 77, buyer: wallet.address, deadline: world.deadline })
  expect(await heldAt(mine!)).toEqual({ at: 'wait', from: world.deadline + 600 })
  world.now = world.deadline + 599
  expect(await heldAt(mine!)).toEqual({ at: 'wait', from: world.deadline + 600 })
  world.now = world.deadline + 600
  expect(await heldAt(mine!)).toEqual({ at: 'open' })
  // An account that has nothing in that order, and an order that is not there.
  expect(await heldAt({ ...mine!, buyer: Keypair.random().publicKey() })).toEqual({ at: 'gone' })
  world.missing = true
  expect(await heldAt(mine!)).toEqual({ at: 'gone' })
  world.missing = false
  // A network that does not answer is not a no.
  world.silent = 1
  await expect(heldAt(mine!)).rejects.toThrow('no answer')
  // Once the shop marks it ready the deposit pays for the piece.
  world.now = world.deadline
  await deposit()
  expect(await heldAt(mine!)).toEqual({ at: 'ready' })
})

test('asking for a deposit back closes the order if nobody did, claims for the buyer from an account of the page, and the wallet signs nothing', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  world.before = once('settle')
  await expect(deposit()).rejects.toThrow('settle: lost')
  const [mine] = held.get()
  world.now = world.deadline + 600
  world.list.length = 0
  const before = world.sent.length
  const back = await recoverExact(mine!)
  expect(back).toEqual({ hash: 'claim 1', amount: 146_848_000n })
  expect(world.list).toEqual(['fund', 'settle', 'claim'])
  const [close, claim] = world.sent.slice(before)
  expect([close!.args, claim!.args]).toEqual([[77], [77, wallet.address]])
  // One new account sends both, with a key of the page: not the wallet, and nobody of the order.
  expect(close!.who).toBe(claim!.who)
  expect([close!.life, claim!.life]).toEqual([undefined, undefined])
  expect(world.sent.slice(0, before).map((one) => one.who)).not.toContain(claim!.who)
  expect(claim!.who).not.toBe(wallet.address)
  expect(held.get()).toEqual([])
  expect(await heldAt(mine!)).toEqual({ at: 'gone' })
})

test('an order that somebody already closed is only claimed, and a claim the contract refuses leaves the deposit kept', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  world.after = once('settle', 'Unsure')
  await expect(deposit()).rejects.toThrow('settle: lost')
  const [mine] = held.get()
  world.list.length = 0
  world.before = (method) => { if (method === 'claim') throw new NoAnswerOfClient('claim: no answer') }
  await expect(recoverExact(mine!)).rejects.toThrow('claim: no answer')
  expect(world.list).toEqual(['fund'])
  expect(held.get()).toEqual([mine])
  world.before = undefined
  await recoverExact(mine!)
  expect(world.list).toEqual(['fund', 'fund', 'claim'])
  expect(count('settle')).toBe(1)
})

test('a close that the contract refuses because somebody else just closed the order does not stop the claim', async () => {
  const deposit = await depositExact(screen().update, offer(), own)
  world.before = once('settle')
  await expect(deposit()).rejects.toThrow('settle: lost')
  const [mine] = held.get()
  // A close that fails for any other reason is the network, and then nothing is claimed.
  world.before = once('settle')
  await expect(recoverExact(mine!)).rejects.toThrow('settle: lost')
  expect(count('claim')).toBe(0)
  expect(held.get()).toEqual([mine])
  world.before = (method) => { if (method === 'settle') throw new NoAnswerOfClient('settle: no answer') }
  expect((await recoverExact(mine!)).amount).toBe(146_848_000n)
  expect(count('claim')).toBe(1)
})
