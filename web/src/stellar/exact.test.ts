import { Keypair, Networks, TransactionBuilder, type Transaction } from '@stellar/stellar-sdk'
import { beforeEach, expect, test, vi } from 'vitest'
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
}))
vi.mock('./wallet', () => ({
  signXdr: async (_wallet: unknown, xdr: string) => { world.list.push('wallet'); return world.sign(xdr) },
}))
vi.mock('./client', async () => {
  const { Account, Address, Asset, Keypair, nativeToScVal, Networks, Operation, scValToNative, StrKey, TransactionBuilder, xdr } = await import('@stellar/stellar-sdk')
  type Call = { contract: string; method: string; args: import('@stellar/stellar-sdk').xdr.ScVal[] }
  type Signer = import('@stellar/stellar-sdk').Keypair | { publicKey(): string; life: number; sign(transaction: Transaction): Promise<Transaction> }
  class NoAnswer extends Error { override name = 'NoAnswer' }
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
    u32: (value: number) => nativeToScVal(value, { type: 'u32' }),
    i128: (value: bigint) => nativeToScVal(value, { type: 'i128' }),
    address: (value: string) => nativeToScVal(value, { type: 'address' }),
    symbol: (value: string) => nativeToScVal(value, { type: 'symbol' }),
    records: async () => [],
    server: {
      getLatestLedger: async () => ({ closeTime: world.now }),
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
    async send(signer: Signer, call: Call) {
      const who = signer.publicKey()
      const life = 'life' in signer ? signer.life : undefined
      if ('life' in signer) {
        // Built as the page builds it, with what the network would ask that account to approve.
        const transaction = new TransactionBuilder(new Account(who, '5'), { fee: '100000', networkPassphrase: Networks.TESTNET })
          .addOperation(Operation.invokeContractFunction({ contract: call.contract, function: call.method, args: call.args, auth: [asked(call)] })).setTimeout(signer.life).build()
        await signer.sign(transaction)
        if (call.method === 'take' && world.refuse) { world.now += world.refuse.after; throw world.refuse.error }
      }
      world.sent.push({ who, method: call.method, args: call.args.map((one) => scValToNative(one)), life })
      world.list.push(call.method)
      const hash = `${call.method} ${world.sent.filter((one) => one.method === call.method).length}`
      if (call.method === 'create') { world.deadline = Number(scValToNative(call.args[4]!)); return { hash, value: 77 } }
      if (call.method === 'settle') return { hash, value: ['Settled', world.price] }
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
      // The order as the contract would tell it: each one who joined or took a spot, paid and with nothing returned.
      const row = (who: unknown) => ({ buyer: who, state: 2, returned: 0n })
      return {
        orders: world.sent.filter((one) => one.method === 'join').map((one) => row(one.args[1])),
        shared: [{ seats: world.sent.filter((one) => one.method === 'take').map((one) => row(one.args[3])) }],
      }
    },
  }
})
const { net } = await import('./client')
const { depositExact, walletAsks } = await import('./exact')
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

beforeEach(() => Object.assign(world, {
  now: started, list: [], sent: [], funding: undefined, deadline: 0, price: snapshot(true).price, holds: true, refuse: undefined, more: 0n,
  sign: async (xdr: string) => {
    const transaction = TransactionBuilder.fromXDR(xdr, Networks.TESTNET) as Transaction
    transaction.sign(key)
    return transaction.toXDR()
  },
}))

test('without a wallet the page deposits for the five at once, with a two-minute deadline, and no wallet is asked anything', async () => {
  const { told, update } = screen()
  const collect = await depositExact(update, offer())
  expect(methods()).toEqual(['create', 'set_workshop', 'open_shared', 'join', 'join', 'take', 'take', 'take', 'settle', 'deliver'])
  expect(world.deadline - started).toBe(120)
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
