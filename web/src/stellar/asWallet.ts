import { TransactionBuilder, type Transaction } from '@stellar/stellar-sdk'
import type { TextKey } from '../i18n/texts'
import type { Say, Values } from '../purchase/doing'
import type { Wallet } from '../store'
import { fund, net, server, type Outside } from './client'
import { assertEnvelopeIsWhatWasTapped, assertSignedIsSame, type Tapped } from './guard'
import { LowXlm } from './walletErrors'

export { LowXlm, NoUsdc, NotThisWallet, NoWallet, WalletCancelled, WalletFailed, WalletSilent, WrongNetwork } from './walletErrors'

/**
 * A wallet the person already had acts in the demo's purchase. It is the account that sends
 * its own steps, signs them and pays their network fees. Nothing here loads the library of
 * the wallets: that arrives the first time a wallet is opened or asked to sign.
 */

/** The only way to the library of the wallets. */
const kit = () => import('./wallet')

/**
 * Brings the library ahead of the tap that opens a wallet. A browser only lets a window open
 * right at a tap, so the less there is to wait for by then, the better.
 */
export async function warmWallet(): Promise<void> {
  await kit()
}

/** Opens that wallet and keeps its public address, and nothing else of it. */
export async function openWallet(id: string): Promise<Wallet> {
  return { address: await (await kit()).connect(id, net.passphrase), id }
}

/** A person reads in their wallet before approving, so the network takes what they sign for 5 minutes. The wallet is waited for as long. */
const LIFE = 300

/** What an account must keep, in stroops: the base of two half XLM and one more for each thing it holds. */
const HALF = 5_000_000
/** For the network fees of the steps it signs, in stroops: 2 XLM. */
const FOR_FEES = 20_000_000

/** A new account gets test XLM from the test network. One that exists must have enough for the reserve and the fees. */
export async function walletReady(wallet: Wallet, say: Say): Promise<void> {
  const entry = await server.getAccountEntry(wallet.address).catch(() => undefined)
  if (!entry) return fund(wallet.address, () => say('doingXlm'))
  // One more than it holds now, because the purchase may open its USDC.
  if (entry.balance < BigInt((2 + entry.numSubEntries + 1) * HALF + FOR_FEES)) throw new LowXlm('too little test XLM')
}

/**
 * Signs with the wallet. The page looks at the whole transaction just before asking, and at what
 * comes back before anything is sent. `doing`: the step that is said once the wallet has signed.
 */
export function walletSigner(wallet: Wallet, tapped: Omit<Tapped, 'who'>, { say, doing, values }: { say: Say; doing?: TextKey; values?: Values }): Outside {
  return {
    publicKey: () => wallet.address,
    life: LIFE,
    async sign(transaction: Transaction) {
      say('doingCheck')
      assertEnvelopeIsWhatWasTapped(transaction, { who: wallet.address, ...tapped })
      say('doingWallet')
      const signed = TransactionBuilder.fromXDR(await (await kit()).signXdr(wallet, transaction.toXDR(), net.passphrase, LIFE), net.passphrase)
      assertSignedIsSame(signed, transaction, wallet.address)
      if (doing) say(doing, values)
      return signed
    },
  }
}
