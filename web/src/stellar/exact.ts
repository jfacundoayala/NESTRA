import { Asset, Keypair, Networks, Operation, TransactionBuilder, nativeToScVal, xdr } from '@stellar/stellar-sdk'
import { EMILY, snapshot } from '../purchase/demo'
import type { Doing, Say } from '../purchase/doing'
import { held, TO_DELIVER, type Held } from '../purchase/exactHeld'
import { validOffer, type Offer } from '../purchase/fixedOffer'
import { UNIT, withFee } from '../purchase/money'
import type { Wallet } from '../store'
import { walletReady, walletSigner } from './asWallet'
import { address, fund, happened, i128, net, read, send, server, submit, u32, type Call, type Sent, type Signer } from './client'
import { pay, struct } from './contract'
import { paid } from './receipt'
import { refused } from './refused'

const group = snapshot(true)
const amounts = [...group.orders, ...group.seats].map(row => row.deal.cost)
const units = (n: bigint) => String(n / UNIT) + '.' + String(n % UNIT).padStart(7, '0')
const u64 = (n: number) => nativeToScVal(BigInt(n), { type: 'u64' })
const who = (k: Keypair) => address(k.publicKey())
const clock = async () => Number((await server.getLatestLedger()).closeTime)
type Update = (data: { id?: number, deposit?: string, unsure?: string, seconds?: number, settlement?: string, pickup?: string, payBy?: number, asks?: 2 | 3, doing?: Doing }) => void

/** Mary's place among the five who pay. */
const spot = group.orders.length + EMILY
/** Seconds an order stays open. A person who deposits with their own wallet reads and approves inside that time, so they get longer. */
const OPEN = 60
const OPEN_WALLET = 240
/** Seconds a deposit takes to arrive once it is tapped. The screen stops offering it that long before the group closes. */
const TO_ARRIVE = 15

/** How many questions in a row Stellar may leave unanswered while the group closes, before the run stops. */
const MOST_MISSED = 20

/** How many times an order is opened again when somebody else took its number. */
const MOST_TAKEN = 4

/** A position whose money is still inside the contract. */
const HELD = 0
type Row = { buyer?: string | null, state: number, returned: bigint }
type Status = [state: string, price?: bigint]
/** An order as the contract tells it. */
type Order = { status: Status, deadline: bigint, delivery_secs: bigint, review_until: bigint, orders: Row[], shared: { seats: Row[] }[] }
const look = (id: number, reader: string) => read<Order>(reader, { contract: net.nestra, method: 'get', args: [u32(id)] })
const positions = (order: Order): Row[] => [...order.orders, ...order.shared.flatMap(one => one.seats)]

/**
 * Sends one call from each of several accounts at once, so they share a ledger instead of waiting for one each.
 * It ends when every one of them has an answer, so whoever tries again after an error finds nothing still on its way.
 * One that the network tried and failed moved nothing, and is sent once more.
 */
async function together(calls: [Keypair, Call][]) {
  const answers = await Promise.allSettled(calls.map(([key, call]) => send(key, call, { crowded: true }).catch((error: Error) => {
    if (error.name !== 'Failed') throw error
    return send(key, call, { crowded: true })
  })))
  const lost = answers.find(one => one.status === 'rejected')
  if (lost) throw lost.reason
}

/** One step of the run, which starts at a tap. It gives the next one, when there is one. */
export type Step = () => Promise<Step | void>
/** The person's own wallet in Mary's spot, and where it says what it is doing. */
export interface Own { wallet: Wallet; say: Say }

/** Whether that account can hold this test USDC. The token refuses to tell the balance of one that cannot. */
const holdsUsdc = (who: string) => read<bigint>(who, { contract: net.usdc, method: 'balance', args: [address(who)] }).then(() => true, refused(false))

/** How many times the wallet signs in a run: the deposit and the pickup, and once more before them when its account cannot hold this test USDC yet. */
export async function walletAsks(wallet: Wallet, say: Say): Promise<2 | 3> {
  await walletReady(wallet, say)
  return await holdsUsdc(wallet.address) ? 2 : 3
}

