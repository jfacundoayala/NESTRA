import { CASE, FIELD_NOTES } from '../data/gain'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'

/** What three of them answered (docs/field-notes.md), without saying who. */
const ASKED: [TextKey, TextKey, TextKey][] = [['pathMdf', 'pathMdfBought', 'pathMdfLeft'], ['pathCardboard', 'pathCardboardBought', 'pathCardboardLeft'], ['pathPlastic', 'pathPlasticBought', 'pathPlasticLeft']]
const COSTS: [TextKey, TextKey][] = [['caseWood', 'caseWoodText'], ['caseTrips', 'caseTripsText'], ['caseLeft', 'caseLeftText']]

/** The purchase NESTRA started from and what four people told her. The field notes say what each part does not show (docs/field-notes.md). */
export function RealCase() {
  const { t, pesos } = useLanguage()
  const values = { wood: pesos(CASE.wood), transport: pesos(CASE.transport), extra: CASE.extra }
  return (
    <div className="panel case" data-testid="case">
      <h2>{t('caseTitle')}</h2>
      <div className="lived">
        <figure>
          <img src="/vertice.webp" alt={t('casePhoto')} width={624} height={824} loading="lazy" />
          <figcaption>{t('casePhoto')}.</figcaption>
        </figure>
        <div>
          <p>{t('caseText')}</p>
          <ol>{COSTS.map(([title, text]) => <li key={title}><b>{t(title)}</b> {t(text, values)}</li>)}</ol>
          <p className="big">{t('caseWith')}</p>
          <small>{t('caseMemory')}</small>
        </div>
      </div>
      <div className="asked">
        <p>{t('caseMates')}</p>
        {/* On a phone the rows are not laid out as a table, so each part says what it is. */}
        <table role="table">
          <caption>{t('pathAsked')}</caption>
          <thead role="rowgroup"><tr role="row">{(['pathAskedMaterial', 'pathAskedBought', 'pathAskedLeft'] as const).map((name) => <th key={name} role="columnheader" scope="col">{t(name)}</th>)}</tr></thead>
          <tbody role="rowgroup">{ASKED.map(([what, bought, left]) => <tr key={what} role="row"><th role="rowheader" scope="row">{t(what)}</th><td role="cell">{t(bought)}</td><td role="cell">{t(left)}</td></tr>)}</tbody>
        </table>
        <small>{t('pathAskedNote')}</small>
      </div>
      <a className="link" href={FIELD_NOTES} target="_blank" rel="noreferrer">{t('caseLink')} ↗</a>
    </div>
  )
}
