import { Asset, Keypair, Networks, Operation, TransactionBuilder, nativeToScVal, xdr } from '@stellar/stellar-sdk'
import { EMILY, snapshot } from '../purchase/demo'
import type { Doing, Say } from '../purchase/doing'
import { validOffer, type Offer } from '../purchase/fixedOffer'
import { UNIT, withFee } from '../purchase/money'
import type { Wallet } from '../store'
import { walletReady, walletSigner } from './asWallet'
import { address, fund, i128, net, read, send, server, submit, u32, type Call, type Signer } from './client'
import { pay, struct } from './contract'
import { paid } from './receipt'
import { refused } from './refused'

const group = snapshot(true)
const amounts = [...group.orders, ...group.seats].map(row => row.deal.cost)
const units = (n: bigint) => String(n / UNIT) + '.' + String(n % UNIT).padStart(7, '0')
const u64 = (n: number) => nativeToScVal(BigInt(n), { type: 'u64' })
const who = (k: Keypair) => address(k.publicKey())
const clock = async () => Number((await server.getLatestLedger()).closeTime)
type Update = (data: { id?: number, deposit?: string, seconds?: number, settlement?: string, pickup?: string, payBy?: number, asks?: 2 | 3, doing?: Doing }) => void

/** Mary's place among the five who pay. */
const spot = group.orders.length + EMILY
/** Seconds an order stays open. A person who deposits with their own wallet reads and approves inside that time, so they get longer. */
const OPEN = 120
const OPEN_WALLET = 240
/** Seconds a deposit takes to arrive once it is tapped. The screen stops offering it that long before the group closes. */
const TO_ARRIVE = 15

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
  const call = (key: Keypair, method: string, ...args: xdr.ScVal[]) => send(key, { contract: net.nestra, method, args })
  const deadline = await clock() + (own ? OPEN_WALLET : OPEN)
  const tiers = xdr.ScVal.scvVec([struct({ min_qty: u32(group.units), unit_price: i128(group.price) })])
  // Stock must cover the minimum plus one buyer's cap.
  const opened = await call(shop, 'create', who(shop), tiers, u32(group.units + 2), u32(2), u64(deadline), u64(600))
  const id = u32(Number(opened.value))
  update({ id: Number(opened.value) })
  await call(shop, 'set_workshop', id, who(cutter))
  const seats = buyers.slice(group.orders.length)
  const pieces = group.seats.map(({ weight, work }, i) =>
    struct({ reserved: address(people[group.orders.length + i]!), weight: u32(Number(weight)), work: i128(work) }))
  await call(cutter, 'open_shared', id, xdr.ScVal.scvVec(pieces))
  for (const [i, order] of group.orders.entries()) {
    const key = buyers[i]!
    await call(key, 'join', id, who(key), u32(order.units), i128(withFee(group.price)))
  }
  const take = (i: number): Call => ({ contract: net.nestra, method: 'take',
    args: [id, u32(0), u32(i), address(people[group.orders.length + i]!), i128(group.seats[i]!.deal.cost)] })
  for (const [i, key] of seats.entries()) if (i !== EMILY) await send(key, take(i))
  const collect: Step = async () => {
    const confirm: Call = { contract: net.nestra, method: 'confirm', args: [id, address(mary)] }
    const receipt = await send(own ? walletSigner(own.wallet, { call: confirm }, { say: own.say, doing: 'doingPicked' }) : buyers[spot]!, confirm)
    update({ pickup: receipt.hash, doing: undefined })
    for (const [i, key] of buyers.entries()) if (i !== spot) await call(key, 'confirm', id, who(key))
    type Row = { state: number, returned: bigint, buyer: string }
    const order = await read<{ orders: Row[], shared: { seats: Row[] }[] }>(shop.publicKey(),
      { contract: net.nestra, method: 'get', args: [id] })
    const rows = [...order.orders, ...order.shared[0]!.seats]
    if (!people.every(one => rows.some(r => r.buyer === one && paid(r))))
      throw Error('Could not verify all five payments')
  }
  const deposit = async (): Promise<Step> => {
    const mine = take(EMILY)
    let signer: Signer = buyers[spot]!
    if (own) {
      // A deposit that cannot arrive before the group closes is never asked for, and the network does not take one that was signed after it.
      const left = deadline - await clock()
      if (left <= 0) throw Error('Closed order')
      signer = { ...walletSigner(own.wallet, { call: mine, money: pay(mary, net.nestra, amounts[spot]!) }, { say: own.say, doing: 'doingDeposit' }), life: Math.min(300, left) }
    }
    const tx = await send(signer, mine).catch(async (error: Error) => {
      // The network did not take it or the contract said no, so nothing left the wallet's account. Once the group is closed, that is why.
      if (own && ['Refused', 'Failed', 'NoAnswer'].includes(error.name) && await clock() >= deadline) throw Error('Closed order', { cause: error })
      throw error
    })
    update({ deposit: tx.hash, doing: undefined })
    for (let now = await clock(); now < deadline; now = await clock()) {
      update({ seconds: deadline - now })
      await new Promise(resolve => setTimeout(resolve, 3000))
    }
    const result = await call(shop, 'settle', id)
    update({ seconds: 0, settlement: result.hash })
    const [state, price] = result.value as [string, bigint]
    if (state !== 'Settled' || price !== group.price) throw Error('Unexpected settlement')
    await call(shop, 'deliver', id)
    return collect
  }
  if (!own) return deposit()
  // The wallet is asked at the person's next tap, because a browser only lets a wallet open its window right at one.
  update({ payBy: Date.now() + (deadline - TO_ARRIVE - await clock()) * 1000 })
  return deposit
}
