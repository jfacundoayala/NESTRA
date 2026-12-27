import type { ComponentProps, ReactNode } from 'react'
import { useLanguage } from '../i18n'
import { snapshot } from '../purchase/demo'
import { withFee } from '../purchase/money'
import { SheetPlan } from './SheetPlan'

/** The shared sheet of the demo as a thing on the table: each piece in real MDF, and the one of the person in the colour of the brand. */
export function Board({ flat, ...plan }: { /** Seen straight from above, for a drawing whose pieces are dragged. */ flat?: boolean } & Pick<ComponentProps<typeof SheetPlan>, 'placed' | 'label' | 'className' | 'onMove'>) {
  const { t } = useLanguage()
  return (
    <figure className={`board ${flat ? 'flat' : ''}`}>
      <figcaption>{t('pathBoard')}</figcaption>
      <SheetPlan {...plan} material="mdf" textured />
    </figure>
  )
}

/** The sheets of the group and what each one costs now. The last mark is the shared sheet, which counts only when it is full. */
export function Count({ full }: { full: boolean }) {
  const { t, amount } = useLanguage()
  const { units, price } = snapshot(full)
  return (
    <div className="counter">
      <span><b data-testid="units">{units}</b> {t('sheetsInGroup')}</span>
      <span>{amount(withFee(price))} {t('each')}</span>
      <span className="marks" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= units ? 'on' : ''} />)}</span>
    </div>
  )
}

/** What not everybody needs to read, one tap away. */
export const Fold = ({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) => <details className="fold" open={open}><summary>{title}</summary><div>{children}</div></details>

/** The frame of the screens of the demo: the way back, the title and what the screen has. */
export function Path({ title, name = '', back, children }: { title: string; name?: string; back: () => void; children: ReactNode }) {
  const { t } = useLanguage()
  return (
    <article className={`path ${name}`}>
      <button className="way-back" onClick={back}>← {t('back')}</button>
      <h1>{title}</h1>
      {children}
    </article>
  )
}