// The page's actors are disposable Testnet accounts. Fund the exact amounts in one classic transaction.
// `buyers`: the ones the page creates and signs for. `people`: the five who are paid. A wallet account among them is only paid.
async function prepare(shop: Keypair, cutter: Keypair, buyers: Keypair[], people: string[]) {
  const token = new Asset('USDC', net.usdcIssuer)
  if (net.network !== 'testnet' || net.passphrase !== Networks.TESTNET ||
    token.contractId(Networks.TESTNET) !== net.usdc || (await server.getNetwork()).passphrase !== Networks.TESTNET)
    throw Error('Stellar Testnet required')
  await fund(shop.publicKey())
  const others = [cutter, ...buyers]
  const tx = new TransactionBuilder(await server.getAccount(shop.publicKey()), { fee: '100000', networkPassphrase: Networks.TESTNET })
  for (const key of others) tx.addOperation(Operation.createAccount({ destination: key.publicKey(), startingBalance: '25' }))
  for (const key of [shop, ...others]) tx.addOperation(Operation.changeTrust({ asset: token, source: key.publicKey() }))
  tx.addOperation(Operation.pathPaymentStrictReceive({
    sendAsset: Asset.native(), sendMax: '9000', destAsset: token,
    destAmount: units(amounts.reduce((a, b) => a + b)), destination: shop.publicKey(),
  }))
  people.forEach((one, i) => tx.addOperation(Operation.payment({
    destination: one, asset: token, amount: units(amounts[i]!),
  })))
  const ready = tx.setTimeout(90).build()
  ready.sign(...others)
  await submit(shop, ready, 'fundExactOrder')
}

/**
 * Opens the order and brings it to the pickup. Without a wallet the page deposits for Mary at once and gives back the pickup step.
 * With `own`, the person's wallet holds her spot: the order is opened first and the deposit is a step of its own, for the next tap.
 */
