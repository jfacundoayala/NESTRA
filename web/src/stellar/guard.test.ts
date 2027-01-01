import { Account, Address, Asset, Contract, Keypair, Memo, nativeToScVal, Networks, Operation, rpc, SorobanDataBuilder, StrKey, Transaction, TransactionBuilder, xdr, type FeeBumpTransaction } from '@stellar/stellar-sdk'
import { expect, test } from 'vitest'
import { assertEnvelopeIsWhatWasTapped, assertIsWhatWasTapped, assertSignedIsSame, NotWhatWasTapped, type Tapped } from './guard'
import { NotThisWallet } from './walletErrors'

const contract = (n: number) => StrKey.encodeContract(new Uint8Array(32).fill(n))
const [nestra, usdc, emily, thief] = [contract(1), contract(2), contract(3), contract(4)]
const address = (who: string) => nativeToScVal(who, { type: 'address' })
const i128 = (n: bigint) => nativeToScVal(n, { type: 'i128' })
const u32 = (n: number) => nativeToScVal(n, { type: 'u32' })

// Written by hand, without the code under test.
const node = (to: string, functionName: string, args: xdr.ScVal[], subInvocations: xdr.SorobanAuthorizedInvocation[] = []) =>
  new xdr.SorobanAuthorizedInvocation({
    function: new xdr.SorobanAuthorizedFunctionContractFn(new xdr.InvokeContractArgs({ contractAddress: new Address(to).toScAddress(), functionName, args })),
    subInvocations,
  })
const entry = (who: string, rootInvocation: xdr.SorobanAuthorizedInvocation) =>
  new xdr.SorobanAuthorizationEntry({
    credentials: xdr.SorobanCredentials.sorobanCredentialsAddress(new xdr.SorobanAddressCredentials({
      address: new Address(who).toScAddress(), nonce: 7n, signatureExpirationLedger: 0, signature: xdr.ScVal.scvVoid(),
    })),
    rootInvocation,
  })

const takeArgs = (purchase = 9, limit = 200_000_000n) => [u32(purchase), u32(0), u32(2), address(emily), i128(limit)]
const transfer = (to = nestra, amount = 200_000_000n, token = usdc) => node(token, 'transfer', [address(emily), address(to), i128(amount)])
const money = { contract: usdc, method: 'transfer', args: [address(emily), address(nestra), i128(200_000_000n)] }
const tapped: Tapped = { who: emily, money, call: { contract: nestra, method: 'take', args: takeArgs() } }
const good = () => entry(emily, node(nestra, 'take', takeArgs(), [transfer()]))

test('W3: the deposit she tapped goes through', () => {
  expect(() => assertIsWhatWasTapped([good()], tapped)).not.toThrow()
})

test('W3: confirming moves no money from her account', () => {
  const args = [u32(9), address(emily)]
  const confirm: Tapped = { who: emily, call: { contract: nestra, method: 'confirm', args } }
  expect(() => assertIsWhatWasTapped([entry(emily, node(nestra, 'confirm', args))], confirm)).not.toThrow()
  expect(() => assertIsWhatWasTapped([entry(emily, node(nestra, 'confirm', args, [transfer()]))], confirm)).toThrow(NotWhatWasTapped)
})

test.each<[string, xdr.SorobanAuthorizationEntry[]]>([
  ['another destination', [entry(emily, node(nestra, 'take', takeArgs(), [transfer(thief)]))]],
  ['more money', [entry(emily, node(nestra, 'take', takeArgs(), [transfer(nestra, 200_000_001n)]))]],
  ['another token', [entry(emily, node(nestra, 'take', takeArgs(), [transfer(nestra, 200_000_000n, thief)]))]],
  ['another purchase', [entry(emily, node(nestra, 'take', takeArgs(10), [transfer()]))]],
  ['another limit', [entry(emily, node(nestra, 'take', takeArgs(9, 900_000_000n), [transfer()]))]],
  ['another contract', [entry(emily, node(thief, 'take', takeArgs(), [transfer()]))]],
  ['another function', [entry(emily, node(nestra, 'claim', takeArgs(), [transfer()]))]],
  ['an extra transfer', [entry(emily, node(nestra, 'take', takeArgs(), [transfer(), transfer(thief)]))]],
  ['no transfer', [entry(emily, node(nestra, 'take', takeArgs()))]],
  ['an extra approval', [good(), entry(emily, transfer(thief))]],
  ['another account', [entry(Keypair.random().publicKey(), node(nestra, 'take', takeArgs(), [transfer()]))]],
  ['nothing to approve', []],
])('W3: refuses %s', (_, asked) => {
  expect(() => assertIsWhatWasTapped(asked, tapped)).toThrow(NotWhatWasTapped)
})

