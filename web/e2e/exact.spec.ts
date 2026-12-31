import { expect, test } from '@playwright/test'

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