export async function depositExact(update: Update, offer: Offer, own?: Own): Promise<Step> {
  // Checked against this device and against Stellar before any account is funded.
  if (!validOffer(offer, Date.now()) || !validOffer(offer, await clock() * 1000)) throw Error('Expired quote')
  const shop = Keypair.random()
  const cutter = Keypair.random()
  const buyers = amounts.map(() => Keypair.random())
  const people = buyers.map(key => key.publicKey())
  if (own) {
    people[spot] = own.wallet.address
    await walletReady(own.wallet, own.say)
    // Only the account itself can let it hold this USDC, so that is the one thing the wallet signs before the deposit.
    if (!await holdsUsdc(own.wallet.address)) {
      const trust: Call = { contract: net.usdc, method: 'trust', args: [address(own.wallet.address)] }
      await send(walletSigner(own.wallet, { call: trust }, { say: own.say, doing: 'exactTrusting' }), trust)
      update({ asks: 2, doing: undefined })
    }
  }
  const mary = people[spot]!
  await prepare(shop, cutter, own ? buyers.filter((_, i) => i !== spot) : buyers, people)
  let closeSent: string | undefined
  const to = (method: string, ...args: xdr.ScVal[]): Call => ({ contract: net.nestra, method, args })
  const call = (key: Keypair, method: string, ...args: xdr.ScVal[]) => send(key, to(method, ...args))
  const tiers = xdr.ScVal.scvVec([struct({ min_qty: u32(group.units), unit_price: i128(group.price) })])
  // Stock must cover the minimum plus one buyer's cap.
  let deadline = 0
  const open = async () => {
    deadline = await clock() + (own ? OPEN_WALLET : OPEN)
    return call(shop, 'create', who(shop), tiers, u32(group.units + 2), u32(2), u64(deadline), u64(TO_DELIVER))
  }
  // Orders are numbered one after the other. If somebody else opens one at the same moment that number is taken,
  // the network turns this one down and nothing moved, so the next number is asked for, each time with the whole time ahead.
  const again = (left: number) => async (error: Error): Promise<Awaited<ReturnType<typeof open>>> => {
    if (error.name !== 'Failed' || !left) throw error
    await new Promise(resolve => setTimeout(resolve, Math.random() * 3000))
    return open().catch(again(left - 1))
  }
  const opened = await open().catch(again(MOST_TAKEN))
  const number = Number(opened.value)
  const id = u32(number)
  update({ id: number })
  await call(shop, 'set_workshop', id, who(cutter))
  const seats = buyers.slice(group.orders.length)
  const pieces = group.seats.map(({ weight, work }, i) =>
    struct({ reserved: address(people[group.orders.length + i]!), weight: u32(Number(weight)), work: i128(work) }))
  await call(cutter, 'open_shared', id, xdr.ScVal.scvVec(pieces))
  const take = (i: number): Call => ({ contract: net.nestra, method: 'take',
    args: [id, u32(0), u32(i), address(people[group.orders.length + i]!), i128(group.seats[i]!.deal.cost)] })
  // Everybody but Mary comes in at once. Her deposit is the one that completes the group.
  await together([
    ...group.orders.map((order, i): [Keypair, Call] => [buyers[i]!, to('join', id, who(buyers[i]!), u32(order.units), i128(withFee(group.price)))]),
    ...seats.flatMap((key, i): [Keypair, Call][] => i === EMILY ? [] : [[key, take(i)]]),
  ])

  // Each step below can be tapped again after it stopped half way. The second time it asks the contract where
  // the order stands before it sends anything, so nothing is done twice and the wallet is never asked for what is done.
  let pickupSent: string | undefined
  let collecting = false
  const collect: Step = async () => {
    const before = collecting ? positions(await look(number, shop.publicKey())) : []
    collecting = true
    const waits = (one: string) => !before.some(row => row.buyer === one && row.state !== HELD)
    const confirm: Call = { contract: net.nestra, method: 'confirm', args: [id, address(mary)] }
    if (waits(mary)) {
      const receipt = await send(own ? walletSigner(own.wallet, { call: confirm }, { say: own.say, doing: 'doingPicked' }) : buyers[spot]!, confirm,
        { leaving: sent => { pickupSent = sent.hash } })
      pickupSent = receipt.hash
    }
    update({ pickup: pickupSent, doing: undefined })
    // Her piece is paid for, so there is no deposit of hers left to ask for.
    if (own) held.forget(number)
    await together(buyers.flatMap((key, i): [Keypair, Call][] => i !== spot && waits(people[i]!) ? [[key, to('confirm', id, who(key))]] : []))
    const rows = positions(await look(number, shop.publicKey()))
    if (!people.every(one => rows.some(r => r.buyer === one && paid(r))))
      throw Error('Could not verify all five payments')
  }
  /** Waits until the group closes. One question that Stellar does not answer is asked again: the deposit is already in. */
  async function closed() {
    for (let missed = 0; ;) {
      try {
        const now = await clock()
        missed = 0
        if (now >= deadline) return
        update({ seconds: deadline - now })
      } catch (error) {
        if (++missed > MOST_MISSED) throw error
      }
      await new Promise(resolve => setTimeout(resolve, 3000))
    }
  }
  let closing = false
  const close = async (): Promise<Step> => {
    await closed()
    const before = closing ? await look(number, shop.publicKey()) : undefined
    closing = true
    let [state, price] = before?.status ?? ['Open']
    if (state === 'Open') {
      const result = await send(shop, { contract: net.nestra, method: 'settle', args: [id] }, { leaving: sent => { closeSent = sent.hash } })
      const told = result.value as Status
      closeSent = result.hash
      state = told[0]
      price = told[1]
    }
    update({ seconds: 0, settlement: closeSent })
    if (state !== 'Settled' || price !== group.price) throw Error('Unexpected settlement')
    if (!before?.review_until) await call(shop, 'deliver', id)
    return collect
  }
  /** The wallet's deposit once it left, until the network says whether it got in. */
  let sent: Sent | undefined
  let deposited = false
  const deposit = async (): Promise<Step> => {
    if (deposited) return close()
    const mine = take(EMILY)
    let signer: Signer = buyers[spot]!
    // One that left before and was never answered for is asked about first, so the wallet is not asked twice for one deposit.
    let hash = sent && await happened(sent) ? sent.hash : undefined
    sent = undefined
    if (own && !hash) {
      // A deposit that cannot arrive before the group closes is never asked for, and the network does not take one that was signed after it.
      const left = deadline - await clock()
      if (left <= 0) {
        held.forget(number)
        throw Error('Closed order')
      }
      signer = { ...walletSigner(own.wallet, { call: mine, money: pay(mary, net.nestra, amounts[spot]!) }, { say: own.say, doing: 'doingDeposit' }), life: Math.min(300, left) }
      // Kept before the wallet is asked, so a tab that closes right after the signature still knows which order has the deposit.
      held.keep({ id: number, buyer: mary, deadline })
    }
    hash ??= (await send(signer, mine, { leaving: leaves => { if (own) sent = leaves } }).catch(async (error: Error) => {
      if (!own) throw error
      const unanswered = error.name === 'Unsure'
      if (unanswered) {
        // A network that did not answer says nothing about the deposit.
        if (!sent) throw error
        // It may be in. The screen shows it, and the network is asked before anything is said about the deposit.
        update({ unsure: sent.hash, doing: undefined })
        if (await happened(sent)) return { hash: sent.hash }
      } else if (sent && !['Refused', 'Failed'].includes(error.name)) throw error
      // The wallet did not sign, the network did not take it or the contract said no, so nothing left the wallet's account.
      sent = undefined
      held.forget(number)
      update({ unsure: undefined })
      // Once the group is closed, that is why.
      if ((unanswered || ['Refused', 'Failed', 'NoAnswer'].includes(error.name)) && await clock() >= deadline) throw Error('Closed order', { cause: error })
      throw error
    })).hash
    sent = undefined
    deposited = true
    update({ deposit: hash, unsure: undefined, doing: undefined })
    return close()
  }
  if (!own) return deposit()
  // The wallet is asked at the person's next tap, because a browser only lets a wallet open its window right at one.
  update({ payBy: Date.now() + (deadline - TO_ARRIVE - await clock()) * 1000 })
  return deposit
}

