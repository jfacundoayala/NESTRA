import { LESS_THAN_LOOSE, LESS_THAN_WHOLE, LOOSE, WHOLE } from '../data/gain'
import { useLanguage } from '../i18n'

export function DemoSavings() {
  const { t, amount } = useLanguage()
  return (
    <div className="demo-savings">
      {([['vsPiece', LOOSE, LESS_THAN_LOOSE], ['vsSheet', WHOLE, LESS_THAN_WHOLE]] as const).map(([label, price, saving]) => (
        <div className="demo-basis" key={label}>
          <b>{t(label)}</b>
          <span>{amount(price)}</span>
          <strong>{t('demoLess', { n: saving.percent })}</strong>
          <span>{t('demoSaved', { saved: amount(saving.amount) })}</span>
        </div>
      ))}
      <div className="demo-scope">{t('demoScope')}</div>
    </div>
  )
}
