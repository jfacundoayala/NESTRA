import { expect, test } from '@playwright/test'

/** W1 on the screen that simulates a fixed price: example USDC, written as the rest of the page writes it. */
const SAID = {
  es: { label: 'Simulación · USDC de ejemplo', unit: 'Precio de ejemplo de una unidad completa de MDF: 42,00 USDC.', deposits: ['28,08 USDC', '25,66 USDC', '30,51 USDC'], other: 'Probar otra oferta para A por 30,00 USDC', blocked: 'Pedido bloqueado', math: 'Cómo se calculó', margin: '5,48 USDC' },
  en: { label: 'Simulation · Example USDC', unit: 'Example price for a full unit of MDF: 42.00 USDC.', deposits: ['28.08 USDC', '25.66 USDC', '30.51 USDC'], other: 'Try a 30.00 USDC alternative for A', blocked: 'Order blocked', math: 'How we calculated it', margin: '5.48 USDC' },
} as const

for (const language of ['es', 'en'] as const) {
  for (const width of [320, 360]) {
    test(`the fixed price example is in USDC and fits a ${width} px phone, in ${language}`, async ({ page }) => {
      const said = SAID[language]
      await page.setViewportSize({ width, height: 680 })
      await page.goto(`/?simulation&lang=${language}#/shared-quote`)
      const quote = page.locator('.fixed-price')
      /** No amount in pesos, also in what is folded, and nothing wider than the phone. */
      const check = async () => {
        expect(await page.locator('body').evaluate((body) => body.textContent!.match(/\$|\bARS\b|\bpesos\b/gi))).toBeNull()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
      await expect(quote).toContainText(said.label)
      await expect(quote).toContainText(said.unit)
      await expect(quote.locator('.quote-due dd')).toHaveText([...said.deposits])
      // Every amount of the three projects and of the sums ends in USDC.
      for (const amount of await quote.locator('dd').allTextContents()) expect(amount).toMatch(/^\d+[.,]\d{2}\sUSDC$/)
      await check()
      await quote.locator('summary').click()
      await expect(quote.locator('details')).toContainText(said.margin)
      await check()
      await page.getByRole('button', { name: said.other, exact: true }).click()
      await expect(quote.locator('.quote-decision')).toContainText(said.blocked)
      await check()
    })
  }
}