/** Where a deposit that stayed inside an order stands. `wait`: the shop can still mark it ready until `from`, in seconds. `open`: it can be asked for now. */
export type HeldAt = { at: 'gone' | 'ready' | 'open' } | { at: 'wait'; from: number }

/** Asks the contract. `gone`: that account has no deposit waiting in that order. `ready`: the shop marked it ready, so the deposit pays for the piece. */
export async function heldAt({ id, buyer }: Held): Promise<HeldAt> {
  const [order, now] = await Promise.all([look(id, buyer).catch(refused(undefined)), clock()])
  const row = order && positions(order).find(one => one.buyer === buyer)
  if (!row || row.state !== HELD || row.returned > 0n) return { at: 'gone' }
  if (order.status[0] === 'Failed') return { at: 'open' }
  if (order.review_until) return { at: 'ready' }
  const from = Number(order.deadline + order.delivery_secs)
  return now >= from ? { at: 'open' } : { at: 'wait', from }
}

/**
 * Asks the contract to send a deposit back to the account that made it. The contract lets anyone ask and only ever
 * pays the buyer, so a disposable account of the page sends it and the wallet signs nothing.
 */
export async function recoverExact({ id, buyer }: Held): Promise<{ hash: string; amount: bigint }> {
  if (net.network !== 'testnet' || net.passphrase !== Networks.TESTNET) throw Error('Stellar Testnet required')
  const helper = Keypair.random()
  await fund(helper.publicKey())
  const order = await look(id, buyer)
  // An order that nobody closed is closed first. If somebody else just did, the contract says no and the claim goes on.
  if (order.status[0] === 'Open') await send(helper, { contract: net.nestra, method: 'settle', args: [u32(id)] }).catch(refused(undefined))
  const back = await send(helper, { contract: net.nestra, method: 'claim', args: [u32(id), address(buyer)] })
  held.forget(id)
  return { hash: back.hash, amount: back.value as bigint }
}
