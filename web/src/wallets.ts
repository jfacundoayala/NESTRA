import type { Visit } from './store'

/**
 * The wallets a person can enter the demo's purchase with. Only names: nothing of Stellar
 * is loaded to list them, and the page draws its own buttons.
 */
export const WALLETS = [{ id: 'varial', name: 'Varial (Freighter)' }, { id: 'xbull', name: 'xBull' }, { id: 'albedo', name: 'Albedo' }] as const

/** A wallet found in the page is chosen again after a reload. Not when a NESTRA account acts: then the wallet signs nothing. */
export const choosesAgain = (visit: Pick<Visit, 'account' | 'wallet'> | null | undefined, chosen: (address: string) => unknown) =>
  !!visit && !visit.account && visit.wallet?.id === 'sep60' && !chosen(visit.wallet.address)

/** The wallet signed with another account or for another network. Nothing was sent. */
export class NotThisWallet extends Error { override name = 'NotThisWallet' }
