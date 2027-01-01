import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { Account, Contract, Keypair, nativeToScVal, rpc, scValToNative, TransactionBuilder, xdr, type Transaction } from '@stellar/stellar-sdk'

/** The fixed-price order with the person's own wallet in Mary's spot: VITE_NETWORK=testnet npm run e2e -- exact-wallet */
test.skip(process.env.VITE_NETWORK !== 'testnet', 'opens an order on public Testnet')
test.skip(!!process.env.SITE, 'the wallet of the test takes the place of a file of the page, which a site that is already built does not have')

const net = () => JSON.parse(readFileSync('../deployments/testnet.json', 'utf8'))

/** Asks a contract directly, without the code of the web. */
async function ask(contract: string, method: string, ...args: xdr.ScVal[]) {
  const { rpc: url, passphrase } = net()
  const tx = new TransactionBuilder(new Account(Keypair.random().publicKey(), '0'), { fee: '100', networkPassphrase: passphrase })
    .addOperation(new Contract(contract).call(method, ...args))
    .setTimeout(60)
    .build()
  const answer = await new rpc.Server(url).simulateTransaction(tx)
  if (!rpc.Api.isSimulationSuccess(answer)) throw new Error(JSON.stringify(answer))
  return scValToNative(answer.result!.retval)
}

/**
 * A wallet for the page, in the place of the library of the real ones. It signs with a key that only this test has,
 * and it keeps the name of every call it was asked to sign and of every one it signed.
 */
async function walletOf(page: Page) {
  const key = Keypair.random()
  const wallet = { address: key.publicKey(), opened: [] as string[], asked: [] as string[], signed: [] as string[], approves: true }
  await page.exposeFunction('walletOpens', (id: string) => { wallet.opened.push(id); return wallet.address })
  await page.exposeFunction('walletSigns', (envelope: string, passphrase: string) => {
    const transaction = TransactionBuilder.fromXDR(envelope, passphrase) as Transaction
    const [only] = transaction.operations
    const method = only?.type === 'invokeHostFunction' && only.func.type === 'hostFunctionTypeInvokeContract' ? String(only.func.invokeContract.functionName) : 'other'
    wallet.asked.push(method)
    if (!wallet.approves) return null
    transaction.sign(key)
    wallet.signed.push(method)
    return transaction.toXDR()
  })
  await page.route((url) => url.pathname === '/src/stellar/wallet.ts', (route) => route.fulfill({
    contentType: 'text/javascript',
    body: `
      export const connect = (id) => window.walletOpens(id)
      export async function signXdr(wallet, xdr, passphrase) {
        const signed = await window.walletSigns(xdr, passphrase)
        if (!signed) throw Object.assign(new Error('not approved'), { name: 'WalletCancelled' })
        return signed
      }`,
  }))
  return wallet
}

