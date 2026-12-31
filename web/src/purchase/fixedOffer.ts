import { snapshot } from './demo'

const lifetime = 15 * 60_000
// A sample offer, valid for opening a new order. The contract then locks its
// single tier through the group's own deadline.
export function fixedOffer(now: number) {
  const group = snapshot(true)
  const revision = JSON.stringify(group, (_, value) => typeof value === 'bigint' ? String(value) : value)
  return { revision, issued: now, expires: now + lifetime }
}

export function validOffer(offer: ReturnType<typeof fixedOffer>, now: number) {
  return Number.isSafeInteger(now) && Number.isSafeInteger(offer.issued) &&
    offer.expires === offer.issued + lifetime && now < offer.expires &&
    now >= offer.issued - 60_000 && offer.revision === fixedOffer(now).revision
}
