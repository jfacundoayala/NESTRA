import type { Doing } from './doing'
import type { Wallet } from '../store'
import type { Problem } from '../useRun'

/** One run of the exact-price order, from the deposit to the last check. */
export type Run = {
  /** 'pay': the order is open and waits for the deposit of the person's own wallet. */
  stage: 'ready' | 'pay' | 'running' | 'collect' | 'checking' | 'complete' | 'error'
  id?: number, seconds?: number, deposit?: string, settlement?: string, pickup?: string
  // Stellar's clock said the price was out of date, whatever this device's clock says.
  expired?: boolean
  /** The person's own wallet holds Mary's spot, and how many times it signs in this run. */
  wallet?: Wallet, asks?: 2 | 3
  /** Until when, by this device's clock in milliseconds, the wallet's deposit can still arrive. */
  payBy?: number
  /** What the page or the wallet is doing right now, and what went wrong in the last step. */
  doing?: Doing, problem?: Problem
  /** The group closed before the wallet's deposit, so nothing left its account. */
  late?: boolean
  /** The wallet's deposit left and Stellar did not say whether it got in. */
  unsure?: string
  /** After a run with a wallet stopped: the step that the same tab can take up again. */
  resume?: 'pay' | 'collect'
}

/** The accounts of a run live only in this tab, so closing it between the deposit and the last check leaves the run unfinished. */
export const inProgress = ({ stage }: Run) => stage === 'pay' || stage === 'running' || stage === 'collect' || stage === 'checking'

/** The wallet signed nothing and nothing was sent, so the same step can be asked again. */
export const unsigned = (problem: Problem) =>
  ['walletCancelled', 'walletSilent', 'walletFailed', 'walletNetwork', 'walletMissing', 'walletOther'].includes(problem)

type Tab = Pick<EventTarget, 'addEventListener' | 'removeEventListener'>

/** Keeps one run and tells whoever listens. While it is in progress the browser asks before the tab is closed or reloaded. */
export function runStore(tab: Tab) {
  let current: Run = { stage: 'ready' }
  let asking = false
  const listeners = new Set<() => void>()
  const ask = (event: Event) => {
    event.preventDefault()
    // Older browsers only ask when this is set.
    event.returnValue = true
  }
  function set(next: Run) {
    current = next
    if (inProgress(current) !== asking) {
      asking = !asking
      if (asking) tab.addEventListener('beforeunload', ask)
      else tab.removeEventListener('beforeunload', ask)
    }
    listeners.forEach(fn => fn())
  }
  return {
    get: () => current,
    subscribe(handler: () => void) {
      listeners.add(handler)
      return () => { listeners.delete(handler) }
    },
    update: (data: Partial<Run>) => set({ ...current, ...data }),
    /** After a run that failed, back to the start with nothing of it left but the wallet that was opened. Any other run is left alone. */
    restart() {
      if (current.stage === 'error') set({ stage: 'ready', ...(current.wallet && { wallet: current.wallet, asks: current.asks }) })
    },
  }
}
