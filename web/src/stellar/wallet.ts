import { AlbedoModule } from '@creit.tech/stellar-wallets-kit/modules/albedo'
import { VarialModule } from '@creit.tech/stellar-wallets-kit/modules/varial'
import { xBullModule } from '@creit.tech/stellar-wallets-kit/modules/xbull'
import type { ModuleInterface } from '@creit.tech/stellar-wallets-kit/types'
import type { Wallet } from '../store'
import { NoWallet, WalletCancelled, WrongNetwork } from './walletErrors'

/**
 * A wallet the person already had. This is the only file that loads the library
 * of the wallets, and it arrives when somebody taps a wallet, never before.
 * Only the part of each wallet is loaded. The library's own window of wallets
 * is left out: it writes its styles into the page, which this site does not
 * allow, and NESTRA draws the buttons.
 */
const modules: ModuleInterface[] = [new VarialModule(), new xBullModule(), new AlbedoModule()]

/** The wallet with that id. One that is not in this browser stops here, before anything is asked. */
async function choose(id: string): Promise<ModuleInterface> {
  const wallet = modules.find((one) => one.productId === id)
  if (!wallet || !(await wallet.isAvailable())) throw new NoWallet('that wallet is not here')
  return wallet
}

/** The library rejects with a plain { code, message }. -4 is the person saying no. -1 is what it puts when the wallet gave no code, as when its window was closed. */
function problem(error: unknown): Error {
  const { code, message } = (error ?? {}) as { code?: number; message?: string }
  return code === -4 || code === -1 ? new WalletCancelled(message ?? 'not approved') : new Error(message ?? 'the wallet failed')
}

async function asked<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (error) {
    throw problem(error)
  }
}

/** Opens the wallet and gives its public address. */
export async function connect(id: string): Promise<string> {
  const wallet = await choose(id)
  return (await asked(() => wallet.getAddress())).address
}

/** Asks the wallet to sign that transaction, and gives back what it signed. Whoever calls compares it with what was sent. */
export async function signXdr({ id, address }: Wallet, xdr: string, passphrase: string): Promise<string> {
  const wallet = await choose(id)
  // Not every wallet says which network it is on. One that does not is asked anyway, and what it signs is checked afterwards.
  const network = await Promise.resolve().then(() => wallet.getNetwork()).catch(() => undefined)
  if (network && network.networkPassphrase !== passphrase) throw new WrongNetwork('the wallet is on another network')
  return (await asked(() => wallet.signTransaction(xdr, { networkPassphrase: passphrase, address }))).signedTxXdr
}
