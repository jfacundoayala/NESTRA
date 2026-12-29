import { useState, type FormEvent } from 'react'
import type { Go } from '../App'
import { readTable, writeTable } from '../data/table'
import { thingPhoto } from '../data/looks'
import { materialOf, planOf, thickOf, usedIn } from '../data/mine'
import { allOffers, HAND_OVER, MATERIALS, pageOf, type Offer } from '../data/offers'
import { useKeepFocus } from '../focus'
import { useLanguage } from '../i18n'
import { EMILY_DEAL } from '../purchase/demo'
import { useStore, type Making, type Post } from '../store'
import { Heart, NumberField, sizeText, useMaterialName } from './Basics'
import { Head, lookOf, Nothing, Photo, useShortName } from './Mine'
import { Window } from './Window'

/** The offcuts somebody likes are also materials they may use. A shared sheet or a group order is a purchase, so it is only in their favourites. */
export const likedOffcuts = (offers: Offer[], favourites: string[]) => offers.filter(({ id, kind }) => kind === 'offcut' && favourites.includes(id))

/** How many lines the materials have. */
export function useMaterialCount() {
  const { makings, list, favourites, posts, materials = [] } = useStore()
  return materials.length + usedIn(makings, materials).length + list.length + likedOffcuts(allOffers(posts), favourites).length
}

