import { Asset, Keypair, Networks, Operation, TransactionBuilder, nativeToScVal, xdr } from '@stellar/stellar-sdk'
import { EMILY, snapshot } from '../purchase/demo'
import { UNIT, withFee } from '../purchase/money'
import { address, fund, i128, net, read, send, server, submit, u32 } from './client'
import { struct } from './contract'
import { fixedOffer, validOffer } from '../purchase/fixedOffer'

const group = snapshot(true)
const amounts = [...group.orders, ...group.seats].map(row => row.deal.cost)
const units = (n: bigint) => String(n / UNIT) + '.' + String(n % UNIT).padStart(7, '0')
const u64 = (n: number) => nativeToScVal(BigInt(n), { type: 'u64' })
const who = (k: Keypair) => address(k.publicKey())
const clock = async () => Number((await server.getLatestLedger()).closeTime)
type Update = (data: { id?: number, deposit?: string, seconds?: number, settlement?: string, pickup?: string }) => void

// All actors are disposable Testnet accounts. Fund the exact amounts in one classic transaction.
async function prepare(shop: Keypair, cutter: Keypair, buyers: Keypair[]) {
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
  buyers.forEach((key, i) => tx.addOperation(Operation.payment({
    destination: key.publicKey(), asset: token, amount: units(amounts[i]!),
  })))
  const ready = tx.setTimeout(90).build()
  ready.sign(...others)
  await submit(shop, ready, 'fundExactOrder')
}

export async function depositExact(update: Update, offer: ReturnType<typeof fixedOffer>) {
  if (!validOffer(offer, Date.now())) throw Error('Expired quote')
  const shop = Keypair.random()
  const cutter = Keypair.random()
  const buyers = amounts.map(() => Keypair.random())
  const mary = buyers[group.orders.length + EMILY]!
  await prepare(shop, cutter, buyers)
  const call = (key: Keypair, method: string, ...args: xdr.ScVal[]) => send(key, { contract: net.nestra, method, args })
  const now = await clock()
  if (!validOffer(offer, now * 1000) || !validOffer(offer, Date.now())) throw Error('Expired quote')
  const deadline = now + 120
  const tiers = xdr.ScVal.scvVec([struct({ min_qty: u32(group.units), unit_price: i128(group.price) })])
  // Stock must cover the minimum plus one buyer's cap.
  const opened = await call(shop, 'create', who(shop), tiers, u32(group.units + 2), u32(2), u64(deadline), u64(600))
  const id = u32(Number(opened.value))
  update({ id: Number(opened.value) })
  await call(shop, 'set_workshop', id, who(cutter))
  const seats = buyers.slice(group.orders.length)
  const pieces = group.seats.map(({ weight, work }, i) =>
    struct({ reserved: who(seats[i]!), weight: u32(Number(weight)), work: i128(work) }))
  await call(cutter, 'open_shared', id, xdr.ScVal.scvVec(pieces))
  for (const [i, order] of group.orders.entries()) {
    const key = buyers[i]!
    await call(key, 'join', id, who(key), u32(order.units), i128(withFee(group.price)))
  }
  for (const [i, key] of seats.entries()) {
    const tx = await call(key, 'take', id, u32(0), u32(i), who(key), i128(group.seats[i]!.deal.cost))
    if (key === mary) update({ deposit: tx.hash })
  }
  for (let now = await clock(); now < deadline; now = await clock()) {
    update({ seconds: deadline - now })
    await new Promise(resolve => setTimeout(resolve, 3000))
  }
  const result = await call(shop, 'settle', id)
  update({ seconds: 0, settlement: result.hash })
  const [state, price] = result.value as [string, bigint]
  if (state !== 'Settled' || price !== group.price) throw Error('Unexpected settlement')
  await call(shop, 'deliver', id)
  return async () => {
    const receipt = await call(mary, 'confirm', id, who(mary))
    update({ pickup: receipt.hash })
    for (const key of buyers) if (key !== mary) await call(key, 'confirm', id, who(key))
    type Row = { state: number, returned: bigint, buyer: string }
    const order = await read<{ orders: Row[], shared: { seats: Row[] }[] }>(shop.publicKey(),
      { contract: net.nestra, method: 'get', args: [id] })
    const rows = [...order.orders, ...order.shared[0]!.seats]
    if (!buyers.every(key => rows.some(r => r.buyer === key.publicKey() && r.state === 2 && r.returned === 0n)))
      throw Error('Could not verify all five payments')
  }
}
