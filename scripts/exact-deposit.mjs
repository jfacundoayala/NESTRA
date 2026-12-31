// Optional live integration check. Only free Stellar Testnet funds and new keys in memory.
// Run npm ci in web first. This is independent of the public demo's two-tier order.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { setTimeout as pause } from 'node:timers/promises'

const { Asset, Contract, Keypair, Networks, Operation, TransactionBuilder, nativeToScVal, rpc, scValToNative, xdr } =
  createRequire(new URL('../web/package.json', import.meta.url))('@stellar/stellar-sdk')
const net = JSON.parse(readFileSync(new URL('../deployments/testnet.json', import.meta.url), 'utf8'))
assert.equal(net.network, 'testnet')
assert.equal(net.passphrase, Networks.TESTNET)
assert.equal(net.rpc, 'https://soroban-testnet.stellar.org')
assert.equal(net.friendbot, 'https://friendbot.stellar.org')
const server = new rpc.Server(net.rpc, { timeout: 15000 })
const token = new Asset('USDC', net.usdcIssuer)
assert.equal(token.contractId(Networks.TESTNET), net.usdc)
const nestra = new Contract(net.nestra)
const u32 = n => nativeToScVal(n, { type: 'u32' })
const u64 = n => nativeToScVal(BigInt(n), { type: 'u64' })
const money = n => nativeToScVal(n, { type: 'i128' })
const address = key => nativeToScVal(key.publicKey(), { type: 'address' })
const vector = values => xdr.ScVal.scvVec(values)
const record = fields => xdr.ScVal.scvMap(Object.keys(fields).sort().map(key =>
  new xdr.ScMapEntry({ key: nativeToScVal(key, { type: 'symbol' }), val: fields[key] })))
const units = n => (n / 10000000n) + '.' + String(n % 10000000n).padStart(7, '0')

const [supplier, workshop, ...buyers] = Array.from({ length: 7 }, () => Keypair.random())
const mary = buyers[4]
// Two businesses each buy two units. Three people share the fifth.
const limits = [811200000n, 811200000n, 449280000n, 215072000n, 146848000n]
const total = limits.reduce((sum, x) => sum + x, 0n)
const tiers = vector([record({ min_qty: u32(5), unit_price: money(390000000n) })])
const pieces = vector([[60, 198000000n], [24, 113200000n], [16, 78800000n]].map(([weight, work], i) =>
  record({ reserved: address(buyers[i + 2]), weight: u32(weight), work: money(work) })))

async function readOnly(fn) {
  for (let retry = 0; ; retry++) {
    try { return await fn() } catch (error) {
      if (retry === 3) throw error
      await pause(900 * (retry + 1))
    }
  }
}
async function build(key, operations) {
  const from = await readOnly(() => server.getAccount(key.publicKey()))
  const builder = new TransactionBuilder(from, { fee: '100000', networkPassphrase: Networks.TESTNET })
  for (const operation of operations) builder.addOperation(operation)
  return builder.setTimeout(90).build()
}
async function submit(label, tx, ...signers) {
  tx.sign(...signers)
  const hash = Buffer.from(tx.hash()).toString('hex')
  console.log(label, hash)
  // Never resubmit on an ambiguous response. Look up the signed transaction by hash.
  const sent = await server.sendTransaction(tx).catch(() => undefined)
  if (sent?.status === 'ERROR') throw Error(label + ' rejected ' + sent.errorResult?.result().switch().name)
  for (let attempt = 0; attempt < 45; attempt++) {
    await pause(1300)
    const result = await readOnly(() => server.getTransaction(hash))
    if (result.status === 'FAILED') throw Error(label + ' failed on Testnet')
    if (result.status === 'SUCCESS') return result.returnValue && scValToNative(result.returnValue)
  }
  throw Error('Confirmation unavailable for ' + hash)
}
async function send(key, method, ...args) {
  const tx = await build(key, [nestra.call(method, ...args)])
  const ready = await readOnly(() => server.prepareTransaction(tx))
  return submit(method, ready, key)
}
async function read(contract, method, ...args) {
  const tx = await build(supplier, [contract.call(method, ...args)])
  const sim = await readOnly(() => server.simulateTransaction(tx))
  if (!rpc.Api.isSimulationSuccess(sim) || !sim.result) throw Error('Could not read ' + method)
  return scValToNative(sim.result.retval)
}
const balance = key => read(new Contract(net.usdc), 'balance', address(key))
const ledgerTime = async () => Number((await readOnly(() => server.getLatestLedger())).closeTime)

