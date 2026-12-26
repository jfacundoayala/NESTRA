import { useState } from 'react'
import type { Go } from '../App'
import { searchFor, StackArt } from '../components/StackArt'
import { ThreeWays } from '../components/ThreeWays'
import { useLanguage } from '../i18n'
import { network } from '../stellar/network'
import { useStore } from '../store'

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

/** Two compositions with the search between them, and nothing else. What explains more is one tap away. */
export function Home({ go }: { go: Go }) {
  const { t } = useLanguage()
  const { step } = useStore()
  return (
    <div className="home">
      <div className="hero">
        <div>
          <h1><span>{t('title')} </span><span>{t('titleEnd')} </span><em>{t('lessWaste')}</em></h1>
          <p>{t('lead')}</p>
          <div className="actions">
            {step === 'none' ? <button className="cta" onClick={() => go('last-spot')}>{t('enterAsEmily')}</button> : <button className="cta" onClick={() => go('purchase')}>{t('seeMyPurchase')}</button>}
            <button className="outline" onClick={() => go('explore/open')}>{t('seeOpen')}</button>
          </div>
          <small className="notice">{t(network ? 'homeTestnet' : 'homeSimulation')}</small>
        </div>
        <StackArt />
      </div>
      <Seek go={go} />
      <ThreeWays go={go} />
    </div>
  )
}
