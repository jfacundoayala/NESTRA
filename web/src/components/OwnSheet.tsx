import { useState } from 'react'
import { useKeepFocus } from '../focus'
import { useLanguage } from '../i18n'
import type { Placed, Size } from '../layout/pack'
import { withFee, type Money } from '../purchase/money'
import { canFill, costFor, depositFor, groupsOf, lastsOf, MAX_PIECES, MIN_PIECES, MINE, MOST_DEPOSIT, OPEN_CHOICES, OPEN_MINUTES, OWN_TIERS, piecesWrong, spotsOf, tooMuch } from '../purchase/own'
import { network } from '../stellar/network'
import { useStore } from '../store'
import { useOwn } from '../useOwn'
import { Line, sizeText, useSheetText } from './Basics'
import { OwnTold } from './OwnTold'
import { SharedPlan } from './SharedPlan'
import { Trouble } from './Trouble'

/** A piece by its letter and its copy. The only copy is the first one, so asking for another does not rename it. */
export const nameOf = (label: string) => (label.length > 1 ? label : `${label}1`)

/** Which pieces of a plan are theirs and what that spot costs. The tab that shares the sheet and the sums under the drawing say the same. */
export function useSplit({ plan, placed, labels, cutting, start }: { plan: string; placed: Placed[] | null; labels: string[]; cutting: Money; /** The ones marked before, by name. */ start?: string[] }) {
  const mineNow = useOwn()
  const { own } = mineNow
  const [picked, setPicked] = useState(start ?? [nameOf('A')])
  const pieces = (placed ?? []).map(({ w, h }, index) => ({ label: labels[index] ?? '', w, h }))
  // By name, because a piece added in the middle moves the ones after it. The plan can have changed since they were marked.
  const mine = pieces.flatMap(({ label }, index) => (picked.includes(nameOf(label)) ? [index] : []))
  const split = mine.length > 0 && mine.length < pieces.length
  const seats = !piecesWrong(pieces.length) && split ? spotsOf(groupsOf(pieces, mine), cutting) : undefined
  const mark = (index: number) => setPicked((mine.includes(index) ? mine.filter((one) => one !== index) : [...mine, index]).map((one) => nameOf(pieces[one]!.label)))
  // Once they open it, the sums are those of the sheet kept, while it is still this drawing and it can fill or did.
  // Until the contract answers what it keeps, they are the ones it was sent.
  const kept = own && own.plan === plan && !own.joined && own.mine && canFill(own, mineNow.closed)
    ? own.stored?.map(({ weight, work }, index) => ({ who: String(index), weight: BigInt(weight), work: BigInt(work) })) ?? spotsOf(groupsOf(own.pieces, own.mine), cutting) : undefined
  const said = own ? kept : seats
  return { mineNow, pieces, picked, setPicked, mine, seats, mark, sums: said && { people: said.length, part: costFor(said, MINE) } }
}

/**
 * The plan of Cut, opened as a shared sheet in the contract on the test network: the pieces
 * the person marks are their spot, and the rest are the spot of whoever comes with their link.
 * Without the network it does the same sums and says that it is a simulation.
 */
export function OwnSheet({ split, plan, material, surface, sheet, placed, labels, cutting }: { split: ReturnType<typeof useSplit>; plan: string; material: string; surface?: string; sheet: Size; placed: Placed[] | null; labels: string[]; cutting: Money }) {
  const { t, amount } = useLanguage()
  const say = useSheetText(material)
  const { visit } = useStore()
  const { mineNow, pieces, mine, seats, mark } = split
  const { own, busy, problem, write, begin } = mineNow
  const [minutes, setMinutes] = useState(OPEN_MINUTES)
  const [left, setLeft] = useState(0)
  const title = useKeepFocus<HTMLElement>(left)

  const deposit = seats && depositFor(seats, MINE)
  const over = !!network && !!seats && tooMuch(seats)
  const lasts = (choice: number) => t(lastsOf(choice).text, { n: lastsOf(choice).n })

  function open() {
    if (!placed || !seats || deposit === undefined) return
    const about = { plan, pieces, mine, seat: MINE, deposit: String(deposit) }
    if (network) return void begin(about, async (visit, tell, say, note) => (await import('../stellar/own')).openOwn(visit, { sheet, placed, seats, deposit, minutes }, tell, say, note))
    write(() => ({
      nestra: '', links: {}, done: [], ...about,
      stored: seats.map(({ weight, work }, index) => ({ weight: String(weight), work: String(work), mine: index === MINE, ...(index === MINE && { limit: String(deposit) }) })),
    }))
  }

  return (
    <div className="box own" data-testid="own">
      <b ref={title} tabIndex={-1}>{say('ownTitle')}</b>
      <small>{t(network ? 'ownWhat' : 'ownWhatSim')}</small>
      {own ? <OwnTold mine={mineNow} left={() => setLeft(left + 1)} /> : placed && (
        <>
          {piecesWrong(pieces.length) ? <small role="status">{say('ownSpots', { min: MIN_PIECES, max: MAX_PIECES, n: pieces.length })}</small> : (
            <>
              <fieldset className="own-pick">
                <legend>{t('ownMine')}</legend>
                {pieces.map((piece, index) => (
                  <label className="check" key={index}><input type="checkbox" checked={mine.includes(index)} onChange={() => mark(index)} /> {piece.label} · {sizeText(piece)}</label>
                ))}
              </fieldset>
              <div aria-live="polite">
                {!seats ? <p className="warn">{t('ownSplit')}</p> : (
                  <>
                    <SharedPlan placed={placed} first={mine} word={t('you')} labels={labels} looks={['mine', 'open']} sheet={sheet} material={material} surface={surface} tall={150} />
                    <Line label={t('ownCost')}>{amount(costFor(seats, MINE))}</Line>
                    <Line label={t('ownDeposit')}>{amount(deposit!)}</Line>
                    <small style={{ display: 'block' }}>{t(cutting > 0n ? 'ownDepositNote' : 'ownDepositNoCut')}</small>
                    {over && <p className="warn">{t('ownTooMuch', { max: amount(MOST_DEPOSIT) })}</p>}
                  </>
                )}
              </div>
              <fieldset className="own-lasts">
                <legend>{t('ownLasts')}</legend>
                {OPEN_CHOICES.map((choice, index) => (
                  <label className="check" key={choice}>
                    <input type="radio" name="own-lasts" checked={minutes === choice} onChange={() => setMinutes(choice)} /> {lasts(choice)}{index === 0 && OPEN_CHOICES.length > 1 && ` · ${t('ownTry')}`}
                  </label>
                ))}
              </fieldset>
              <Trouble problem={problem} busy={busy} patience={150_000} />
              <button className="cta" disabled={busy || !seats || over} onClick={open}>{say(network ? 'ownOpen' : 'ownOpenSim')}</button>
              {network && visit?.account && <small>{t('approveHelp')}</small>}
              <details>
                <summary>{t('cutHow')}</summary>
                <div className="told">
                  <small>{say('ownPrices', { first: amount(withFee(OWN_TIERS[0]!.price)), next: amount(withFee(OWN_TIERS[1]!.price)) })}</small>
                  <small>{t('ownExample')}</small>
                  <small>{t(network ? 'ownLastsNote' : 'ownLastsSim')}</small>
                </div>
              </details>
            </>
          )}
        </>
      )}
    </div>
  )
}
