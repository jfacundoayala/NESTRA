import type { ReactNode, Ref } from 'react'
import { isFinish, offcutPhoto, samplePhoto } from '../data/looks'
import { sampleOf } from '../data/offers'
import { useLanguage } from '../i18n'
import { useMaterialName } from './Basics'

/** The name of a material without its thickness, which goes with the sizes. */
export function useShortName() {
  const name = useMaterialName()
  return (id: string) => name(id).split(' · ')[0]!
}

/** The picture of the material, or of its finish when it has one of its own. */
export const lookOf = (material: string, finish?: string) => (isFinish(finish) ? offcutPhoto(finish) ?? samplePhoto(finish) : undefined) ?? sampleOf(material)

/** Its name is always next to it, so the picture says nothing to who cannot see it. */
export const Photo = ({ src, badge, children }: { src: string; badge?: string; children?: ReactNode }) => (
  <span className="photo"><img src={src} alt="" loading="lazy" />{badge && <span className="badge">{badge}</span>}{children}</span>
)

/** The title of a part, what was just done in it, and its own controls. */
export function Head({ title, said, at, children }: { title: string; said?: string; at?: Ref<HTMLHeadingElement>; children?: ReactNode }) {
  return (
    <div className="mine-head">
      <h2 ref={at} tabIndex={-1}>{title}</h2>
      <span className="said" role="status">{said && `✓ ${said}`}</span>
      {children}
    </div>
  )
}

/** One of a few, in sight, with the chosen one marked. */
export const Switch = <T extends string>({ label, options, value, onChange }: { label: string; options: readonly (readonly [T, string])[]; value: T; onChange: (value: T) => void }) => (
  <div className="choice" role="group" aria-label={label}>{options.map(([id, text]) => <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>{text}</button>)}</div>
)

/** What goes in a part that has nothing yet, and how to start. The photo is one of ours and says it is an example. */
export function Nothing({ src, title, text, children }: { src: string; title: string; text: string; children: ReactNode }) {
  const { t } = useLanguage()
  return (
    <div className="mine-empty">
      <Photo src={src} badge={t('minePicture')} />
      <div><h2>{title}</h2><p>{text}</p><div className="actions">{children}</div></div>
    </div>
  )
}
