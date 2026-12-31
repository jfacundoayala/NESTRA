import { expect, test } from '@playwright/test'

test('view a completed Testnet receipt and refresh an expired price without paying', async ({ page }) => {
  test.skip(process.env.VITE_NETWORK !== 'testnet', 'uses public Testnet receipts')
  await page.setViewportSize({ width: 320, height: 680 })
  await page.clock.install()
  await page.goto('/?lang=en#/exact')
  const pay = page.getByText('Deposit 14.6848 USDC')
  await expect(pay).toBeVisible()
  await page.clock.fastForward(901000)
  await expect(pay).toHaveCount(0)
  await expect(page.getByText('Price expired. Review the new price before depositing.')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await page.getByText('Refresh example price').click()
  await expect(pay).toBeVisible()
  // Stellar's clock counts too. If it says the price is out of date, the page says so before any account is funded.
  const asked: string[] = []
  await page.route('https://friendbot.stellar.org/**', route => { asked.push('friendbot'); return route.abort() })
  await page.route('https://soroban-testnet.stellar.org/**', async route => {
    const { method } = route.request().postDataJSON() as { method: string }
    asked.push(method)
    if (method !== 'getLatestLedger') return route.abort()
    // The real answer, with a ledger that closed one hour from now.
    const response = await route.fetch()
    const answer = await response.json()
    answer.result.closeTime = String(Math.floor(Date.now() / 1000) + 3600)
    return route.fulfill({ response, json: answer })
  })
  await pay.click()
  await expect(page.getByText('Price expired. Review the new price before depositing.')).toBeVisible()
  await expect(pay).toHaveCount(0)
  expect(asked).toEqual(['getLatestLedger'])
  await page.unroute('https://friendbot.stellar.org/**')
  await page.unroute('https://soroban-testnet.stellar.org/**')
  await page.getByText('Refresh example price').click()
  await expect(pay).toBeVisible()
  await page.getByText('View receipt for order 1673').click()
  await expect(page.getByText('All five payments verified. No change due.')).toBeVisible()
  await expect(page.locator('.quote-due')).toContainText('243.36 USDC')
  // The foot of every page leads to the contract that was read.
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'See the program on Stellar' })).toHaveAttribute('href', /\/contract\/C[A-Z2-7]{55}$/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await page.goto('/?lang=en#/receipt/1672')
  await expect(page.getByText('Could not verify', { exact: false })).toBeVisible()
  await expect(page.locator('.quote-due')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  // A network that does not answer is not an order that failed, and asking again is one tap away.
  await page.route('https://soroban-testnet.stellar.org/**', route => route.abort())
  await page.goto('/?lang=en#/receipt/1673')
  await expect(page.getByRole('status')).toHaveText('Could not reach Stellar. Try again in a moment.')
  await expect(page.locator('.quote-due')).toHaveCount(0)
  await page.unroute('https://soroban-testnet.stellar.org/**')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.locator('.quote-due')).toContainText('243.36 USDC')
})

test('the fixed price stays visible without enabling payment in simulation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  for (const [lang, price, saving] of [['en', '14.6848', '7.3152'], ['es', '14,6848', '7,3152']]) {
    await page.goto('/?simulation&lang=' + lang + '#/exact')
    const offer = page.locator('.fixed-price')
    await expect(offer.locator('.quote-due')).toContainText(price + ' USDC')
    await expect(offer.locator('dl')).toContainText(saving + ' USDC')
    await expect(offer.getByRole('button')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  }
  // A receipt is read from Stellar, so the simulation says that and does not blame the order number.
  await page.goto('/?simulation&lang=en#/receipt/1673')
  await expect(page.getByRole('status')).toHaveText('Payments require Stellar Testnet.')
  await expect(page.locator('.quote-due')).toHaveCount(0)
})
