import { Account, Contract, Keypair, nativeToScVal, Networks, StrKey, TransactionBuilder, type Transaction } from '@stellar/stellar-sdk'
import { beforeEach, expect, test, vi } from 'vitest'
import type { TextKey } from '../i18n/texts'

/** From the tap to the wallet and back. The wallet and the network are small ones here, and the checks are the real ones of guard.ts. */
const world = vi.hoisted(() => ({
  /** What happened, in order. */
  list: [] as string[],
  /** What the wallet gives back for what it is asked to sign. */
  sign: async (_xdr: string): Promise<string> => '',
  asked: [] as unknown[][],
  /** The account as the network has it, or nothing when it does not exist. */
  entry: undefined as { balance: bigint; numSubEntries: number } | undefined,
  funded: [] as string[],
  /** Whether the test network had something to give. */
  gives: true,
}))
vi.mock('./wallet', () => ({
  connect: async (id: string, passphrase: string) => { world.list.push(`open ${id}`); world.asked.push([id, passphrase]); return 'GWALLET' },
  signXdr: async (...args: unknown[]) => { world.list.push('wallet'); world.asked.push(args); return world.sign(args[1] as string) },
}))
vi.mock('./client', () => ({
  net: { passphrase: 'Test SDF Network ; September 2015' },
  server: { getAccountEntry: async (who: string) => { world.list.push(`account ${who}`); if (!world.entry) throw new Error(`Account not found: ${who}`); return world.entry } },
  fund: async (who: string, needed: () => void) => { world.funded.push(who); if (world.gives) needed() },
}))
const { LowXlm, NoUsdc, NotThisWallet, NoWallet, openWallet, WalletCancelled, WalletFailed, walletReady, WalletSilent, walletSigner, warmWallet, WrongNetwork } = await import('./asWallet')

const key = Keypair.random()
const wallet = { address: key.publicKey(), id: 'varial' }
const nestra = StrKey.encodeContract(new Uint8Array(32).fill(1))
const args = (purchase = 9, who = wallet.address) => [nativeToScVal(purchase, { type: 'u32' }), nativeToScVal(who, { type: 'address' })]
const call = { contract: nestra, method: 'confirm', args: args() }
/** What the page built for the wallet to sign. */
const built = (from = wallet.address, with_ = args(), passphrase: string = Networks.TESTNET) =>
  new TransactionBuilder(new Account(from, '7'), { fee: '100', networkPassphrase: passphrase }).addOperation(new Contract(nestra).call('confirm', ...with_)).setTimeout(300).build()
/** A wallet that signs what it is given with that key, for that network. */
const signing = (with_ = key, passphrase: string = Networks.TESTNET) => async (xdr: string) => {
  const transaction = TransactionBuilder.fromXDR(xdr, passphrase) as Transaction
  transaction.sign(with_)
  return transaction.toXDR()
}
const say = (what: TextKey, values?: object) => { world.list.push(values ? `say ${what} ${JSON.stringify(values)}` : `say ${what}`) }
const signer = (told: { doing?: TextKey; values?: Record<string, string> } = { doing: 'doingPicked' }) => walletSigner(wallet, { call }, { say, ...told })
const sign = (transaction = built(), with_ = signer()) => with_.sign(transaction).catch((error: Error) => `${error.name}: ${error.message}`)

beforeEach(() => Object.assign(world, { list: [], asked: [], sign: signing(), entry: undefined, funded: [], gives: true }))

test('the page checks first, then the wallet is asked, and what it gives back is checked before the step is said', async () => {
  const transaction = built()
  const signed = await signer({ doing: 'doingPicked', values: { name: 'Emily' } }).sign(transaction)
  expect(world.list).toEqual(['say doingCheck', 'say doingWallet', 'wallet', 'say doingPicked {"name":"Emily"}'])
  // The wallet gets the whole transaction, who has to sign it and for which network. It is waited for as long as the transaction lives.
  expect(world.asked).toEqual([[wallet, transaction.toXDR(), Networks.TESTNET, 300]])
  // What goes to the network is what the wallet gave back, with its signature.
  expect(transaction.signatures).toHaveLength(0)
  expect(signed.signatures).toHaveLength(1)
  expect(key.verify(transaction.hash(), signed.signatures[0]!.signature)).toBe(true)
})

test('the wallet is the account that sends, and a person gets 5 minutes to read', () => {
  const one = signer()
  expect([one.publicKey(), one.life]).toEqual([wallet.address, 300])
})

