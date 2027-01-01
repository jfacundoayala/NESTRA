import { discovery } from '../discovery'
import { useState, useSyncExternalStore } from 'react'
import { useLanguage } from '../i18n'
import { useVisit } from '../visit'
import { WALLETS } from '../wallets'
import { useLeave } from './OpenKnown'

/**
 * For who already has a wallet of Stellar. It comes after the two ways that ask for nothing,
 * and it names the wallets only when asked. Only with a network: a simulation has nothing to sign.
 * Naming them also brings their library, so that the wallet can open right at the next tap.
 * `choose`: another screen opens the chosen wallet itself, also for who has a NESTRA account. `waiting`: that screen is busy.
 */
export function EnterWallet({ resume = false, choose, waiting = false }: { resume?: boolean; choose?: (id: string) => void; waiting?: boolean }) {
  const { t } = useLanguage()
  const { real, account, busy, enter, reconnect, warmWallet } = useVisit()
  const leave = useLeave()
  const [open, setOpen] = useState(false)
  const choices = useSyncExternalStore(discovery.subscribe, discovery.snapshot)
  if (!real || (account && !choose)) return null
  const pick = (id: string) => { if (choose) choose(id); else if (resume) reconnect(id); else if (leave()) enter('wallet', id) }
  return (
    <div className="known">
      <button className="small" aria-expanded={open} onClick={() => {
        if (!open) {
          warmWallet()
          discovery.request()
        }
        setOpen(!open)
      }}>{t(resume ? 'resumeWallet' : 'enterWallet')}</button>
      <small>{t('walletHelp')}</small>
      {open && choices.length > 0 && <>
        <small>{t('announcedWallets')}</small>
        {choices.map(({ id, name, rdns }) => (
          <button key={id} className="outline wide announced"
            disabled={busy || waiting} onClick={() => pick(id)}>
            <bdi>{name}</bdi> · <bdi>{rdns}</bdi>
          </button>
        ))}
        {!resume && <small>{t('walletKitOptions')}</small>}
      </>}
      {open && !resume && WALLETS.map(({ id, name }) => (
        <button key={id} className="outline wide" disabled={busy || waiting} onClick={() => pick(id)}>{name}</button>
      ))}
    </div>
  )
}
