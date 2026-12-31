const lifetime = 15 * 60_000

/** The finished order on Testnet that the page shows as an example receipt (docs/exact-deposit.md). */
export const PAID_EXAMPLE = 1673

/** An example price and the moment, in milliseconds, until which it can open a new order. */
export interface Offer { expires: number }

/** The contract then locks its single price step through the group's own deadline. */
export const fixedOffer = (now: number): Offer => ({ expires: now + lifetime })

/** Whether an order can still be opened with it. */
export const validOffer = (offer: Offer, now: number) => now < offer.expires
