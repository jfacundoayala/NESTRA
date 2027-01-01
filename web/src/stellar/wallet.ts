import { AlbedoModule } from '@creit.tech/stellar-wallets-kit/modules/albedo'
import { VarialModule } from '@creit.tech/stellar-wallets-kit/modules/varial'
import { xBullModule } from '@creit.tech/stellar-wallets-kit/modules/xbull'
import type { ModuleInterface } from '@creit.tech/stellar-wallets-kit/types'
import { discovery } from '../discovery'
import { StrKey } from '@stellar/stellar-sdk'
import type { Wallet } from '../store'
import { NoWallet, NotThisWallet, WalletCancelled, WalletFailed, WalletSilent, WrongNetwork } from './walletErrors'

/**
 * A wallet the person already had. This is the only file that loads the library
 * of the wallets, and it arrives when somebody taps a wallet, never before.
 * Only the part of each wallet is loaded. The library's own window of wallets
 * is left out: it writes its styles into the page, which this site does not
 * allow, and NESTRA draws the buttons.
 */
const modules: ModuleInterface[] = [new VarialModule(), new xBullModule(), new AlbedoModule()]

/** Seconds a wallet has to give its address. A person may have to unlock it first. */
const TO_OPEN = 120

/** Seconds a wallet has to say its network. One that stays silent is left unchecked here and what it signs is checked afterwards. */
const TO_SAY_NETWORK = 10

/** The wallet with that id. One that is not in this browser stops here, before anything is asked. */
async function choose(id: string): Promise<ModuleInterface> {
  const wallet = modules.find((one) => one.productId === id)
  if (!wallet || !(await wallet.isAvailable())) throw new NoWallet('that wallet is not here')
  return wallet
}

/**
 * The library rejects with a plain { code, message }. -4 is the person saying no. -1 is what it puts
 * when the wallet gave no code: a window that was closed, and also a wallet that broke inside, which
 * nobody can tell apart. Both read as not approved. Any other code is the wallet saying what failed.
 */
function problem(error: unknown): Error {
  if (error instanceof WalletSilent || error instanceof WalletFailed) return error
  const { code, message } = (error ?? {}) as { code?: number; message?: string }
  return code === -4 || code === -1 ? new WalletCancelled(message ?? 'not approved') : new WalletFailed(message ?? 'the wallet failed')
}

/**
 * Waits for the wallet, and not for ever. A window that the browser blocked, or one left open
 * without an answer, never says anything, and the page would stay busy until it is loaded again.
 */
async function asked<T>(work: () => Promise<T>, seconds: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const silent = new Promise<never>((_, fail) => { timer = setTimeout(() => fail(new WalletSilent('the wallet did not answer')), seconds * 1000) })
  try {
    return await Promise.race([work(), silent])
  } catch (error) {
    throw problem(error)
  } finally {
    clearTimeout(timer)
  }
}

/** The network the wallet says it is on. Not every wallet says it, and one that does not is left unchecked. */
const networkOf = (wallet: ModuleInterface) => asked(() => Promise.resolve(wallet.getNetwork()), TO_SAY_NETWORK).catch(() => undefined)

// SEP-43 providers may report errors in the result rather than reject.
async function answer<T extends { error?: { code: number; message: string } }>(work: () => Promise<T>, seconds: number) {
  return asked(async () => {
    const result = await work()
    if (result.error) {
      if (result.error.code === -4) throw result.error
      throw new WalletFailed(result.error.message)
    }
    return result
  }, seconds)
}

/** Opens the wallet and gives its public address. One on another network is told now, before anything is asked for its account. */
export async function connect(id: string, passphrase: string): Promise<string> {
  const provider = discovery.provider(id)
  if (provider) {
    const { address } = await answer(() => provider.getAddress(), TO_OPEN)
    if (typeof address !== 'string' || !StrKey.isValidEd25519PublicKey(address)) throw new WalletFailed('invalid address')
    return address
  }
  const wallet = await choose(id)
  const { address } = await asked(() => wallet.getAddress(), TO_OPEN)
  const network = await networkOf(wallet)
  if (network && network.networkPassphrase !== passphrase) throw new WrongNetwork('the wallet is on another network')
  return address
}

/**
 * Asks the wallet to sign that transaction, and gives back what it signed. Whoever calls compares it with what was sent.
 * `seconds`: how long the wallet has. It is the life of the transaction, because a signature that comes later is of no use.
 */
export async function signXdr({ id, address }: Wallet, xdr: string, passphrase: string, seconds: number): Promise<string> {
  const provider = id === 'sep60' ? discovery.selected(address) : undefined
  if (id === 'sep60' && !provider) throw new NoWallet('select your wallet again')
  if (provider) {
    const end = Date.now() + seconds * 1000
    const network = await answer(() => provider.getNetwork(), seconds)
    if (network.networkPassphrase !== passphrase) throw new WrongNetwork()
    const left = (end - Date.now()) / 1000
    if (left <= 0) throw new WalletSilent()
    const result = await answer(() => provider.signTransaction(xdr, { address, networkPassphrase: passphrase, submit: false }), left)
    if (result.signerAddress !== address) throw new NotThisWallet()
    if (!result.signedTxXdr || typeof result.signedTxXdr !== 'string') throw new WalletFailed('missing signature')
    return result.signedTxXdr
  }
  const wallet = await choose(id)
  // A wallet that does not say its network is asked anyway, and what it signs is checked afterwards.
  const network = await networkOf(wallet)
  if (network && network.networkPassphrase !== passphrase) throw new WrongNetwork('the wallet is on another network')
  return (await asked(() => wallet.signTransaction(xdr, { networkPassphrase: passphrase, address }), seconds)).signedTxXdr
}
