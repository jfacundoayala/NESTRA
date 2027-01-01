import { Account, Address, Keypair, nativeToScVal, Networks, Operation, StrKey, TransactionBuilder, xdr, type Transaction } from '@stellar/stellar-sdk'
import { expect, test } from 'vitest'
import { assertEnvelopeIsWhatWasTapped, assertIsWhatWasTapped, assertSignedIsSame, NotWhatWasTapped, type Tapped } from './guard'
import { NotThisWallet } from './walletErrors'

const contract = (n: number) => StrKey.encodeContract(new Uint8Array(32).fill(n))
const [nestra, emily] = [contract(11), contract(13)]
const args = [nativeToScVal(9, { type: 'u32' }), nativeToScVal(emily, { type: 'address' })]
const root = new xdr.SorobanAuthorizedInvocation({
  function: new xdr.SorobanAuthorizedFunctionContractFn(new xdr.InvokeContractArgs({ contractAddress: new Address(nestra).toScAddress(), functionName: 'confirm', args })),
  subInvocations: [],
})
const credentials = () => new xdr.SorobanAddressCredentials({ address: new Address(emily).toScAddress(), nonce: 7n, signatureExpirationLedger: 0, signature: xdr.ScVal.scvVoid() })
const tapped: Tapped = { who: emily, call: { contract: nestra, method: 'confirm', args } }

test('W3: an approval written in the newer address form is read the same', () => {
  const entry = new xdr.SorobanAuthorizationEntry({ credentials: xdr.SorobanCredentials.sorobanCredentialsAddressV2(credentials()), rootInvocation: root })
  expect(() => assertIsWhatWasTapped([entry], tapped)).not.toThrow()
})

test('W3: an approval by the account that sends the transaction is refused as another account', () => {
  const entry = new xdr.SorobanAuthorizationEntry({ credentials: xdr.SorobanCredentials.sorobanCredentialsSourceAccount(), rootInvocation: root })
  expect(() => assertIsWhatWasTapped([entry], tapped)).toThrow(NotWhatWasTapped)
  expect(() => assertIsWhatWasTapped([entry], tapped)).toThrow('another account')
})

// A wallet signs the whole transaction. Each test below leaves one thing wrong and everything else right.
const lucy = Keypair.random()
const g = lucy.publicKey()
const usdc = contract(12)
const here = [nativeToScVal(9, { type: 'u32' }), nativeToScVal(g, { type: 'address' })]
const call = (to: string, functionName: string, list: xdr.ScVal[], subInvocations: xdr.SorobanAuthorizedInvocation[] = []) =>
  new xdr.SorobanAuthorizedInvocation({
    function: new xdr.SorobanAuthorizedFunctionContractFn(new xdr.InvokeContractArgs({ contractAddress: new Address(to).toScAddress(), functionName, args: list })),
    subInvocations,
  })
const bySource = (rootInvocation: xdr.SorobanAuthorizedInvocation) =>
  new xdr.SorobanAuthorizationEntry({ credentials: xdr.SorobanCredentials.sorobanCredentialsSourceAccount(), rootInvocation })
const payArgs = (amount = 5n) => [nativeToScVal(g, { type: 'address' }), nativeToScVal(nestra, { type: 'address' }), nativeToScVal(amount, { type: 'i128' })]
const confirmed: Tapped = { who: g, call: { contract: nestra, method: 'confirm', args: here } }
const paid: Tapped = { ...confirmed, money: { contract: usdc, method: 'transfer', args: payArgs() } }
interface Shape { source?: string; fee?: string; auth?: xdr.SorobanAuthorizationEntry[]; operations?: number; method?: string }
function built({ source = g, fee = '200000', auth = [bySource(call(nestra, 'confirm', here))], operations = 1, method = 'confirm' }: Shape = {}) {
  const builder = new TransactionBuilder(new Account(source, '5'), { fee, networkPassphrase: Networks.TESTNET })
  for (let n = 0; n < operations; n++) builder.addOperation(Operation.invokeContractFunction({ contract: nestra, function: method, args: here, auth }))
  return builder.setTimeout(300).build()
}
const said = (transaction: Transaction, tapped = confirmed) => {
  try { assertEnvelopeIsWhatWasTapped(transaction, tapped) } catch (error) { return error instanceof NotWhatWasTapped ? error.message : error }
}

test('W3: the right call, approved the right way, is refused when another account sends it', () => {
  expect(said(built())).toBeUndefined()
  expect(said(built({ source: Keypair.random().publicKey() }))).toBe('the transaction is from another account')
})

