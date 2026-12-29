import { LESS_THAN_LOOSE, LESS_THAN_WHOLE } from '../data/gain'
import { useState } from 'react'
import type { Go } from '../App'
import { searchFor, StackArt } from '../components/StackArt'
import { ThreeWays } from '../components/ThreeWays'
import { useLanguage } from '../i18n'
import { network } from '../stellar/network'
import { useStore } from '../store'
import { useVisit } from '../visit'

/** What they are looking for. Explore opens with it already searched. */
function Seek({ go }: { go: Go }) {
  const { t } = useLanguage()
  const [words, write] = useState('')
  return (
    <form className="seek" role="search" onSubmit={(event) => { event.preventDefault(); searchFor(words.trim()); go('explore') }}>
      <h2><label htmlFor="seek">{t('seekTitle')}</label></h2>
      <div className="field">
        <input id="seek" type="search" autoComplete="off" placeholder={t('seekHint')} value={words} onChange={(event) => write(event.target.value)} />
        <button aria-label={t('seekGo')}><span aria-hidden="true">→</span></button>
      </div>
    </form>
  )
}

const STEPS = ['homeHow1', 'homeHow2', 'homeHow3', 'homeHow4'] as const

/** The whole purchase in four steps, for who it is and what happens if it does not fill up. */
function How() {
  const { t } = useLanguage()
  return (
    <div className="how-it-works" data-testid="how">
      <h2>{t('homeHow')}</h2>
      <ol>{STEPS.map((step) => <li key={step}>{t(step)}</li>)}</ol>
      <p><b>{t('homeHowBack')}</b> {t('homeFor')}</p>
    </div>
  )
}

/** Two compositions with the search and the four steps between them. What explains more is one tap away. */
export function Home({ go }: { go: Go }) {
  const { t } = useLanguage()
  const { step } = useStore()
  const { real, account, fingerprint } = useVisit()
  return (
    <div className="home">
      <div className="hero">
        <div>
          <h1><span>{t('title')} </span><span>{t('titleEnd')} </span><em>{t('lessWaste')}</em></h1>
          <p>{t('lead')}</p>
          <section className="hero-savings">
            <span className="caption">{t('heroExample')}</span>
            {([['heroPiece', LESS_THAN_LOOSE], ['heroSheet', LESS_THAN_WHOLE]] as const).map(([basis, saving]) => (
              <div key={basis}>
                <strong>{saving.percent}<sup>%</sup>{' '}<em>{t('heroLess')}</em></strong>
                {t(basis)}
              </div>
            ))}
          </section>
          <div className="actions">
            {step === 'none' ? <button className="cta" onClick={() => go('last-spot')}>{t('enterAsEmily')}</button> : <button className="cta" onClick={() => go('purchase')}>{t('seeMyPurchase')}</button>}
            <button className="outline" onClick={() => go('explore/open')}>{t('seeOpen')}</button>
          </div>
          {/* On a phone the profile is two taps away, so whoever comes back enters from here. */}
          {real && fingerprint && !account && <a className="enter" href="#/project/profile">{t('enterAccount')}</a>}
          <small className="notice">{t(network ? 'homeTestnet' : 'homeSimulation')}</small>
        </div>
        <StackArt />
      </div>
      <Seek go={go} />
      <How />
      <ThreeWays go={go} />
    </div>
  )
}
