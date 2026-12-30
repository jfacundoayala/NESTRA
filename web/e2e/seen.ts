import { expect, type Page } from '@playwright/test'

/** The amounts of the table that somebody cannot read without scrolling, because a button is on top or they are off the screen.
 *  Playwright's toBeInViewport does not see what is on top, so this asks the browser what is at both ends and in the middle of each one.
 *  The button also has 9 px of paper around it, which the browser does not report. It may only reach the empty strip under the figures. */
const covered = (page: Page) => page.evaluate(() => [...document.querySelectorAll('.last-spot td')].flatMap((cell) => {
  const words = document.createRange()
  words.selectNodeContents(cell)
  return [...words.getClientRects()].filter((r) => r.width > 1 && [r.left + 1, (r.left + r.right) / 2, r.right - 1].some((x) => [r.top + 2, r.bottom - 2].some((y) => !cell.contains(document.elementFromPoint(x, y))) || document.elementFromPoint(x, r.bottom + 5)?.closest('.last-spot :is(.cta, .ways)'))).map(() => `${cell.closest('tr')!.dataset.testid}: ${cell.textContent}`)
}))

export async function readableAmounts(page: Page) {
  // Open the separate volume breakdown when testing all five buyers.
  if (!(await page.getByTestId('maker').isVisible())) {
    await page.getByText(/^(Ver cómo se activó el descuento|See how you unlocked the discount)$/).click()
  }
  await expect(page.getByTestId('maker')).toBeVisible()
  // The five of the table, so that an empty list means that all were read.
  await expect(page.locator('.last-spot td')).toHaveCount(5)
  await expect.poll(() => covered(page), { timeout: 5_000 }).toEqual([])
  expect(await page.evaluate(() => scrollY)).toBe(0)
}
