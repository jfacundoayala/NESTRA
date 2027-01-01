import { useState } from 'react'
import { useLanguage } from '../i18n'
import { useVisit } from '../visit'
import { WALLETS } from '../wallets'
import { useLeave } from './OpenKnown'

/**
 * For who already has a wallet of Stellar. It comes after the two ways that ask for nothing,
 * and it names the wallets only when asked. Only with a network: a simulation has nothing to sign.
 * Naming them also brings their library, so that the wallet can open right at the next tap.
 */
export function EnterWallet() {
  const { t } = useLanguage()
  const { real, account, busy, enter, warmWallet } = useVisit()
  const leave = useLeave()
  const [open, setOpen] = useState(false)
  if (!real || account) return null
  return (
    <div className="known">
      <button className="small" aria-expanded={open} onClick={() => { if (!open) warmWallet(); setOpen(!open) }}>{t('enterWallet')}</button>
      <small>{t('walletHelp')}</small>
      {open && WALLETS.map(({ id, name }) => (
        <button key={id} className="outline wide" disabled={busy} onClick={() => { if (leave()) enter('wallet', id) }}>{name}</button>
      ))}
    </div>
  )
}
