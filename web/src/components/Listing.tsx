import { Children, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type Ref } from 'react'
import type { Go } from '../App'
import { photoOf, priceOf } from '../data/browse'
import { FIT_TEXT, type Fit } from '../data/fit'
import { ENOUGH } from '../data/groups'
import { FINISHES } from '../data/looks'
import { HAND_OVER, pageOf, unitOf, type Offer, type Unit } from '../data/offers'
import { mineOf, openSpots, SHOPS } from '../data/shops'
import { thickOf } from '../data/view'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { PIECES } from '../purchase/demo'
import { useStore } from '../store'
import { Heart, NoLaser, sizeText, useMaterialName } from './Basics'
import { unitsOf } from './OfferCard'
import { usePiece } from './Rows'
import { useCutPlace } from './Trip'

/** The name of a piece without its thickness, which goes next to its size. A finish has a name of its own. */
export function useLookName() {
  const { pick } = useLanguage()
  const name = useMaterialName()
  return ({ look, material }: Pick<Offer, 'look' | 'material'>) => {
    const finish = FINISHES.find(({ id }) => id === look)
    return finish ? pick(finish.name) : name(material).split(' · ')[0]!
  }
}
export const thickText = ({ about, material }: Offer) => `${about?.mm ?? thickOf(material)}\u00a0mm`

/** The proportions of the pictures, one after another, so the page does not look like a table. */
const SHAPES = [1.18, 0.91, 1.48, 1.06, 1.21, 0.98, 1.4, 0.92]

/** Cards of different heights with no holes between them. They stay in their order for a keyboard and a screen reader. */
export function Mosaic({ children, at }: { children: ReactNode; at?: Ref<HTMLDivElement> }) {
  const box = useRef<HTMLDivElement>(null)
  const many = Children.count(children)
  useLayoutEffect(() => {
    const cards = [...box.current!.children] as HTMLElement[]
    // Each card takes as many rows of one pixel as it measures. The room under it is in its own padding.
    const measure = () => {
      const tall = cards.map((card) => Math.ceil(card.getBoundingClientRect().height))
      cards.forEach((card, i) => { const rows = `span ${tall[i]}`; if (card.style.gridRowEnd !== rows) card.style.gridRowEnd = rows })
    }
    measure()
    const watch = new ResizeObserver(measure)
    cards.forEach((card) => watch.observe(card))
    return () => watch.disconnect()
  }, [many, children])
  return <div className="gallery mosaic" ref={(one) => { box.current = one; if (typeof at === 'function') at(one); else if (at) at.current = one }} tabIndex={-1}>{children}</div>
}

const SHARED_TAG = { sheet: 'exploreSharedSheet', slab: 'exploreSharedSlab', length: 'exploreSharedLength', hide: 'exploreSharedHide' } as const satisfies Record<Unit, TextKey>

/** How full an open order is, one mark for each person. The words next to it say the same. */
const Seats = ({ all, taken }: { all: number; taken: number }) => <span className="seats" aria-hidden="true">{Array.from({ length: all }, (_, i) => <i key={i} className={i < taken ? 'in' : ''} />)}</span>

/**
 * One material in Explore: its picture, its name, its price and its size. What people share has a label on the picture and says who is missing,
 * so nobody takes it for a leftover piece. `cutting` says where a sheet is cut.
 */
export function Listing({ offer, go, fit, n = 0, cutting }: { offer: Offer; go: Go; fit?: Fit; /** Its place in the list, for the proportions of its picture. */ n?: number; cutting?: boolean }) {
  const { t, pick, amount } = useLanguage()
  const { taken, step, held } = useStore()
  const name = useLookName()(offer)
  const piece = usePiece()
  const cutPlace = useCutPlace()
  const { row, group, kind, material } = offer
  const shop = SHOPS.find(({ id }) => id === row?.shop)
  const open = row && openSpots(row, taken[row.id]).length
  const last = kind === 'spot'
  const full = open === 0 || (last && step !== 'none')
  const size = sizeText(offer.size)
  const own = offer.ownPlace !== undefined
  const tag = t(kind === 'offcut' ? (own ? 'exploreOwnTag' : 'exploreOffcutTag') : last ? (full ? 'lastSpotTaken' : 'lastSpot') : full ? 'rowFull' : group ? 'exploreVolumeTag' : row!.box ? 'exploreSharedBox' : SHARED_TAG[unitOf(material)])
  return (
    <div className="card listing" data-testid={row ? 'row' : group ? 'group' : undefined}>
      <button onClick={() => go(pageOf(offer))}>
        <span className="picture" style={{ '--shape': SHAPES[n % SHAPES.length] } as CSSProperties}>
          <img src={photoOf(offer)} alt="" loading="lazy" />
          <span className="tag">{tag}</span>
        </span>
        <span className="listing-words">
          <span className="line"><b className="name">{name}</b> <b className="price">{held.includes(offer.id) ? t('held') : amount(priceOf(offer, taken))}</b></span>{' '}
          <span className="sizes">{row ? piece(row, mineOf(row, taken[row.id])) : size} · {thickText(offer)}</span>
          {!group && offer.tag !== 'contribution' && <small>{t(kind === 'offcut' ? 'exploreOffcutPrice' : 'explorePiecePrice')}</small>}
          {fit && <b className={`fit ${fit}`} data-testid="fits">{t(FIT_TEXT[fit])}</b>}
          {row && <small><Seats all={row.spots.length} taken={row.spots.length - open!} />{t(open ? (open === 1 ? 'missingOne' : 'missingMany') : 'rowFull', { n: open ?? 0 })} · {shop!.name}</small>}
          {last && <small><Seats all={PIECES.length} taken={PIECES.length - (full ? 0 : 1)} />{t(full ? 'exploreLastYours' : 'exploreLastOne')}</small>}
          {group && <small><progress aria-hidden="true" max={ENOUGH} value={group.joined} />{t('explorePer', { one: t(unitsOf(group)[1]), count: t('groupCount', { n: group.joined, all: ENOUGH, units: t(unitsOf(group)[0]) }) })} · {pick(group.title)}</small>}
          {offer.tag === 'contribution' && <small>{t('explorePassed', { price: amount(HAND_OVER.pays) })}</small>}
          {offer.ownPlace && <small>{offer.ownPlace}</small>}
          {cutting && shop && <small>{cutPlace(shop)}</small>}
          <NoLaser material={material} short />
        </span>
      </button>
      <Heart id={offer.id} of={`${name}, ${size}`} />
    </div>
  )
}
