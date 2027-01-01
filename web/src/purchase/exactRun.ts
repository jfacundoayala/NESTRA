/** One run of the exact-price order, from the deposit to the last check. */
export type Run = {
  stage: 'ready' | 'running' | 'collect' | 'checking' | 'complete' | 'error'
  id?: number, seconds?: number, deposit?: string, settlement?: string, pickup?: string
  // Stellar's clock said the price was out of date, whatever this device's clock says.
  expired?: boolean
}

/** The accounts of a run live only in this tab, so closing it between the deposit and the last check leaves the run unfinished. */
export const inProgress = ({ stage }: Run) => stage === 'running' || stage === 'collect' || stage === 'checking'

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
    /** After a run that failed, back to the start with nothing of it left. Any other run is left alone. */
    restart() {
      if (current.stage === 'error') set({ stage: 'ready' })
    },
  }
}