// A limit for an agent: the person approves the permission and the token's allowance, at once.
const [permit, agent] = [contract(5), Keypair.random().publicKey()]
const allowArgs = (who = agent, limit = 300_000_000n, until = 900) => [address(emily), address(who), i128(limit), u32(until)]
const approve = (to = permit, limit = 300_000_000n, until = 900) => node(usdc, 'approve', [address(emily), address(to), i128(limit), u32(until)])
const allowed: Tapped = {
  who: emily,
  call: { contract: permit, method: 'allow', args: allowArgs() },
  money: { contract: usdc, method: 'approve', args: [address(emily), address(permit), i128(300_000_000n), u32(900)] },
}

test('W3: the limit she chose goes through', () => {
  expect(() => assertIsWhatWasTapped([entry(emily, node(permit, 'allow', allowArgs(), [approve()]))], allowed)).not.toThrow()
})

test.each<[string, xdr.SorobanAuthorizedInvocation]>([
  ['another agent', node(permit, 'allow', allowArgs(thief), [approve()])],
  ['a higher limit', node(permit, 'allow', allowArgs(agent, 900_000_000n), [approve(permit, 900_000_000n)])],
  ['a higher allowance than the limit', node(permit, 'allow', allowArgs(), [approve(permit, 900_000_000n)])],
  ['a later date', node(permit, 'allow', allowArgs(agent, 300_000_000n, 901), [approve(permit, 300_000_000n, 901)])],
  ['an allowance for someone else', node(permit, 'allow', allowArgs(), [approve(thief)])],
  ['a payment in place of the allowance', node(permit, 'allow', allowArgs(), [transfer(permit, 300_000_000n)])],
  ['a second allowance', node(permit, 'allow', allowArgs(), [approve(), approve(thief)])],
])('W3: refuses a limit with %s', (_, asked) => {
  expect(() => assertIsWhatWasTapped([entry(emily, asked)], allowed)).toThrow(NotWhatWasTapped)
})

// A wallet the person already had. It sends the transaction itself, so it signs the whole of it.
const lucy = Keypair.random()
const g = lucy.publicKey()
const demo = contract(6)
/** An approval by the account that sends the transaction: the form the network gives a wallet. */
const bySource = (rootInvocation: xdr.SorobanAuthorizedInvocation) =>
  new xdr.SorobanAuthorizationEntry({ credentials: xdr.SorobanCredentials.sorobanCredentialsSourceAccount(), rootInvocation })
interface Shape { source?: string; fee?: string; more?: xdr.Operation[] }
/** A real transaction, as it stands after the network prepared it: one call, its approvals inside, and the fee. */
function prepared(to: string, method: string, args: xdr.ScVal[], auth: xdr.SorobanAuthorizationEntry[], { source = g, fee = '250000', more = [] }: Shape = {}) {
  const builder = new TransactionBuilder(new Account(source, '41'), { fee, networkPassphrase: Networks.TESTNET })
    .addOperation(Operation.invokeContractFunction({ contract: to, function: method, args, auth }))
  for (const one of more) builder.addOperation(one)
  return builder.setTimeout(300).build()
}

const take = (purchase = 9, limit = 200_000_000n) => [u32(purchase), u32(0), u32(2), address(g), i128(limit)]
const pays = (to = nestra, amount = 200_000_000n, token = usdc) => node(token, 'transfer', [address(g), address(to), i128(amount)])
const deposit: Tapped = { who: g, call: { contract: nestra, method: 'take', args: take() }, money: { contract: usdc, method: 'transfer', args: [address(g), address(nestra), i128(200_000_000n)] } }
const taken = (shape?: Shape, auth = [bySource(node(nestra, 'take', take(), [pays()]))]) => prepared(nestra, 'take', take(), auth, shape)

test('W3: the deposit she tapped goes to her wallet', () => {
  expect(() => assertEnvelopeIsWhatWasTapped(taken(), deposit)).not.toThrow()
})

