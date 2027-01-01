import { Address, Keypair, xdr, type FeeBumpTransaction, type Transaction } from '@stellar/stellar-sdk'
import type { Call } from './client'
import { NotThisWallet } from './walletErrors'

/** What the person tapped: who approves, the call, and the one thing it does with their USDC, if any: pay it or allow a limit. */
export interface Tapped { who: string; call: Call; money?: Call }

/** Something asked the person to approve another thing. The screen tells this apart from a failed connection. */
export class NotWhatWasTapped extends Error {
  override name = 'NotWhatWasTapped'
}

const invocation = ({ contract, method, args }: Call, subInvocations: xdr.SorobanAuthorizedInvocation[] = []) =>
  new xdr.SorobanAuthorizedInvocation({
    function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(
      new xdr.InvokeContractArgs({ contractAddress: new Address(contract).toScAddress(), functionName: method, args }),
    ),
    subInvocations,
  })

function approver(credentials: xdr.SorobanCredentials): string | undefined {
  if (credentials.type === 'sorobanCredentialsAddress') return Address.fromScAddress(credentials.address.address).toString()
  if (credentials.type === 'sorobanCredentialsAddressV2') return Address.fromScAddress(credentials.addressV2.address).toString()
}

/**
 * Runs just before the fingerprint. What will be signed comes from the network's
 * answer, so we build here what it should say and compare every byte: same
 * contract, same purchase, same amount, same destination and nothing else.
 * If anything differs we refuse; there is no "continue anyway" (rule W3).
 */
export function assertIsWhatWasTapped(asked: readonly xdr.SorobanAuthorizationEntry[], { who, call, money }: Tapped): void {
  const expected = invocation(call, money && [invocation(money)]).toXdr('base64')
  const [only, ...more] = asked
  if (!only || more.length) throw new NotWhatWasTapped(`${asked.length} approvals instead of one`)
  if (approver(only.credentials) !== who) throw new NotWhatWasTapped('the approval is for another account')
  if (only.rootInvocation.toXdr('base64') !== expected) throw new NotWhatWasTapped(`not the ${call.method} that was tapped`)
}

/** Most a wallet is ever asked to approve in network fees, in stroops. */
const MOST_FEE = 100_000_000n

/**
 * Runs just before a wallet is asked. It signs the whole transaction, so the whole of it is compared:
 * the account that sends it, its one operation, the call inside it and the one thing it may do with
 * their USDC. The network may leave that last part out when there is nothing to approve for it.
 */
export function assertEnvelopeIsWhatWasTapped(transaction: Transaction, { who, call, money }: Tapped): void {
  if (transaction.source !== who) throw new NotWhatWasTapped('the transaction is from another account')
  const [only, ...more] = transaction.operations
  if (!only || more.length) throw new NotWhatWasTapped(`${transaction.operations.length} operations instead of one`)
  if (only.type !== 'invokeHostFunction' || only.source) throw new NotWhatWasTapped('not a call from that account')
  if (transaction.memo.type !== 'none') throw new NotWhatWasTapped('a memo nobody tapped')
  const asked = xdr.HostFunction.hostFunctionTypeInvokeContract(
    new xdr.InvokeContractArgs({ contractAddress: new Address(call.contract).toScAddress(), functionName: call.method, args: call.args }),
  )
  if (only.func.toXdr('base64') !== asked.toXdr('base64')) throw new NotWhatWasTapped(`not the ${call.method} that was tapped`)
  if (BigInt(transaction.fee) > MOST_FEE) throw new NotWhatWasTapped('the network fee is too high')
  const [approval, ...others] = only.auth ?? []
  if (others.length) throw new NotWhatWasTapped(`${others.length + 1} approvals instead of one`)
  if (!approval) return
  if (approval.credentials.type !== 'sorobanCredentialsSourceAccount') throw new NotWhatWasTapped('the approval is for another account')
  const root = approval.rootInvocation.toXdr('base64')
  const alone = invocation(call).toXdr('base64')
  const withMoney = money && invocation(call, [invocation(money)]).toXdr('base64')
  if (root !== alone && root !== withMoney) throw new NotWhatWasTapped(`not the ${call.method} that was tapped`)
}

/** What came back is the same transaction, signed by that account for this network. */
export function assertSignedIsSame(signed: Transaction | FeeBumpTransaction, built: Transaction, who: string): asserts signed is Transaction {
  if ('innerTransaction' in signed) throw new NotWhatWasTapped('the wallet gave back another transaction')
  const hash = built.hash()
  if (String(signed.hash()) !== String(hash)) throw new NotWhatWasTapped('the wallet gave back another transaction')
  const key = Keypair.fromPublicKey(who)
  if (!signed.signatures.some((one) => key.verify(hash, one.signature))) throw new NotThisWallet('not signed by that account for this network')
}