test('with her own wallet she deposits exactly 14.6848 and confirms the pickup: three approvals the first time, two from then on, and nothing to claim back', async ({ page }) => {
  // Two whole orders on the public network, each open for four minutes.
  test.setTimeout(900_000)
  const { nestra, usdc } = net()
  const wallet = await walletOf(page)
  const hers = nativeToScVal(wallet.address, { type: 'address' })
  const balance = () => ask(usdc, 'balance', hers)
  const status = page.getByRole('status')
  const deposit = page.getByRole('button', { name: 'Deposit 14.6848 USDC' })
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)

  for (const first of [true, false]) {
    if (first) await page.goto('/?lang=en#/exact')
    else await page.reload()
    const before = { asked: wallet.asked.length, signed: wallet.signed.length }
    // Without a wallet stays the first way, and how many times a wallet signs is said before anybody chooses one.
    await expect(deposit).toBeVisible()
    await expect(page.getByText('With your wallet you sign 2 times: the deposit and the pickup. If your account never held this test USDC, you sign once more first, to enable it.')).toBeVisible()
    await page.getByRole('button', { name: 'Enter with your Stellar wallet' }).click()
    await page.getByRole('button', { name: 'Varial (Freighter)' }).click()

    // Opening the wallet signs nothing. The screen says how many times it will ask, for this account.
    const prepare = page.getByRole('button', { name: 'Prepare the order' })
    await expect(prepare).toBeVisible()
    await expect(page.getByText(first
      ? 'It will ask you to sign 3 times: enabling test USDC in your account, the deposit of 14.6848 USDC and the pickup.'
      : 'It will ask you to sign 2 times: the deposit of 14.6848 USDC and the pickup.')).toBeVisible()
    await expect(page.getByText(`Wallet open: ${wallet.address.slice(0, 4)}…${wallet.address.slice(-4)}.`)).toBeVisible()
    await expect(deposit).toHaveCount(0)
    expect(wallet.asked.length).toBe(before.asked)
    expect((await prepare.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await fits()

    // The order is prepared first. Only an account that never held this USDC signs here, once.
    await prepare.click()
    await expect(status).toContainText('The order is open. Make your deposit within', { timeout: 200_000 })
    expect(wallet.signed.slice(before.signed)).toEqual(first ? ['trust'] : [])
    // The page sent her account exactly the price, and the first time that is all the USDC it has.
    const held = await balance()
    if (first) expect(held).toBe(146_848_000n)
    await expect(deposit).toBeVisible()
    await fits()

    if (!first) {
      // A no in the wallet moves nothing, and the same button asks again.
      wallet.approves = false
      await deposit.click()
      await expect(page.getByRole('alert')).toContainText('It was not approved in your wallet and nothing happened. You can try again.')
      await expect(deposit).toBeEnabled()
      expect(await balance()).toBe(held)
      wallet.approves = true
    }
    await deposit.click()
    await expect(status).toContainText('Deposit confirmed. Closing the group…', { timeout: 120_000 })
    await expect(page.getByRole('alert')).toHaveCount(0)
    // Exactly the price left her account.
    expect(held - await balance()).toBe(146_848_000n)

    const confirm = page.getByRole('button', { name: 'Confirm simulated pickup' })
    await expect(confirm).toBeVisible({ timeout: 360_000 })
    await confirm.click()
    await expect(status).toHaveText('All five payments verified. No change due.', { timeout: 180_000 })

    // Three approvals the first time, two from then on, and the wallet was asked for nothing else.
    expect(wallet.signed.slice(before.signed)).toEqual(first ? ['trust', 'take', 'confirm'] : ['take', 'confirm'])
    expect(wallet.asked.slice(before.asked)).toEqual(first ? ['trust', 'take', 'confirm'] : ['take', 'take', 'confirm'])
    // The spot is hers by the address of her wallet, paid in full, and nothing came back or is left to claim.
    const id = Number((await page.locator('.fixed-price > small').first().textContent())!.match(/#(\d+)/)![1])
    const seat = (await ask(nestra, 'get', nativeToScVal(id, { type: 'u32' }))).shared[0].seats[2]
    expect([seat.buyer, seat.state, seat.limit, seat.returned]).toEqual([wallet.address, 2, 146_848_000n, 0n])
    expect(held - await balance()).toBe(146_848_000n)
    // The contract's own answer, error 108: nothing to claim (contracts/nestra/src/lib.rs). A network that fails says something else.
    await expect(ask(nestra, 'claim', nativeToScVal(id, { type: 'u32' }), hers)).rejects.toThrow(/Error\(Contract, #108\)/)
  }
  expect(wallet.opened).toEqual(['varial', 'varial'])
  expect(wallet.signed).toEqual(['trust', 'take', 'confirm', 'take', 'confirm'])
})

test('a run that loses Stellar after her deposit goes on at one tap, and a deposit that a reload leaves inside goes back to her account without her wallet', async ({ page }) => {
  // Two orders on the public network. The second waits the ten minutes the shop has to mark it ready.
  test.setTimeout(1_800_000)
  const { nestra, usdc, rpc: network } = net()
  const wallet = await walletOf(page)
  const hers = nativeToScVal(wallet.address, { type: 'address' })
  const balance = () => ask(usdc, 'balance', hers)
  const status = page.getByRole('status')
  const deposit = page.getByRole('button', { name: 'Deposit 14.6848 USDC' })
  const recover = page.getByRole('button', { name: 'Get my deposit back' })
  const order = async () => Number((await page.locator('.fixed-price > small').first().textContent())!.match(/#(\d+)/)![1])
  const seat = async (id: number) => (await ask(nestra, 'get', nativeToScVal(id, { type: 'u32' }))).shared[0].seats[2]
  const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem('nestra.exact.held') ?? '[]') as { id: number; buyer: string; deadline: number }[])
  /** Up to the deposit, which is confirmed. */
  async function pay() {
    await page.getByRole('button', { name: 'Enter with your Stellar wallet' }).click()
    await page.getByRole('button', { name: 'Varial (Freighter)' }).click()
    await page.getByRole('button', { name: 'Prepare the order' }).click()
    await expect(status).toContainText('The order is open. Make your deposit within', { timeout: 200_000 })
    await deposit.click()
    await expect(status).toContainText('Deposit confirmed. Closing the group…', { timeout: 120_000 })
  }

  await page.goto('/?lang=en#/exact')
  await expect(page.getByText('Keep this tab open for about three minutes')).toBeVisible()
  await page.getByRole('button', { name: 'Enter with your Stellar wallet' }).click()
  await page.getByRole('button', { name: 'Varial (Freighter)' }).click()
  // With a wallet the run is longer, and the screen says so in one place only.
  await expect(page.getByText('Keep this tab open for about six minutes')).toHaveCount(1)
  await expect(page.getByText('about three minutes')).toHaveCount(0)
  await page.getByRole('button', { name: 'Continue without a wallet' }).click()
  await pay()
  const first = await order()
  // What is kept of it is public and no key: the order, her address and the deadline.
  expect(await kept()).toEqual([{ id: first, buyer: wallet.address, deadline: expect.any(Number) }])
  const held = await balance()

  // Stellar stops answering what time it is, for as long as it takes the run to give up.
  const stellar = (url: URL) => url.origin === new URL(network).origin
  const silent = (route: import('@playwright/test').Route) => route.request().postData()?.includes('getLatestLedger') ? route.abort() : route.fallback()
  await page.route(stellar, silent)
  await expect(status).toContainText('The order stopped with your deposit inside. Tap Continue to pick it up where it stopped. Your wallet does not sign the deposit again.', { timeout: 400_000 })
  // The screen says from when the deposit could be asked for, and the button is not there before that.
  await expect(page.getByText(new RegExp(`Order #${first} still holds your deposit of 14\\.6848 USDC\\. If the shop does not mark it ready, from \\d{1,2}:\\d{2}`))).toBeVisible()
  await expect(recover).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Start again' })).toBeVisible()
  await page.unroute(stellar, silent)

  // One tap takes it up: the order closes, the shop marks it ready and she confirms the pickup. The deposit is not signed again.
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  const confirm = page.getByRole('button', { name: 'Confirm simulated pickup' })
  await expect(confirm).toBeVisible({ timeout: 360_000 })
  await confirm.click()
  await expect(status).toHaveText('All five payments verified. No change due.', { timeout: 180_000 })
  expect(wallet.signed).toEqual(['trust', 'take', 'confirm'])
  expect(wallet.asked).toEqual(['trust', 'take', 'confirm'])
  expect(await balance()).toBe(held)
  const paid = await seat(first)
  expect([paid.buyer, paid.state, paid.returned]).toEqual([wallet.address, 2, 0n])
  expect(await kept()).toEqual([])

  // A second order. The tab is reloaded right after her deposit, so the keys of the shop are gone and nobody marks it ready.
  page.on('dialog', (dialog) => void dialog.accept())
  await page.reload()
  await pay()
  const second = await order()
  expect(await balance()).toBe(held)
  const [mine] = await kept()
  expect(mine).toEqual({ id: second, buyer: wallet.address, deadline: expect.any(Number) })
  await page.reload()
  await expect(deposit).toBeVisible()
  await expect(page.getByText(new RegExp(`Order #${second} still holds your deposit of 14\\.6848 USDC\\. If the shop does not mark it ready, from \\d{1,2}:\\d{2}`))).toBeVisible()
  await expect(recover).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)

  // Ten minutes after the group closed the button is there, and one tap brings the whole deposit back.
  await expect(recover).toBeVisible({ timeout: (mine!.deadline + 600) * 1000 - Date.now() + 120_000 })
  await expect(page.getByText(`Order #${second} still holds your deposit of 14.6848 USDC and the shop did not mark it ready. You can now ask for it to go back to your account. Your wallet signs nothing.`)).toBeVisible()
  expect((await recover.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await recover.click()
  await expect(page.getByText(`Your deposit of 14.6848 USDC from order #${second} is back in your account.`)).toBeVisible({ timeout: 180_000 })
  await expect(page.getByRole('link', { name: 'Return ↗' })).toHaveAttribute('href', /stellar\.expert\/explorer\/testnet\/tx\/[0-9a-f]{64}$/)
  await expect(recover).toHaveCount(0)
  await expect(page.getByRole('alert')).toHaveCount(0)
  // All of it is in her account again, by the contract's own record, and her wallet was asked for nothing after the deposit.
  expect(await balance()).toBe(held + 146_848_000n)
  const back = await seat(second)
  expect([back.buyer, back.state, back.limit, back.returned]).toEqual([wallet.address, 3, 146_848_000n, 146_848_000n])
  expect(wallet.asked).toEqual(['trust', 'take', 'confirm', 'take'])
  expect(await kept()).toEqual([])
  // Nothing of it is left after a reload.
  await page.reload()
  await expect(deposit).toBeVisible()
  await expect(page.getByText(/still holds your deposit/)).toHaveCount(0)
})