test('W3: what the network itself prepares for a wallet goes through', () => {
  const raw = new TransactionBuilder(new Account(g, '41'), { fee: '100000', networkPassphrase: Networks.TESTNET })
    .addOperation(new Contract(nestra).call('take', ...take()))
    .setTimeout(300)
    .build()
  const ready = rpc.assembleTransaction(raw, {
    latestLedger: 100,
    minResourceFee: '54321',
    transactionData: new SorobanDataBuilder().setResourceFee('54321').build().toXdr('base64'),
    results: [{ auth: [bySource(node(nestra, 'take', take(), [pays()])).toXdr('base64')], xdr: xdr.ScVal.scvVoid().toXdr('base64') }],
  } as never).build()
  expect(ready.fee).toBe('154321')
  expect(() => assertEnvelopeIsWhatWasTapped(ready, deposit)).not.toThrow()
  expect(() => assertEnvelopeIsWhatWasTapped(ready, { ...deposit, call: { ...deposit.call, args: take(10) } })).toThrow(NotWhatWasTapped)
})

const trust = { contract: usdc, method: 'trust', args: [address(g)] }
const setUp: Tapped = { who: g, call: { contract: demo, method: 'prepare', args: [address(g), nativeToScVal(['LastSpot'], { type: ['symbol'] })] }, money: trust }

test('W3: setting up goes through with the permission to hold USDC, and without it when she already has it', () => {
  const { contract: to, method, args } = setUp.call
  expect(() => assertEnvelopeIsWhatWasTapped(prepared(to, method, args, [bySource(node(to, method, args, [node(usdc, 'trust', trust.args)]))]), setUp)).not.toThrow()
  expect(() => assertEnvelopeIsWhatWasTapped(prepared(to, method, args, [bySource(node(to, method, args))]), setUp)).not.toThrow()
  // Anything else under it is not what she tapped.
  expect(() => assertEnvelopeIsWhatWasTapped(prepared(to, method, args, [bySource(node(to, method, args, [pays()]))]), setUp)).toThrow(NotWhatWasTapped)
  expect(() => assertEnvelopeIsWhatWasTapped(prepared(to, method, args, [bySource(node(to, method, args, [node(usdc, 'trust', [address(Keypair.random().publicKey())])]))]), setUp)).toThrow(NotWhatWasTapped)
})

test('W3: confirming with a wallet moves no money from her account', () => {
  const args = [u32(9), address(g)]
  const confirm: Tapped = { who: g, call: { contract: nestra, method: 'confirm', args } }
  expect(() => assertEnvelopeIsWhatWasTapped(prepared(nestra, 'confirm', args, [bySource(node(nestra, 'confirm', args))]), confirm)).not.toThrow()
  expect(() => assertEnvelopeIsWhatWasTapped(prepared(nestra, 'confirm', args, [bySource(node(nestra, 'confirm', args, [pays()]))]), confirm)).toThrow(NotWhatWasTapped)
})

/** The library does not build a call with a memo, so one is put on a transaction it built. */
function withMemo(transaction: Transaction) {
  const envelope = transaction.toEnvelope()
  if (envelope.type !== 'envelopeTypeTx') throw new Error('not a transaction')
  const { sourceAccount, fee, seqNum, cond, operations, ext } = envelope.v1.tx
  const tx = new xdr.Transaction({ sourceAccount, fee, seqNum, cond, operations, ext, memo: Memo.text('hello').toXDRObject() })
  return new Transaction(xdr.TransactionEnvelope.envelopeTypeTx(new xdr.TransactionV1Envelope({ tx, signatures: [] })), Networks.TESTNET)
}
const payment = Operation.payment({ destination: Keypair.random().publicKey(), asset: Asset.native(), amount: '100' })
const byAddress = (rootInvocation: xdr.SorobanAuthorizedInvocation) =>
  new xdr.SorobanAuthorizationEntry({
    credentials: xdr.SorobanCredentials.sorobanCredentialsAddress(new xdr.SorobanAddressCredentials({ address: new Address(g).toScAddress(), nonce: 7n, signatureExpirationLedger: 0, signature: xdr.ScVal.scvVoid() })),
    rootInvocation,
  })

