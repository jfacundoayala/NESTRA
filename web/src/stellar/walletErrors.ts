/** What can go wrong with a wallet the person already had. Nothing here loads the library of the wallets, so the screen can tell them apart from the start. */

/** The person said no in their wallet, or closed it. Nothing was signed. */
export class WalletCancelled extends Error { override name = 'WalletCancelled' }
/** The wallet never answered: its window was blocked by the browser, or left open. Nothing was signed. */
export class WalletSilent extends Error { override name = 'WalletSilent' }
/** The wallet said that it could not do it. Nothing was signed. */
export class WalletFailed extends Error { override name = 'WalletFailed' }
/** The wallet is on another network than this page. */
export class WrongNetwork extends Error { override name = 'WrongNetwork' }
/** That wallet is not in this browser. */
export class NoWallet extends Error { override name = 'NoWallet' }
/** The wallet signed with another account or for another network. Nothing was sent. */
export class NotThisWallet extends Error { override name = 'NotThisWallet' }
/** The account has too little test XLM for the reserve and the fees. */
export class LowXlm extends Error { override name = 'LowXlm' }
/** The account has too little test USDC for the deposit. */
export class NoUsdc extends Error { override name = 'NoUsdc' }
