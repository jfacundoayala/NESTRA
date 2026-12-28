import { useEffect, useRef, useState } from 'react'
import type { Go } from '../App'
import { closePhotoOf, photoOf } from '../data/browse'
import { fitFor } from '../data/fit'
import { HAND_OVER, sampleOf, type Offer } from '../data/offers'
import { carried } from '../data/plan'
import { useLanguage } from '../i18n'
import { toggle, useStore } from '../store'
import { Line, NoLaser, sizeText } from './Basics'
import { FitTold } from './FitTold'
import { thickText, useLookName } from './Listing'
import { Uses } from './Uses'
import { Tell, Viewer } from './Viewer'
import { Window } from './Window'

export const HANDOVER = { pickup: 'piecePickup', delivery: 'pieceDelivery', both: 'pieceBoth' } as const

/** What a piece that is given away costs, line by line. All of it is for NESTRA. */
export function Gift() {
  const { t, amount } = useLanguage()
  return (
    <div className="gift" data-testid="gift">
      <Line label={t('giftMaterial')}>{t('giftNoCost')}</Line>
      <Line label={t('libraryFee')}>{amount(HAND_OVER.pays)}</Line>
      <Line label={t('giftTotal')}><b>{amount(HAND_OVER.pays)}</b></Line>
      <Line label={t('giftOwner')}>{amount(HAND_OVER.owner)}</Line>
    </div>
  )
}

/** The tab says what window is open. The screen under it writes its own name there each time it is drawn, so this goes after it. */
export function useWindowTitle(title: string) {
  useEffect(() => { const later = setTimeout(() => { document.title = `${title} · NESTRA` }); return () => clearTimeout(later) })
  useEffect(() => () => { const heading = document.querySelector('main article h1'); if (heading) document.title = `${heading.textContent} · NESTRA` }, [])
}

/** One leftover piece in a window over Explore: its photos, what it is like, who has it and what it costs. */
export function Piece({ offer, go, onClose, posted }: { offer: Offer; go: Go; onClose: () => void; /** It was posted right now. */ posted?: boolean }) {
  const { t, pick, amount } = useLanguage()
  const { posts, held, favourites, update } = useStore()
  const name = useLookName()(offer)
  const { about = {}, id } = offer
  const own = offer.ownPlace !== undefined
  const photos = about.photos ?? []
  const [view, setView] = useState('0')
  // On a phone the small pictures are under the big one, which may be out of sight when one is chosen.
  const shown = useRef<HTMLDivElement>(null)
  useEffect(() => { if (view !== '0') shown.current?.scrollIntoView({ block: 'nearest' }) }, [view])
  useWindowTitle(name)
  const isHeld = held.includes(id)
  const saved = favourites.includes(id)
  // The pieces somebody brought from Cut: the same answer as on its card in Explore.
  const plan = carried()
  const fit = plan && fitFor(plan, offer)
  const views = [
    ...(photos.length > 1 ? photos.map((src, i) => ({ id: `${i}`, src, label: t('piecePhoto', { n: i + 1 }) })) : [{ id: '0', src: photoOf(offer), label: t('pieceWhole') }]),
    // Somebody's own post never shows a close picture of another piece.
    ...(own ? [] : [{ id: 'close', src: closePhotoOf(offer), label: t('pieceClose') }]),
    { id: 'turn', src: sampleOf(offer.material), label: t('pieceTurn') },
  ]
  const seen = views.find((one) => one.id === view) ?? views[0]!
  const save = <button className={own ? 'cta' : 'outline'} aria-pressed={saved} onClick={() => update(({ favourites }) => ({ favourites: toggle(favourites, id) }))}>{t(saved ? 'pieceSaved' : 'pieceSave')}</button>
  return (
    <Window title={name} onClose={onClose}>
      <div className="piece-sheet">
        <div className="piece-photos">
          <div className="shown" ref={shown}>{seen.id === 'turn' ? <Viewer offer={offer} tag={t(offer.tag)} /> : <img src={seen.src} alt={`${name}, ${seen.label}`} />}</div>
          <div className="views" role="group" aria-label={t('pieceViews')}>
            {views.map(({ id, src, label }) => (
              <button key={id} aria-pressed={seen.id === id} onClick={() => setView(id)}><img src={src} alt="" loading="lazy" /><span>{label}</span></button>
            ))}
          </div>
          {seen.id === 'turn' && <Tell material={offer.material} />}
        </div>
        <div className="piece-told">
          <small>{t(own ? 'pieceOwn' : 'pieceExample')}</small>
          <h3>{name}</h3>
          <b className="big">{amount(offer.split!.pays)}</b>
          {posted && <p className="posted" role="status">{t('piecePosted')}</p>}
          {(own || about.who) && (
            <div className="person">
              <i aria-hidden="true">{(own ? t('you') : pick(about.who!))[0]}</i>
              <span>{[own ? t('you') : pick(about.who!), about.city].filter(Boolean).join(' · ')}<small>{t(own ? 'pieceYours' : 'pieceProfile')}</small></span>
            </div>
          )}
          <div className="facts-of">
            <Line label={t('pieceSize')}>{sizeText(offer.size)}</Line>
            <Line label={t('pieceThick')}>{thickText(offer)}</Line>
            {about.finish && <Line label={t('pieceFinish')}>{pick(about.finish)}</Line>}
            {about.state && <Line label={t('pieceState')}>{pick(about.state)}</Line>}
            {about.handover && <Line label={t('pieceHandover')}>{t(HANDOVER[about.handover])}</Line>}
          </div>
          {about.flaws && <p>{pick(about.flaws)}</p>}
          {offer.split === HAND_OVER ? <><Gift /><p>{t('libraryGiven')} {t('libraryFor')}</p></> : (
            <details>
              <summary>{t('pieceSplit')}</summary>
              <Line label={t('owner')}>{amount(offer.split!.owner)}</Line>
              <Line label={t('feeSale')}>{amount(offer.split!.pays - offer.split!.owner)}</Line>
            </details>
          )}
          {fit && <FitTold state={fit.state} offcut />}
          <NoLaser material={offer.material} />
          <details className="of-uses"><summary>{t('pieceUses')}</summary><Uses offer={offer} go={go} /></details>
          <button className="to-ideas" onClick={() => go(`inspire/${id}`)}>{t('pieceIdeas')} <span aria-hidden="true">→</span></button>
          <div className="do">
            {own ? save : <button className={isHeld ? 'outline' : 'cta'} onClick={() => update(({ held }) => ({ held: toggle(held, id) }))}>{t(isHeld ? 'cancelHold' : 'simulateHold')}</button>}
            {own ? <button className="outline" onClick={() => { update({ posts: posts.filter((one) => one.id !== id) }); onClose() }}>{t('removePost')}</button> : save}
          </div>
          <small>{t(photos.some((src) => src.startsWith('data:')) ? 'pieceTheirs' : 'pieceDrawn')}</small>
        </div>
      </div>
    </Window>
  )
}
