/**
 * The wallets a person can enter the demo's purchase with. Only names: nothing of Stellar
 * is loaded to list them, and the page draws its own buttons.
 */
export const WALLETS = [{ id: 'varial', name: 'Varial (Freighter)' }, { id: 'xbull', name: 'xBull' }, { id: 'albedo', name: 'Albedo' }] as const

/** The wallet signed with another account or for another network. Nothing was sent. */
export class NotThisWallet extends Error { override name = 'NotThisWallet' }