async function fund() {
  await server.fundAddress(supplier.publicKey(), net.friendbot)
  const others = [workshop, ...buyers]
  const ops = others.map(k => Operation.createAccount({ destination: k.publicKey(), startingBalance: '25' }))
  for (const key of [supplier, ...others]) ops.push(Operation.changeTrust({ asset: token, source: key.publicKey() }))
  // Buy exactly enough for the successful group plus Mary's second, refundable deposit.
  ops.push(Operation.pathPaymentStrictReceive({
    sendAsset: Asset.native(), sendMax: '9000', destAsset: token,
    destAmount: units(total + limits[4]), destination: supplier.publicKey(),
  }))
  for (const [i, key] of buyers.entries()) ops.push(Operation.payment({
    destination: key.publicKey(), asset: token, amount: units(limits[i] * (key === mary ? 2n : 1n)),
  }))
  await submit('fund', await build(supplier, ops), supplier, ...others)
}
async function open(seconds) {
  const deadline = await ledgerTime() + seconds
  // A single conditional price. Stock must allow the minimum plus one buyer's cap.
  const id = await send(supplier, 'create', address(supplier), tiers, u32(7), u32(2), u64(deadline), u64(600))
  console.log('order', id, 'deadline', deadline)
  await send(supplier, 'set_workshop', u32(id), address(workshop))
  assert.equal(await send(workshop, 'open_shared', u32(id), pieces), 0)
  return { id: u32(id), deadline }
}
async function settle({ id, deadline }) {
  while (await ledgerTime() < deadline) await pause(4000)
  return send(supplier, 'settle', id)
}
const take = (id, i) => send(buyers[i], 'take', id, u32(0), u32(i - 2), address(buyers[i]), money(limits[i]))

async function main() {
  assert.equal((await server.getNetwork()).passphrase, Networks.TESTNET)
  await fund()
  const incomplete = await open(80)
  await take(incomplete.id, 4)
  assert.equal(await balance(mary), limits[4])
  const group = await open(150)
  for (const i of [0, 1]) await send(buyers[i], 'join', group.id, address(buyers[i]), u32(2), money(limits[i] / 2n))
  for (const i of [2, 3]) await take(group.id, i)
  assert.equal(await read(nestra, 'quote', group.id), null)
  await take(group.id, 4)
  assert.equal(await read(nestra, 'quote', group.id), 405600000n)
  for (const key of buyers) assert.equal(await balance(key), 0n)
  assert.deepEqual(await settle(incomplete), ['Failed'])
  assert.equal(await send(mary, 'claim', incomplete.id, address(mary)), limits[4])
  assert.equal(await balance(mary), limits[4])
  console.log('Incomplete order refunded', units(limits[4]), 'USDC')
  assert.deepEqual(await settle(group), ['Settled', 390000000n])
  await send(supplier, 'deliver', group.id)
  for (const key of buyers) await send(key, 'confirm', group.id, address(key))
  const after = await read(nestra, 'get', group.id)
  const rows = [...after.orders, ...after.shared[0].seats]
  assert.equal(rows.length, buyers.length)
  for (const [i, row] of rows.entries()) {
    assert.equal(row.buyer, buyers[i].publicKey())
    assert.equal(row.returned, 0n)
    assert.equal(row.state, 2) // Paid
    assert.equal(await balance(buyers[i]), i === 4 ? limits[4] : 0n)
  }
  const sale = await balance(supplier)
  const cutting = await balance(workshop)
  assert.equal(sale, 1872000000n)
  assert.equal(cutting, 374400000n)
  console.log('Exact deposits', limits.map(units).join(', '), 'USDC. All five paid. Zero change.')
  console.log('Supplier', units(sale), 'workshop', units(cutting), 'fees', units(total - sale - cutting))
}

if (process.argv[2] === '--testnet') {
  main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
} else {
  console.log('Run node scripts/exact-deposit.mjs --testnet to create two new Testnet orders.')
}