test('without a step to name, nothing is said after the wallet signed', async () => {
  await signer({}).sign(built())
  expect(world.list).toEqual(['say doingCheck', 'say doingWallet', 'wallet'])
})

test('when it is not what they tapped, the wallet is never asked', async () => {
  expect(await sign(built(wallet.address, args(10)))).toBe('NotWhatWasTapped: not the confirm that was tapped')
  expect(await sign(built(Keypair.random().publicKey()))).toBe('NotWhatWasTapped: the transaction is from another account')
  expect(world.list).toEqual(['say doingCheck', 'say doingCheck'])
  expect(world.asked).toEqual([])
})

test('a wallet that gives back another transaction, or signs with another account or for another network, stops there', async () => {
  world.sign = async () => signing()(built(wallet.address, args(10)).toXDR())
  expect(await sign()).toBe('NotWhatWasTapped: the wallet gave back another transaction')
  world.sign = signing(Keypair.random())
  expect(await sign()).toBe('NotThisWallet: not signed by that account for this network')
  // The same transaction signed for Mainnet has another hash, so its signature says nothing here.
  world.sign = async (xdr) => {
    const here = TransactionBuilder.fromXDR(xdr, Networks.TESTNET) as Transaction
    const there = TransactionBuilder.fromXDR(xdr, Networks.PUBLIC) as Transaction
    there.sign(key)
    here.addDecoratedSignature(there.signatures[0]!)
    return here.toXDR()
  }
  expect(await sign()).toBe('NotThisWallet: not signed by that account for this network')
  world.sign = async (xdr) => xdr
  expect(await sign()).toBe('NotThisWallet: not signed by that account for this network')
  // The step was never said: nothing is on its way.
  expect(world.list.filter((one) => one === 'say doingPicked')).toEqual([])
  expect(world.list.filter((one) => one === 'wallet')).toHaveLength(4)
})

test('a person who says no in their wallet is told so, and the step is not said', async () => {
  world.sign = async () => { throw new WalletCancelled('closed') }
  expect(await sign()).toBe('WalletCancelled: closed')
  expect(world.list).toEqual(['say doingCheck', 'say doingWallet', 'wallet'])
})

test('opening a wallet keeps its public address and which wallet it is, and nothing else', async () => {
  expect(await openWallet('xbull')).toEqual({ address: 'GWALLET', id: 'xbull' })
  expect(world.list).toEqual(['open xbull'])
  // It is told which network the page is on, so one on another network stops there.
  expect(world.asked).toEqual([['xbull', Networks.TESTNET]])
})

test('bringing the library ahead of the tap opens no wallet and asks it nothing', async () => {
  await warmWallet()
  expect([world.list, world.asked]).toEqual([[], []])
})

test('an account that does not exist yet gets its test XLM, and the wait names it only when there was something to ask for', async () => {
  await walletReady(wallet, say)
  expect([world.funded, world.list]).toEqual([[wallet.address], [`account ${wallet.address}`, 'say doingXlm']])
  Object.assign(world, { list: [], gives: false })
  await walletReady(wallet, say)
  expect(world.list).toEqual([`account ${wallet.address}`])
})

test('an account that exists needs its reserve, one more for its USDC and 2 XLM for the fees', async () => {
  // With nothing of its own: three halves of XLM and 2 more, 3.5 XLM.
  world.entry = { balance: 35_000_000n, numSubEntries: 0 }
  await walletReady(wallet, say)
  world.entry = { balance: 34_999_999n, numSubEntries: 0 }
  await expect(walletReady(wallet, say)).rejects.toBeInstanceOf(LowXlm)
  // Each thing it already holds asks for half an XLM more.
  world.entry = { balance: 45_000_000n, numSubEntries: 2 }
  await walletReady(wallet, say)
  world.entry = { balance: 44_999_999n, numSubEntries: 2 }
  await expect(walletReady(wallet, say)).rejects.toThrow('too little test XLM')
  // It is never sent to the test network for more, and nothing is said.
  expect(world.funded).toEqual([])
  expect(world.list.filter((one) => one.startsWith('say'))).toEqual([])
})

test('each thing that can go wrong with a wallet has its own name, which is how the screen tells them apart', () => {
  const names = [WalletCancelled, WalletSilent, WalletFailed, WrongNetwork, NoWallet, NotThisWallet, LowXlm, NoUsdc].map((One) => new One('x').name)
  expect(names).toEqual(['WalletCancelled', 'WalletSilent', 'WalletFailed', 'WrongNetwork', 'NoWallet', 'NotThisWallet', 'LowXlm', 'NoUsdc'])
})
