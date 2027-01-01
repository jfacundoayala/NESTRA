/** What can go wrong with a wallet the person already had. Nothing here loads the library of the wallets, so the screen can tell them apart from the start. */

/** The person said no in their wallet, or closed it. Nothing was signed. */
export class WalletCancelled extends Error { override name = 'WalletCancelled' }
/** The wallet is on another network than this page. */
export class WrongNetwork extends Error { override name = 'WrongNetwork' }
/** That wallet is not in this browser. */
export class NoWallet extends Error { override name = 'NoWallet' }
