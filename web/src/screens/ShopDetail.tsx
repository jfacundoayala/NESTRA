import { back } from '../address'
import type { Go } from '../App'
import { Page } from '../components/Basics'
import { Listing, Mosaic } from '../components/Listing'
import { useCutPlace } from '../components/Trip'
import { allOffers } from '../data/offers'
import { NEAR, SHOPS } from '../data/shops'
import { useLanguage } from '../i18n'

/** One made-up shop and the sheets that people are filling in it. */
export function ShopDetail({ id, go }: { id: string; go: Go }) {
  const { t, pick } = useLanguage()
  const cutPlace = useCutPlace()
  const shop = SHOPS.find((one) => one.id === id)
  if (!shop) return <Page title={t('exploreName')} back={() => go('explore')}><p>{t('shopGone')}</p></Page>
  const offers = allOffers([]).filter((offer) => offer.shop === id)
  return (
    <article className="shop-page">
      <button className="go-back" onClick={() => back(() => go('explore/shops'))}>← {t('back')}</button>
      <h1>{shop.name}</h1>
      <p><b>{t('example')}</b> · {pick(shop.sells)}. {t('shopsLead')}</p>
      <div className="line">
        <small data-testid="cut-place">{cutPlace(shop)}</small>
        {/* Only the shop of the demo has a purchase to show from its side. */}
        {offers.some((offer) => offer.kind === 'spot') && <button className="outline" onClick={() => go('seller')}>{t('sellerSee')}</button>}
      </div>
      <Mosaic>{offers.map((offer, i) => <Listing key={offer.id} offer={offer} n={i} go={go} cutting />)}</Mosaic>
      <small>{t('nearOnly', { m: NEAR })} {t('shopsMadeUp')}</small>
    </article>
  )
}