test.each<[string, () => Transaction]>([
  ['a second operation', () => taken({ more: [payment] })],
  ['a second call', () => taken({ more: [Operation.invokeContractFunction({ contract: nestra, function: 'take', args: take() })] })],
  ['another account sending it', () => taken({ source: Keypair.random().publicKey() })],
  ['a payment in place of the call', () => new TransactionBuilder(new Account(g, '41'), { fee: '100', networkPassphrase: Networks.TESTNET }).addOperation(payment).setTimeout(300).build()],
  ['a call in the name of another account', () => new TransactionBuilder(new Account(g, '41'), { fee: '250000', networkPassphrase: Networks.TESTNET })
    .addOperation(Operation.invokeContractFunction({ contract: nestra, function: 'take', args: take(), auth: [bySource(node(nestra, 'take', take(), [pays()]))], source: Keypair.random().publicKey() })).setTimeout(300).build()],
  ['a memo', () => withMemo(taken())],
  ['another purchase', () => prepared(nestra, 'take', take(10), [bySource(node(nestra, 'take', take(10), [pays()]))])],
  ['another limit', () => prepared(nestra, 'take', take(9, 900_000_000n), [bySource(node(nestra, 'take', take(9, 900_000_000n), [pays()]))])],
  ['another contract', () => prepared(thief, 'take', take(), [bySource(node(thief, 'take', take(), [pays()]))])],
  ['another function', () => prepared(nestra, 'claim', take(), [bySource(node(nestra, 'claim', take(), [pays()]))])],
  ['more money', () => taken({}, [bySource(node(nestra, 'take', take(), [pays(nestra, 200_000_001n)]))])],
  ['another destination', () => taken({}, [bySource(node(nestra, 'take', take(), [pays(thief)]))])],
  ['another token', () => taken({}, [bySource(node(nestra, 'take', take(), [pays(nestra, 200_000_000n, thief)]))])],
  ['an extra transfer', () => taken({}, [bySource(node(nestra, 'take', take(), [pays(), pays(thief)]))])],
  ['a transfer under the transfer', () => taken({}, [bySource(node(nestra, 'take', take(), [node(usdc, 'transfer', [address(g), address(nestra), i128(200_000_000n)], [pays(thief)])]))])],
  ['an approval of another purchase under the right call', () => taken({}, [bySource(node(nestra, 'take', take(10), [pays()]))])],
  ['a second approval', () => taken({}, [bySource(node(nestra, 'take', take(), [pays()])), bySource(pays(thief))])],
  ['a second approval that is the same', () => taken({}, [bySource(node(nestra, 'take', take(), [pays()])), bySource(node(nestra, 'take', take(), [pays()]))])],
  ['an approval signed apart, by address', () => taken({}, [byAddress(node(nestra, 'take', take(), [pays()]))])],
  ['a fee above 10 XLM', () => taken({ fee: '100000001' })],
])('W3: a wallet is not asked when there is %s', (_, built) => {
  expect(() => assertEnvelopeIsWhatWasTapped(built(), deposit)).toThrow(NotWhatWasTapped)
})

/** What a wallet gives back: the envelope as text, read again for a network. */
const back = (transaction: Transaction | FeeBumpTransaction, passphrase = Networks.TESTNET) => TransactionBuilder.fromXDR(transaction.toXDR(), passphrase)
function signedBy(key: Keypair, transaction = taken()) {
  const copy = back(transaction) as Transaction
  copy.sign(key)
  return back(copy)
}

test('W3: what her wallet signed is the transaction that was checked, signed by her account', () => {
  const built = taken()
  expect(() => assertSignedIsSame(signedBy(lucy, built), built, g)).not.toThrow()
  expect(built.signatures).toHaveLength(0)
})

test('W3: a wallet that gives back another transaction is refused, even signed by her', () => {
  const built = taken()
  for (const other of [taken({ fee: '250001' }), prepared(nestra, 'take', take(10), [bySource(node(nestra, 'take', take(10), [pays()]))]), taken({}, [bySource(node(nestra, 'take', take(), [pays(thief)]))])]) {
    expect(() => assertSignedIsSame(signedBy(lucy, other), built, g)).toThrow(NotWhatWasTapped)
  }
})

test('W3: a wallet that signed with another account is told apart from a changed transaction', () => {
  const built = taken()
  expect(() => assertSignedIsSame(signedBy(Keypair.random(), built), built, g)).toThrow(NotThisWallet)
  expect(() => assertSignedIsSame(back(built), built, g)).toThrow(NotThisWallet)
})

test('W3: a signature made for Mainnet is not one for this network', () => {
  const built = taken()
  const there = back(built, Networks.PUBLIC) as Transaction
  there.sign(lucy)
  const read = back(there)
  expect(String(read.hash())).toBe(String(built.hash()))
  expect(() => assertSignedIsSame(read, built, g)).toThrow(NotThisWallet)
})

test('W3: a wallet that wraps it to pay the fee from elsewhere is refused', () => {
  const built = taken()
  const wrapped = TransactionBuilder.buildFeeBumpTransaction(Keypair.random(), '500000', signedBy(lucy, built) as Transaction, Networks.TESTNET)
  wrapped.sign(lucy)
  expect(() => assertSignedIsSame(back(wrapped), built, g)).toThrow(NotWhatWasTapped)
})
