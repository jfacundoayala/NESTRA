import type { Room, Told } from '../data/company'
import { peopleOf, SHOPS } from '../data/shops'
import { useLanguage } from '../i18n'
import { Line, useMaterialName, useNameOf, useOnSheet } from './Basics'
import type { Other } from './CutView'
import { useLength, type Length } from './units'

/** Who is already on an open sheet, with what is theirs. */
export function useOthersOn() {
  const demo = useOnSheet()
  const nameOf = useNameOf()
  return ({ offer, free }: Room, arrived: number[] = []): Other[] => {
    const people = offer.row && peopleOf(offer.row, arrived)
    return free.others.flatMap((place, index) => {
      const name = people ? nameOf(people[place.piece]?.who) : demo[index]
      return name ? [{ name, placed: [place] }] : []
    })
  }
}

/** An open order where all the pieces go in: who is there, the spot that is left and what it costs. */
export function JoinRoom({ room, rooms, others, pieces, unit, onGo }: { room: Room; rooms: number; others: Other[]; pieces: number; unit: Length; onGo: () => void }) {
  const { t, amount } = useLanguage()
  const { size } = useLength(unit)
  const material = useMaterialName()
  const { offer, free, cost, alone, turned } = room
  const less = alone ? Math.floor(100 - (Number(cost) / Number(alone)) * 100) : 0
  const shop = SHOPS.find(({ id }) => id === offer.shop)
  return (
    <div className="way" data-testid="room">
      <h3>{t('cutJoinTitle')}</h3>
      <small>{[material(offer.material), size(free.sheet), shop?.name].filter(Boolean).join(' · ')}</small>
      <div className="who">
        {others.map(({ name, placed }, index) => <Line key={index} label={name}>{placed.map(size).join(' + ')}</Line>)}
        <Line label={t('cutJoinPlace')}>{size(free.spot)}</Line>
        <Line label={t('you')}>{pieces === 1 ? t('cutJoinPiece') : t('cutJoinPieces', { n: pieces })}</Line>
      </div>
      {turned && <small>{t('cutJoinTurned')}</small>}
      <div className="your-part">
        <span>{t('cutJoinPart')}</span>
        <b className="big">{amount(cost)}</b>
        {less > 0 && <strong>{t('cutJoinLess', { less })}</strong>}
      </div>
      <button className="cta wide" onClick={onGo}>{t('cutJoinGo')}</button>
      <small>{t('cutJoinWith')}{rooms > 1 && ` ${t('cutJoinMore', { n: rooms })}`}</small>
    </div>
  )
}

/** The whole sheet for one person, straight from the shop: its price and the cutting of their pieces. */
export function BuyAlone({ told, price, onSave, onPost }: { told?: Told; price?: bigint; onSave?: () => void; onPost: () => void }) {
  const { t, amount } = useLanguage()
  return (
    <div className="way" data-testid="alone">
      <h3>{t('cutAloneTitle')}</h3>
      <small>{t('cutAloneKeep')}</small>
      {told && price !== undefined && (
        <div className="who">
          <Line label={t('cutAlonePrice')}>{amount(price)}</Line>
          <Line label={t('cutAloneCut')}>{told.cutting > 0n ? amount(told.cutting) : t('sumNoCutting')}</Line>
        </div>
      )}
      <div className="your-part">
        <span>{t('cutAloneTotal')}</span>
        <b className="big">{told ? amount(told.alone) : t('sumNoCutting')}</b>
      </div>
      <button className="cta wide" disabled={!onSave} onClick={onSave}>{t('cutAloneSave')}</button>
      <small>{t('cutAloneNote')}</small>
      <button className="text" onClick={onPost}>{t('cutAlonePost')}</button>
    </div>
  )
}