test('W3: the right call twice is two operations, and a wallet signs one', () => {
  expect(said(built({ operations: 2 }))).toBe('2 operations instead of one')
})

test('W3: the call itself is compared, and not only what is approved under it', () => {
  // The approval is the one that was tapped, and what runs is another function with the same arguments.
  expect(said(built({ method: 'dispute' }))).toBe('not the confirm that was tapped')
  // With nothing to approve there is still a call to compare.
  expect(said(built({ method: 'dispute', auth: [] }))).toBe('not the confirm that was tapped')
  expect(said(built({ auth: [] }))).toBeUndefined()
})

test('W3: the approval itself is compared, and not only the call that runs', () => {
  expect(said(built({ auth: [bySource(call(nestra, 'dispute', here))] }))).toBe('not the confirm that was tapped')
  expect(said(built({ auth: [bySource(call(usdc, 'transfer', payArgs()))] }), paid)).toBe('not the confirm that was tapped')
})

test('W3: what is approved under the call is the one thing that was tapped, or nothing', () => {
  const under = (...subs: xdr.SorobanAuthorizedInvocation[]) => built({ auth: [bySource(call(nestra, 'confirm', here, subs))] })
  expect(said(under(call(usdc, 'transfer', payArgs())), paid)).toBeUndefined()
  expect(said(under(), paid)).toBeUndefined()
  expect(said(under(call(usdc, 'transfer', payArgs(6n))), paid)).toBe('not the confirm that was tapped')
  // Nothing was tapped about money, so nothing may be approved about it.
  expect(said(under(call(usdc, 'transfer', payArgs())))).toBe('not the confirm that was tapped')
})

test('W3: one approval by the sender at most, whatever the others say', () => {
  const one = bySource(call(nestra, 'confirm', here))
  expect(said(built({ auth: [one, one] }))).toBe('2 approvals instead of one')
  const apart = new xdr.SorobanAuthorizationEntry({ credentials: xdr.SorobanCredentials.sorobanCredentialsAddress(credentials()), rootInvocation: call(nestra, 'confirm', here) })
  expect(said(built({ auth: [apart] }))).toBe('the approval is for another account')
})

test('W3: a fee of 10 XLM is the most a wallet is asked for', () => {
  expect(built({ fee: '100000000' }).fee).toBe('100000000')
  expect(said(built({ fee: '100000000' }))).toBeUndefined()
  expect(said(built({ fee: '100000001' }))).toBe('the network fee is too high')
})

/** The envelope as a wallet gives it back, with these signatures on it. */
function returned(transaction: Transaction, ...signatures: xdr.DecoratedSignature[]) {
  const copy = TransactionBuilder.fromXDR(transaction.toXDR(), Networks.TESTNET) as Transaction
  copy.signatures.push(...signatures)
  return copy
}

test('W3: a signature is checked against her key, and not taken by the name it carries', () => {
  const ours = built()
  const forged = new xdr.DecoratedSignature({ hint: lucy.signatureHint(), signature: Keypair.random().sign(ours.hash()) })
  expect(() => assertSignedIsSame(returned(ours, forged), ours, g)).toThrow(NotThisWallet)
  // Her own signature, on something else.
  const elsewhere = new xdr.DecoratedSignature({ hint: lucy.signatureHint(), signature: lucy.sign(built({ fee: '200001' }).hash()) })
  expect(() => assertSignedIsSame(returned(ours, elsewhere), ours, g)).toThrow(NotThisWallet)
  expect(() => assertSignedIsSame(returned(ours, new xdr.DecoratedSignature({ hint: lucy.signatureHint(), signature: new Uint8Array(3) })), ours, g)).toThrow(NotThisWallet)
})

test('W3: her signature counts wherever it stands among others', () => {
  const ours = built()
  const other = Keypair.random()
  expect(() => assertSignedIsSame(returned(ours, other.signDecorated(ours.hash()), lucy.signDecorated(ours.hash())), ours, g)).not.toThrow()
  expect(() => assertSignedIsSame(returned(ours, other.signDecorated(ours.hash())), ours, g)).toThrow(NotThisWallet)
})

test('W3: what is compared is the transaction that was checked, and not the one that came back with itself', () => {
  const ours = built()
  const theirs = built({ fee: '200001' })
  expect(() => assertSignedIsSame(returned(theirs, lucy.signDecorated(theirs.hash())), ours, g)).toThrow(NotWhatWasTapped)
  // Signed for the one that was checked and stuck on another: still another transaction.
  expect(() => assertSignedIsSame(returned(theirs, lucy.signDecorated(ours.hash())), ours, g)).toThrow(NotWhatWasTapped)
})
