import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import type { Go, Screen } from '../App'
import { useOnSheet } from '../components/Basics'
import { Board, Count, Path } from '../components/Board'
import { Gains } from '../components/Gains'
import { Problem } from '../components/Problem'
import { RealCase } from '../components/RealCase'
import { Tabs } from '../components/Tabs'
import { Progress } from '../components/Progress'
import { Trouble } from '../components/Trouble'
import { TxLink } from '../components/TxLink'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { player } from '../play'
import { EMILY, PIECES } from '../purchase/demo'
import { FAILS_AT, played, RUN, simulateJudge, type JudgeTold } from '../purchase/judge'
import { network } from '../stellar/network'

/** The longest wait between two lines, with a new account or a deadline in it, is about 20 seconds. */
const NEXT_LINE = 45_000
/** For a day when the network is down: the failed purchase of docs/transactions.md. */
const FAILED_BEFORE = [
  ['proofDeposited', '3620d75b084717fee18d0a1a53afda94bb9993e2b53f2e1c3f11ca68d1ad1ece'],
  ['proofReturned', '5d8dac961d132e5af25f3c579ee7815d9ff18f8774f5fd8c386c89c8f382ddb8'],
] as const

/** The lines after which her piece is on the sheet, and after which the price dropped. */
const [IN, FULL] = [2, 3]
/** What a judge can do with their own hands, in the order of the visit. */
const OWN: [Screen, TextKey][] = [['last-spot', 'enterAsEmily'], ['what-if', 'whatIfTitle'], ['cheat', 'cheatTitle'], ['agent', 'agentTitle']]
type Part = 'case' | 'saving' | 'gains'
/** The part that was open is still open for whoever comes back. */
let seen: Part = 'case'

/** At the end it gives the number of the whole purchase, once its record is complete. */
const run = player<JudgeTold>(RUN.length)
const start = () => run.start(async (tell, say) => {
  const purchase = await (network ? (await import('../stellar/judge')).runJudge(tell, say) : simulateJudge(tell))
  if (purchase !== undefined) played.add(purchase)
  return purchase
})

/** One tap plays a whole purchase and then one that fails, and each line arrives with its amounts and its transaction. */
export function Judge({ go }: { go: Go }) {
  const { t, amount, english } = useLanguage()
  const names = useOnSheet()
  const [part, open] = useState(seen)
  const foot = useRef<HTMLDivElement>(null)
  const looking = useRef(false)
  // Whoever is looking at the foot keeps it in view as the lines arrive. Whoever scrolled up to read is left there.
  const now = useSyncExternalStore(useCallback((draw) => {
    const heard = () => {
      looking.current = !!foot.current && foot.current.getBoundingClientRect().top < innerHeight
      draw()
    }
    return run.listen(heard)
  }, []), run.now)
  useEffect(() => { if (looking.current) foot.current?.scrollIntoView({ block: 'nearest' }) }, [now])

  const told = now?.told ?? []
  const running = run.going()
  const lines = told.map(({ hash, money }, i) => (
    <li key={i} className={RUN[i]!.back && 'back'}>
      {t(RUN[i]!.text, Object.fromEntries(Object.entries(money ?? {}).map(([name, value]) => [name, amount(value)])))}
      {' '}<TxLink hash={hash}>{t('seeProof')}</TxLink>
    </li>
  ))
  return (
    <Path title={t('judgeTitle')} name="judge" back={() => go('home')}>
      <div className="halves">
        <div>
          <p>{t('judgeLead')}</p>
          <p className="terms">{t('judgeHow')}{network && ` ${t('judgeTime')}`}</p>
          <div className="run">
            {/* In the other language it is another region. A screen reader would read again the lines that change in the same one. */}
            <div key={`${english}`} className="lines" aria-live="polite" data-testid="run">
              {told.length > 0 && <ol className="story">{lines.slice(0, FAILS_AT)}</ol>}
              {told.length >= FAILS_AT && <h2>{t('judgeFails')}</h2>}
              {told.length > FAILS_AT && <ol className="story" start={FAILS_AT + 1} style={{ '--from': FAILS_AT } as CSSProperties}>{lines.slice(FAILS_AT)}</ol>}
            </div>
            <div ref={foot}>
              <Progress doing={running ? { what: RUN[told.length]!.doing, ...now?.now, n: told.length + 1, all: RUN.length } : undefined} />
              <Trouble key={told.length} problem={now?.failed ? 'failed' : undefined} busy={running} patience={NEXT_LINE} />
              {/* It stays on while the run goes, so the keyboard is not left nowhere. */}
              <button className="cta wide" aria-disabled={running} onClick={() => void start()}>{t(running ? 'caseRunning' : now?.failed ? 'retry' : now ? 'judgeAgain' : 'judgeStart')}</button>
              {now?.purchase !== undefined && <button className="outline wide" onClick={() => go(`happened/${now.purchase}`)}>{t('judgeRecord')}</button>}
              {now?.failed && network?.network === 'testnet' && (
                <div className="proofs">
                  <button className="outline wide" onClick={() => go('happened/reference')}>{t('storySeeReference')}</button>
                  <b>{t('judgeFailedBefore')}</b>
                  {FAILED_BEFORE.map(([name, hash]) => <TxLink key={hash} hash={hash}>{t(name)}</TxLink>)}
                </div>
              )}
            </div>
          </div>
        </div>
        {/* The same purchase as a thing: her piece arrives, and then the price of the sheet drops. */}
        <div className="scene">
          <Board
            placed={PIECES}
            label={({ piece }) => names[piece] ?? t(told.length < IN ? 'freeSpot' : 'storyWhoEmily')}
            className={({ piece }) => (piece !== EMILY ? '' : told.length < IN ? 'open' : 'arrives')}
          />
          <Count full={told.length >= FULL} />
          <small className="notice">{t('volumeContext')}</small>
        </div>
        <div>
          <h2 id="own">{t('pathOwn')}</h2>
          <div className="own-ways" role="group" aria-labelledby="own">
            {OWN.map(([to, name]) => <button key={to} onClick={() => go(to)}>{t(name)}</button>)}
          </div>
        </div>
      </div>
      <Tabs
        label={t('pathParts')} now={part} onChange={(next) => { seen = next; open(next) }}
        tabs={[['case', t('pathCase'), <RealCase />], ['saving', t('pathSaving'), <Problem />], ['gains', t('pathGains'), <Gains go={go} />]]}
      />
      {network && <small className="notice">{t('onStellar')}.</small>}
    </Path>
  )
}
