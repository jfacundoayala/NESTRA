import { expect, test } from '@playwright/test'
import { fixedOffer, validOffer } from '../src/purchase/fixedOffer'

test('a fixed price must still match and be in date when an order opens', () => {
  const offer = fixedOffer(Date.now())
  expect(validOffer(offer, offer.expires - 1)).toBe(true)
  expect(validOffer(offer, offer.expires)).toBe(false)
  expect(validOffer({ ...offer, revision: 'changed' }, offer.issued)).toBe(false)
  expect(validOffer({ ...offer, expires: offer.expires + 1 }, offer.issued)).toBe(false)
})

test('view a completed Testnet receipt and refresh an expired price without paying', async ({ page }) => {
  test.skip(process.env.VITE_NETWORK !== 'testnet', 'uses public Testnet receipts')
  await page.setViewportSize({ width: 320, height: 680 })
  await page.clock.install()
  await page.goto('/?lang=en#/exact')
  const pay = page.getByText('Deposit 14.6848 USDC')
  await expect(pay).toBeVisible()
  await page.clock.fastForward(901000)
  await expect(pay).toHaveCount(0)
  await page.getByText('Refresh sample price').click()
  await expect(pay).toBeVisible()
  await page.getByText('View receipt for order 1673').click()
  await expect(page.getByText('All five payments verified. No change due.')).toBeVisible()
  await expect(page.locator('.quote-due')).toContainText('243.36 USDC')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await page.goto('/?lang=en#/receipt/1672')
  await expect(page.getByText('Could not verify', { exact: false })).toBeVisible()
  await expect(page.locator('.quote-due')).toHaveCount(0)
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
})
