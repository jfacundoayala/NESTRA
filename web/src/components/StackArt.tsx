import { useState } from 'react'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'

/**
 * Each material of the picture: its name, its outline in the pixels of the picture, where its name shows (in percent)
 * and the word that finds it in Explore. The last ones are on top, as in the picture.
 */
const LAYERS: { name: TextKey; d: string; at: [number, number]; word: [string, string] }[] = [
  { name: 'homeMelamine', d: 'M390 619H1157L1167 629V1165L1157 1175H390L380 1165V629Z', at: [77, 56], word: ['melamina', 'melamine'] },
  { name: 'homeMdf', d: 'M97 464H671L681 474V797L671 807H97L87 797V474Z', at: [24, 45], word: ['MDF', 'MDF'] },
  { name: 'homeEucalyptus', d: 'M475 224H1104L1114 234V675L1104 685H475L465 675V234Z', at: [71, 25], word: ['eucalipto', 'eucalyptus'] },
  { name: 'homeLeather', d: 'M148 89H768L775 95L774 110L733 200L693 286Q680 320 668 346L650 354L560 384L470 422L380 462Q300 520 220 545L160 556L145 555L138 546V99Z', at: [36, 15], word: ['cuero', 'leather'] },
  { name: 'homeClear', d: 'M236 731H787L797 741V1058L787 1068H236L225 1058V741Z', at: [36, 69], word: ['acrílico', 'acrylic'] },
  { name: 'homeRed', d: 'M632 617H861L871 627V856L861 866H632L622 856V627Z', at: [60, 55], word: ['acrílico', 'acrylic'] },
]

/** What Explore looks for when it opens from this picture. */
export const SEARCH = 'nestra-search'
/** Leaves a word for Explore, which opens with it already searched. */
export function searchFor(word: string) {
  try { sessionStorage.setItem(SEARCH, word) } catch { /* then Explore opens without the search */ }
}

/** The materials on the home page, in the picture by Lucía Paz. Each one says its name and leads to what there is of it. */
export function StackArt() {
  const { t, pick } = useLanguage()
  const [seen, see] = useState<(typeof LAYERS)[number]>()
  return (
    <div className="materials" onKeyDown={(event) => { if (event.key === 'Escape') see(undefined) }}>
      <svg viewBox="0 0 1254 1254" role="group" aria-label={t('homeMaterials')}>
        <image href="/photos/home.webp" width="1254" height="1254" />
        {LAYERS.map((layer) => (
          <a key={layer.name} href="#/explore" aria-label={t(layer.name)} onClick={() => searchFor(pick(layer.word))}
            onPointerEnter={() => see(layer)} onPointerLeave={() => see(undefined)} onFocus={() => see(layer)} onBlur={() => see(undefined)}>
            <path d={layer.d} />
          </a>
        ))}
      </svg>
      {/* The link already has this name, so it is not read twice. */}
      {seen && <span className="tip" aria-hidden="true" style={{ left: `${seen.at[0]}%`, top: `${seen.at[1]}%` }}>{t(seen.name)}</span>}
    </div>
  )
}
