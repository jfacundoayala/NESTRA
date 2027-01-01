import { StrKey } from '@stellar/stellar-sdk'
import { expect, test, vi } from 'vitest'
import { createDiscovery, discovery } from '../discovery'
import { connect, signXdr } from './wallet'
import { NotThisWallet, WalletCancelled, WalletFailed, WrongNetwork } from './walletErrors'

vi.mock('@creit.tech/stellar-wallets-kit/modules/albedo', () => ({ AlbedoModule: class {} }))
vi.mock('@creit.tech/stellar-wallets-kit/modules/varial', () => ({ VarialModule: class {} }))
vi.mock('@creit.tech/stellar-wallets-kit/modules/xbull', () => ({ xBullModule: class {} }))

const address = StrKey.encodeEd25519PublicKey(Buffer.alloc(32))
const info = { name: 'Example', rdns: 'org.example', uuid: '00000000-0000-4000-8000-000000000001', icon: 'data:image/png;base64,AA==' }
const provider = () => ({
  getAddress: vi.fn(async () => ({ address })),
  getNetwork: vi.fn(async () => ({ networkPassphrase: 'test' })),
  signTransaction: vi.fn(async () => ({ signerAddress: address, signedTxXdr: 'signed' })),
})
function announce(target: EventTarget, wallet: object, fields = {}) {
  target.dispatchEvent(new CustomEvent('sep0060:announceProvider', { detail: { info: { ...info, ...fields }, provider: wallet } }))
}

test('listens before requesting and accepts late wallets without opening them', () => {
  const target = new EventTarget()
  const registry = createDiscovery()
  const first = provider()
  const notify = vi.fn()
  const unsubscribe = registry.subscribe(notify)
  target.addEventListener('sep0060:requestProvider', () => announce(target, first))
  expect(registry.snapshot()).toEqual([])
  registry.request(target)
  registry.request(target)
  announce(target, provider())
  expect(registry.provider('sep60:' + info.uuid)).toBe(first)
  expect(notify).toHaveBeenCalledTimes(1)
  unsubscribe()
  announce(target, provider(), { uuid: info.uuid.slice(0, -1) + '2' })
  expect(registry.snapshot()).toHaveLength(2)
  expect(notify).toHaveBeenCalledTimes(1)
  for (const method of Object.values(first)) expect(method).not.toHaveBeenCalled()
})

test('ignores incomplete announcements and invalid labels', () => {
  const target = new EventTarget()
  const registry = createDiscovery()
  registry.request(target)
  target.dispatchEvent(new Event('sep0060:announceProvider'))
  announce(target, {})
  for (const fields of [{ uuid: 'bad' }, { rdns: 'invalid domain' }, { name: 'a\nb' }, { icon: 'https://example.org/icon' }]) {
    announce(target, provider(), fields)
  }
  expect(registry.snapshot()).toEqual([])
})

const target = new EventTarget()
const selected = provider()
const id = 'sep60:' + info.uuid
const wallet = { id: 'sep60', address }
discovery.request(target)
announce(target, selected)

test('requests only the selected address and a signature without submission', async () => {
  expect(discovery.bind({ id, address: await connect(id, 'test') })).toEqual(wallet)
  expect(await signXdr(wallet, 'xdr', 'test', 5)).toBe('signed')
  expect(selected.signTransaction).toHaveBeenCalledWith('xdr', { address, networkPassphrase: 'test', submit: false })
})

test('checks the network before signing and the signer before returning', async () => {
  discovery.bind({ id, address: await connect(id, 'test') })
  selected.signTransaction.mockClear()
  await expect(signXdr(wallet, 'xdr', 'other', 5)).rejects.toBeInstanceOf(WrongNetwork)
  expect(selected.signTransaction).not.toHaveBeenCalled()
  selected.signTransaction.mockResolvedValueOnce({ signerAddress: 'another', signedTxXdr: 'signed' })
  await expect(signXdr(wallet, 'xdr', 'test', 5)).rejects.toBeInstanceOf(NotThisWallet)
})

test('rejects malformed accounts and handles errors returned inside wallet responses', async () => {
  selected.getAddress.mockResolvedValueOnce({ address: 'bad' })
  await expect(connect(id, 'test')).rejects.toBeInstanceOf(WalletFailed)
  for (const code of [-4, -1]) {
    const response = { address, error: { code, message: 'error' } }
    selected.getAddress.mockResolvedValueOnce(response)
    await expect(connect(id, 'test')).rejects.toBeInstanceOf(code === -4 ? WalletCancelled : WalletFailed)
  }
})

test('requires the same public account to resume a purchase after reload', async () => {
  const previous = { id: 'sep60', address: StrKey.encodeEd25519PublicKey(Buffer.alloc(32, 1)) }
  await expect(signXdr(previous, 'xdr', 'test', 5)).rejects.toThrow('select your wallet again')
  const other = await connect(id, 'test')
  expect(() => discovery.bind({ id, address: other }, previous.address)).toThrow(NotThisWallet)
  expect(discovery.selected(previous.address)).toBeUndefined()
  selected.getAddress.mockResolvedValueOnce({ address: previous.address })
  expect(discovery.bind({ id, address: await connect(id, 'test') }, previous.address)).toEqual(previous)
  expect(discovery.selected(previous.address)).toBe(selected)
})
