import type { Go } from '../App'
import { back } from '../address'
import { useLanguage } from '../i18n'
import { FixedPrice } from '../components/FixedPrice'

export function SharedQuote({ go }: { go: Go }) {
  const { english, t } = useLanguage()
  return <article className="path">
    <button className="way-back" onClick={() => back(() => go('last-spot'))}>← {t('back')}</button>
    <FixedPrice english={english} />
  </article>
}