/** What they have at hand, what their projects use, what they saved from other sections and the offcuts they like. */
export function Materials({ adding, onAdd, go }: { adding: boolean; onAdd: (open: boolean) => void; go: Go }) {
  const { t } = useLanguage()
  const { makings, list, favourites, posts, materials = [], update } = useStore()
  const short = useShortName()
  const [said, setSaid] = useState('')
  const total = useMaterialCount()
  const head = useKeepFocus<HTMLHeadingElement>(total)
  const names = (of: Making[]) => t('mineInProject', { names: of.map(({ name }) => name).join(', ') })
  const size = ({ w, h, mm }: { w?: number; h?: number; mm: number }) => (w && h ? `${w} × ${h} × ${mm} mm` : `${mm} mm`)
  /** Inspire starts with this material and its size. */
  /** Inspire opens with that very piece on the table when its three measures are known. */
  const ideas = (material: string, w?: number, h?: number, mm?: number) => {
    const address = w && h && mm ? writeTable([{ material, w, h, mm }]) : ''
    go(readTable(address) ? `inspire/${address}` : 'inspire')
  }
  const ways = (
    <div className="mine-strip to">
      <button className="outline" onClick={() => go('explore')}>{t('mineFind')}</button>
      <button className="outline" onClick={() => go('cut')}>{t('mineToCut')}</button>
      <p className="by-agent">{t('mineAgentWhat')} <button className="link" onClick={() => go('agent')}>{t('agentTitle')}</button></p>
    </div>
  )
  return (
    <>
      {total > 0 ? (
        <>
          <Head title={t('mineYourMaterials')} said={said} at={head} />
          <ul className="records" data-testid="materials">
            {materials.map(({ id, material, w, h, mm }) => (
              <li key={id}>
                <Photo src={lookOf(material)} />
                <h3>{short(material)}</h3>
                <span className="of"><span className="mono">{size({ w, h, mm })}</span><small>{t('mineByYou')}</small></span>
                <button className="outline" onClick={() => ideas(material, w, h, mm)}>{t('inspireName')}</button>
                <button className="outline" aria-label={`${t('remove')}: ${short(material)}, ${size({ w, h, mm })}`} onClick={() => { update(({ materials: now = [] }) => ({ materials: now.filter((one) => one.id !== id) })); setSaid(t('mineRemoved')) }}>{t('remove')}</button>
              </li>
            ))}
            {usedIn(makings, materials).map(({ key, material, w, h, mm, makings: of }) => (
              <li key={key}>
                <Photo src={lookOf(material)} />
                <h3>{short(material)}</h3>
                <span className="of"><span className="mono">{size({ w, h, mm })}</span><small>{names(of)}</small></span>
                <button className="outline" onClick={() => ideas(material, w, h, mm)}>{t('inspireName')}</button>
              </li>
            ))}
            {likedOffcuts(allOffers(posts), favourites).map((offer) => (
              <li key={offer.id}>
                <Photo src={photoOf(offer, posts)} />
                <h3>{short(offer.material)}</h3>
                <span className="of"><span className="mono">{size({ ...offer.size, mm: thickOf(offer.material) })}</span><small>{t('mineInFavourites')}</small></span>
                <button className="outline" onClick={() => go(`inspire/${offer.id}`)}>{t('inspireName')}</button>
                <button className="outline" aria-label={`${t('mineSee')}: ${short(offer.material)}, ${sizeText(offer.size)}`} onClick={() => go(pageOf(offer))}>{t('mineSee')}</button>
              </li>
            ))}
            {list.map((entry, i) => {
              const [material, plan] = [materialOf(entry), planOf(entry)]
              return (
                <li key={`${i} ${entry}`}>
                  <Photo src={lookOf(material ?? 'mdf')} />
                  <h3>{material ? short(material) : entry.split(' · ')[0]}</h3>
                  <span className="of">{entry}</span>
                  {plan ? <button className="outline" onClick={() => go(`cut/${plan}`)}>{t('mineSeeCut')}</button> : <span />}
                  <button className="outline" aria-label={`${t('remove')}: ${entry}`} onClick={() => { update(({ list: now }) => ({ list: now.filter((one, at) => at !== i || one !== entry) })); setSaid(t('mineRemoved')) }}>{t('remove')}</button>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <Nothing src={lookOf('eucalyptus')} title={t('mineNoMaterials')} text={t('mineNoMaterialsText')}>
          <button className="cta" onClick={() => onAdd(true)}>+ {t('mineAdd')}</button>
        </Nothing>
      )}
      {ways}
      {adding && <AddMaterial onClose={(done) => { onAdd(false); setSaid(done ? t('mineSaidSaved') : '') }} />}
    </>
  )
}

function AddMaterial({ onClose }: { onClose: (done?: boolean) => void }) {
  const { t } = useLanguage()
  const { update } = useStore()
  const name = useMaterialName()
  const [material, setMaterial] = useState('eucalyptus')
  const [size, setSize] = useState({ w: 400, h: 250, mm: thickOf('eucalyptus') })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // The field says what is wrong in the language of the page.
    if (!event.currentTarget.checkValidity()) return event.currentTarget.querySelector<HTMLElement>('input:invalid')?.focus()
    update(({ materials = [] }) => ({ materials: [{ id: `k-${Date.now()}`, material, ...size }, ...materials] }))
    onClose(true)
  }
  return (
    <Window narrow title={t('mineAdd')} onClose={() => onClose()}>
      <form className="fields" noValidate onSubmit={submit}>
        <label>{t('material')}
          <select value={material} onChange={(e) => { setMaterial(e.target.value); setSize({ ...size, mm: thickOf(e.target.value) }) }}>{MATERIALS.map(({ id }) => <option key={id} value={id}>{name(id)}</option>)}</select>
        </label>
        <div className="three">
          <NumberField label={`${t('width')} (mm)`} value={size.w} onChange={(w) => setSize({ ...size, w })} />
          <NumberField label={`${t('height')} (mm)`} value={size.h} onChange={(h) => setSize({ ...size, h })} />
          <NumberField cents min={0.1} max={200} label={`${t('mineThick')} (mm)`} value={size.mm} onChange={(mm) => setSize({ ...size, mm })} />
        </div>
        <button className="cta">{t('save')}</button>
      </form>
    </Window>
  )
}

/** The person's own photo goes first. */
const photoOf = ({ id, material }: Offer, posts: Post[]) => {
  const post = posts.find((one) => one.id === id)
  return post?.photos?.[0] ?? lookOf(material, post?.finish)
}

/** What the card of an offer says it costs, when it has one price. */
function usePrice() {
  const { t, amount } = useLanguage()
  return ({ kind, split }: Offer) => (kind === 'spot' ? amount(EMILY_DEAL.cost) : !split ? '' : split === HAND_OVER ? t('libraryPrice', { price: amount(split.pays) }) : amount(split.pays))
}

/** The same favourites as in Explore. */
export function Favourites({ go }: { go: Go }) {
  const { t, pick } = useLanguage()
  const { favourites, posts } = useStore()
  const short = useShortName()
  const price = usePrice()
  const liked = allOffers(posts).filter(({ id }) => favourites.includes(id))
  const head = useKeepFocus<HTMLHeadingElement>(liked.length)
  if (!liked.length) return (
    <Nothing src={lookOf('leather')} title={t('mineNoFavourites')} text={t('mineNoFavouritesText')}>
      <button className="cta" onClick={() => go('explore')}>{t('exploreName')}</button>
    </Nothing>
  )
  return (
    <>
      <Head title={t('mineYourFavourites')} at={head} />
      <ul className="makings wall kept" data-testid="favourites">
        {liked.map((offer) => {
          const name = offer.group ? pick(offer.group.title) : short(offer.material)
          return (
            <li key={offer.id}>
              <Photo src={photoOf(offer, posts)} badge={t(offer.tag)} />
              <h3>{name}</h3>
              <span className="of">{offer.group && `${short(offer.material)} · `}<span className="mono">{offer.size.w} × {offer.size.h} × {thickOf(offer.material)} mm</span>{price(offer) && ` · ${price(offer)}`}</span>
              <span className="foot"><button className="outline" aria-label={`${t('mineToExplore')}: ${name}`} onClick={() => go(pageOf(offer))}>{t('mineToExplore')}</button><Heart id={offer.id} of={`${name}, ${sizeText(offer.size)}`} /></span>
            </li>
          )
        })}
      </ul>
    </>
  )
}

/** What the person offers. Nobody else sees it, and the page says so. */
export function Posts({ go }: { go: Go }) {
  const { t } = useLanguage()
  const { posts, update } = useStore()
  const short = useShortName()
  const price = usePrice()
  const [asking, setAsking] = useState<string>()
  const [said, setSaid] = useState('')
  const own = allOffers(posts).filter(({ id }) => posts.some((post) => post.id === id)).reverse()
  const head = useKeepFocus<HTMLHeadingElement>(own.length)
  if (!own.length) return (
    <Nothing src={thingPhoto('coasters-wood')} title={t('mineNoPosts')} text={t('mineNoPostsText')}>
      <button className="cta" onClick={() => go('post')}>+ {t('minePost')}</button>
    </Nothing>
  )
  const gone = own.find(({ id }) => id === asking)
  return (
    <>
      <Head title={t('mineYourPosts')} said={said} at={head}><small className="aside">{t('minePostsLocal')}</small></Head>
      <ul className="makings wall kept" data-testid="posts">
        {own.map((offer) => {
          const { mm = thickOf(offer.material) } = posts.find(({ id }) => id === offer.id)!
          const about = `${short(offer.material)}, ${sizeText(offer.size)}`
          return (
            <li key={offer.id}>
              <Photo src={photoOf(offer, posts)} badge={t(offer.tag)} />
              <h3>{short(offer.material)}</h3>
              <span className="of"><span className="mono">{offer.size.w} × {offer.size.h} × {mm} mm</span> · {price(offer)}</span>
              <span className="foot"><button className="outline" aria-label={`${t('mineSeePost')}: ${about}`} onClick={() => go(pageOf(offer))}>{t('mineSeePost')}</button><button className="outline" aria-label={`${t('remove')}: ${about}`} onClick={() => setAsking(offer.id)}>{t('remove')}</button></span>
            </li>
          )
        })}
      </ul>
      {gone && (
        <Window narrow title={t('minePostAsk')} onClose={() => setAsking(undefined)}>
          <p>{short(gone.material)} · {sizeText(gone.size)}</p>
          <div className="ends">
            <button className="outline" onClick={() => setAsking(undefined)}>{t('mineDeleteNo')}</button>
            <button className="cta" onClick={() => { setAsking(undefined); update(({ posts: now }) => ({ posts: now.filter(({ id }) => id !== gone.id) })); setSaid(t('mineRemoved')) }}>{t('minePostYes')}</button>
          </div>
        </Window>
      )}
    </>
  )
}
