import { FIELD_NOTES } from '../data/gain'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'

/** The three written answers we kept (docs/field-notes.md), without saying who. */
const ASKED: [TextKey, TextKey, TextKey][] = [['pathMdf', 'pathMdfBought', 'pathMdfLeft'], ['pathCardboard', 'pathCardboardBought', 'pathCardboardLeft'], ['pathPlastic', 'pathPlasticBought', 'pathPlasticLeft']]

const COSTS: [TextKey, TextKey][] = [['caseWood', 'caseWoodText'], ['caseTrips', 'caseTripsText'], ['caseLeft', 'caseLeftText']]

/** The purchase NESTRA started from and the three written answers kept from the six classmates Lucía asked. The field notes say what each part does not show (docs/field-notes.md). */
export function RealCase() {
  const { t } = useLanguage()
  return (
    <div className="panel case" data-testid="case">
      <h2>{t('caseTitle')}</h2>
      <div className="lived">
        <figure>
          <img src="/workstation-studio.webp" alt={t('casePhoto')} width={1122} height={1402} loading="lazy" />
          <figcaption>{t('casePhoto')}.</figcaption>
        </figure>
        <div>
          <h3>{t('caseOrigin')}</h3>
          <p>{t('caseText')}</p>
          <p>{t('caseChallenge')}</p>
          <ol>{COSTS.map(([title, text]) => <li key={title}><b>{t(title)}</b> {t(text)}</li>)}</ol>
          <h3>{t('caseQuestion')}</h3>
          <p><strong>{t('caseBorn')}</strong> {t('caseWith')}</p>
          <p className="big">{t('caseTagline')}</p>
          <small>{t('caseMemory')}</small>
        </div>
      </div>
      <div className="asked">
        <h3>{t('pathAskedTitle')}</h3>
        <p>{t('caseMates')}</p>
        {/* On a phone the rows are not laid out as a table, so each part says what it is. */}
        <table role="table">
          <caption>{t('pathAsked')}</caption>
          <thead role="rowgroup"><tr role="row">{(['pathAskedMaterial', 'pathAskedBought', 'pathAskedLeft'] as const).map((name) => <th key={name} role="columnheader" scope="col">{t(name)}</th>)}</tr></thead>
          <tbody role="rowgroup">{ASKED.map(([what, bought, left]) => <tr key={what} role="row"><th role="rowheader" scope="row">{t(what)}</th><td role="cell">{t(bought)}</td><td role="cell">{t(left)}</td></tr>)}</tbody>
        </table>
        <small>{t('pathAskedNote')}</small>
      </div>
      <p><b>{t('pathFor')}</b> {t('pathForText')}</p>
      <a className="link" href={FIELD_NOTES} target="_blank" rel="noreferrer">{t('caseLink')} ↗</a>
    </div>
  )
}
