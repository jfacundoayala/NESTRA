import { NotThisWallet } from './wallets'
import type { Wallet } from './store'

/**
 * SEP-60 discovery is opt-in and lasts for this page only. Provider names and
 * domains are self-reported labels. Only a user click selects a provider.
 */
type Result<T> = Promise<T & { error?: { code: number; message: string } }>
interface Provider {
  getAddress(): Result<{ address: string }>
  getNetwork(): Result<{ networkPassphrase: string }>
  signTransaction(xdr: string, options: { address: string; networkPassphrase: string; submit: false }):
    Result<{ signedTxXdr: string; signerAddress: string }>
}
type Choice = { id: string; name: string; rdns: string }
const uuid4 = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i
const label = /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i

function read(event: Event) {
  try {
    const { info, provider } = (event as CustomEvent).detail
    const { uuid, name, rdns, icon } = info
    if (typeof uuid !== 'string' || !uuid4.test(uuid)) return
    if (typeof name !== 'string' || !name.trim() || name.length > 64 || /[\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(name)) return
    if (typeof rdns !== 'string' || rdns.length > 253 || !rdns.includes('.') || !rdns.split('.').every(s => label.test(s))) return
    // The picker uses plain text and never inserts third-party images or markup.
    if (typeof icon !== 'string' || !/^data:image\//i.test(icon)) return
    if (!['getAddress', 'getNetwork', 'signTransaction'].every(k => typeof provider[k] === 'function')) return
    const choice = { id: 'sep60:' + uuid.toLowerCase(), name: name.trim(), rdns }
    return { choice, provider: provider as Provider }
  } catch {
    return
  }
}

export function createDiscovery() {
  const providers = new Map<string, Provider>()
  // Session UUIDs expire on reload. Only an explicit selection binds an account.
  const selected = new Map<string, Provider>()
  const listeners = new Set<() => void>()
  let choices: readonly Choice[] = []
  let listening = false
  function announce(event: Event) {
    const entry = read(event)
    if (!entry || providers.has(entry.choice.id)) return
    providers.set(entry.choice.id, entry.provider)
    choices = [...choices, entry.choice]
    listeners.forEach(notify => notify())
  }
  return {
    request(target: EventTarget = window) {
      if (!listening) {
        target.addEventListener('sep0060:announceProvider', announce)
        listening = true
      }
      target.dispatchEvent(new Event('sep0060:requestProvider'))
    },
    subscribe(notify: () => void) {
      listeners.add(notify)
      return () => { listeners.delete(notify) }
    },
    snapshot: () => choices,
    bind({ address, id }: Wallet, expected?: string): Wallet {
      if (expected && address !== expected) throw new NotThisWallet()
      if (!id.startsWith('sep60:')) return { address, id }
      const provider = providers.get(id)
      if (!provider) throw new Error('Unknown provider')
      selected.set(address, provider)
      return { address, id: 'sep60' }
    },
    selected: (address: string) => selected.get(address),
    provider: (id: string) => providers.get(id),
  }
}

export const discovery = createDiscovery()
