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
 */
export function EnterWallet({ resume = false }: { resume?: boolean }) {
  const { t } = useLanguage()
  const { real, account, busy, enter, reconnect, warmWallet } = useVisit()
  const leave = useLeave()
  const [open, setOpen] = useState(false)
  const choices = useSyncExternalStore(discovery.subscribe, discovery.snapshot)
  if (!real || account) return null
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
            disabled={busy} onClick={() => { if (resume) reconnect(id); else if (leave()) enter('wallet', id) }}>
            <bdi>{name}</bdi> · <bdi>{rdns}</bdi>
          </button>
        ))}
        {!resume && <small>{t('walletKitOptions')}</small>}
      </>}
      {open && !resume && WALLETS.map(({ id, name }) => (
        <button key={id} className="outline wide" disabled={busy} onClick={() => { if (leave()) enter('wallet', id) }}>{name}</button>
      ))}
    </div>
  )
}
