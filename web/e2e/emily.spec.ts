import { expect, test, type Locator, type Page } from '@playwright/test'
import jsQR from 'jsqr'
import { readableAmounts } from './seen'

/** Cut has three parts, one at a time. */
const part = (page: Page, name: string) => page.getByRole('tab', { name, exact: true }).click()
/** The part that shares has three ways of buying. */
const way = (page: Page, name: 'Sumarme' | 'Crear compra' | 'Individual') => page.getByRole('group', { name: 'Cómo lo comprás' }).getByRole('button', { name }).click()
/** The material of Cut is a button with its picture, which opens all of them. */
const materialOf = (page: Page, name: string) => page.getByRole('button', { name: `Material: ${name}`, exact: true })
const chooseMaterial = async (page: Page, name: string) => {
  await page.getByRole('button', { name: /^Material: / }).click()
  await page.getByLabel('Buscar material').fill(name)
  await page.getByRole('region', { name: 'Elegí un material' }).getByRole('button').filter({ has: page.getByText(name, { exact: true }) }).click()
  await page.getByRole('button', { name: 'Usar material' }).click()
}
/** Turning the pieces and the spare one are one tap away. */
const more = (page: Page) => page.getByText('Rotación y piezas de repuesto').click()
/** What not everybody needs to read is one tap away. */
const unfold = (inside: Page | Locator, name: string) => inside.locator('.fold > summary').getByText(name, { exact: true }).click()
/** Explore shows leftover pieces, open orders or both, and the open orders also by material or by shop. */
const only = (page: Page, name: string) => page.getByRole('group', { name: /^(Tipo de publicación|Type of listing)$/ }).getByRole('button', { name, exact: true }).click()
const openBy = async (page: Page, name: string) => {
  await only(page, /^By/.test(name) ? 'Open orders' : 'Compras abiertas')
  await page.getByRole('group', { name: /^(Cómo ver las compras abiertas|How to see the open orders)$/ }).getByRole('button', { name, exact: true }).click()
}
/** A leftover piece opens in a window over Explore, and its model is one of its pictures. */
const turnIt = (page: Page) => page.getByRole('dialog').getByRole('button', { name: /^(Girar la pieza|Turn the piece)$/ }).click()
/** The two first steps of a post are right with what they bring. */
const toPrice = async (page: Page) => { for (let step = 0; step < 2; step++) await page.getByRole('button', { name: 'Continuar', exact: true }).click() }

/** The demo, step by step, on the smallest phone (docs/test-guide.md). */
test('A new quote separates three cuts, volume pricing and travel from the deposit', async ({ page }) => {
  await page.goto('/?simulation&lang=es#/last-spot')
  await expect(page.locator('.last-spot .side > table tbody tr')).toHaveCount(3)
  await expect(page.getByTestId('signShop')).toBeHidden()
  await page.getByText('Ver el descuento por volumen', {exact:true}).click()
  await expect(page.getByTestId('signShop')).toBeVisible()
  await expect(page.getByTestId('maker')).toBeVisible()
  await page.getByRole('button', {name:'Simular un precio exacto'}).click()
  await expect(page.locator('.fixed-price')).toContainText('Simulación · USDC de ejemplo')
  await expect(page.locator('.fixed-price')).toContainText('Precio de ejemplo de una unidad completa de MDF: 42,00 USDC.')
  await expect(page.locator('.quote-due dd').first()).toHaveText('28,08 USDC')
  await expect(page.locator('.quote-buyer').first()).toContainText('29,08 USDC')
  await page.locator('.quote-actions .cta').click()
  await expect(page.locator('.quote-decision')).toContainText('Simulación completa')
  await page.getByRole('button', {name:'Probar otra oferta para A por 30,00 USDC'}).click()
  await expect(page.locator('.quote-decision')).toContainText('Pedido bloqueado')
  await expect(page.locator('.quote-actions .cta')).toBeDisabled()
  await page.locator('.fixed-price summary').click()
  await expect(page.locator('.fixed-price details')).toContainText('5,48 USDC')
  await expect(page.locator('.fixed-price details')).toContainText('3,23 USDC')
  await expect(page.locator('.fixed-price details')).toContainText('3,25 USDC')
  await page.locator('.quote-actions .outline').click()
  await expect(page.locator('.quote-actions .cta')).toBeEnabled()
  await expect(page.locator('.quote-decision')).not.toContainText('Simulación completa')
})

test('A1: Emily takes the last spot, the price drops for everyone and she picks up her piece', async ({ page }) => {
  await page.goto('/#/explore')
  const favourite = page.getByRole('button', { name: /^Guardar en favoritos: / }).first()
  await favourite.click()
  await page.goto('/#/')
  await page.getByRole('button', { name: 'Probá la demo' }).click()
  await expect(page.getByTestId('units')).toHaveText('4')
  await expect(page.getByTestId('signShop')).toContainText('87,36')
  await expect(page.getByTestId('Sarah')).toContainText('espera que se complete')
  await expect(page.getByTestId('deposit')).toHaveText('Depositás20,00 USDCPodés recuperar si se completa5,32 USDC')

  // On a phone, the next step is always at hand.
  await expect(page.getByRole('button', { name: 'Depositar 20,00' })).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  await expect(page.getByTestId('units')).toHaveText('5')
  await expect(page.getByRole('button', { name: 'Ver mi compra' })).toBeInViewport({ ratio: 1 })
  // Show the three cuts first. The volume breakdown has its own disclosure.
  await expect(page.getByTestId('signShop')).toBeHidden()
  await expect(page.getByTestId('maker')).toBeHidden()
  await unfold(page, 'Ver cómo se activó el descuento')
  await expect(page.getByText(/En total, 2 .* = 5/)).toBeVisible()
  // The drop has to be seen without scrolling.
  for (const who of ['units', 'signShop', 'maker', 'Sarah', 'Mike', 'emily']) await expect(page.getByTestId(who)).toBeInViewport({ ratio: 1 })
  for (const [width, height] of [[360, 640], [375, 667], [393, 873], [360, 740]]) {
    await page.setViewportSize({ width: width!, height: height! })
    await readableAmounts(page)
  }
  await expect(page.getByTestId('signShop').locator('s')).toHaveText('87,36 USDC')
  await expect(page.getByTestId('signShop').locator('b')).toHaveText('81,12 USDC')
  // Her saving and the drop of the two orders, added up under them.
  await expect(page.getByTestId('together')).toHaveText('Entre vos y los dos negocios pagan 19,80 USDC menos.')
  // Together the three pieces cost more than a whole sheet, so the page says why.
  await unfold(page, 'Por qué baja el precio')
  await expect(page.getByText('Las tres piezas ya incluyen el corte del taller.')).toBeVisible()

  await page.getByRole('button', { name: 'Ver mi compra' }).click()
  await page.getByRole('button', { name: 'Cerrar la compra' }).click()
  await expect(page.getByText('Tu precio final es 14,68 USDC.')).toBeVisible()
  await page.getByRole('button', { name: 'Recuperar 5,32' }).click()
  await page.getByRole('button', { name: 'Simular aviso del comercio' }).click()
  await page.getByRole('button', { name: 'Ya lo retiré' }).click()
  for (const part of ['5,99', '7,56', '1,13']) await expect(page.getByText(part)).toBeVisible()
  // The buyer hears the same about the fee as the shop does.
  await expect(page.getByTestId('holds')).toContainText('En la versión que usa Stellar habrían salido del programa 13,56 USDC para el comercio y el taller. El servicio de NESTRA quedaría apartado en el programa.')
  // What would leave the program and what would stay in it, as the contract moves it.
  for (const label of ['Saldrían del programa en esta operación', 'Quedaría apartado en el programa']) await expect(page.getByText(label, { exact: true })).toBeVisible()
  await expect(page.getByTestId('paid-demo')).toHaveText('En esta simulación el comercio y el taller son inventados. Los importes están redondeados a dos decimales.')
  // Another purchase, and what she had saved is still there.
  await page.getByRole('button', { name: 'Empezar otra compra' }).click()
  await expect(page.getByTestId('units')).toHaveText('4')
  await page.goto('/#/explore')
  await expect(favourite).toHaveAttribute('aria-pressed', 'true')
})

test('A12: no screen is wider than a 360 px phone, in both languages', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  for (const language of ['es', 'en']) {
    for (const screen of ['home', 'cut', 'bulk', 'explore', 'inspire', 'last-spot', 'purchase', 'seller', 'project', 'project/materials', 'project/purchases', 'project/favourites', 'project/posts', 'project/profile', 'post', 'what-if', 'judge', 'cheat', 'agent', 'glossary', 'compare', 'happened', 'offer/eucalyptus', 'shop/dos-tablas', 'sheet/tiles-three', 'sheet/fibercement-four', 'sheet/glass-four', 'sheet/aluminium-four', 'sheet/pvc-four', 'offer/pvc', 'inspire/pvc-four', 'cut/pvc/400x300x2/1220x2440']) {
      await page.evaluate((to) => { location.hash = `/${to}` }, screen)
      await expect(page.locator('main h1')).toBeVisible()
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(extra, `${screen} (${language})`).toBeLessThanOrEqual(0)
    }
    await page.getByRole('button', { name: /View in English|Ver en español/ }).click()
  }
  expect(errors).toEqual([])
})

test('A12: with the letters at twice the size, everything still fits', async ({ page }) => {
  await page.goto('/')
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  for (const screen of ['home', 'cut', 'bulk', 'explore', 'inspire', 'last-spot', 'purchase', 'seller', 'project', 'project/materials', 'project/purchases', 'project/favourites', 'project/posts', 'project/profile', 'post', 'what-if', 'judge', 'cheat', 'agent', 'glossary', 'compare', 'happened', 'offer/eucalyptus', 'shop/dos-tablas', 'sheet/tiles-three', 'sheet/fibercement-four', 'sheet/glass-four', 'sheet/aluminium-four', 'sheet/pvc-four', 'offer/pvc', 'inspire/pvc-four', 'cut/pvc/400x300x2/1220x2440']) {
    await page.evaluate((to) => { location.hash = `/${to}` }, screen)
    await expect(page.locator('main h1')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), screen).toBeLessThanOrEqual(0)
  }
})

test('A12: with the letters at twice the size, titles, prices and options keep their words whole', async ({ page }) => {
  // Two purchases, so the profile has its filter.
  await page.goto('/#/last-spot')
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  await page.goto('/#/sheet/mdf-three')
  await page.getByRole('button', { name: 'Tomar este lugar' }).click()
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  /** The words shown on two lines. A price with its currency is one word. */
  const cut = () => page.locator('main h1, main h2, .big, .three-ways .price, .switch button, th, td b, td s, .line > b, .choice button, .minis button, .piece-row label, .steps li, .cta').evaluateAll((parts) => parts.flatMap((part) => {
    const found: string[] = []
    const texts = document.createTreeWalker(part, NodeFilter.SHOW_TEXT)
    for (let text = texts.nextNode(); text; text = texts.nextNode()) {
      for (const word of text.textContent!.matchAll(/[^ \n]+/g)) {
        const range = document.createRange()
        range.setStart(text, word.index)
        range.setEnd(text, word.index + word[0].length)
        if (new Set([...range.getClientRects()].map((line) => Math.round(line.top))).size > 1) found.push(word[0])
      }
    }
    return found
  }))
  const SEEN: [string, string, string][] = [
    ['home', '.three-ways h2', 'Una placa. Tres proyectos.'], ['cut', 'main h1', 'Plan de corte'], ['explore', 'main h1', 'Explorar'],
    ['bulk', 'main h1', 'En grupo'], ['inspire', '.hand', 'Personalizar sugerencias'], ['inspire', '.project', 'Organizador de escritorio'], ['inspire/marble-two', '.project', 'Guardar idea'], ['purchase', '.steps', 'Depositado'],
    ['last-spot', '[data-testid=signShop] b', '81,12 USDC'], ['offer/eucalyptus', '.big', '2,00 USDC'], ['offer/eucalyptus', '.minis', 'Sujetalibros'],
    ['sheet/tiles-three', '.big', '9,36 USDC'], ['project/purchases', '#part-purchases .choice', 'Completadas'],
  ]
  for (const [screen, where, text] of SEEN) {
    await page.evaluate((to) => { location.hash = `/${to}` }, screen)
    await expect(page.locator(where).first()).toContainText(text)
    expect(await cut(), screen).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), screen).toBeLessThanOrEqual(0)
  }
  // In Cut a measure is read whole in its field, also on a sheet of another size.
  await page.evaluate(() => { location.hash = '/cut' })
  await page.getByLabel('Medida de la placa').selectOption({ label: 'Otra medida' })
  await expect(page.getByLabel('Ancho de la placa')).toHaveValue('1200')
  expect(await cut()).toEqual([])
  expect(await page.locator('.piece-row input').evaluateAll((fields) => fields.filter((field) => field.scrollWidth > field.clientWidth).length)).toBe(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('A12: with the keyboard, the focus goes on where something changed', async ({ page }) => {
  const press = async (name: string) => { await page.getByRole('button', { name }).focus(); await page.keyboard.press('Enter') }
  const at = (what: string) => expect(page.locator(`${what}:focus`)).toHaveCount(1)
  await page.goto('/#/last-spot')
  await press('Depositar 20,00')
  await at('h1')
  await press('Ver mi compra')
  await at('h1')
  await press('Cerrar la compra')
  await press('Recuperar 5,32')
  await press('Simular aviso del comercio')
  page.on('dialog', (dialog) => dialog.accept())
  await press('Hay un problema')
  await expect(page.getByText('Avisaste un problema.')).toBeVisible()
  await press('Se resolvió y ya lo retiré')
  await at('.say')
  await page.goto('/#/what-if')
  await press('Que el comercio no entregue')
  await expect(page.getByText('Volvieron a vos 20,00 USDC.')).toBeVisible()
  await at('.story')
  await page.goto('/#/inspire')
  await press('+ Agregar material')
  await press('MDF')
  await expect(page.getByRole('button', { name: '+ Agregar material' })).toBeFocused()
  await expect(page.getByText('4 ideas para tus materiales')).toBeAttached()
  // Adding a material and asking the AI leave it on their buttons, and choosing another idea takes it to the ideas.
  await press('Pedir ideas a la IA')
  await expect(page.getByText('Estas son de nuestra lista.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pedir ideas a la IA' })).toBeFocused()
  await page.getByTestId('idea').nth(1).focus()
  await page.keyboard.press('Enter')
  await at('.told[aria-live]')
  await page.goto('/#/explore')
  await page.getByRole('searchbox').or(page.locator('main input:not([type=checkbox]):not([type=number])')).first().fill('zzz')
  await expect(page.getByRole('status')).toContainText('No encontramos nada así')
})

/** Puts one material on the table of Inspire, as somebody who has just opened it: it takes the place of the example. */
const pick = async (page: Page, name: string) => {
  await page.getByRole('button', { name: '+ Agregar material' }).click()
  await page.getByTestId('pick').filter({ hasText: name }).click()
}
/** The link is under the ideas, and more of them load as their end comes into view. It moves down until all are there, so they scroll to the end first. */
const leftover = async (page: Page) => {
  const link = page.getByRole('button', { name: '¿Te sobró material?' })
  await expect(async () => {
    await link.scrollIntoViewIfNeeded()
    await expect(page.getByTestId('more-ideas')).toHaveCount(0, { timeout: 1000 })
  }).toPass({ timeout: 15_000 })
  await link.click()
}
/** What they wish for is written among the preferences, which are folded at first. */
const wishIn = async (page: Page, english = false) => {
  await page.getByText(english ? 'Customize suggestions' : 'Personalizar sugerencias').click()
  return page.getByLabel(english ? 'Write what you have in mind' : 'Escribí lo que tenés en mente')
}
/** The idea shown large. The rest are small, and a tap makes one of them the large one. */
const large = (page: Page) => page.locator('.project')
const show = async (page: Page, title: string) => {
  if (!(await large(page).getByRole('heading', { name: title }).isVisible())) await page.getByTestId('idea').filter({ hasText: title }).click()
  await expect(large(page).getByRole('heading', { name: title })).toBeVisible()
  return large(page)
}

test('A17 without an AI key: Inspire starts from a posted piece, a needed one or an offcut', async ({ page }) => {
  await page.goto('/#/inspire')
  await pick(page, 'MDF')
  await expect(page.getByTestId('idea')).toHaveCount(4) // without asking
  const post = page.getByLabel('Elegí una publicación')
  await post.selectOption({ index: 1 })
  await page.getByRole('button', { name: 'Tomar este lugar' }).click()
  await expect(page.getByText('¡Último lugar!')).toBeVisible()

  await page.goto('/')
  await page.evaluate(() => sessionStorage.clear())
  await page.goto('/#/inspire')
  await pick(page, 'Acrílico')
  await page.getByRole('tab', { name: 'Piezas', exact: true }).click()
  await expect(large(page).locator('.plan .piece').first()).toBeVisible()
  await expect(page.getByText(/Usa el \d+\s% del material/).first()).toBeVisible()
  await page.getByRole('tab', { name: 'Material', exact: true }).click()
  await page.getByRole('button', { name: 'Cuidados: Acrílico' }).click()
  await page.getByRole('button', { name: 'Buscar este material' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Explorar' })).toBeVisible()

  await page.goto('/')
  await page.evaluate(() => sessionStorage.clear())
  await page.goto('/#/inspire')
  await pick(page, 'Fenólico')
  await page.getByLabel('Ancho (mm)').fill('350')
  await expect(page.getByTestId('on-table').first()).toContainText('350 × 200 × ')
  await leftover(page)
  await page.getByRole('button', { name: 'Publicar en la Materialoteca' }).click()
  await expect(page.getByRole('combobox', { name: 'Material' })).toHaveValue('plywood')
  await expect(page.getByLabel('Ancho (mm)')).toHaveValue('350')
})

test('A23: Inspire has all our materials, and each one tells its care, how not to waste it and where its leftovers go', async ({ page }) => {
  await page.goto('/#/inspire')
  const add = page.getByRole('button', { name: '+ Agregar material' })
  await add.click()
  await expect(page.locator('.families h2')).toHaveText(['Maderas', 'Plásticos', 'Vidrio', 'Metal', 'Cartón', 'Piedra, cerámica y cemento', 'Telas y cueros'])
  const materials = page.getByTestId('pick')
  await expect(materials).toHaveCount(18)
  // Each one has the picture of its sample, its two cards and ideas of that very material.
  for (let i = 0; i < 18; i++) {
    if (i) await add.click()
    const name = (await materials.nth(i).locator('b').textContent())!
    const short = name.split(' · ')[0]!.replace(' vacuno', '')
    await expect.poll(() => materials.nth(i).locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth), name).toBeGreaterThan(0)
    await materials.nth(i).click()
    await expect(page.getByTestId('on-table').first(), name).toContainText(short)
    await expect(page.getByTestId('on-table').first()).toHaveAttribute('aria-pressed', 'true')
    await expect(large(page).locator('.eyebrow')).toHaveText(short)
    await expect(page.getByTestId('idea').first()).toBeVisible()
    await page.getByRole('tab', { name: 'Material', exact: true }).click()
    await page.getByRole('button', { name: `Cuidados: ${short}` }).click()
    await expect(page.getByRole('dialog').getByRole('heading', { name })).toBeVisible()
    await expect(page.getByTestId('safe').locator('li').first()).toBeVisible()
    await expect(page.getByTestId('save').locator('li')).toHaveCount(4)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBe(360)
    if (short === 'Vidrio') {
      await expect(page.getByTestId('safe')).toContainText('No lo cortes en casa.')
      await expect(page.getByTestId('save')).toContainText('Pedí todos los cortes juntos')
      // What is left goes to somebody else, and it says who pays and what NESTRA keeps.
      const library = page.getByTestId('library')
      await page.getByRole('dialog').getByText('¿Te sobró material?').click()
      for (const text of ['otra persona lo pasa a buscar', '2,00 USDC', 'El servicio va entero a NESTRA por conectarlos y organizar la entrega.']) await expect(library).toContainText(text)
    }
    await page.evaluate(() => sessionStorage.clear())
    await page.reload()
  }
  await pick(page, 'Granito')
  await leftover(page)
  await page.getByRole('button', { name: 'Publicar en la Materialoteca' }).click()
  await expect(page.getByRole('combobox', { name: 'Material' })).toHaveValue('granite')
  await expect(page.locator('main')).toContainText('Tu sobrante queda en la Materialoteca')
  await toPrice(page)
  await page.getByLabel('Localidad, sin dirección exacta').fill('Haedo')
  await page.getByRole('button', { name: 'Publicar en la demo' }).click()
  await expect(page.getByRole('dialog')).toContainText('Quedó guardada solo en este navegador para la demo.')
  // It is found among the leftover pieces.
  await page.goto('/#/explore')
  await only(page, 'Retazos')
  await expect(page.getByText('Materialoteca', { exact: true })).toBeVisible()
  await expect(page.locator('.gallery > *').first()).toContainText('Haedo')
  await expect(page.locator('.gallery > *').first()).toContainText('Retazo · Tu publicación')
})

test('A20: Inspire makes something out of several materials, shows it apart to scale and keeps it in My Projects', async ({ page }) => {
  await page.goto('/#/inspire')
  // The example has three materials, says that it is one, and what mixes them comes first.
  await expect(page.locator('.hand h2')).toContainText('Ejemplo')
  await expect(page.locator('.hand [aria-pressed=true]').first()).toContainText('400 × 250 × 15 mm')
  await expect(large(page)).toContainText('Eucalipto + Acrílico + Cuero')
  await expect(large(page)).toContainText('Idea de ejemplo')
  await expect(page.locator('.others')).toContainText(/Portafotos.*Bandeja de escritorio.*Etiqueta de equipaje/)
  await expect(page.getByTestId('no-laser')).toHaveCount(1) // of its leather
  await expect(page.getByTestId('material-use')).toContainText('Eucalipto 48% · Acrílico 57% · Cuero 9%')
  await page.getByRole('button', { name: 'Ver plano de corte' }).click()
  await expect(page.getByRole('tab', { name: 'Piezas', exact: true })).toBeFocused()
  for (const size of ['300 × 160 mm', '240 × 80 mm', '260 × 65 mm']) await expect(large(page).locator('.plans')).toContainText(size)
  await expect(large(page).locator('.plans .piece')).toHaveCount(4)

  // Apart and together again, with the mouse or with the keyboard.
  await page.getByRole('tab', { name: 'Piezas separadas' }).click()
  const slider = page.getByRole('slider', { name: 'Separación' })
  const divider = page.getByTestId('block').nth(1)
  await expect(slider).toHaveValue('100')
  await page.getByRole('button', { name: 'Armado' }).click()
  await expect(slider).toHaveValue('0')
  await expect(divider).toHaveAttribute('transform', /^translate\(0 -?0\.0\)$/)
  await slider.focus()
  await page.keyboard.press('End')
  await expect(divider).toHaveAttribute('transform', 'translate(0 -96.0)')
  await page.getByRole('button', { name: 'Acrílico × 2' }).click()
  await expect(large(page)).toContainText('Dos divisores. 240 × 80 × 3 mm')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)

  // Something without real sizes for each part has no exploded view.
  await page.getByTestId('idea').filter({ hasText: 'Portafotos' }).click()
  await expect(large(page).getByRole('heading', { name: 'Portafotos' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Piezas separadas' })).toHaveCount(0)

  // Saved, found again and opened on the same table.
  await page.getByRole('button', { name: 'Guardar idea' }).click()
  await expect(large(page).getByRole('status')).toContainText('Está en Mis proyectos y solo en este navegador.')
  await page.getByRole('button', { name: 'Guardadas · 1' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Portafotos' }).click()
  await expect(page).toHaveURL(/#\/inspire\/eucalyptus-400x250x15,acrylic-320x210x3,leather-500x380x2\/photo-stand-set$/)
  await expect(large(page).getByRole('heading', { name: 'Portafotos' })).toBeVisible()
  await page.getByRole('button', { name: 'Guardada · Quitar' }).click()
  await expect(page.getByRole('button', { name: 'Guardadas · 0' })).toBeVisible()

  // Without the acrylic nothing promises it, and one material is always left.
  const table = page.getByTestId('on-table')
  await table.nth(1).click()
  await expect(large(page).getByRole('heading', { name: 'Bandeja de escritorio' })).toBeVisible()
  await expect(page.locator('.made')).not.toContainText('Portafotos')
  await table.nth(2).click()
  await table.nth(0).click()
  await expect(page.locator('.hand .piece-of[aria-pressed=true]')).toHaveCount(1)
})

test('Inspire: what was typed and chosen is there after going to another section', async ({ page }) => {
  await page.goto('/#/inspire')
  await pick(page, 'MDF')
  await page.getByLabel('Ancho (mm)').fill('410')
  await page.getByLabel('Espesor (mm)').fill('9')
  await (await wishIn(page)).fill('algo para mi ventana')
  await page.getByLabel('Tiempo estimado').selectOption('30')
  await page.evaluate(() => { location.hash = '/explore' })
  await expect(page.getByRole('heading', { name: 'Explorar', level: 1 })).toBeVisible()
  await page.goBack()
  await expect(page.getByTestId('on-table').first()).toContainText('410 × 200 × 9 mm')
  const wish = await wishIn(page)
  await expect(wish).toHaveValue('algo para mi ventana')
  await expect(page.getByLabel('Tiempo estimado')).toHaveValue('30')
  // No idea takes longer than that, and a size with nothing in it says what to do.
  await expect(large(page).locator('.top')).toContainText('30 min')
  await page.getByLabel('Herramientas').selectOption('sew')
  await expect(page.getByRole('heading', { name: 'No encontramos una combinación' })).toBeVisible()
  await page.getByRole('button', { name: 'Quitar filtros' }).click()
  await expect(page.getByTestId('idea').first()).toBeVisible()
})

test('A20: Inspire shows the thing finished, answers what the person asks and says what cannot be made', async ({ page }) => {
  await page.goto('/#/inspire')
  await pick(page, 'MDF')
  const wish = await wishIn(page)
  await wish.fill('una caja para regalar')
  await wish.press('Enter')
  const box = page.getByTestId('idea').filter({ hasText: 'Caja con tapa' })
  const picture = box.getByRole('img', { name: 'Caja con tapa' })
  await picture.scrollIntoViewIfNeeded()
  await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await expect(page.getByTestId('idea')).toHaveCount(1) // only what they asked for
  // WebKit can render several batches between two Playwright polls. Record each
  // size as it appears, so skipping a batch still fails the test.
  const batches = await page.evaluateHandle(() => {
    const sizes = [1]
    const observer = new MutationObserver(() => {
      const count = document.querySelectorAll('[data-testid="idea"]').length
      if (count !== sizes.at(-1)) sizes.push(count)
      if (count >= 10) observer.disconnect()
    })
    observer.observe(document.body, { childList: true, subtree: true })
    return sizes
  })
  await box.getByText('Cómo se hace').click()
  await expect(box).toContainText('Pegá las paredes largas')
  await expect(box).toContainText('Usá mascarilla')
  // Reaching the end loads the next three ideas without another button.
  const ideas = page.getByTestId('idea')
  for (const expected of [4, 7, 10]) {
    await ideas.last().evaluate(card => card.scrollIntoView({ block: 'end', behavior: 'instant' }))
    await expect.poll(() => batches.jsonValue()).toContain(expected)
  }
  expect(await batches.jsonValue()).toEqual([1, 4, 7, 10])
  await batches.dispose()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)

  for (const [question, says] of [['una silla', 'no es seguro'], ['un robot', 'Todavía no tenemos una idea'], ['sujetalibros', 'Va mejor en Eucalipto']] as const) {
    await expect(page.getByRole('button', { name: 'Pedir ideas a la IA' })).toBeEnabled()
    await wish.fill(question)
    await wish.press('Enter')
    await expect(page.getByTestId('note')).toContainText(says)
    await expect(page.getByTestId('idea')).toHaveCount(4) // and what can be made instead
  }
  await expect(page.getByRole('button', { name: 'Pedir ideas a la IA' })).toBeEnabled()
  await page.getByLabel('Ancho (mm)').fill('150')
  await wish.fill('una caja')
  await wish.press('Enter')
  await expect(page.getByTestId('note')).toContainText(/Necesitás una pieza de al menos \d+ × \d+ mm/)
  await page.getByRole('button', { name: 'Buscar otro material' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Explorar' })).toBeVisible()
})

test('I9: faux leather, tarpaulin and leather say never with a laser, each with its own reason, in both languages', async ({ page }) => {
  const told = page.getByTestId('no-laser')
  const coated = [
    'Nunca la cortes con láser Suele tener PVC y suelta gases tóxicos. Se corta con tijera o con trincheta y regla de metal. Tampoco la calientes. Avisale también a quien te la corte.',
    'Never cut it with a laser It usually has PVC in it and gives off toxic gases. It is cut with scissors or with a craft knife and a metal ruler. Do not heat it either. Tell whoever cuts it for you too.',
  ]
  const leather = [
    'Nunca cortes este cuero con láser La mayoría del cuero se curte con cromo y a simple vista no se nota. Con láser puede soltar cromo tóxico. Se corta con trincheta y regla de metal. Avisale también a quien te lo corte.',
    'Never cut this leather with a laser Most leather is tanned with chromium and you cannot tell by looking. A laser can release toxic chromium. It is cut with a craft knife and a metal ruler. Tell whoever cuts it for you too.',
  ]
  for (const [n, language] of ['es', 'en'].entries())
    for (const [screen, says] of [['sheet/fauxleather-four', coated], ['bulk/bike-bags', coated], ['cut/tarp/400x300x2/1485x735', coated], ['sheet/leather-four', leather], ['inspire/leather-two', leather]] as const) {
      await page.goto(`/?lang=${language}#/${screen}`)
      // An order opens in a window over the list, and the cards behind it have the short warning.
      await expect(screen.startsWith('bulk/') ? page.getByRole('dialog').getByTestId('no-laser') : told, `${language} ${screen}`).toHaveText(says[n]!)
    }
})

test('A22: in the made-up shops, people wait on open sheets, and taking a spot fills them', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('main h1')).toBeVisible()
  await page.evaluate(() => { location.hash = '/explore/shops' })
  await expect(page.getByTestId('shop')).toHaveCount(8)
  // The address names the shops, so it leads to them and not to the top of Explore.
  const shops = page.getByRole('heading', { name: 'Comercios con algo para compartir' })
  await expect(shops).toBeFocused()
  await expect(shops).toBeInViewport({ ratio: 1 })
  await expect(page.getByText('Comercios, personas y precios inventados para esta demo.')).toBeVisible()
  await page.getByRole('button', { name: /^Taller Norte/ }).click()
  await page.getByTestId('row').filter({ hasText: 'MDF' }).getByRole('button').first().click()
  const queue = page.getByTestId('queue')
  await expect(queue).toContainText('Faltan 2 personas')
  await expect(page.getByText('59 % menos que comprar todo')).toBeVisible()
  await expect(page.getByTestId('pretend')).toHaveCount(0) // said once, on the first screen
  await expect(page.getByTestId('uses').locator('.minis img')).toHaveCount(3) // what to make with it, in small
  await page.getByRole('button', { name: 'Tomar este lugar' }).click()
  await expect(queue).toContainText('Falta 1 persona')
  await page.reload() // it is remembered
  await page.getByRole('button', { name: 'Que llegue otra persona' }).click()
  await expect(page.getByText('Todo encajó.')).toBeVisible()
  await expect(queue.getByRole('img', { name: '3 de 3 personas' })).toBeVisible()
  await page.getByRole('button', { name: 'Probar otra vez' }).click()
  await expect(queue).toContainText('Faltan 2 personas')
  // They are found by material too, and a link to a shop that does not exist has an answer.
  await page.goto('/#/explore')
  await page.getByRole('searchbox').fill('mármol')
  await expect(page.getByTestId('row')).toHaveCount(2)
  // The boards for building and the glass have their own ideas, finished and in that very material.
  for (const [id, material, good, first] of [
    ['plywood-four', 'plywood', 'Para elevadores de notebook, cajones para plantas y sujetalibros.', 'Elevador para la notebook'],
    ['glass-four', 'glass', 'Para terrarios, pizarras y portarretratos.', 'Terrario abierto'],
    ['aluminium-four', 'aluminium', 'Para números de casa, carteles y llaveros.', 'Número para la puerta'],
    ['pvc-four', 'pvc', 'Para carteles, maquetas y cajas.', 'Base para maqueta'],
    ['tarp-four', 'tarp', 'Para bolsos, rollos para herramientas y banderines.', 'Rollo para herramientas'],
    ['leather-four', 'leather', 'Para sujetacables, tapas de cuaderno y estuches.', 'Sujetacables'],
  ] as const) {
    await page.goto(`/#/sheet/${id}`)
    const uses = page.getByTestId('uses')
    await expect(uses).toContainText(good)
    const picture = uses.locator('.minis button').filter({ hasText: first }).locator('img')
    await picture.scrollIntoViewIfNeeded()
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => `${img.naturalWidth} ${img.currentSrc}`)).toMatch(new RegExp(`^[1-9]\\d* .*-${material}\\.webp$`))
    // The button says how many there are, and there they all are.
    const all = uses.getByRole('button', { name: /^Ver las \d+ ideas/ })
    const many = Number((await all.textContent())!.match(/\d+/))
    expect(many, material).toBeGreaterThanOrEqual(6)
    await all.click()
    await expect(page.getByTestId('idea')).toHaveCount(many)
  }
  // Of a tiny piece the three there are were already in view, so the button does not count them.
  await page.evaluate(() => localStorage.setItem('nestra-simulation', JSON.stringify({ posts: [{ id: 'own-1', material: 'mdf', w: 60, h: 40, sale: false, price: '1', place: 'x' }] })))
  await page.goto('/#/home')
  await page.reload()
  await page.goto('/#/offer/own-1')
  await expect(page.getByTestId('uses').locator('.minis img')).toHaveCount(3)
  await page.getByRole('dialog').getByRole('button', { name: 'Ver ideas para esta pieza' }).click()
  await expect(page.getByTestId('idea')).toHaveCount(3)
  await page.goto('/#/shop/nobody')
  await expect(page.getByText('Ese comercio no está en la demo.')).toBeVisible()
})

test('I9: wherever PVC is cut, the page says never with a laser and why, in both languages', async ({ page }) => {
  const told = page.getByTestId('no-laser')
  const [spanish, english] = [
    'Nunca cortes PVC con láser Suelta gases tóxicos como cloro y cloruro de hidrógeno. Se corta con trincheta y regla de metal. Avisale también a quien te lo corte.',
    'Never cut PVC with a laser It gives off toxic gases such as chlorine and hydrogen chloride. It is cut with a craft knife and a metal ruler. Tell whoever cuts it for you too.',
  ]
  for (const [language, says, short] of [['es', spanish, 'Se corta con trincheta y nunca con láser.'], ['en', english, 'It is cut with a craft knife and never with a laser.']] as const) {
    // The cutting plan, a shared sheet with its cutting included, a leftover piece and Inspire.
    for (const screen of ['cut/pvc/400x300x2/1220x2440', 'sheet/pvc-four', 'offer/pvc', 'inspire/pvc-four']) {
      await page.goto(`/?lang=${language}#/${screen}`)
      // The leftover piece is in a window over the list, which has its own short notes.
      const here = screen.startsWith('offer/') ? page.getByRole('dialog').getByTestId('no-laser') : told
      await expect(here, screen).toHaveText(says)
      await expect(here, screen).toBeVisible()
    }
    // The shop that cuts it says so on each of its PVC orders and not on the cardboard one.
    await page.goto(`/?lang=${language}#/shop/papel-y-punto`)
    await expect(told).toHaveText([short, short])
    await expect(page.getByTestId('row')).toHaveCount(3)
    await page.goto(`/?lang=${language}#/compare`)
    await page.getByRole('button', { name: language === 'es' ? 'Ver las 33 opciones' : 'See all 33 options' }).click()
    // With them, the five of faux leather, tarpaulin and leather.
    await expect(told).toHaveText(Array(7).fill(short))
    // In the shops of Explore, its two orders and those five.
    await page.goto(`/?lang=${language}#/explore/shops`)
    await expect(page.getByTestId('shop').filter({ hasText: 'Papel y Punto' }).getByTestId('no-laser')).toHaveText([short, short])
    await expect(told).toHaveText(Array(7).fill(short))
    // The leftover pieces of leather and PVC say it on their cards. A search brings the orders of PVC, its leftover piece and its group order.
    await only(page, language === 'es' ? 'Retazos' : 'Offcuts')
    await expect(told).toHaveText([short, short])
    await only(page, language === 'es' ? 'Todas las publicaciones' : 'All listings')
    await page.getByRole('searchbox').fill('PVC')
    await expect(told).toHaveText([short, short, short, short])
    // Nothing of the kind on another material.
    for (const screen of ['cut/acrylic/400x300x2/1220x2440', 'sheet/aluminium-four', 'sheet/acrylic-four', 'sheet/denim-four', 'inspire/aluminium-four']) {
      await page.goto(`/?lang=${language}#/${screen}`)
      await expect(page.locator('main h1')).toBeVisible()
      await expect(told, screen).toHaveCount(0)
    }
  }
  // It comes and goes with the material chosen, without loading the page again.
  await page.goto('/?lang=es#/cut')
  await expect(told).toHaveCount(0)
  await chooseMaterial(page, 'PVC espumado')
  await expect(told).toHaveText(spanish)
  await chooseMaterial(page, 'MDF')
  await expect(told).toHaveCount(0)
})

test('I9: Inspire refuses the laser for PVC, and shows how to make each thing with a craft knife', async ({ page }) => {
  let asked = 0
  await page.route('**/api/inspire', (route) => { asked++; return route.fulfill({ json: [] }) })
  await page.goto('/?lang=es#/inspire/pvc-four')
  const wish = await wishIn(page)
  await wish.fill('carteles cortados con láser')
  await wish.press('Enter')
  await expect(page.getByTestId('note')).toContainText('Con láser no. El PVC suelta gases tóxicos. Cortalo con trincheta y regla de metal.')
  const sign = await show(page, 'Carteles para tu puesto')
  await sign.getByText('Cómo se hace').click()
  await expect(sign.locator('ol li').first()).toHaveText('Cortá los carteles con trincheta y regla de metal.')
  await expect(sign).toContainText('Nunca lo cortes con láser porque suelta gases tóxicos.')
  // That question never reaches the AI.
  expect(asked).toBe(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  // Heat too, and a thing that is not safe gets both answers.
  for (const [asks, says] of [['¿lo puedo doblar con calor?', 'No lo calientes. El PVC puede soltar gases tóxicos.'], ['una silla cortada con láser', 'Con láser no. El PVC suelta gases tóxicos. Cortalo con trincheta y regla de metal. Eso tiene que aguantar peso y con estas piezas no es seguro.'], ['una caja para guardar comida', 'Eso toca comida y estos materiales no son aptos.']] as const) {
    await wish.fill(asks)
    await wish.press('Enter')
    await expect(page.getByTestId('note')).toContainText(says)
  }
  // The same in English, asked in the most common way.
  await page.goto('/?lang=en#/inspire/pvc-four')
  const inEnglish = await wishIn(page, true)
  for (const [asks, says] of [['laser cutting', 'Not with a laser. PVC gives off toxic gases. Cut it with a craft knife and a metal ruler.'], ['can I bend it with a heat gun?', 'Do not heat it. PVC can give off toxic gases.'], ['a lunch box', 'That touches food and these materials are not safe for food.']] as const) {
    await inEnglish.fill(asks)
    await inEnglish.press('Enter')
    await expect(page.getByTestId('note')).toContainText(says)
  }
  expect(asked).toBe(0)
  // Aluminium says who cuts it and that its edges are sharp.
  await page.goto('/?lang=en#/inspire/aluminium-four')
  const number = await show(page, 'House number')
  await number.getByText('How to make it').click()
  await expect(number.locator('ol li')).toHaveText([/^Ask the workshop to cut the plaque with a guillotine\.$/, /^Wear gloves and file the edges and the corners\./, /aluminium primer and outdoor enamel/])
  await expect(number).toContainText('The edges come out sharp. Wear gloves and file them.')
})

test('I9: an idea of the AI for PVC has no steps, and still says how it is cut', async ({ page }) => {
  await page.route('**/api/inspire', (route) => route.fulfill({ contentType: 'application/json', body: ideas([{ w: 200, h: 100, count: 1 }]) }))
  await page.goto('/?lang=es#/inspire/pvc-four')
  await page.getByRole('button', { name: 'Regalo' }).click()
  const card = page.getByTestId('idea').filter({ hasText: 'Idea de la IA' })
  await expect(card).toContainText('Nunca lo cortes con láser porque suelta gases tóxicos.')
  await expect(card).toContainText('Adhesivo para PVC con la ventana abierta.')
})

test('A20: a purpose no idea of this material is for still has an answer', async ({ page }) => {
  await page.goto('/#/inspire/tiles-three')
  await page.getByRole('button', { name: 'Facultad' }).click()
  await expect(page.getByTestId('note')).toContainText('Lo que sí podés hacer')
  await expect(page.getByTestId('idea')).toHaveCount(4)
  await expect(page.getByRole('button', { name: 'Facultad' })).toBeEnabled()
  // Nor does common glass go with a hot mug.
  await page.goto('/#/inspire/glass-four')
  const wish = await wishIn(page)
  await wish.fill('posavasos para el café')
  await wish.press('Enter')
  await expect(page.getByTestId('note')).toContainText('Una taza muy caliente puede rajar un vidrio común.')
  await expect(large(page)).toContainText('Posavasos de vidrio')
})

test('A20: Inspire is a chat that remembers what was said about this piece', async ({ page }) => {
  await page.goto('/#/inspire/tiles-three')
  await page.getByRole('button', { name: 'Regalo' }).click()
  const said = page.locator('.talk .mine')
  await expect(said).toHaveText(['Regalo'])
  // While the first answer is on its way the button is off, and then Enter sends nothing: wait for the answer.
  await expect(page.getByTestId('idea')).toHaveCount(4)
  await expect(page.getByRole('button', { name: 'Pedir ideas a la IA' })).toBeEnabled()
  const wish = await wishIn(page)
  await wish.fill('una base para mi planta')
  await page.keyboard.press('Enter')
  await expect(said).toHaveText(['Regalo', 'una base para mi planta'])
  // The answer stays first even when scrolling through the chat loads more suggestions.
  await expect(page.getByTestId('idea').first()).toContainText('Base para plantas')
  await expect(page.getByTestId('idea').getByRole('heading', { name: 'Base para plantas', exact: true })).toHaveCount(1)
  await expect(page.locator('.talk')).toContainText('Te mostré posavasos, número para la puerta y base para plantas.')
  // Another material starts another chat, and going back to the first one finds what was said.
  await pick(page, 'Mármol')
  const table = page.getByTestId('on-table')
  await table.first().click()
  await expect(table.last()).toHaveAttribute('aria-pressed', 'true')
  await expect(said).toHaveCount(0)
  await table.first().click()
  await expect(said).toHaveCount(2)
})

test('A21: a card says what is for sale and nothing else, and what to make with it is inside', async ({ page }) => {
  await page.goto('/#/explore')
  const cards = page.locator('.card')
  for (const card of await cards.all()) {
    // One picture at most, the material. What it is good for would be read as part of the sale.
    expect(await card.locator('img').count()).toBeLessThanOrEqual(1)
    await expect(card).not.toContainText(/Para (hacer )?(posavasos|organizadores|mesas|estantes)/)
  }
  for (const [name, material] of [['Eucalipto', 'eucalyptus'], ['Acrílico', 'acrylic'], ['MDF', 'mdf']] as const) {
    await page.goto('/#/explore')
    await cards.filter({ hasText: name }).getByRole('button').first().click()
    // The first one of MDF is the last spot, where the material opens on request.
    if (material === 'mdf') await unfold(page, 'Mirá el material de cerca')
    // On a leftover piece the ideas are folded, so what it is and what it costs come first.
    const piece = material !== 'mdf'
    if (piece) await page.getByText('¿Qué puedo hacer con esto?').click()
    const uses = page.getByTestId('uses')
    const first = uses.locator('.minis button').first()
    await first.scrollIntoViewIfNeeded()
    await expect.poll(() => first.locator('img').evaluate((img: HTMLImageElement) => `${img.naturalWidth} ${img.currentSrc}`)).toMatch(new RegExp(`^[1-9]\\d* .*-${material}\\.webp$`))
    await expect(page.getByTestId('idea')).toHaveCount(0) // small until somebody asks
    await first.click()
    await uses.getByText('Cómo se hace').click()
    await expect(uses.locator('ol li')).toHaveCount(3)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
    await (piece ? page.getByRole('dialog').getByRole('button', { name: 'Ver ideas para esta pieza' }) : uses.getByRole('button', { name: /^Ver las \d+ ideas/ })).click()
    expect(await page.getByTestId('idea').count()).toBeGreaterThanOrEqual(6) // for that same material, without asking again
    await expect(page.locator('.inspire .eyebrow')).toHaveText(name.split(' · ')[0]!)
  }
  // Something glass cannot be, and a saved link to a post that was taken down: both have an answer.
  await page.goto('/#/inspire/glass-four')
  await (await wishIn(page)).fill('organizador')
  await page.getByRole('button', { name: 'Pedir ideas a la IA' }).click()
  await expect(page.getByTestId('note')).toContainText('Va mejor en MDF')
  await page.goto('/#/inspire/own-1')
  await expect(page.getByText('Esa publicación ya no está.')).toBeVisible()
})

const ideas = (...pieces: { w: number; h: number; count: number }[][]) =>
  JSON.stringify({ ideas: pieces.map((p, i) => ({ titleEs: `Idea ${i}`, titleEn: `Idea ${i} en`, howEs: 'Lija.', howEn: 'Sand.', pieces: p })) })

test('A17 with an AI: its ideas appear first, and one that does not fit never does', async ({ page }) => {
  let asked: unknown
  await page.route('**/api/inspire', (route) => {
    asked = route.request().postDataJSON()
    return route.fulfill({ contentType: 'application/json', body: ideas([{ w: 5000, h: 700, count: 1 }], [{ w: 200, h: 100, count: 1 }], [{ w: 100, h: 80, count: 2 }], [{ w: 90, h: 90, count: 1 }]) })
  })
  await page.goto('/#/inspire')
  await pick(page, 'MDF')
  await page.getByRole('button', { name: 'Pedir ideas a la IA' }).click()
  await expect(page.getByText('Idea de la IA')).toHaveCount(3)
  await expect(large(page)).toContainText('Idea 1')
  await expect(page.getByText('Idea 0')).toHaveCount(0)
  expect(asked).toEqual({ material: 'mdf', w: 300, h: 200, noCuts: false })
  // The ideas were for that size: with another one they go away and ours are there.
  await page.getByLabel('Ancho (mm)').fill('200')
  await expect(page.getByText('Idea de la IA')).toHaveCount(0)
  await expect(large(page)).not.toContainText('Idea 1')
  await expect(page.getByTestId('idea')).toHaveCount(4)
  // With several materials on the table it gets the first one only, and the page says so.
  await page.goto('/')
  await page.evaluate(() => sessionStorage.clear())
  await page.goto('/#/inspire')
  await page.getByRole('button', { name: 'Pedir ideas a la IA' }).click()
  await expect(page.locator('.talk')).toContainText('La IA trabaja con una pieza por vez. Pensó en Eucalipto de 400 × 250 mm.')
  expect(asked).toEqual({ material: 'eucalyptus', w: 400, h: 250, noCuts: false })
  await expect(large(page).locator('.eyebrow')).toHaveText('Eucalipto')
})

test('I5: the picture of an idea is made only when asked, says it is a concept, and may fail', async ({ page }) => {
  const one = (name: string) => ({ ai: true, title: [name, `${name} en`], how: ['Lija.', 'Sand.'], versions: [], seal: name })
  let pictures = 0
  await page.route('**/api/inspire', (route) => route.fulfill({ json: [one('Buena'), one('Mala')] }))
  await page.route('**/api/picture?*', (route) => {
    pictures++
    return route.request().url().includes('Mala') ? route.fulfill({ status: 429 }) : route.fulfill({ path: 'public/preview.png' })
  })
  await page.goto('/#/inspire')
  await pick(page, 'MDF')
  await page.getByRole('button', { name: 'Pedir ideas a la IA' }).click()
  await expect(page.getByTestId('idea')).toHaveCount(4)
  // The third is a written one: it has no picture to ask for.
  await page.getByTestId('idea').nth(3).click()
  await expect(large(page)).not.toContainText('Idea de la IA')
  await expect(page.getByRole('button', { name: 'Ver cómo quedaría' })).toHaveCount(0)
  await show(page, 'Buena')
  expect(pictures).toBe(0)
  await page.getByRole('button', { name: 'Ver cómo quedaría' }).click()
  await expect(page.getByRole('img', { name: 'Buena' })).toBeVisible()
  await expect(page.getByText('Idea conceptual hecha con IA')).toBeVisible()
  await show(page, 'Mala')
  await page.getByRole('button', { name: 'Ver cómo quedaría' }).click()
  await expect(page.getByRole('alert')).toContainText('no pudimos hacer la imagen')
  expect(pictures).toBe(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  await page.getByTestId('idea').first().screenshot({ path: 'test-results/picture.png' })
})

test('W1: every price on the page is in USDC, also in what is folded', async ({ page }) => {
  for (const [language, screens] of [['es', ['', 'bulk', 'explore', 'judge', 'compare', 'last-spot', 'shared-quote', 'cut', 'glossary', 'seller']], ['en', ['', 'bulk', 'judge', 'compare', 'shared-quote']]] as const) {
    for (const screen of screens) {
      await page.goto(`/?lang=${language}#/${screen}`)
      await expect(page.locator('main')).toContainText('USDC')
      // What each fold and each tab holds is read too.
      for (const tab of [undefined, ...await page.getByRole('tab').all()]) {
        await tab?.click()
        expect(await page.locator('body').evaluate((body) => body.textContent!.match(/\$|\bARS\b|\bpesos\b/gi)), `${language} ${screen}`).toBeNull()
      }
    }
  }
})

test('Home tells the whole purchase in four steps, for who it is and what comes back', async ({ page }) => {
  await page.goto('/?lang=es')
  await expect(page.getByText('¿Por qué pagar por más de lo que necesitás? Compartí la compra con otras personas, conseguí mejores precios y pagá solo por tu parte.')).toBeVisible()
  const how = page.getByTestId('how')
  await expect(how.getByRole('listitem')).toHaveText(['Elegís tu pieza y otras personas se llevan el resto.', 'Reservás con un depósito.', 'Cuando se completa la compra, el taller corta el material.', 'Cuando retirás tu pieza, confirmás la entrega.'])
  await expect(how).toContainText('Si el pedido no llega al mínimo a tiempo, podés pedir la devolución total desde tu compra. Para estudiantes, talleres, artistas independientes, autodidactas, emprendedores y pymes.')
  // Next to the deposit: who holds the money and what comes back. In the simulation it is what Stellar would do.
  await page.goto('/?lang=es#/last-spot')
  await expect(page.getByTestId('safe')).toHaveText('En Stellar tu dinero lo guardaría un contrato, no NESTRA. Si no se completara a tiempo, podrías pedir la devolución de los 20,00 USDC.')
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  await expect(page.getByTestId('safe')).toHaveCount(0)
})

test('W2: she always sees who has her money', async ({ page }) => {
  await page.goto('/#/last-spot')
  const holds = page.getByTestId('holds')
  await expect(holds).toContainText('Lo tenés vos. Todavía no pusiste nada.')
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  // Nothing is on Stellar here, so it says what the program would hold.
  await expect(holds).toContainText('En la versión que usa Stellar un programa tendría apartados tus 20,00 USDC.')
  await page.getByRole('button', { name: 'Ver mi compra' }).click()
  // Closing and getting the change back are two steps, and between them the page says why.
  const why = page.getByText('Son dos pasos porque cerrar fija el precio para todos y recuperar mueve solo tu dinero.')
  await expect(why).toHaveCount(0)
  for (const [button, text] of [['Cerrar la compra', '5,32 USDC que ya podrías recuperar'], ['Recuperar 5,32', 'ya tendrías de vuelta tus 5,32'], ['Simular aviso', 'guardaría 14,68'], ['Ya lo retiré', 'No quedaría nada tuyo']] as const) {
    await page.getByRole('button', { name: button }).click()
    await expect(holds).toContainText(text)
    await expect(why).toHaveCount(button === 'Cerrar la compra' ? 1 : 0)
  }
  await holds.getByText('¿Quién lo puede mover?').click()
  await expect(holds).toContainText('el árbitro es el equipo de NESTRA')
  await expect(holds).toContainText('Estas son las reglas de la versión que usa Stellar.')
})

test('E5: she can report a problem instead of confirming, and then solve it', async ({ page }) => {
  await page.goto('/#/last-spot')
  for (const button of ['Depositar 20,00', 'Ver mi compra', 'Cerrar la compra', 'Recuperar 5,32', 'Simular aviso del comercio']) await page.getByRole('button', { name: button }).click()
  // Saying no to the question changes nothing.
  page.once('dialog', (dialog) => dialog.dismiss())
  await page.getByRole('button', { name: 'Hay un problema' }).click()
  await expect(page.getByRole('button', { name: 'Ya lo retiré', exact: true })).toBeVisible()
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Hay un problema' }).click()
  await expect(page.getByText('Avisaste un problema.')).toBeVisible()
  await expect(page.getByTestId('holds')).toContainText('El árbitro solo podría pagarle al comercio o devolverte el dinero')
  await page.getByRole('button', { name: 'Se resolvió y ya lo retiré' }).click()
  await expect(page.getByText('Cómo se repartieron tus 14,68')).toBeVisible()
  // The buyer comes first: their piece and what they paid. Then who got paid.
  await expect(page.locator('.say')).toHaveText('Listo, el material es tuyo. Pagaste 14,68 USDC por tu pieza en vez de 43,68 USDC por el material entero.')
  await expect(page.locator('.split')).toContainText('Cobraron el comercio y el taller.')
})

test('W4: the sheet has a link, a WhatsApp message and a QR', async ({ page }) => {
  await page.goto('/#/last-spot')
  await page.getByText('Compartir esta placa').click()
  // It opens in the language of who sends it. Nobody asked for the simulation here, so it does not say so.
  const link = new URL('/?lang=es#/last-spot', page.url()).href
  const message = new URL((await page.getByRole('link', { name: /Enviar invitación|Send invitation/ }).getAttribute('href'))!).searchParams.get('text')!
  expect(message.endsWith(link)).toBe(true)
  for (const part of ['14,68', '22,00', '43,68', '40,56', 'Falta 1 persona']) expect(message).toContain(part)
  await expect(page.locator('.qr')).toBeVisible()
  // Read from the picture itself, like the camera of a phone.
  const { pixels, side } = await page.locator('.qr').evaluate((qr: HTMLImageElement) => {
    const side = 300
    const paper = Object.assign(document.createElement('canvas'), { width: side, height: side }).getContext('2d')!
    paper.drawImage(qr, 0, 0, side, side)
    return { side, pixels: [...paper.getImageData(0, 0, side, side).data] }
  })
  expect(jsQR(new Uint8ClampedArray(pixels), side, side)?.data).toBe(link)
  const head = await (await page.request.get('/')).text()
  expect(head).toMatch(/og:image" content="https:\/\/[^"]+\/preview\.png"/)
  expect(head).not.toContain('%SITE%')
  for (const icon of ['/nestra-isotype.svg', '/nestra-isotype-48.png', '/nestra-isotype-180.png']) {
    expect(head).toContain(`href="${icon}"`)
    expect((await page.request.get(icon)).headers()['content-type'], icon).toMatch(/^image\//)
  }
  expect((await page.request.get('/preview.png')).headers()['content-type']).toBe('image/png')
})

test('W5: the visitor makes it fail and the money comes back', async ({ page }) => {
  await page.goto('/#/last-spot')
  await page.getByRole('button', { name: '¿Y si algo sale mal?' }).click()
  await page.getByRole('button', { name: 'Que el comercio no entregue' }).click()
  await expect(page.getByText('Volvieron a vos 20,00 USDC. El comercio no cobró.')).toBeVisible()
  await page.getByRole('button', { name: 'Que no se complete el grupo' }).click()
  await expect(page.getByText('Volvieron a Ana 58,00 USDC.')).toBeVisible()
  await expect(page.getByText('Volvieron a Juan 32,00 USDC.')).toBeVisible()
})

/** The lines of the judge mode, as the simulation tells them. */
const RUN_LINES = [
  'María tiene una cuenta de prueba con 20,00 USDC. Queda un lugar en el grupo.', 'María depositó 20,00 USDC.',
  'El grupo se completó. El precio por placa bajó de 43,68 USDC a 40,56 USDC para todos.', 'La compra se cerró a 40,56 USDC por placa.',
  'Volvieron a María 5,32 USDC. Su pieza cuesta 14,68 USDC.', 'El comercio avisó que está listo. Es un programa nuestro y todavía no cobró.',
  'María confirmó el retiro. El comercio y el taller cobraron 13,56 USDC.', 'María depositó 20,00 USDC en otra compra. El plazo es de segundos.',
  'Venció el plazo y el comercio no entregó.', 'Volvieron a María 20,00 USDC, todo lo que puso. El comercio no cobró.',
]

test('W12: one tap plays a whole purchase and one that fails, line by line, and leaves the visitor’s own alone', async ({ page }) => {
  await page.goto('/#/last-spot')
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  await expect(page.getByTestId('units')).toHaveText('5')
  const saved = () => page.evaluate(() => localStorage.getItem('nestra-simulation'))
  const before = await saved()
  await page.getByRole('contentinfo').getByRole('link', { name: 'Para el jurado' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Ver la demo automática' })).toBeFocused()
  const start = page.locator('.run .cta')
  // Who taps and whose the others are is read before the button, and nothing starts by itself.
  const who = page.getByText('La demo simula al comercio, al taller y a los demás compradores.')
  expect((await who.boundingBox())!.y).toBeLessThan((await start.boundingBox())!.y)
  await expect(start).toBeInViewport({ ratio: 1 })
  await expect(page.getByText('Dura alrededor de un minuto')).toHaveCount(0)
  const lines = page.getByTestId('run').locator('li')
  await expect(lines).toHaveCount(0)

  // A screen reader hears each line once: it is added once, whole, and never written again.
  await page.getByTestId('run').evaluate((run) => {
    const heard: string[] = []
    Object.assign(window, { heard })
    new MutationObserver((changes) => {
      for (const { type, addedNodes, removedNodes } of changes) {
        if (type === 'characterData' || removedNodes.length) heard.push('changed')
        for (const one of addedNodes) heard.push(...(one instanceof HTMLOListElement ? [...one.children] : [one]).map((part) => part.textContent!.replaceAll('\u00a0', ' ').trim()))
      }
    }).observe(run, { childList: true, characterData: true, subtree: true })
  })
  // With the keyboard, and the focus stays where it was.
  await start.focus()
  await page.keyboard.press('Enter')
  await expect(start).toHaveText('Está pasando…')
  await expect(page.getByTestId('doing')).toHaveText('Paso 1 de 10 · Preparando una compra de prueba…')
  await page.keyboard.press('Enter') // while it runs it does not start another one
  await expect(page.getByTestId('doing')).toHaveText('Paso 9 de 10 · Esperando que venza el plazo para pedir la devolución…')
  await expect(lines).toHaveText(RUN_LINES)
  await expect(start).toHaveText('Verlo otra vez')
  await expect(start).toBeFocused()
  expect(await page.evaluate(() => (window as unknown as { heard: string[] }).heard)).toEqual([...RUN_LINES.slice(0, 7), 'Ahora una que falla', ...RUN_LINES.slice(7)])
  // The last line arrives at the foot of a small phone without scrolling.
  await expect(lines.last()).toBeInViewport({ ratio: 1 })
  await expect(start).toBeInViewport({ ratio: 1 })

  // Nothing was on Stellar, so there is nothing to link, and the foot of the page says what this is.
  await expect(page.locator('.run').getByRole('link')).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText('Red de prueba de Stellar')
  await expect(page.getByRole('contentinfo')).toContainText('Simulación en tu navegador · Sin dinero real')
  await expect(page.getByTestId('doing')).toHaveCount(0)
  expect(await saved()).toBe(before)
})

test('W12: the run goes on while the visitor looks at something else, fits on a phone and never moves whoever is reading', async ({ page }) => {
  await page.goto('/?lang=en#/judge')
  const lines = page.getByTestId('run').locator('li')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(lines).not.toHaveCount(0)
  await page.getByRole('link', { name: 'Glossary' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Glossary' })).toBeVisible()
  await page.goBack()
  // The same run, not a new one: its button is still busy and the lines go on from where they were.
  await expect(page.getByRole('button', { name: 'In progress…' })).toBeVisible()
  await expect(lines).not.toHaveCount(0)
  await page.evaluate(() => scrollTo(0, 0))
  await expect(lines).toHaveCount(10)
  await expect(page.getByRole('heading', { level: 2, name: 'Now one that fails' })).toBeVisible()
  await expect(lines.nth(2)).toHaveText('The group filled up. The price per unit went from 43.68 USDC to 40.56 USDC for everyone.')
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  // Again, from the start. Whoever scrolls up to read stays there. Two taps in the same instant, as a program makes them, start one run.
  const again = page.getByRole('button', { name: 'Watch it again' })
  await again.evaluate((button: HTMLButtonElement) => { button.click(); button.click() })
  await expect(lines).toHaveCount(1)
  await page.evaluate(() => scrollTo(0, 0))
  // The other language is another region, so a screen reader does not hear again the lines that were already there.
  const region = await page.getByTestId('run').elementHandle()
  await page.getByRole('button', { name: /Ver en español/ }).click()
  await expect(lines.first()).toHaveText(RUN_LINES[0]!)
  expect(await region!.evaluate((old) => old.isConnected)).toBe(false)
  await expect(again).toHaveCount(0)
  await expect(lines).toHaveText(RUN_LINES)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.waitForTimeout(1500)
  await expect(lines).toHaveCount(10)
})

test('Judge: under the run, the real case, the saving and the gains are read one at a time, in both languages', async ({ page }) => {
  await page.goto('/#/judge')
  const [real, problem, gains] = [page.getByTestId('case'), page.getByTestId('problem'), page.getByTestId('gains')]
  // The run comes first. Then what they can do on their own.
  await expect(page.getByRole('group', { name: 'Probalo vos' }).getByRole('button')).toHaveText(['Probá la demo', '¿Y si algo sale mal?', 'Intentá hacer trampa', 'Comprar con tu agente de IA'])
  expect((await page.locator('.run .cta').boundingBox())!.y).toBeLessThan((await page.getByRole('tablist').boundingBox())!.y)

  await expect(real.getByRole('heading')).toHaveText(['¿Por qué pagar por material que no vas a usar?', 'La historia detrás de NESTRA', '¿Y si lo que a nosotros nos sobraba era exactamente lo que otra persona necesitaba?', 'Qué nos contaron otros estudiantes'])
  await expect(real.getByRole('img', { name: /El proyecto universitario de Lucía, una estación portátil/ })).toBeVisible()
  await expect(real).toContainText('Aunque los 12 cortes fueron gratuitos, los viajes sumaron un costo importante al de la madera.')
  // What the others answered, without saying who.
  await expect(real.getByRole('row')).toHaveText(['MaterialCompraSobrante', 'MDFTuvo que comprar la placa completaEstá en su casa sin uso', 'Cartón grisCompra de más por si se equivocaTiró lo chico y guarda lo grande', 'Plástico corrugadoSe arregló con lo que teníaNada. No le alcanzó'])
  await expect(real).toContainText('Son tres experiencias iniciales. Queremos probar la propuesta con más estudiantes de diseño y arquitectura de Resistencia.')
  await expect(real.getByRole('link', { name: 'Leer las notas de campo, en inglés' })).toHaveAttribute('href', 'https://github.com/jfacundoayala/nestra/blob/main/docs/field-notes.md')
  await expect(real.getByTestId('supplier-evidence')).toHaveCount(0)
  await expect(problem).toBeHidden()

  await part(page, 'El ahorro')
  await expect(real).toBeHidden()
  await checkSavings(problem, false)
  await expect(page.getByTestId('problem-alone')).toContainText('43,68 USDC')
  await expect(page.getByTestId('problem-with')).toContainText('14,68 USDC')

  await part(page, 'Lo que ganás')
  await expect(gains.locator('li b')).toHaveText(['Dinero', 'Dinero inmovilizado', 'Espacio', 'Traslado', 'Tiempo', 'Desperdicio'])
  await gains.getByText('Y del otro lado del mostrador').click()
  await gains.getByRole('button', { name: 'Ver el lado del comercio' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Lado del comercio' })).toBeVisible()
  // Whoever comes back finds the part that was open.
  await page.goBack()
  await expect(gains).toBeVisible()

  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(page.getByRole('tab')).toHaveText(['The real case', 'The saving', 'What you gain'])
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    for (const name of ['The real case', 'The saving', 'What you gain']) {
      await part(page, name)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${name} ${width}`).toBeLessThanOrEqual(0)
    }
  }
})

test('Judge: the sheet beside the run fills up and its price drops with the lines', async ({ page }) => {
  await page.goto('/?lang=en#/judge')
  await expect(page.getByTestId('units')).toHaveText('4')
  await expect(page.getByRole('img', { name: /Open spot 460 × 304 mm/ })).toBeVisible()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.getByTestId('run').locator('li')).toHaveCount(10)
  await expect(page.getByTestId('units')).toHaveText('5')
  await expect(page.locator('.counter')).toContainText('40.56 USDC per unit')
  await expect(page.getByRole('img', { name: /Mary 460 × 304 mm/ })).toBeVisible()
})

test('W13: in the simulation the page says that cheating proves nothing, and shows no answer', async ({ page }) => {
  await page.goto('/#/judge')
  await page.locator('main').getByRole('button', { name: 'Intentá hacer trampa' }).click()
  const title = page.getByRole('heading', { level: 1, name: 'Intentá hacer trampa' })
  await expect(title).toBeFocused()
  const main = page.locator('main')
  await expect(main).toContainText('Esto es una simulación y acá hacer trampa no prueba nada. El que tiene que decir que no es el contrato de verdad.')
  await expect(main.locator('li')).toHaveText([
    'Quedarte con el lugar de otra persona', 'Tomar el lugar libre pagando 1,00 USDC en vez de 20,00 USDC', 'Pagar con el dinero de alguien que no firmó',
    'Cobrar dos veces la misma devolución', 'Hacer que el comercio cobre dos veces el mismo pedido', 'Cerrar la compra antes de su fecha',
  ])
  await expect(main).toContainText('node scripts/judge.mjs')
  // Nothing to tap but the way back, and no no that nobody said.
  await expect(main.getByRole('button')).toHaveText(['← Volver'])
  await expect(main).not.toContainText(/El contrato dijo que no|Error \d|preguntas van al contrato/)
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  await page.setViewportSize({ width: 320, height: 640 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  // The other two ways in.
  await page.goto('/#/what-if')
  await main.getByRole('button', { name: 'Intentá hacer trampa' }).click()
  await expect(title).toBeVisible()
  await page.goto('/#/')
  await page.getByRole('contentinfo').getByRole('link', { name: 'Intentá hacer trampa' }).click()
  await expect(title).toBeVisible()
})

test('A18: a part dragged onto another, or out of the sheet, is refused', async ({ page }) => {
  await page.goto('/#/what-if')
  const panel = page.getByTestId('OnTop')
  const check = panel.getByRole('button', { name: 'Revisar el plano' })
  await check.click()
  await expect(panel).toContainText('Plano aprobado')
  // The piece is theirs, and what can be dragged says it is a group and not a picture.
  await expect(panel.getByRole('group', { name: /^Plano de la placa de 1200 × 800 mm\. .*Vos 460 × 304 mm/ })).toBeVisible()
  await expect(panel.getByRole('button', { name: 'Encimar tu pieza con la de Juan' })).toBeVisible()
  const emily = panel.getByText('Vos', { exact: true })
  const drag = async (dx: number, dy: number) => {
    await emily.scrollIntoViewIfNeeded()
    const box = (await emily.boundingBox())!
    await page.mouse.move(box.x + 20, box.y + 20)
    await page.mouse.down()
    await page.mouse.move(box.x + 20 + dx, box.y + 20 + dy, { steps: 4 })
    await page.mouse.up()
  }
  await drag(0, -50)
  await expect(panel).not.toContainText('Plano aprobado')
  await check.click()
  await expect(panel).toContainText('Plano rechazado. Dos piezas se pisan')
  await panel.getByRole('button', { name: 'Volver al plano original' }).click()
  await drag(200, 0)
  await check.click()
  await expect(panel).toContainText('Plano rechazado. Una pieza se sale')
  await expect(panel).toContainText('En esta simulación lo revisa la página')
  await panel.screenshot({ path: 'test-results/ontop.png' })
})

test('W6: it opens in English whatever the browser speaks, and a link can choose', async ({ browser }) => {
  for (const [locale, address, lang] of [['es-AR', '/', 'en'], ['en-US', '/', 'en'], ['pt-BR', '/', 'en'], ['es-AR', '/?lang=en', 'en'], ['es-AR', '/?lang=es', 'es'], ['en-US', '/?lang=es', 'es']]) {
    // Nobody chose a language before.
    const context = await browser.newContext({ locale, storageState: { cookies: [], origins: [] } })
    const page = await context.newPage()
    await page.goto(address!)
    await expect(page.locator('html')).toHaveAttribute('lang', lang!)
    await expect(page.locator('h1')).toContainText(lang === 'es' ? 'Comprá lo justo' : 'Buy what you need')
    await context.close()
  }
})

test('W6: the language somebody chose stays, even over the link they came with', async ({ page }) => {
  await page.goto('/?lang=es')
  await expect(page).toHaveTitle('NESTRA · Comprá entre varios y pagá solo tu parte')
  await page.getByRole('button', { name: 'View in English' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.getByRole('button', { name: 'Cut', exact: true }).click()
  await expect(page).toHaveTitle('Cut plan · NESTRA')
  // Whoever does not use a mouse starts at the new screen.
  await expect(page.getByRole('heading', { name: 'Cut plan' })).toBeFocused()
  // Changing the language also changes the address, and Back still goes back.
  await page.goto('/?lang=es#/explore')
  await page.getByRole('button', { name: 'Cortes', exact: true }).click()
  await page.getByRole('button', { name: 'View in English' }).click()
  await page.goBack()
  await expect(page).toHaveTitle('Explore · NESTRA')
  // That address asked for the language they left, so it no longer does.
  await expect(page).not.toHaveURL(/lang=/)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('the foot of the page leads to the video and the code', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Código' })).toHaveAttribute('href', 'https://github.com/jfacundoayala/nestra')
  const video = page.getByRole('link', { name: 'Video' })
  for (const language of ['es', 'en']) {
    if (language === 'en') await page.getByRole('button', { name: 'View in English' }).click()
    await expect(video).toHaveAttribute('href', `/video/nestra-demo-en.mp4`)
    expect((await page.request.head((await video.getAttribute('href'))!)).headers()['content-type']).toBe('video/mp4')
  }
})

test('W10: a cut plan travels in its link', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari does not let a test read the clipboard')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#/cut')
  await chooseMaterial(page, 'Acrílico')
  await page.getByLabel('Ancho').first().fill('300')
  await page.getByLabel('Cant.').last().fill('2')
  await more(page)
  await page.getByLabel('Permitir giro').check()
  await part(page, 'Compartir material')
  await page.getByRole('button', { name: 'Copiar un link a este dibujo' }).click()
  await expect(page.getByRole('status')).toHaveText('Enlace copiado ✓')
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toMatch(/\/\?lang=es#\/cut\/acrylic\/300x760,460x456,460x304x2\/turn$/)
  // What was copied is that plan, and not the next one.
  await part(page, 'Piezas')
  await page.getByLabel('Permitir giro').uncheck()
  await expect(page.getByRole('status')).toHaveText('')
  const other = await context.newPage()
  await other.goto(link)
  await expect(materialOf(other, 'Acrílico')).toBeVisible()
  await expect(other.getByLabel('Ancho').first()).toHaveValue('300')
  // What the plan has is in sight, without opening anything.
  await expect(other.getByLabel('Permitir giro')).toBeVisible()
  await expect(other.getByLabel('Permitir giro')).toBeChecked()
  // It came from somebody else, so it says that nothing was reserved or paid.
  const sent = other.getByTestId('from-link')
  await expect(sent).toHaveText('Este plan vino en un link. Cambialo como quieras. Abrirlo no reservó ni pagó nada.')
  await other.goto(link.replace('lang=es', 'lang=en'))
  await expect(sent).toHaveText('This plan came in a link. Change it as you like. Opening it did not reserve or pay for anything.')
  await other.goto(link)
  // Their own plan and the one of the demo need no notice.
  await expect(page.getByTestId('from-link')).toHaveCount(0)
  await other.goto('/#/cut/mdf/690x760,460x456,460x304')
  await expect(other.locator('.preview .plan')).toBeVisible()
  await expect(sent).toHaveCount(0)
  await other.goto('/#/cut/gold/1x1')
  await expect(other.getByRole('status')).toContainText('no trae un plan')
  await other.getByRole('button', { name: 'View in English' }).click()
  await expect(other.getByRole('status')).toContainText('We could not read a plan')
})

test('the cut plan follows the sheet somebody chooses, and its link too', async ({ page, context }) => {
  const size = page.getByLabel('Medida de la placa')
  const thickness = page.getByLabel('Espesor')
  await page.goto('/#/cut')
  // Nothing changed: the sheet of the demo, as before.
  await expect(size).toHaveValue('demo')
  await expect(page.getByText('Usamos una medida de ejemplo. Podés ingresar la de tu comercio.')).toBeVisible()
  await expect(page.getByText('Medidas del plano en mm · Margen y separación de 10 mm')).toBeVisible()
  await expect(page.getByTestId('cut-by-shop')).toHaveCount(0)
  await expect(page.locator('.preview .big')).toHaveText('91,0 %')
  await part(page, 'Compartir material')
  await way(page, 'Sumarme')
  await expect(page.getByRole('button', { name: 'Ver el último lugar' })).toBeVisible()
  await part(page, 'Piezas')
  // MDF is offered in the thicknesses we know it is sold in, and each one brings the sheet that is published in it.
  await expect(thickness.locator('option')).toHaveText(['3\u00a0mm', '5,5\u00a0mm', '18\u00a0mm'])
  await thickness.selectOption('5.5')
  await expect(size.locator('option')).toHaveText(['1830 × 2600 mm · MDF 5,5 mm', 'Otra medida'])
  await expect(page.getByText('Medida que publica Sodimac en su web para MDF 5,5 mm.')).toBeVisible()
  // A size published for one material is never offered for another. Changing the material brings its own.
  await expect(materialOf(page, 'MDF')).toBeVisible()
  await chooseMaterial(page, 'Acrílico')
  await expect(thickness.locator('option')).toHaveText(['3\u00a0mm'])
  await expect(size).toHaveValue('demo')
  await size.selectOption('acrylic')
  await expect(page.getByText('Medida que publica Mayorista de Acrílicos en su web para Acrílico 3 mm.')).toBeVisible()
  await chooseMaterial(page, 'Melamina blanca')
  await size.selectOption('board-18')
  await expect(thickness).toHaveValue('18')
  // MDF is sold in that size too, in that thickness, so the sheet stays.
  await chooseMaterial(page, 'MDF')
  await expect(size).toHaveValue('board-18')
  await expect(thickness).toHaveValue('18')
  // Aluminium and PVC come in the sheets two other shops publish.
  await chooseMaterial(page, 'Chapa de aluminio')
  await size.selectOption({ label: '1000 × 2000 mm · Chapa de aluminio 1 mm' })
  await expect(page.getByText('Medida que publica Alumina Argentina en su web para Chapa de aluminio 1 mm.')).toBeVisible()
  // The sheet is drawn as the metal it is, and who cuts it is said.
  await expect(page.locator('.preview .plan')).toHaveClass(/\baluminium\b/)
  await expect(page.getByTestId('cut-by-shop')).toContainText('Los cortes los hace el taller con guillotina. Los bordes quedan filosos.')
  await chooseMaterial(page, 'PVC espumado')
  await size.selectOption({ label: '1220 × 2440 mm · PVC espumado 3 mm' })
  await expect(page.getByText('Medida que publica Polgraf en su web para PVC espumado 3 mm.')).toBeVisible()
  await expect(page.locator('.preview .plan')).toHaveClass(/\bpvc\b/)
  await expect(page.getByTestId('cut-by-shop')).toHaveCount(0)
  // Acrylic measures the same, so changing the material changes the shop and not the sheet.
  await chooseMaterial(page, 'Acrílico')
  await expect(size).toHaveValue('acrylic')
  await expect(page.getByText('Medida que publica Mayorista de Acrílicos en su web para Acrílico 3 mm.')).toBeVisible()
  await chooseMaterial(page, 'MDF')
  await thickness.selectOption('5.5')
  await expect(size).toHaveValue('mdf-5')
  await expect(page.locator('.preview .big')).toHaveText('18,4 %')
  await part(page, 'Compartir material')
  await way(page, 'Sumarme')
  await expect(page.getByRole('button', { name: 'Ver el último lugar' })).toHaveCount(0)
  await part(page, 'Piezas')
  await expect(page.locator('.preview .plan')).toHaveAttribute('style', /aspect-ratio: 0\.70/)
  // Any other sheet, typed. The largest piece fits in it only when turned.
  await size.selectOption('other')
  await page.getByLabel('Ancho de la placa').fill('2000')
  await page.getByLabel('Alto de la placa').fill('720')
  await expect(page.getByText('Entra si permitís girar las piezas.')).toBeVisible()
  await more(page)
  await page.getByLabel('Permitir giro').check()
  await expect(page.locator('.preview .big')).toHaveText('60,7 %')
  // The fields carry the real limits, and what is wrong is said next to them.
  const width = page.getByLabel('Ancho de la placa')
  await expect(width).toHaveAttribute('min', '100')
  await expect(width).toHaveAttribute('max', '5000')
  await expect(width).not.toHaveAttribute('aria-invalid')
  await width.fill('50')
  await expect(page.locator('#sheet-wrong')).toHaveText('La placa tiene que medir entre 100 y 5000 mm por lado.')
  for (const field of [width, page.getByLabel('Alto de la placa')]) {
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    await expect(field).toHaveAccessibleDescription(/^Cargá la medida que publica tu comercio\. De 100 a 5000 mm por lado\. La placa tiene que medir entre 100 y 5000 mm por lado\.$/)
  }
  await expect(page.getByText('Corregí la medida de la placa para ver el plano.')).toBeVisible()
  await part(page, 'Compartir material')
  await expect(page.getByRole('button', { name: 'Copiar un link a este dibujo' })).toBeDisabled()
  await part(page, 'Piezas')
  // A sheet too long for its width has a plan nobody could read, so it is refused too.
  await width.fill('4500')
  await expect(page.locator('#sheet-wrong')).toHaveText('El lado largo puede medir hasta 6 veces el corto. Con más no se puede leer el plano.')
  await expect(page.getByRole('button', { name: 'Guardar' })).toBeDisabled()
  await width.fill('4320')
  await expect(page.locator('#sheet-wrong')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Guardar' })).toBeEnabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  // The link brings the sheet. One from before opens on the sheet of the demo.
  const other = await context.newPage()
  await other.goto('/#/cut/mdf/900x1285x4/1830x2750')
  await expect(other.getByLabel('Medida de la placa')).toHaveValue('board-18')
  await expect(other.getByLabel('Espesor')).toHaveValue('18')
  await expect(other.locator('.preview .plan').locator('.piece')).toHaveCount(4)
  await other.goto('/#/cut/pvc/400x300x2/1220x2440')
  await expect(other.getByLabel('Medida de la placa')).toHaveValue('pvc')
  await other.goto('/#/cut/mdf/900x1285x4/2000x3000')
  await expect(other.getByLabel('Ancho de la placa')).toHaveValue('2000')
  await other.goto('/#/cut/mdf/690x760,460x456,460x304')
  await expect(other.getByLabel('Medida de la placa')).toHaveValue('demo')
  await expect(other.locator('.preview .big')).toHaveText('91,0 %')
})

test('S1: the shop sees its side of the same purchase, and says from there that it is ready', async ({ page }) => {
  const seller = () => page.getByRole('button', { name: 'Ver el lado del comercio' }).click()
  const collects = (who: string) => page.getByTestId(`collects-${who}`)
  await page.goto('/#/last-spot')
  // Before the last spot: four sheets, and what the fifth adds.
  await seller()
  await expect(page.getByRole('heading', { level: 1, name: 'Lado del comercio' })).toBeVisible()
  await expect(page.getByText('Ejemplo con un comercio, un taller y personas inventados.', { exact: true })).toBeVisible()
  await expect(page.getByText('Hay 4 placas pedidas. En la versión que usa Stellar el programa ya guardaría 264,72 USDC.')).toBeVisible()
  await expect(page.getByText('Falta un lugar para vender la quinta. Con ese lugar el comercio pasa de 161,28 USDC a 187,20 USDC.')).toBeVisible()
  await expect(collects('workshop')).toContainText('0,00 USDCLa placa compartida todavía no está completa')
  await expect(page.getByTestId('buyer-emily')).toContainText('Lugar libre')
  await expect(page.getByTestId('buyer-emily')).toContainText('todavía nadie')
  await page.getByRole('button', { name: 'Ver el último lugar' }).click()
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  await seller()
  await expect(page.getByText('Las 5 placas están pedidas. En la versión que usa Stellar el programa ya guardaría 284,72 USDC antes de cortar.')).toBeVisible()
  await expect(page.getByText('243,36 USDC son de la compra y 41,36 USDC vuelven a quienes pusieron de más.')).toBeVisible()
  for (const [who, sum] of [['shop', '187,20'], ['workshop', '37,44'], ['nestra', '18,72']] as const) await expect(collects(who)).toContainText(`${sum} USDCSi se cierra así`)
  for (const part of ['14,68', '5,99', '7,56', '1,13']) await expect(page.getByTestId('your-part')).toContainText(`${part} USDC`)
  await expect(page.getByTestId('buyer-signShop')).toContainText('87,36 USDCApartado')
  await expect(page.getByTestId('buyer-emily')).toContainText('Vos')
  for (const fact of ['Precio desde 5 placas39,00 USDC', 'Máximo por persona2 placas', 'EntregaHasta 7 días después de la fecha de cierre publicada', 'Servicio de NESTRA4 % de cada lado']) await expect(page.locator('.facts')).toContainText(fact)
  // The shop cannot say it is ready before the purchase closes.
  await expect(page.getByRole('button', { name: 'Simular aviso del comercio' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Ver mi compra' }).click()
  await page.getByRole('button', { name: 'Cerrar la compra' }).click()
  await page.getByRole('button', { name: 'Recuperar 5,32' }).click()
  await seller()
  await expect(page.getByText('Compra cerrada. En la versión que usa Stellar el programa guardaría 279,40 USDC mientras se preparan los pedidos.')).toBeVisible()
  await expect(collects('shop')).toContainText('187,20 USDCPor cobrar')
  // With the keyboard, and the focus goes on to what changed.
  await page.getByRole('button', { name: 'Simular aviso del comercio' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Listo para retirar. En la versión que usa Stellar el programa guardaría 279,40 USDC hasta que cada persona retire.')).toBeVisible()
  await expect(page.locator('.say:focus')).toHaveCount(1)
  await expect(page.getByRole('listitem').filter({ hasText: 'Listo para retirar' })).toHaveAttribute('aria-current', 'step')
  // A problem puts only that part on hold.
  await page.getByRole('button', { name: 'Ver mi compra' }).click()
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Hay un problema' }).click()
  await seller()
  await expect(page.getByText('Alguien avisó un problema. Solo esa parte queda en espera.')).toBeVisible()
  await expect(collects('shop')).toContainText('187,20 USDCPor cobrar 181,21 USDCEn espera 5,99 USDC')
  await expect(page.getByTestId('buyer-emily')).toContainText('20,00 USDCEn espera')
  await page.getByRole('button', { name: 'Ver mi compra' }).click()
  await page.getByRole('button', { name: 'Se resolvió y ya lo retiré' }).click()
  await seller()
  await expect(page.getByText('Listo. Cobraron el comercio y el taller.')).toBeVisible()
  await expect(collects('shop')).toContainText('187,20 USDCCobró')
  await expect(collects('workshop')).toContainText('37,44 USDCCobró')
  await expect(collects('nestra')).toContainText('18,72 USDCApartado en el programa')
  await expect(page.getByTestId('buyer-signShop')).toContainText('Pagó 81,12 USDC')
  await expect(page.getByRole('listitem').filter({ hasText: 'Cobrado' })).toHaveAttribute('aria-current', 'step')
  // A simulation has nothing to prove and nothing to read again.
  await expect(page.locator('.proofs')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Actualizar' })).toHaveCount(0)
  // The same in English, and with the letters at twice the size nothing sticks out.
  await page.getByRole('button', { name: /View in English/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'The shop’s side' })).toBeVisible()
  await expect(page.getByText('Simulation in your browser · No real money')).toBeVisible()
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('S1: the shop of the demo leads to its side, and a made-up shop without a purchase does not', async ({ page }) => {
  await page.goto('/#/shop/taller-norte')
  await page.getByRole('button', { name: 'Ver el lado del comercio' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Lado del comercio' })).toBeVisible()
  // Back goes to where she was, not always to the purchase.
  await page.getByRole('button', { name: '← Volver' }).click()
  await expect(page).toHaveURL(/#\/shop\/taller-norte$/)
  await page.goto('/#/shop/dos-tablas')
  await expect(page.locator('main h1')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ver el lado del comercio' })).toHaveCount(0)
})

test('S1: a link straight to the shop\'s side goes back to the last spot, and the simulation claims nothing it has not', async ({ page }) => {
  await page.goto('/#/seller')
  // The time to deliver counts from the date the shop posted, as the contract does.
  await expect(page.locator('.facts')).toContainText('EntregaHasta 7 días después de la fecha de cierre publicada')
  await expect(page.getByRole('heading', { level: 2, name: 'Lo que publicó el comercio' })).toBeVisible()
  // Nobody is paid just because time passed: somebody has to ask.
  await expect(page.getByText('Si alguien no dice nada, al terminar el plazo para avisar un problema cualquiera puede pedir ese pago.')).toBeVisible()
  // There is no test money to give back in a simulation.
  await expect(page.getByText('En la demo las otras personas son automáticas. El comercio y el taller también.')).toBeVisible()
  await expect(page.getByText('Su dinero de prueba vuelve')).toHaveCount(0)
  expect((await page.getByRole('button', { name: 'Ver el último lugar' }).boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await page.getByRole('button', { name: '← Volver' }).click()
  await expect(page).toHaveURL(/#\/last-spot$/)
  for (const name of ['Depositar 20,00', 'Ver mi compra']) await page.getByRole('button', { name }).click()
  expect((await page.getByRole('button', { name: 'Ver el lado del comercio' }).boundingBox())!.height).toBeGreaterThanOrEqual(44)
  // A purchase that came undone, as the browser keeps it: nobody collects, so the screen does not say who collects or when.
  await page.evaluate(() => localStorage.setItem('nestra-simulation', JSON.stringify({ step: 'undone' })))
  await page.goto('/#/seller')
  await page.reload()
  await expect(page.getByText('Esta compra se deshizo. Nadie cobra y el dinero vuelve a quienes compraron.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Quién cobra y cuándo' })).toHaveCount(0)
  await expect(page.getByText('Cobran cuando cada persona confirma que retiró.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Simular aviso del comercio' })).toHaveCount(0)
  await expect(page.getByTestId('buyer-signShop')).toContainText('Se le devuelve todo')
})

test('A12: on a 320 px phone the four steps stay in one row with their words whole', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/#/last-spot')
  for (const name of ['Depositar 20,00', 'Ver mi compra']) await page.getByRole('button', { name }).click()
  for (const screen of ['purchase', 'seller']) {
    await page.evaluate((to) => { location.hash = `/${to}` }, screen)
    await expect(page.locator('.steps li')).toHaveCount(4)
    const steps = await page.locator('.steps li').evaluateAll((all) => all.map((one) => ({ top: one.getBoundingClientRect().top, cut: one.scrollWidth - one.clientWidth })))
    expect(new Set(steps.map(({ top }) => top)).size, screen).toBe(1)
    for (const { cut } of steps) expect(cut, screen).toBeLessThanOrEqual(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), screen).toBeLessThanOrEqual(0)
  }
})

/** Each screen of the visit, with buttons, from paying in to having the piece. */
const VISIT = ['Depositar 20,00', 'Ver mi compra', 'Cerrar la compra', 'Recuperar 5,32', 'Simular aviso del comercio', 'Ya lo retiré']

test('W8: two tabs of the same browser show the same purchase, and none erases what the other did', async ({ page, context }) => {
  const other = await context.newPage()
  await page.goto('/#/explore')
  await other.goto('/#/explore')
  await page.getByRole('button', { name: /^Guardar en favoritos: / }).nth(0).click()
  await other.getByRole('button', { name: /^Guardar en favoritos: / }).nth(1).click()
  for (const tab of [page, other]) for (const n of [0, 1]) await expect(tab.getByRole('button', { name: /^Guardar en favoritos: / }).nth(n)).toHaveAttribute('aria-pressed', 'true')
  for (const tab of [page, other]) await tab.goto('/#/last-spot')
  await page.getByRole('button', { name: VISIT[0] }).click()
  await other.getByRole('button', { name: VISIT[1] }).click()
  await other.getByRole('button', { name: VISIT[2] }).click()
  await page.goto('/#/purchase')
  await expect(page.getByText('Tu precio final es 14,68 USDC.')).toBeVisible()
})

test('W11: the page explains its own words, in both languages', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Glosario' }).click()
  await expect(page.getByRole('term').filter({ hasText: 'Placa compartida' })).toBeVisible()
  await page.getByRole('button', { name: /View in English/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Glossary' })).toBeVisible()
  await expect(page.getByRole('term').filter({ hasText: 'Shared material' })).toBeVisible()
  await expect(page.getByRole('definition')).toHaveCount(await page.getByRole('term').count())
})

test('W8: a browser that keeps nothing can still do the whole visit', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError') } }))
  await page.goto('/?lang=es#/last-spot')
  for (const name of VISIT) await page.getByRole('button', { name, exact: name === VISIT[5] }).click()
  await expect(page.getByText('Cómo se repartieron tus 14,68')).toBeVisible()
})

test('W8: a screen that breaks says so in both languages, and there is a way out', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('nestra-simulation', JSON.stringify({ posts: [{ id: 'own-1', material: 'mdf', w: 1, h: 1, sale: true, price: 'not a price', place: 'x' }] })))
  await page.goto('/?broken#/explore')
  await expect(page.getByRole('alert')).toContainText('Algo falló en esta pantalla')
  await expect(page.getByRole('alert')).toContainText('Something went wrong on this screen')
  await page.getByRole('button', { name: 'Empezar otra vez' }).click()
  await page.getByRole('button', { name: 'Probá la demo' }).click()
  await expect(page.getByText('¡Último lugar!')).toBeVisible()
})

test('W8: if the program of the page does not arrive, the page is not left blank', async ({ page }) => {
  await page.route(/main\.tsx|assets\/.*\.js/, (route) => route.abort())
  await page.goto('/#/last-spot')
  await expect(page.getByText('NESTRA no terminó de cargar.')).toBeVisible()
  await page.unrouteAll()
  await page.reload()
  await expect(page.getByRole('heading', { name: '¡Último lugar!' })).toBeVisible()
  await expect(page.getByText('NESTRA no terminó de cargar.')).toHaveCount(0)
})

test('a price can have cents, and one out of range breaks nothing', async ({ page }) => {
  await page.goto('/#/post')
  await page.getByRole('combobox', { name: 'Material' }).selectOption('aluminium')
  await toPrice(page)
  await page.getByLabel('¿Cómo lo ofrecés?').selectOption('sell')
  const price = page.getByLabel('Precio base')
  await price.fill('')
  await price.pressSequentially('9.55')
  await expect(price).toHaveValue('9.55')
  await expect(page.locator('.sums').getByText('9,93')).toBeVisible()
  await price.fill('1e30')
  await expect(price).toHaveValue('5000')
  await price.fill('9.55')
  await page.getByLabel('Localidad, sin dirección exacta').fill('Centro')
  await page.getByRole('button', { name: 'Publicar en la demo' }).click()
  await expect(page.getByRole('dialog').getByText('9,93')).toBeVisible()
  // It shows the metal it is, on its page and on its card.
  await expect(page.getByRole('dialog').getByRole('img').first()).toHaveAttribute('src', '/materials/aluminium.webp')
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click()
  await expect(page.locator('.card').filter({ hasText: '9,93' }).locator('.picture img')).toHaveAttribute('src', /\/materials\/aluminium\./)
})

test('the search finds the words in any order, with or without accents', async ({ page }) => {
  await page.goto('/#/explore')
  const search = page.getByRole('searchbox')
  await expect(page.locator('.gallery > *').first()).toBeVisible()
  const all = await page.locator('.gallery > *').count()
  for (const [words, found] of [['acrilico', true], ['  ', true], ['acrílico transparente', true], ['transparente acrilico', true], ['acrilico eucalipto', false]] as const) {
    await search.fill(words)
    const n = await page.locator('.gallery > *').count()
    expect(n > 0, words).toBe(found)
    if (words.trim()) expect(n, words).toBeLessThan(all)
  }
  // A material is found by any of its names, in either language: its two orders, its leftover piece and its group order.
  for (const language of ['es', 'en']) {
    await page.goto(`/?lang=${language}#/explore`)
    for (const words of ['aluminum', 'aluminium', 'aluminio', 'chapa', 'foamex', 'sintra', 'foam board', 'PVC']) {
      await search.fill(words)
      await expect(page.locator('.gallery > *'), `${language} ${words}`).toHaveCount(4)
    }
  }
})


/** The materials of the home picture, in the order of the keyboard, and the word that finds each one. */
const PICTURE = [['Melamina blanca', 'melamina'], ['MDF natural', 'MDF'], ['Eucalipto', 'eucalipto'], ['Cuero marrón', 'cuero'], ['Acrílico transparente', 'acrílico'], ['Acrílico bordó', 'acrílico']] as const

test('A material of the home picture opens Explore with that material searched, and the bar stays at hand', async ({ page }) => {
  for (const [name, word] of PICTURE) {
    await page.goto('/#/')
    await page.locator('.materials').getByRole('link', { name }).press('Enter')
    await expect(page.getByRole('searchbox')).toHaveValue(word)
  }
  // With the mouse or a finger one tap is enough.
  await page.goto('/#/')
  const picture = (await page.locator('.materials svg').boundingBox())!
  await page.mouse.click(picture.x + picture.width * 0.75, picture.y + picture.height * 0.35)
  await expect(page.getByRole('searchbox')).toHaveValue('eucalipto')
  await expect(page.locator('.gallery > *').first()).toContainText('Eucalipto')
  // On a phone the five sections are always in view, each with its name.
  for (const name of ['Inicio', 'Cortes', 'En grupo', 'Explorar', 'Ideas']) await expect(page.locator('nav').getByRole('button', { name })).toBeInViewport({ ratio: 1 })
  await expect(page.locator('nav').getByRole('button', { name: 'Explorar' })).toHaveAttribute('aria-current', 'page')
})

test('Materials can be identified and dismissed with the keyboard, and with the mouse over them', async ({ page }) => {
  await page.goto('/')
  const art = page.locator('.materials')
  for (const [name] of PICTURE) {
    await art.getByRole('link', { name }).focus()
    await expect(art.locator('.tip')).toHaveText(name)
    await page.keyboard.press('Escape')
    await expect(art.locator('.tip')).toHaveCount(0)
  }
  // Each outline follows what is seen: these points are inside one material and near the edge of another.
  await art.scrollIntoViewIfNeeded()
  const { x, y, width } = (await art.locator('svg').boundingBox())!
  for (const [across, down, name] of [[0.2, 0.15, 'Cuero marrón'], [0.56, 0.22, 'Eucalipto'], [0.46, 0.33, 'Eucalipto'], [0.1, 0.5, 'MDF natural'], [0.6, 0.6, 'Acrílico bordó'], [0.25, 0.75, 'Acrílico transparente'], [0.8, 0.8, 'Melamina blanca']] as const) {
    await page.mouse.move(x + width * across, y + width * down)
    await expect(art.locator('.tip'), `${across} ${down}`).toHaveText(name)
  }
  await page.mouse.move(x + width * 0.95, y + width * 0.03)
  await expect(art.locator('.tip')).toHaveCount(0)
})

/** The frame of the turn sheet that is seen now, worked out from where the sheet was moved to. */
const frameSeen = (page: Page) => page.locator('.viewer .frames').evaluate((sheet) => {
  const { m41, m42 } = new DOMMatrix(getComputedStyle(sheet).transform)
  const { width, height } = sheet.parentElement!.getBoundingClientRect()
  return Math.round(-m42 / height) * 6 + Math.round(-m41 / width)
})

test('a material turns with buttons, keys and the mouse, and shows the frame of each angle', async ({ page }) => {
  await page.goto('/#/offer/eucalyptus')
  await turnIt(page)
  const piece = page.getByRole('slider', { name: 'Eucalipto · 15 mm. Mide 300 × 200 mm. Girá la pieza con las flechas.' })
  await expect(piece).toHaveAttribute('aria-valuenow', '0')
  await expect(page.getByText('Esta pieza · 300 × 200 mm · 15 mm de grosor')).toBeVisible()
  await expect(page.getByText('Imagen del material hecha por computadora. No es una foto de lo que se ofrece y no está a escala.')).toBeVisible()
  // The hint is there until somebody turns it, and it does not come back in this visit.
  const hint = page.getByText('Arrastrá para girar')
  await expect(page.locator('.viewer .tag')).toHaveText('Materialoteca')
  await expect(hint).toBeVisible()
  await page.getByRole('button', { name: 'Girar a la derecha' }).click()
  await expect(piece).toHaveAttribute('aria-valuetext', 'Girado 10 grados')
  await expect(hint).toHaveCount(0)
  expect(await frameSeen(page)).toBe(1)
  await piece.focus()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  // Before the first frame comes the last one.
  await expect(piece).toHaveAttribute('aria-valuenow', '350')
  expect(await frameSeen(page)).toBe(35)
  await page.keyboard.press('ArrowUp')
  await expect(piece).toHaveAttribute('aria-valuenow', '0')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Home')
  await expect(piece).toHaveAttribute('aria-valuenow', '0')
  // Dragged, it follows: from side to side is a whole turn. With less motion asked for, it stops where it is let go.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await piece.scrollIntoViewIfNeeded()
  const box = (await piece.boundingBox())!
  const [x, y] = [box.x + box.width / 4, box.y + box.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + box.width / 4, y, { steps: 6 })
  await page.mouse.up()
  await expect(piece).toHaveAttribute('aria-valuenow', '90')
  expect(await frameSeen(page)).toBe(9)
  await page.waitForTimeout(300)
  await expect(piece).toHaveAttribute('aria-valuenow', '90')
  // Only the main button drags, and once let go a mouse passing over turns nothing.
  await page.mouse.move(x, y, { steps: 3 })
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(x + 60, y, { steps: 3 })
  await page.mouse.up({ button: 'right' })
  await page.mouse.move(x, y, { steps: 3 })
  await expect(piece).toHaveAttribute('aria-valuenow', '90')
  // Without that setting it glides a little after a quick drag.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.mouse.down()
  await page.mouse.move(x + box.width / 4, y, { steps: 3 })
  await page.mouse.up()
  await expect.poll(async () => Number(await piece.getAttribute('aria-valuenow'))).toBeGreaterThan(180)
  await page.goto('/#/offer/pvc')
  await turnIt(page)
  await expect(page.getByRole('slider')).toBeVisible()
  await expect(hint).toHaveCount(0)
})

test('the texture comes closer with a tap, the buttons, the keys and the wheel, and moves around', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/offer/eucalyptus')
  await turnIt(page)
  await page.getByRole('button', { name: 'Mirar de cerca' }).click()
  await expect(page.getByRole('slider')).toHaveCount(0)
  const near = page.getByRole('group', { name: /^Eucalipto · 15 mm de cerca\./ })
  const picture = near.getByRole('img', { name: /^Eucalipto · 15 mm\. Tiene vetas de madera\..+madera maciza\.$/ })
  /** How big it is and how far it was moved, in parts of its frame. */
  const seen = async () => (await picture.evaluate((one) => {
    const { a, e, f } = new DOMMatrix(getComputedStyle(one).transform)
    return [a, e / one.clientWidth, f / one.clientHeight]
  })).map((n) => Math.round(n * 100) / 100)
  const [closer, further] = [page.getByRole('button', { name: 'Acercar' }), page.getByRole('button', { name: 'Alejar' })]
  await expect(further).toHaveAttribute('aria-disabled', 'true')
  await expect(page.getByText('Tocá para acercar')).toBeVisible()
  await near.scrollIntoViewIfNeeded()
  const box = (await near.boundingBox())!
  // A tap brings closer the place that was tapped, and another one shows it all again.
  await page.mouse.click(box.x + box.width * 0.75, box.y + box.height * 0.5)
  expect(await seen()).toEqual([2, -0.25, 0])
  await expect(page.getByText('Arrastrá para recorrer')).toBeVisible()
  await page.mouse.click(box.x + 50, box.y + 60)
  expect(await seen()).toEqual([1, 0, 0])
  for (const size of [1.5, 2.25, 3]) { await closer.click(); expect((await seen())[0]).toBe(size) }
  await expect(closer).toHaveAttribute('aria-disabled', 'true')
  await expect(page.getByRole('status').filter({ hasText: 'Tamaño × 3,0' })).toHaveCount(1)
  // Dragged it follows the finger, and it stops at its edge.
  await page.mouse.move(box.x + 100, box.y + 80)
  await page.mouse.down()
  await page.mouse.move(box.x + 100 + box.width / 4, box.y + 80, { steps: 4 })
  await page.mouse.up()
  await expect.poll(seen).toEqual([3, 0.25, 0])
  await near.focus()
  for (let press = 0; press < 9; press++) await page.keyboard.press('ArrowLeft')
  expect(await seen()).toEqual([3, 1, 0])
  await page.keyboard.press('-')
  expect((await seen())[0]).toBe(2)
  await page.keyboard.press('Home')
  expect(await seen()).toEqual([1, 0, 0])
  // An iPhone has no wheel.
  if (browserName === 'webkit') return
  // The wheel zooms only what has the focus. Otherwise the page goes on scrolling.
  await page.mouse.move(box.x + 100, box.y + 80)
  await page.mouse.wheel(0, -200)
  await expect.poll(async () => (await seen())[0]).toBeGreaterThan(1.2)
  await page.keyboard.press('Home')
  await near.evaluate((one) => one.blur())
  // The piece is in a window, and what scrolls is the window.
  const down = () => page.getByRole('dialog').evaluate((window) => window.scrollTop)
  const before = await down()
  await page.mouse.wheel(0, 200)
  await expect.poll(down).toBeGreaterThan(before)
  expect(await seen()).toEqual([1, 0, 0])
})

test('on a phone a finger that goes sideways turns the piece, and one that goes up scrolls the page', async ({ browser, browserName }) => {
  test.skip(browserName === 'webkit', 'the fingers are sent through the tools of Chromium')
  const context = await browser.newContext({ viewport: { width: 390, height: 740 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await page.goto('/?lang=en#/offer/eucalyptus')
  await turnIt(page)
  // The piece is in a window, and what scrolls is the window.
  const down = () => page.getByRole('dialog').evaluate((window) => window.scrollTop)
  const piece = page.getByRole('slider')
  await expect(piece).toHaveAttribute('aria-valuenow', '0')
  const middle = async (of: Locator) => { const { x, y, width, height } = (await of.boundingBox())!; return { x: x + width / 2, y: y + height / 2 } }
  const swipe = async (dx: number, dy: number) => {
    const { x, y } = await middle(piece)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let step = 1; step <= 8; step++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * step) / 8, y: y + (dy * step) / 8 }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  await swipe(100, 0)
  await expect(piece).not.toHaveAttribute('aria-valuenow', '0')
  const turned = await piece.getAttribute('aria-valuenow')
  expect(await down()).toBe(0)
  await swipe(0, -120)
  await expect.poll(() => down()).toBeGreaterThan(40)
  await expect(piece).toHaveAttribute('aria-valuenow', turned!)
  // A tap on a page that is still moving only stops it, on a real phone too.
  let last = -1
  await expect.poll(async () => { const now = await down(); const still = now === last; last = now; return still }, { intervals: [200] }).toBe(true)
  // Two fingers that move apart bring the texture closer.
  await page.getByRole('button', { name: 'Look closely' }).tap()
  const near = page.getByRole('group', { name: /up close/ })
  await near.scrollIntoViewIfNeeded()
  const { x, y } = await middle(near)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x - 30, y, id: 0 }, { x: x + 30, y, id: 1 }] })
  for (const more of [10, 20, 30]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 30 - more, y, id: 0 }, { x: x + 30 + more, y, id: 1 }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(page.getByRole('status').filter({ hasText: 'Size × 2.0' })).toHaveCount(1)
  await context.close()
})

test('the pictures to turn a material are asked for only when it is in sight, and without them there is the photo', async ({ page }) => {
  const asked: string[] = []
  page.on('request', (request) => { if (/-(turn|close)\.webp/.test(request.url())) asked.push(new URL(request.url()).pathname) })
  await page.goto('/#/explore')
  await expect(page.locator('main h1')).toBeVisible()
  await page.goto('/#/sheet/mdf-three')
  await expect(page.getByRole('img', { name: 'MDF · 3 mm' })).toBeAttached()
  await page.waitForLoadState('networkidle')
  expect(asked).toEqual([])
  await page.getByRole('button', { name: 'Girar y mirar de cerca' }).click()
  await expect(page.getByRole('slider', { name: 'MDF · 3 mm. Mide 1200 × 800 mm. Girá la pieza con las flechas.' })).toBeInViewport()
  expect(asked).toEqual(['/materials/mdf-turn.webp'])
  // They never arrive: it stays still, says so, and the rest works.
  await page.route(/-(turn|close)\.webp/, (route) => route.abort())
  await page.goto('/#/offer/acrylic')
  await turnIt(page)
  await expect(page.getByText('No pudimos traer las imágenes para girarla. Igual podés mirarla de cerca.')).toBeVisible()
  const photo = page.getByRole('img', { name: 'Acrílico · 3 mm', exact: true })
  await expect(photo).toHaveAttribute('src', '/materials/acrylic.webp')
  await expect(photo).toBeVisible()
  await expect(page.getByRole('slider')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Girar a la derecha' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Mirar de cerca' }).click()
  await expect(page.locator('.viewer .near img')).toHaveAttribute('src', '/materials/acrylic.webp')
})

test('wherever somebody goes into a material it can be turned, and its page tells it from the ones like it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const [screen, size, told] of [
    ['sheet/mdf-three', 'Placa completa · 1200 × 800 mm · 3 mm de grosor', 'El fenólico tiene vetas en la cara y capas en el borde.'],
    ['sheet/tiles-three', 'Cada cerámico · 300 × 300 mm · 8 mm de grosor', 'Muestra la arcilla, que suele ser de otro color.'],
    ['sheet/denim-four', 'Paño entero · 3000 × 1500 mm · 1 mm de grosor', 'Tiene líneas finas en diagonal. El revés es más claro.'],
    ['sheet/leather-four', 'Rectángulo útil · 1500 × 800 mm · 2 mm de grosor', 'Tiene poros y marcas que nunca se repiten igual.'],
    ['bulk/bike-bags', 'Cada paño · 3000 × 1500 mm · 1 mm de grosor', 'Se ve una malla de hilos entre dos capas de plástico.'],
    ['bulk/plant-boxes', 'Cada placa · 1200 × 800 mm · 18 mm de grosor', 'Se ven las capas, una sobre otra.'],
    ['offer/aluminium', 'Esta pieza · 400 × 300 mm · 1 mm de grosor', 'La chapa galvanizada atrae un imán. El aluminio no.'],
    ['last-spot', 'Placa completa · 1200 × 800 mm · 3 mm de grosor', 'Lisa y pareja. No tiene vetas.'],
  ] as const) {
    await page.goto(`/#/${screen}`)
    // In the window of an order the material is one tap away.
    if (screen.startsWith('bulk')) await page.getByRole('dialog').getByText('Material y comercio').click()
    // Here the material is not the first thing, so it opens on request.
    if (screen === 'last-spot') await unfold(page, 'Mirá el material de cerca')
    if (screen.startsWith('offer/')) await turnIt(page)
    await expect(page.locator('.viewer figcaption b'), screen).toHaveText(size)
    await expect(page.getByTestId('tell'), screen).toContainText(told)
    // A shared sheet says next to it who is in, so the picture does not call it open once it is full.
    await expect(page.locator('.viewer .tag'), screen).toHaveCount(/^(offer|bulk)/.test(screen) ? 1 : 0)
    await page.locator('.viewer').scrollIntoViewIfNeeded()
    await expect(page.locator('.viewer').getByRole('slider'), screen).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), screen).toBeLessThanOrEqual(0)
    for (const button of await page.locator('.viewer button').all()) {
      const { width, height } = (await button.boundingBox())!
      expect(Math.min(width, height), screen).toBeGreaterThanOrEqual(44)
    }
  }
  // Also with the letters at twice the size.
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('in English neither stone nor a board is called a sheet', async ({ page }) => {
  await page.goto('/?lang=en#/sheet/granite-three')
  await expect(page.locator('.viewer figcaption b')).toHaveText('Whole material · 1200 × 600 mm · 20 mm thick')
  await expect(page.getByText('All the material for yourself')).toBeVisible()
  await expect(page.getByText(/\d+% of the material gets used\./)).toBeVisible()
  await expect(page.locator('main')).not.toContainText(/\bsheet/i)
  await page.goto('/?lang=en#/sheet/plywood-two')
  await expect(page.getByText('All the material for yourself')).toBeVisible()
  await expect(page.getByText(/\d+% of the material gets used\./)).toBeVisible()
  await expect(page.locator('main')).not.toContainText(/\bsheet/i)
})

test('H1: My Projects is at hand on the phone and starts with an empty history', async ({ page }) => {
  await page.goto('/')
  const entry = page.getByRole('button', { name: 'Mis proyectos' })
  await expect(entry).toBeInViewport({ ratio: 1 })
  expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await expect(page.getByRole('navigation').getByRole('button')).toHaveCount(5)
  await entry.click()
  // Nothing is made up: each part says what goes in it and has one way to start.
  for (const [name, says, start] of [
    ['Proyectos', 'Empezá tu primer proyecto', '+ Nuevo proyecto'], ['Materiales', 'Guardá lo que tenés', '+ Agregar material'], ['Favoritos', 'Todavía no guardaste favoritos', 'Explorar'],
    ['Publicaciones', 'Ofrecé lo que te sobra', '+ Publicar'], ['Compras', 'Todavía no hiciste ninguna compra', 'Probá la demo'],
  ] as const) {
    await page.getByRole('tab', { name }).click()
    await expect(page.getByRole('heading', { name: says })).toBeVisible()
    await expect(page.locator('main .cta:visible')).toHaveText([start])
    await expect(page.locator('main .badge:visible')).toHaveText(['Imagen de ejemplo'])
    if (name === 'Materiales') await expect(page.getByRole('button', { name: 'Comprar con tu agente de IA' })).toBeVisible()
  }
  for (const list of ['makings', 'materials', 'history', 'favourites', 'posts']) await expect(page.getByTestId(list)).toHaveCount(0)
  await expect(page.getByText('Probá la demo y tu compra va a aparecer en esta lista.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Borrar historial' })).toHaveCount(0)
  await page.locator('main').getByRole('button', { name: 'Probá la demo' }).click()
  await expect(page.getByRole('button', { name: 'Depositar 20,00' })).toBeVisible()
})

test('H2: the history tells what happened here, can be seen by state and cleared with a question in the page', async ({ page }) => {
  const press = async (name: string) => { await page.getByRole('button', { name }).focus(); await page.keyboard.press('Enter') }
  await page.goto('/#/last-spot')
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  // The purchase under way is said with the projects, and it is a line of the purchases.
  await page.goto('/#/project')
  await expect(page.getByTestId('under-way')).toContainText('MDF · 3 mm · 20,00 USDC')
  await page.getByRole('tab', { name: 'Compras' }).click()
  await expect(page).toHaveURL(/#\/project\/purchases$/)
  const lines = page.getByTestId('history').getByRole('listitem')
  await expect(lines).toHaveCount(1)
  for (const text of ['MDF 3 mm', 'Pendiente', '20,00 USDC', 'Simulación']) await expect(lines.first()).toContainText(text)
  await lines.first().getByRole('button', { name: 'Ver detalle' }).click()
  const receipt = page.getByRole('dialog', { name: 'MDF' })
  await expect(receipt).toContainText('Simulación. No se movió dinero.')
  await expect(receipt.getByRole('link')).toHaveCount(0) // a simulation has no transaction to show
  await receipt.getByRole('button', { name: 'Ir a mi compra' }).click()
  for (const name of VISIT.slice(2)) await page.getByRole('button', { name }).click()
  // A spot in a simulated sheet is a second line.
  await page.goto('/#/sheet/mdf-three')
  await page.getByRole('button', { name: 'Tomar este lugar' }).click()
  await page.goto('/#/project/purchases')
  await expect(lines).toHaveCount(2)
  await expect(lines.nth(1)).toContainText('Completada')
  await expect(lines.nth(1)).toContainText('14,68 USDC')
  await press('Completadas')
  await expect(lines).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Completadas' })).toHaveAttribute('aria-pressed', 'true')
  // A state without purchases says so and never fills in with examples.
  for (const state of ['Canceladas', 'Reembolsadas', 'En reclamo']) {
    await press(state)
    await expect(page.getByText('No hay compras en ese estado.')).toBeVisible()
    await expect(lines).toHaveCount(0)
  }
  await press('Ver todas')
  await expect(lines).toHaveCount(2)
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  // Clearing asks first, in the page, and the keyboard is taken to the question.
  page.on('dialog', () => { throw new Error('the page asks, not the browser') })
  await press('Borrar historial')
  await expect(page.getByText('¿Borrar el historial?', { exact: true })).toBeVisible()
  await expect(page.locator('.told:focus')).toHaveCount(1)
  await press('No, dejarlo')
  await expect(lines).toHaveCount(2)
  await press('Borrar historial')
  await press('Sí, borrar')
  // The keyboard lands on a place that says what happened.
  await expect(page.locator('.told:focus')).toHaveText('Borraste el historial.')
  await page.reload()
  await expect(page.getByTestId('history')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Todavía no hiciste ninguna compra' })).toBeVisible()
})

test('H2: clearing the history does not touch the purchase under way, and a problem she reported is seen as one', async ({ page }) => {
  await page.goto('/#/last-spot')
  for (const name of VISIT.slice(0, 5)) await page.getByRole('button', { name }).click()
  page.on('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Hay un problema' }).click()
  await page.goto('/#/project/purchases')
  const lines = page.getByTestId('history').getByRole('listitem')
  await page.getByRole('button', { name: 'En reclamo', exact: true }).click()
  await expect(lines).toHaveCount(1)
  await expect(lines).toContainText('14,68 USDC')
  await page.getByRole('button', { name: 'Borrar historial' }).click()
  await expect(page.getByText('¿Borrar el historial? Tu compra en curso no se toca.')).toBeVisible()
  await page.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(page.getByText('Borraste el historial.')).toBeVisible()
  // It is still there, so nothing says there are none, and there is nothing else to clear.
  await page.reload()
  await expect(lines).toHaveCount(1)
  await expect(lines).toContainText('En reclamo')
  await expect(page.getByRole('heading', { name: 'Todavía no hiciste ninguna compra' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Borrar historial' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Ver compra pendiente' }).click()
  await expect(page.getByText('Avisaste un problema.')).toBeVisible()
})

test('H2: without a purchase under way, clearing the history does not speak of one', async ({ page }) => {
  await page.goto('/#/sheet/mdf-three')
  await page.getByRole('button', { name: 'Tomar este lugar' }).click()
  await page.goto('/#/project/purchases')
  await expect(page.getByTestId('history').getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Ver compra pendiente' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Borrar historial' }).click()
  await expect(page.locator('.told p')).toHaveText('¿Borrar el historial?')
  await page.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(page.getByText('Borraste el historial.')).toBeVisible()
  await expect(page.getByText('Todavía no hiciste ninguna compra')).toBeVisible()
  await expect(page.getByText('Probá la demo y tu compra va a aparecer en esta lista.')).toBeVisible()
  await expect(page.locator('main').getByRole('button', { name: 'Probá la demo' })).toBeVisible()
})

test('H6: a project is made by hand, seen as a board and as a list, changed and deleted only after asking', async ({ page }) => {
  await page.goto('/#/project')
  await page.getByRole('button', { name: '+ Nuevo proyecto' }).click()
  const box = page.getByRole('dialog', { name: 'Nuevo proyecto' })
  // Without a name it says what is missing and keeps the rest.
  await box.getByRole('button', { name: 'Denim' }).click()
  await box.getByRole('button', { name: 'Guardar' }).click()
  await expect(box.getByLabel('Nombre')).toBeFocused()
  await expect(box.getByLabel('Nombre')).toHaveAccessibleDescription('Escribí un nombre')
  await box.getByLabel('Nombre').fill('Bolso')
  // Closed without saving, what was typed waits for her.
  await page.keyboard.press('Escape')
  await expect(box).toHaveCount(0)
  await expect(page.getByTestId('makings')).toHaveCount(0)
  await page.getByRole('button', { name: '+ Nuevo proyecto' }).click()
  await expect(box.getByLabel('Nombre')).toHaveValue('Bolso')
  await expect(box.getByRole('button', { name: 'Denim' })).toHaveAttribute('aria-pressed', 'true')
  await box.getByLabel('Otro material').selectOption('tarp')
  await box.getByLabel('Próximo paso').fill('Coser el cierre')
  await box.getByRole('button', { name: 'Guardar' }).click()
  const lines = page.getByTestId('makings').getByRole('listitem')
  await expect(lines).toHaveCount(1)
  for (const text of ['Bolso', 'Idea', 'Denim · Lona vinílica', '2 materiales']) await expect(lines).toContainText(text)
  await page.getByRole('button', { name: 'Lista', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Lista', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(lines).toHaveCount(1)

  await lines.getByRole('button').click()
  const one = page.getByRole('dialog', { name: 'Bolso' })
  await one.getByLabel('Estado').selectOption({ label: 'Terminado' })
  await one.getByRole('button', { name: 'Guardar' }).click()
  await page.reload()
  await expect(lines).toContainText('Terminado')
  // Its materials are in Materials, with the project that uses them.
  await page.getByRole('tab', { name: 'Materiales' }).click()
  await expect(page.getByTestId('materials').getByRole('listitem')).toHaveCount(2)
  await expect(page.getByTestId('materials').getByRole('listitem').first()).toContainText('En Bolso')
  await page.getByRole('tab', { name: 'Proyectos' }).click()
  await lines.getByRole('button').click()
  await one.getByRole('button', { name: 'Borrar proyecto' }).click()
  await one.getByRole('button', { name: 'No, dejarlo' }).click()
  await one.getByRole('button', { name: 'Borrar proyecto' }).click()
  await one.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(page.getByRole('heading', { name: 'Empezá tu primer proyecto' })).toBeVisible()
})

test('H6: a project opens its cut plan and its idea, and what was changed goes along', async ({ page }) => {
  await page.goto('/#/')
  await page.evaluate(() => localStorage.setItem('nestra-simulation', JSON.stringify({ makings: [
    { id: 'a', name: 'Caja', state: 'doing', at: 1, plan: 'mdf/200x100x2', idea: 'eucalyptus', materials: [{ material: 'mdf', w: 200, h: 100, mm: 3, count: 2 }] },
    { id: 'broken', name: 5, state: 'lost', at: 1, materials: [] },
  ] })))
  await page.reload()
  await page.goto('/#/project')
  await page.getByTestId('makings').getByRole('button').click()
  const one = page.getByRole('dialog', { name: 'Caja' })
  await one.getByText('Medidas (1)').click()
  await expect(one.getByText('200 × 100 × 3 mm')).toBeVisible()
  await one.getByLabel('Próximo paso').fill('Lijar')
  await one.getByRole('button', { name: 'Ver plan de corte' }).click()
  await expect(page).toHaveURL(/#\/cut\/mdf\/200x100x2$/)
  await page.goBack()
  await page.getByTestId('makings').getByRole('button').click()
  await expect(one.getByLabel('Próximo paso')).toHaveValue('Lijar')
  await one.getByRole('button', { name: 'Ver la idea' }).click()
  await expect(page).toHaveURL(/#\/inspire\/eucalyptus$/)
})

test('H7: her own materials, the lists saved in Cut, her favourites and her posts are kept, and each one can be taken away', async ({ page }) => {
  await page.goto('/#/')
  await page.evaluate(() => localStorage.setItem('nestra-simulation', JSON.stringify({
    list: ['Cut · MDF · 3 mm · 690 × 760 mm × 1, 460 × 456 mm × 2'], favourites: ['acrylic', 'mdf-three', 'gone'],
    posts: [{ id: 'own-1', material: 'denim', w: 850, h: 600, sale: true, price: '4.80', place: 'Centro' }],
  })))
  await page.reload()
  await page.goto('/#/project/materials')
  const kept = page.getByTestId('materials').getByRole('listitem')
  await expect(kept).toHaveText([/Acrílico.*En tus favoritos/, /MDF.*690 × 760 mm × 1/])
  await page.getByRole('button', { name: '+ Agregar material' }).click()
  const box = page.getByRole('dialog', { name: 'Agregar material' })
  await box.getByRole('combobox', { name: 'Material' }).selectOption('leather')
  await expect(box.getByLabel('Espesor (mm)')).toHaveValue('2') // the one of that material
  await box.getByLabel('Ancho (mm)').fill('')
  await box.getByRole('button', { name: 'Guardar' }).click()
  await expect(box.getByLabel('Ancho (mm)')).toBeFocused()
  await box.getByLabel('Ancho (mm)').fill('450')
  await box.getByRole('button', { name: 'Guardar' }).click()
  await expect(kept.first()).toContainText('450 × 250 × 2 mm')
  await page.reload()
  await expect(kept).toHaveCount(3)
  await page.getByRole('button', { name: 'Quitar: Cuero vacuno, 450 × 250 × 2 mm' }).click()
  await expect(kept).toHaveCount(2)
  await page.getByRole('button', { name: /^Quitar: Cut/ }).click()
  await expect(kept).toHaveCount(1)

  // The same favourites as Explore. One that is not there any more is not counted.
  await page.getByRole('tab', { name: 'Favoritos' }).click()
  const liked = page.getByTestId('favourites').getByRole('listitem')
  await expect(liked).toHaveCount(2)
  await liked.first().getByRole('button', { name: /^Guardar en favoritos: / }).click()
  await expect(liked).toHaveCount(1)

  // A post says that nobody else sees it, and it goes only after asking.
  await page.getByRole('tab', { name: 'Publicaciones' }).click()
  await expect(page.getByText('Se ven solo en este navegador.')).toBeVisible()
  const posts = page.getByTestId('posts').getByRole('listitem')
  await posts.getByRole('button', { name: /^Quitar: / }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'No, dejarlo' }).click()
  await expect(posts).toHaveCount(1)
  await posts.getByRole('button', { name: /^Quitar: / }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Sí, quitar' }).click()
  await expect(page.getByRole('heading', { name: 'Ofrecé lo que te sobra' })).toBeVisible()
})

test('H8: the profile opens over the part she was in, asks for nothing but the account and changes the language', async ({ page }) => {
  await page.goto('/#/project')
  await page.getByRole('tab', { name: 'Favoritos' }).click()
  await page.locator('main').getByRole('button', { name: 'Perfil' }).click()
  await expect(page).toHaveURL(/#\/project\/profile$/)
  const box = page.getByRole('dialog', { name: 'Mi perfil' })
  await expect(box.getByRole('textbox')).toHaveCount(0)
  await box.getByRole('button', { name: 'English' }).click()
  const english = page.getByRole('dialog', { name: 'My profile' })
  // The simulation has no account and says so. Nothing in it speaks of an address.
  await expect(english.getByText('This simulation does not need an account.')).toBeVisible()
  await expect(english.getByTestId('account')).toHaveCount(0)
  await english.getByRole('button', { name: 'Close' }).click()
  await expect(page).toHaveURL(/#\/project\/favourites$/)
  await expect(page.getByRole('tab', { name: 'Favorites' })).toHaveAttribute('aria-selected', 'true')
  await page.goto('/#/project/profile')
  await page.reload()
  await expect(english.getByRole('heading', { name: 'Your account' })).toBeVisible()
})

test('M1: somebody who does not know which material answers four questions and gets one or two of ours', async ({ page }) => {
  await page.goto('/#/explore')
  const guide = page.getByTestId('guide')
  const answer = async (...names: string[]) => { for (const name of names) await page.getByRole('button', { name, exact: true }).click() }
  const extra = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  // Folded until somebody asks, and it opens with the keyboard.
  await expect(page.getByText('Es una guía.')).toBeHidden()
  // A tap anywhere on the folded panel opens it, not only on its words.
  const [panel, title] = [await page.locator('details.guide').boundingBox(), await page.locator('details.guide > summary').boundingBox()]
  expect([title!.width, title!.height]).toEqual([panel!.width, panel!.height])
  expect(title!.height).toBeGreaterThanOrEqual(44)
  await page.getByText('¿Qué material me conviene?').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Es una guía. La última palabra la tiene el comercio.')).toBeVisible()
  await answer('Una maqueta', 'Adentro', 'No, es liviano')
  await expect(guide).toBeEmpty() // nothing until the four are answered
  await answer('Me da igual')
  await expect(guide.locator('.box b')).toHaveText(['Cartón gris · 2 mm', 'MDF · 3 mm'])
  await expect(guide.locator('.box').first()).toContainText('Para maquetas, cajas y portarretratos.')
  // In Explore there is no plan to put it in.
  await expect(guide.getByRole('button', { name: 'Usar en mi plan' })).toHaveCount(0)
  // Nothing of ours holds a person, and nothing is guessed for what we know nothing about.
  await answer('Una persona o un mueble')
  await expect(guide).toHaveText('Eso tiene que aguantar peso y con estas piezas no es seguro.')
  await answer('Otra cosa', 'No, es liviano')
  await expect(guide).toHaveText('Con esas respuestas no tenemos un material para recomendarte. Contale al comercio qué querés hacer.')
  // Tiles are not for a sign. What lets light through is acrylic.
  await answer('Un cartel', 'Me da igual')
  await expect(guide.locator('.box b')).toHaveText(['Acrílico · 3 mm', 'Eucalipto · 15 mm'])
  // Outside or with water we only recommend what the page says takes water. For a sign that is none.
  await answer('Afuera o con agua')
  await expect(guide).toHaveText('Con esas respuestas no tenemos un material para recomendarte. Contale al comercio qué querés hacer.')
  await answer('Adentro', 'Que se vea a través')
  await expect(guide.locator('.box')).toHaveCount(1)
  await expect(guide).toContainText('Deja pasar la luz y se limpia con un paño húmedo.')
  expect(await extra()).toBeLessThanOrEqual(0)
  const big = await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await extra()).toBeLessThanOrEqual(0)
  await big.evaluate((tag) => (tag as Element).remove())
  // Its button looks for that material right here, and the questions fold away.
  await guide.getByRole('button', { name: 'Buscar este material' }).press('Enter')
  await expect(page.getByRole('searchbox')).toHaveValue('Acrílico')
  await expect(page.getByText('Es una guía.')).toBeHidden()
  await expect(page.locator('summary:focus')).toHaveText('¿Qué material me conviene?')
  await expect(page.locator('.gallery > *').first()).toContainText('Acrílico')
  for (const card of await page.locator('.gallery > *').all()) await expect(card).toContainText('Acrílico')
})

test('M2: from Cut the guide puts the material in the plan or looks for it in Explore, in both languages', async ({ page }) => {
  await page.goto('/#/cut')
  const guide = page.getByTestId('guide')
  await page.getByText('¿Qué material me conviene?').click()
  for (const name of ['Posavasos o una base', 'Afuera o con agua', 'Libros o una maceta', 'Me da igual']) await page.getByRole('button', { name, exact: true }).click()
  await expect(guide.locator('.box b')).toHaveText(['Cerámico · 8 mm'])
  const tile = guide.locator('.box').filter({ hasText: 'Cerámico' })
  await expect(tile).toContainText('No le hace nada el agua.')
  await expect(materialOf(page, 'MDF')).toBeVisible()
  await tile.getByRole('button', { name: 'Usar en mi plan' }).click()
  await expect(materialOf(page, 'Cerámico')).toBeVisible()
  await expect(guide).toContainText('Tu plan ahora usa Cerámico · 8 mm.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await tile.getByRole('button', { name: 'Buscar este material' }).click()
  await expect(page).toHaveURL(/#\/explore$/)
  await expect(page.getByRole('searchbox')).toHaveValue('Cerámico')
  await expect(page.locator('.gallery > *').first()).toContainText('Cerámico')

  await page.goto('/?lang=en#/cut')
  await page.getByText('Which material suits me?').click()
  await expect(page.getByText('This is a guide. The shop has the last word.')).toBeVisible()
  for (const name of ['A scale model', 'Indoors', 'No, it is light', 'Either is fine']) await page.getByRole('button', { name, exact: true }).click()
  await expect(guide.locator('.box b')).toHaveText(['Gray cardboard · 2 mm', 'MDF · 3 mm'])
  await guide.getByRole('button', { name: 'Find this material' }).first().click()
  await expect(page.getByRole('searchbox')).toHaveValue('Gray cardboard')
  await expect(page.locator('.gallery > *').first()).toContainText('Gray cardboard')
})

test('B1: Bulk tells its two ways of buying together apart, and does what it did', async ({ page }) => {
  await page.goto('/#/bulk')
  await expect(page.getByRole('tab')).toHaveText(['Por volumen', 'Compartir material'])
  await expect(page.getByText('En estos pedidos, el descuento se activa al llegar a 10 unidades. Ahorrás un 6,4 % por unidad. El precio ya incluye el servicio de NESTRA.')).toBeVisible()
  await expect(page.getByText('Los grupos, los comercios y los precios son de ejemplo.')).toBeVisible()
  await page.getByText('Cómo funciona').click()
  await expect(page.getByText('Varias personas piden unidades completas del mismo material, como placas, paños o cajas. Cuando el grupo llega a 10 el comercio cobra menos por cada una. Si no se llega podés recuperar todo lo que pusiste.')).toBeVisible()
  // There is a group order for each of sixteen materials, and none of the sheets is among them.
  const cards = page.getByRole('tabpanel').getByRole('listitem')
  await expect(cards).toHaveCount(16)
  await expect(cards.filter({ hasText: '¡Último lugar!' })).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText('Resma')

  const theater = cards.filter({ hasText: 'Escenografía para una obra de teatro' })
  for (const text of ['MDF', '3 mm', 'Faltan 2 placas', '8 de 10 placas', 'Precio individual por placa · 42,00 USDC', '39,31 USDC']) await expect(theater).toContainText(text)
  await theater.getByRole('button').click()
  await expect(page).toHaveURL(/#\/bulk\/theater-set$/)
  const order = page.getByRole('dialog', { name: 'MDF' })
  await expect(order.getByText('Escenografía para una obra de teatro')).toBeVisible()
  await expect(order.getByText('Falta 1 placa para llegar a 10')).toBeVisible()
  await expect(order.getByText('Si no llegan a 10 podés recuperar todo.')).toBeVisible()
  // With the one that was missing the price drops for everybody, and what is left over can come back.
  await order.getByRole('button', { name: /^Sumar 1 / }).click()
  await expect(order.getByText('Con tu pedido llegan a la meta')).toBeVisible()
  const limit = order.getByLabel('Máximo que aceptás pagar (USDC)')
  await expect(limit).toHaveValue('84.00')
  for (const [label, price] of [['Precio individual', '84,00 USDC'], ['En grupo', '75,60 USDC'], ['Servicio 4 %', '3,02 USDC'], ['Total', '78,62 USDC'], ['Ahorro neto', '5,38 USDC']] as const) await expect(order.locator('dl > div').filter({ hasText: label })).toContainText(price)
  await expect(order.getByText('Si llegan a 10 placas podés recuperar 5,38 USDC del depósito.')).toBeVisible()
  // A limit that does not reach is said before anything is saved.
  await limit.fill('50')
  await expect(order.getByText('El total supera el máximo que aceptás. Subilo para poder reservar.')).toBeVisible()
  await expect(order.getByRole('button', { name: 'Simular depósito' })).toBeDisabled()
  await limit.fill('84')
  await order.getByRole('button', { name: 'Simular depósito' }).click()
  await expect(order.getByRole('heading', { name: 'Depósito simulado' })).toBeFocused()
  await expect(order.getByText('No se movió dinero. Quedó guardado en este navegador.')).toBeVisible()
  await order.getByRole('button', { name: 'Cerrar' }).click()
  await expect(page).toHaveURL(/#\/bulk$/)
  await expect(cards).toHaveCount(16)

  // The other way: each sheet with its drawing, who is on it and what the piece costs.
  await part(page, 'Compartir material')
  await expect(page.getByText('Varias personas comparten un material. Cada una se lleva la medida que necesita y paga solo esa pieza.')).toBeHidden()
  await page.getByText('Cómo funciona').click()
  await expect(page.getByText('Varias personas comparten un material. Cada una se lleva la medida que necesita y paga solo esa pieza.')).toBeVisible()
  await expect(cards).toHaveCount(9)
  await expect(cards.filter({ hasText: '¡Último lugar!' })).toHaveCount(1)
  await page.getByRole('button', { name: 'Ver las 33 compras' }).click()
  await expect(cards).toHaveCount(33)
  await cards.filter({ hasText: 'La Veta' }).filter({ hasText: '54,08 USDC' }).first().getByRole('button').click()
  await expect(page).toHaveURL(/#\/sheet\/marble-four$/)
  await page.goBack()
  await cards.filter({ hasText: '¡Último lugar!' }).getByRole('button').click()
  await expect(page).toHaveURL(/#\/last-spot$/)
  await page.goto('/#/bulk')
  await part(page, 'Compartir material')
  await page.getByRole('button', { name: 'Buscar por medidas en Explorar' }).click()
  await expect(page).toHaveURL(/#\/explore$/)
})

test('B1: an order keeps its limits, is saved in this browser and can be changed', async ({ page }) => {
  await page.goto('/#/bulk/craft-fair')
  const order = page.getByRole('dialog', { name: 'Cuero vacuno' })
  const [less, more] = [order.getByRole('button', { name: /^Restar 1 / }), order.getByRole('button', { name: /^Sumar 1 / })]
  const units = order.getByRole('group', { name: /^Cantidad de / }).getByRole('status')
  await expect(less).toHaveAttribute('aria-disabled', 'true')
  for (let n = 0; n < 6; n++) await more.click({ force: true })
  // Never more than five for one person.
  await expect(units).toHaveText('5')
  await expect(more).toHaveAttribute('aria-disabled', 'true')
  await less.click()
  await less.click()
  await expect(units).toHaveText('3')
  // What they wrote stays when the units change, when the language changes and when the window is closed.
  await order.getByLabel('Máximo que aceptás pagar (USDC)').fill('400')
  await less.click()
  await expect(order.getByLabel('Máximo que aceptás pagar (USDC)')).toHaveValue('400')
  await page.keyboard.press('Escape')
  await expect(order).toHaveCount(0)
  await expect(page).toHaveURL(/#\/bulk$/)
  await page.getByRole('button', { name: 'View in English' }).click()
  const card = page.getByRole('listitem').filter({ hasText: 'Cow leather' })
  await card.getByRole('button').click()
  const english = page.getByRole('dialog', { name: 'Cow leather' })
  await expect(english.getByRole('group', { name: /^Number of / }).getByRole('status')).toHaveText('2')
  await expect(english.getByLabel('Most you agree to pay (USDC)')).toHaveValue('400')
  await english.getByRole('button', { name: 'Simulate deposit' }).click()
  await expect(english.getByTestId('ordered')).toContainText('400.00 USDC')
  const kept = () => page.evaluate(() => { const { groupOrders, list } = JSON.parse(localStorage.getItem('nestra-simulation') ?? localStorage.getItem('nestra-demo-1')!); return { list, orders: groupOrders.map(({ group, units, deposit }: { group: string; units: number; deposit: string }) => [group, units, deposit]) } })
  expect((await kept()).orders).toEqual([['craft-fair', 2, '4000000000']])
  expect((await kept()).list).toHaveLength(1)
  // The browser's back closes the window, and the card tells what was ordered.
  await page.goBack()
  await expect(english).toHaveCount(0)
  await expect(card).toContainText('Goal reached')
  await expect(card).toContainText('You ordered 2')
  // After a reload it is still there, and changing it takes its place.
  await page.reload()
  await card.getByRole('button').click()
  await english.getByRole('button', { name: 'Change order' }).click()
  await english.getByRole('button', { name: /^One .* less$/ }).click()
  await english.getByRole('button', { name: 'Simulate deposit' }).click()
  await expect(english.getByTestId('ordered')).toContainText('1 × Cow leather')
  expect((await kept()).orders).toEqual([['craft-fair', 1, '4000000000']])
  expect((await kept()).list).toHaveLength(1)
  await english.getByRole('button', { name: 'See it in My Projects' }).click()
  await expect(page).toHaveURL(/#\/project$/)
})

test('Bulk can be searched and sorted, and an order that closes leaves the list where it was', async ({ page }) => {
  await page.goto('/#/bulk')
  const cards = page.getByRole('tabpanel').getByRole('listitem')
  const names = page.locator('[role=tabpanel]:not([hidden]) .name')
  await expect(names.first()).toHaveText('Acrílico')
  await page.getByLabel('Orden').selectOption({ label: 'Menor precio' })
  await expect(names.first()).toHaveText('Cartón gris')
  await page.getByLabel('Orden').selectOption({ label: 'Más cerca de la meta' })
  const missing = (await cards.allTextContents()).map((text) => +/Faltan? (\d)/.exec(text)![1]!)
  expect(missing).toEqual([...missing].sort((a, b) => a - b))
  const search = page.getByRole('searchbox', { name: 'Buscar material' })
  await search.fill('zinc')
  await expect(page.getByRole('tabpanel').getByText('No encontramos ese material. Probá con otro nombre.')).toBeVisible()
  await page.getByRole('button', { name: 'Borrar la búsqueda' }).click()
  await expect(cards).toHaveCount(16)
  await search.fill('acrilico')
  await expect(names).toHaveText(['Acrílico'])
  await search.fill('')
  // Far down the list, closing leaves the same card at the same place, with the focus on it.
  const osb = cards.filter({ hasText: 'OSB' })
  await osb.scrollIntoViewIfNeeded()
  const top = () => osb.evaluate((card) => Math.round(card.getBoundingClientRect().top))
  const was = await top()
  await osb.getByRole('button').click()
  await expect(page.getByRole('dialog', { name: 'OSB' })).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Cerrar' }).click()
  await expect(osb).toBeFocused()
  // The focus comes back a moment before the page is at its place again.
  await expect.poll(async () => Math.abs((await top()) - was), { timeout: 2000 }).toBeLessThanOrEqual(2)
  await expect(page.getByLabel('Orden')).toHaveValue('closest')
})

test('A12: a screen that arrives late says it is loading, and then the keyboard starts at its title', async ({ page }) => {
  // The file of Cut waits, as on a slow phone.
  let arrive = () => {}
  const held = new Promise<void>((done) => { arrive = done })
  await page.route(/screens\/Cut\.tsx|assets\/Cut-/, async (route) => { await held; await route.continue() })
  // The home asks for every screen when it is idle, so waiting for all of its files would wait for this one.
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.getByRole('navigation').getByRole('button', { name: 'Cortes' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Cargando…' })).toBeVisible()
  // The rest of the page is still there, and nothing got wider.
  await expect(page.getByRole('navigation').getByRole('button', { name: 'Cortes' })).toHaveAttribute('aria-current', 'page')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  arrive()
  await expect(page.getByRole('heading', { level: 1, name: 'Plan de corte' })).toBeFocused()
  await expect(page).toHaveTitle('Plan de corte · NESTRA')
  await expect(page.getByText('Cargando…')).toHaveCount(0)
  // The back button leaves her at the title of the screen she comes back to.
  await page.goBack()
  await expect(page.locator('main h1')).toBeFocused()
  await expect(page).toHaveTitle('NESTRA · Comprá entre varios y pagá solo tu parte')
  // A screen that already arrived is drawn at once.
  await page.goForward()
  await expect(page.getByRole('heading', { level: 1, name: 'Plan de corte' })).toBeFocused()
})

test('W8: a screen whose file does not arrive says so in both languages, and there is a way out', async ({ page }) => {
  await page.route(/screens\/Explore\.tsx|assets\/Explore-/, (route) => route.abort())
  await page.goto('/#/explore')
  await expect(page.getByRole('alert')).toContainText('Algo falló en esta pantalla')
  await expect(page.getByRole('alert')).toContainText('Something went wrong on this screen')
  await page.unrouteAll()
  await page.getByRole('button', { name: 'Inicio' }).click()
  await page.getByRole('navigation').getByRole('button', { name: 'Explorar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Explorar' })).toBeVisible()
})

test('the simulation never asks for the program that talks to Stellar', async ({ page }) => {
  const asked: string[] = []
  page.on('request', (request) => { if (/stellar-sdk|smart-account-kit|\/stellar\/(?!network)|assets\/(esm|xdr|contract)-/.test(request.url())) asked.push(request.url()) })
  await page.goto('/#/last-spot')
  for (const name of VISIT) await page.getByRole('button', { name, exact: name === VISIT[5] }).click()
  await expect(page.getByText('Cómo se repartieron tus 14,68')).toBeVisible()
  // The screens that read the network or sign when there is one.
  for (const [screen, title] of [['seller', 'Lado del comercio'], ['agent', 'Comprar con tu agente de IA'], ['order/x', 'Lo que compró tu agente'], ['judge', 'Ver la demo automática'], ['what-if', '¿Y si algo sale mal?']]) {
    await page.evaluate((to) => { location.hash = `/${to}` }, screen)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  }
  await page.getByRole('button', { name: 'Que el comercio no entregue' }).click()
  await expect(page.getByText('Volvieron a vos 20,00 USDC.')).toBeVisible()
  await page.evaluate(() => { location.hash = '/judge' })
  await page.getByRole('button', { name: 'Empezar' }).click()
  await expect(page.getByTestId('run')).toContainText('todo lo que puso')
  expect(asked).toEqual([])
})

test('how the agent paid is told in three steps, and the simulation says it is one and links nothing', async ({ page }) => {
  await page.goto('/#/agent')
  const block = page.getByTestId('paid')
  await expect(block.getByRole('heading', { level: 2, name: 'Cómo pagó el agente' })).toBeVisible()
  await expect(block.locator('.state')).toHaveText('Simulación')
  await expect(block.locator('li')).toHaveText([/Pidió el lugar.*402/, /Pagó 20,00\sUSDC de su propio dinero/, /Tomó el lugar/])
  await expect(block).toContainText('Esto es una simulación. Ningún agente pagó')
  // No transaction happened, so there is nothing to link, and no 402 to open.
  await expect(block.getByRole('link')).toHaveCount(0)
  await expect(page.getByRole('link', { name: /402/ })).toHaveCount(0)
  // The same on the screen of an order, which the simulation does not have.
  await page.evaluate(() => { location.hash = '/order/x' })
  await expect(page.getByRole('heading', { level: 1, name: 'Lo que compró tu agente' })).toBeVisible()
  await expect(block.locator('li')).toHaveCount(3)

  // On a 360 px phone with the letters at twice the size, in both languages.
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  for (const title of ['Cómo pagó el agente', 'How the agent paid']) {
    await expect(block.getByRole('heading', { level: 2, name: title })).toBeVisible()
    expect(await block.evaluate((part) => [part, ...part.querySelectorAll('*')].filter((each) => each.scrollWidth > each.clientWidth + 1 && getComputedStyle(each).display !== 'inline').length), title).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), title).toBeLessThanOrEqual(0)
    await page.getByRole('button', { name: /View in English|Ver en español/ }).click()
  }
})

test('N6: each shop says where its cutting is done, and the page says which shops it lists', async ({ page }) => {
  await page.goto('/#/shop/dos-tablas')
  // The place of the cutting has a line of its own, so the "ejemplo" is not in the middle of a sentence.
  await expect(page.getByTestId('cut-place')).toHaveText('Vende acá y lo corta un taller a 200 m · ejemplo')
  await expect(page.locator('main p').first()).not.toContainText('ejemplo')
  // The rule is said once, and as the page applies it: a workshop at exactly 500 m is listed, and so is what is not cut.
  await expect(page.getByText('En esta demo solo aparecen comercios que cortan en el mismo lugar, que tienen el taller a 500 m o menos o que venden algo que no se corta.')).toBeVisible()
  await expect(page.getByText('No mostramos ofertas con el corte lejos del comercio.')).toHaveCount(0)
  // The same on each of its sheets, in the list and on the sheet itself.
  await expect(page.getByTestId('row').first()).toContainText('Vende acá y lo corta un taller a 200 m · ejemplo')
  await page.evaluate(() => { location.hash = '/sheet/mdf-two' })
  await expect(page.getByText('Vende acá y lo corta un taller a 200 m · ejemplo')).toBeVisible()
  await page.evaluate(() => { location.hash = '/shop/taller-norte' })
  await expect(page.getByTestId('cut-place')).toHaveText('Vende y corta en el mismo lugar · ejemplo')
  for (const screen of ['last-spot', 'seller']) {
    await page.evaluate((to) => { location.hash = `/${to}` }, screen)
    await expect(page.getByText('Taller Norte · Vende y corta en el mismo lugar · ejemplo')).toBeVisible()
  }
  // No shop went away, and each one has its line. Tiles are not cut.
  await page.evaluate(() => { location.hash = '/explore/shops' })
  await expect(page.getByTestId('shop')).toHaveCount(8)
  await expect(page.getByTestId('shop').filter({ hasText: /Vende y corta en el mismo lugar · ejemplo|Vende acá y lo corta un taller a \d+ m · ejemplo|No necesita corte/ })).toHaveCount(8)
  await expect(page.getByTestId('shop').filter({ hasText: 'No necesita corte' })).toHaveCount(1)
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(page.getByTestId('shop').first()).toContainText('Sells and cuts in the same place · example')
  await expect(page.getByText('This demo only lists shops that cut in the same place, that have the workshop 500 m away or closer, or that sell something that is not cut.')).toBeVisible()
  await expect(page.getByTestId('shop').nth(1)).toContainText('Sells here and a workshop 200 m away does the cutting · example')
})

test('N5: the options show price, wait and distance, and the trip is added apart from what NESTRA charges', async ({ page }) => {
  await page.goto('/#/explore')
  await page.getByRole('button', { name: 'Comparar precio, espera y distancia' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Comparar opciones' })).toBeVisible()
  const options = page.getByTestId('option')
  await page.getByRole('button', { name: 'Ver las 33 opciones' }).click()
  await expect(options).toHaveCount(33)
  await page.getByRole('combobox', { name: 'Material' }).selectOption('mdf')
  await expect(options).toHaveCount(3)
  // The same order as Explore: the last spot first, then the sheets of each shop.
  // When the only person missing is the reader, the page does not talk of a wait: taking the spot fills it.
  const [fills, unknown] = ['Esa persona podés ser vos y así se completa.', 'Vos sos una de esas personas. No sabemos cuánto tarda en completarse.']
  for (const [n, shop, price, wait, note] of [[0, 'Taller Norte', '14,68 USDC', 'Falta 1 persona', fills], [1, 'Taller Norte', '18,72 USDC', 'Faltan 2 personas', unknown], [2, 'Dos Tablas', '26,00 USDC', 'Falta 1 persona', fills]] as const) {
    const option = options.nth(n)
    await expect(option).toContainText(shop)
    await expect(option.locator('.line').filter({ hasText: 'Precio final en NESTRA' })).toContainText(price)
    await expect(option.locator('.line').filter({ hasText: 'Espera' })).toContainText(wait)
    await expect(option).toContainText(note)
    if (note === fills) await expect(option).not.toContainText('No sabemos cuánto tarda')
    await expect(option).toContainText(/A \d km del centro · ejemplo/)
    await expect(option).toContainText('NESTRA no lo cobra ni lo organiza.')
    await expect(option).not.toContainText('Total con tu viaje')
  }
  // Her own trip is added next to the price, which stays as it was.
  const far = options.filter({ hasText: 'Dos Tablas' })
  const trip = far.getByLabel('Tu viaje ida y vuelta a Dos Tablas (opcional, en USDC de prueba)')
  await expect(trip).toBeHidden()
  await unfold(far, 'Sumar mi viaje')
  await trip.fill('5')
  await expect(far.locator('.line').filter({ hasText: 'Total con tu viaje' })).toContainText('31,00 USDC')
  await expect(far.locator('.line').filter({ hasText: 'Precio final en NESTRA' })).toContainText('26,00 USDC')
  await expect(options.filter({ hasText: 'Total con tu viaje' })).toHaveCount(1)
  // A sum that is not one is said, and nothing is added up.
  await trip.fill('1001')
  await expect(far.getByText('Escribí un importe de 0 a 1000.')).toBeVisible()
  await expect(trip).toHaveAttribute('aria-invalid', 'true')
  await expect(far).not.toContainText('Total con tu viaje')
  // A sum typed without its zero is a sum.
  await trip.fill('.5')
  await expect(trip).not.toHaveAttribute('aria-invalid')
  await expect(far.locator('.line').filter({ hasText: 'Total con tu viaje' })).toContainText('26,50 USDC')
  await trip.fill('5')
  await expect(trip).not.toHaveAttribute('aria-invalid')
  // Nothing is ranked or recommended, and what is made up says so.
  const text = await page.locator('main').innerText()
  expect(text).not.toMatch(/mejor opción|recomendad|más barat|conviene/i)
  await expect(page.getByText('Ninguna opción está marcada como mejor.')).toBeVisible()
  await expect(page.getByText('Están en el mismo orden que en Explorar. Precio final con 4 % de servicio incluido.')).toBeVisible()
  await expect(page.getByText('Comercios, personas y precios inventados para esta demo.')).toBeVisible()
  // With the letters at twice the size the total still fits.
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(await far.evaluate((part) => [...part.querySelectorAll('*')].filter((each) => each.scrollWidth > each.clientWidth + 1 && getComputedStyle(each).display !== 'inline').length)).toBe(0)

  // The sheet itself has the same trip, before the button that takes the spot.
  await far.getByRole('button', { name: 'Ver esta opción' }).click()
  const mine = page.getByLabel('Tu viaje ida y vuelta a Dos Tablas (opcional, en USDC de prueba)')
  await expect(mine).toHaveValue('5')
  await expect(page.getByTestId('trip')).toContainText('31,00 USDC')
  await expect(page.getByTestId('trip')).toContainText('Esa persona podés ser vos y así se completa.')
  const take = page.getByRole('button', { name: 'Tomar este lugar' })
  expect(await mine.evaluate((field, button) => !!(field.compareDocumentPosition(button!) & Node.DOCUMENT_POSITION_FOLLOWING), await take.elementHandle())).toBe(true)
  // Taking the spot does not charge the trip: the part is the same, and one person less is missing.
  await take.click()
  await expect(page.getByTestId('trip').locator('.line').filter({ hasText: 'Espera' })).toContainText('Completa')
  await expect(page.getByTestId('trip')).not.toContainText('No sabemos cuánto tarda')
  await expect(page.getByTestId('trip').locator('.line').filter({ hasText: 'Precio final en NESTRA' })).toContainText('26,00 USDC')
  // The last spot has it too, with the trip to its own shop still empty.
  await page.evaluate(() => { location.hash = '/last-spot' })
  await expect(page.getByLabel('Tu viaje ida y vuelta a Taller Norte (opcional, en USDC de prueba)')).toHaveValue('')
  await expect(page.getByTestId('trip').locator('.line').filter({ hasText: 'Precio final en NESTRA' })).toContainText('14,68 USDC')
  await expect(page.getByTestId('trip')).toContainText('Esa persona podés ser vos y así se completa.')
  await expect(page.getByTestId('trip')).not.toContainText('No sabemos cuánto tarda')
  await expect(page.getByRole('button', { name: 'Depositar 20,00' })).toBeInViewport({ ratio: 1 })
  // Somebody already in a sheet that still needs people does wait, and is not counted again.
  await page.evaluate(() => { location.hash = '/sheet/mdf-three' })
  await expect(page.getByTestId('trip')).toContainText('Vos sos una de esas personas. No sabemos cuánto tarda en completarse.')
  await page.getByRole('button', { name: 'Tomar este lugar' }).click()
  await expect(page.getByTestId('trip').locator('.line').filter({ hasText: 'Espera' })).toContainText('Falta 1 persona')
  await expect(page.getByTestId('trip')).toContainText('No sabemos cuánto tarda en completarse.')
  await expect(page.getByTestId('trip')).not.toContainText('Vos sos una de esas personas.')
  await expect(page.getByTestId('trip')).not.toContainText('Esa persona podés ser vos y así se completa.')
})

test('N2: a spare piece is added only when somebody asks for it, and the plan says what it takes', async ({ page, context }) => {
  await page.goto('/#/cut')
  const spare = page.getByLabel('Sumar una pieza de repuesto por si algo sale mal')
  const big = page.locator('.preview .big')
  // Nobody has one until they ask: the screen is the one from before.
  await expect(spare).not.toBeChecked()
  await expect(big).toHaveText('91,0 %')
  await expect(page.getByRole('group', { name: 'Repuesto' })).toHaveCount(0)
  await expect(page.locator('.shares .line')).toHaveCount(3)
  // The sheet of the demo is full, so one more piece does not fit, and the page says which piece is in the way.
  await more(page)
  await spare.check()
  await expect(page.getByText('Con el repuesto no entra. Achicalo o sacalo.')).toBeVisible()
  await part(page, 'Compartir material')
  await way(page, 'Sumarme')
  for (const name of ['Guardar', 'Copiar un link a este dibujo', 'Buscar una compra abierta donde entren']) await expect(page.getByRole('button', { name })).toBeDisabled()
  await part(page, 'Piezas')
  const row = page.getByRole('group', { name: 'Repuesto' })
  await expect(row.getByLabel('Ancho')).toHaveValue('690')
  await expect(row.getByLabel('Alto')).toHaveValue('760')
  await expect(row.getByLabel('Ancho')).toHaveAccessibleDescription('Empieza con la medida de la pieza A. Cambiala si querés.')
  // On a larger sheet it fits, and both figures are said.
  await page.getByLabel('Espesor').selectOption('5.5')
  await expect(page.getByText('Con el repuesto usás 29,4 % de la placa. Sin él 18,4 %.')).toBeVisible()
  await expect(big).toHaveText('29,4 %')
  await expect(page.locator('.shares .line').filter({ hasText: 'Repuesto' })).toContainText('37,5 %')
  await expect(page.locator('.preview .plan').locator('.piece')).toHaveText(['A', 'B', 'C', 'R'])
  // A smaller spare takes less, and it is its own size from then on.
  await row.getByLabel('Ancho').fill('300')
  await row.getByLabel('Alto').fill('200')
  await expect(page.getByText('Con el repuesto usás 19,6 % de la placa. Sin él 18,4 %.')).toBeVisible()
  await expect(page.getByLabel('Ancho').first()).toHaveValue('690')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(page.getByText('With the spare you use 19.6% of the unit. Without it 18.4%.')).toBeVisible()
  await expect(page.locator('.shares .line').filter({ hasText: 'Spare' })).toHaveCount(1)
  await page.getByRole('button', { name: 'Ver en español' }).click()
  // The pieces go along to Explore, the spare one too, to look for a sheet where they fit.
  await part(page, 'Compartir material')
  await page.getByRole('button', { name: 'Buscar una compra abierta donde entren' }).click()
  await expect(page).toHaveURL(/#\/explore$/)
  await expect(page.getByRole('searchbox')).toHaveValue('MDF')
  expect(await page.evaluate(() => sessionStorage.getItem('nestra-plan'))).toBe('mdf/690x760,460x456,460x304/1830x2600/spare300x200')
  // A link brings the spare. One without it opens without it, like a fresh Cut.
  const other = await context.newPage()
  await other.goto('/#/cut/mdf/690x760,460x456,460x304/1830x2600/spare300x200')
  await expect(other.getByLabel('Sumar una pieza de repuesto por si algo sale mal')).toBeChecked()
  await expect(other.getByRole('group', { name: 'Repuesto' }).getByLabel('Ancho')).toHaveValue('300')
  await expect(other.locator('.preview .big')).toHaveText('19,6 %')
  // Taking it out leaves the plan as it was.
  await other.getByLabel('Sumar una pieza de repuesto por si algo sale mal').uncheck()
  await expect(other.locator('.preview .big')).toHaveText('18,4 %')
  await expect(other.locator('.shares .line')).toHaveCount(3)
  await expect(other.locator('.shares')).not.toContainText('Repuesto')
  await expect(other.getByText(/Con el repuesto/)).toHaveCount(0)
  await other.goto('/#/cut/mdf/690x760/spare0x5')
  await expect(other.getByRole('status')).toContainText('no trae un plan')
  // What they changed in that plan is still theirs, and starting over brings the example back.
  await other.goto('/#/cut')
  await expect(other.getByLabel('Sumar una pieza de repuesto por si algo sale mal')).not.toBeChecked()
  await expect(other.locator('.preview .big')).toHaveText('18,4 %')
  await other.getByRole('button', { name: 'Restablecer', exact: true }).click()
  await expect(other.getByLabel('Sumar una pieza de repuesto por si algo sale mal')).not.toBeChecked()
  await expect(other.locator('.preview .big')).toHaveText('91,0 %')
})

test('N4: the cut plan says in one line what cutting costs, and the price behind it opens for whoever changes it', async ({ page }) => {
  await page.goto('/#/cut')
  await part(page, 'Costos')
  await page.getByRole('button', { name: 'Simular con mis propias tarifas' }).click()
  const box = page.getByTestId('passes')
  const plans = box.locator('.pass-plan')
  const counts = box.locator('.pass-count')
  const price = page.getByLabel('Precio por corte (en USDC de prueba)')
  // One line is all there is to read. The rest is folded.
  await expect(plans).toHaveCount(1)
  await expect(plans).toHaveText('Corte del taller3,64 USDC (ejemplo)')
  await expect(price).toBeHidden()
  await expect(counts).toBeHidden()
  await box.getByText('Cambiar el precio del taller').click()
  await expect(box.getByText('Cada corte es recto y va de lado a lado.')).toBeVisible()
  await expect(price).toHaveValue('0.50')
  await expect(counts).toHaveText('Tu plano: 7 cortes rectos · 91,0 % de la placa')
  // The price is made up and says so. The estimate is not what the workshop charges.
  await expect(box.getByText('Empieza en 0,50 USDC como ejemplo. Cambialo por el que te pase tu comercio.')).toBeVisible()
  await expect(box.getByText('Es una cuenta orientativa con 4 % de servicio incluido. Preguntale a tu taller cómo cobra.')).toBeVisible()
  await expect(box.getByText('Probamos otros órdenes y ninguno necesita menos cortes.')).toBeVisible()
  await expect(box.getByRole('button', { name: 'Usar este orden' })).toHaveCount(0)
  // With the price of their own workshop it is no longer an example.
  await price.fill('1')
  await expect(plans.locator('.line b')).toHaveText('7,28 USDC')
  // Something that is not a price gives no amount.
  for (const bad of ['', '100.01']) {
    await price.fill(bad)
    await expect(box.getByText('Escribí un precio de 0 a 100.')).toBeVisible()
    await expect(price).toHaveAttribute('aria-invalid', 'true')
    await expect(counts).toContainText('7 cortes rectos · 91,0 % de la placa')
    await expect(plans).toHaveText('Corte del tallerSin calcular')
    await expect(box).not.toContainText(/\d USDC(?! como ejemplo)/)
  }
  // A price typed without its zero is a price.
  await price.fill('.5')
  await expect(price).not.toHaveAttribute('aria-invalid')
  await expect(plans.locator('.line b')).toHaveText('3,64 USDC (ejemplo)')
  await price.fill('0.5')
  await expect(price).not.toHaveAttribute('aria-invalid')
  await expect(plans.locator('.line b')).toHaveText('3,64 USDC (ejemplo)')
  // What the workshop charges once for the job is optional and is added once, before the service.
  const fixed = page.getByLabel('Preparación o costo fijo del taller (opcional, en USDC de prueba)')
  await expect(fixed).toHaveValue('')
  await expect(box.getByText('Se suma una sola vez a cada plano.')).toBeVisible()
  await fixed.fill('3')
  await expect(plans.locator('.line b')).toHaveText('6,76 USDC')
  await fixed.fill('1001')
  await expect(box.getByText('Escribí un importe de 0 a 1000.')).toBeVisible()
  await expect(fixed).toHaveAttribute('aria-invalid', 'true')
  await expect(plans).toHaveText('Corte del tallerSin calcular')
  await fixed.fill('')
  await expect(fixed).not.toHaveAttribute('aria-invalid')
  await expect(plans.locator('.line b')).toHaveText('3,64 USDC (ejemplo)')
  // With a spare piece the two plans are side by side: more of the sheet used, or fewer cuts.
  await part(page, 'Piezas')
  await page.getByLabel('Espesor').selectOption('5.5')
  await more(page)
  await page.getByLabel('Sumar una pieza de repuesto por si algo sale mal').check()
  await part(page, 'Costos')
  await expect(plans).toHaveCount(2)
  await expect(plans.nth(0)).toContainText('Tu plano')
  await expect(plans.nth(1)).toContainText('Sin el repuesto')
  // What was opened stays open.
  await expect(counts.nth(1)).toContainText('Sin el repuesto')
  await expect(price).toBeVisible()
  const read = async (n: number) => {
    const [, passes, used] = /(\d+) cortes rectos · ([\d,]+) % de la placa/.exec(await counts.nth(n).innerText())!
    return { passes: Number(passes), used: Number(used!.replace(',', '.')) }
  }
  const [mine, without] = [await read(0), await read(1)]
  expect(mine).toEqual({ passes: 9, used: 29.4 })
  expect(without).toEqual({ passes: 8, used: 18.4 })
  expect(mine.used).toBeGreaterThan(without.used)
  expect(mine.passes).toBeGreaterThanOrEqual(without.passes)
  await expect(plans.nth(0).locator('.line b')).toHaveText('4,68 USDC (ejemplo)')
  await expect(plans.nth(1).locator('.line b')).toHaveText('4,16 USDC (ejemplo)')
  // The fixed amount goes on both plans, so they still differ only by their cuts.
  await fixed.fill('3')
  await expect(plans.nth(0).locator('.line b')).toHaveText('7,80 USDC')
  await expect(plans.nth(1).locator('.line b')).toHaveText('7,28 USDC')
  await expect(box).not.toContainText('Probamos otros órdenes')
  // Nothing in the box says which one to take.
  expect(await box.innerText()).not.toMatch(/mejor|recomendad|conviene|ahorr/i)
  // On the phone, and with the letters at twice the size, every amount stays whole.
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(await box.evaluate((part) => [...part.querySelectorAll('*')].filter((each) => each.scrollWidth > each.clientWidth + 1 && getComputedStyle(each).display !== 'inline').length)).toBe(0)
})

test('N4: another order of the same pieces is offered only when it takes fewer cuts, and a plan that cannot be counted has no amount', async ({ page }) => {
  await page.goto('/?lang=en#/cut/mdf/300x100,300x500,700x100')
  await part(page, 'Costs')
  const box = page.getByTestId('passes')
  const plans = box.locator('.pass-plan')
  const counts = box.locator('.pass-count')
  await expect(plans).toHaveCount(2)
  await expect(plans.nth(0)).toContainText('Your plan')
  await expect(plans.nth(0).locator('.line b')).toHaveText('4.16 USDC (example)')
  await expect(plans.nth(1)).toContainText('With the pieces in another order')
  await expect(plans.nth(1).locator('.line b')).toHaveText('3.64 USDC (example)')
  await box.getByText('Change the workshop price').click()
  await expect(counts).toHaveText(['Your plan: 8 straight cuts · 26.0% of the unit', 'With the pieces in another order: 7 straight cuts · 26.0% of the unit'])
  await expect(box).not.toContainText('We tried other orders')
  await expect(box.getByText('It starts at 0.50 USDC as an example. Replace it with the one your shop gives you.')).toBeVisible()
  await expect(box.getByText('This is a rough estimate with the 4% service fee included. Ask your workshop how it charges.')).toBeVisible()
  // Taking it only changes the order of her own pieces.
  await box.getByRole('button', { name: 'Use this order' }).click()
  await expect(plans).toHaveCount(1)
  await expect(plans).toHaveText('Workshop cutting3.64 USDC (example)')
  await expect(counts).toHaveText('Your plan: 7 straight cuts · 26.0% of the unit')
  await expect(box.getByText('We tried other orders and none needs fewer cuts.')).toBeVisible()
  await part(page, 'Pieces')
  await expect(page.getByLabel('Width').first()).toHaveValue('300')
  await expect(page.getByLabel('Height').first()).toHaveValue('500')
  await expect(page.locator('.shares .line')).toHaveCount(3)
  await page.getByRole('button', { name: 'Ver en español' }).click()

  // A plan the saw cannot start from a side: the page says so and shows no number. Another order that can be counted is offered.
  await page.goto('/#/cut/mdf/400x300,400x200,400x600,400x500/turn')
  await page.reload()
  await part(page, 'Costos')
  await expect(plans).toHaveCount(2)
  await expect(plans.nth(0)).toContainText('Este plano no sale con cortes rectos de lado a lado. No podemos calcular el costo del corte.')
  await expect(plans.nth(0)).not.toContainText('USDC')
  await expect(plans.nth(1).locator('.line b')).toHaveText('4,16 USDC (ejemplo)')
  await expect(counts).toHaveText('Con las piezas en otro orden: 8 cortes rectos · 66,7 % de la placa')
  await box.getByRole('button', { name: 'Usar este orden' }).click()
  await expect(plans).toHaveCount(1)
  await expect(counts).toHaveText('Tu plano: 8 cortes rectos · 66,7 % de la placa')
  // When no order we try can be counted, there is only the sentence.
  await page.goto('/#/cut/mdf/200x700,200x400,700x300,500x100,400x400')
  await page.reload()
  await part(page, 'Costos')
  await expect(plans).toHaveCount(1)
  await expect(plans).toContainText('No podemos calcular el costo del corte.')
  await expect(counts).toHaveCount(0)
  await expect(box.locator('.line')).toHaveCount(0)
  await expect(box).not.toContainText('Probamos otros órdenes')
  await expect(box.getByRole('button')).toHaveCount(0)
  // Pieces that do not fit have no plan, so there is nothing to count.
  await part(page, 'Piezas')
  await page.getByLabel('Ancho').first().fill('2000')
  await expect(box).toHaveCount(0)
})

test('Explore counts what is open of each material, and a tap shows only the orders of that one', async ({ page }) => {
  await page.goto('/#/explore')
  await openBy(page, 'Por material')
  const open = page.getByTestId('open-of')
  await expect(page.getByRole('heading', { name: 'Compras abiertas por material' })).toBeVisible()
  // By family, as in Inspire, and with the thickness of each one.
  await expect(open).toHaveText([
    'MDF 3 mm 3 compras abiertas 4 de 8 lugares ocupados', 'Eucalipto 15 mm 2 compras abiertas 5 de 7 lugares ocupados', 'Fenólico 18 mm 2 compras abiertas 4 de 6 lugares ocupados', 'Melamina blanca 18 mm 2 compras abiertas 4 de 7 lugares ocupados',
    'OSB 9 mm 1 compra abierta 1 de 3 lugares ocupados', 'Acrílico 3 mm 2 compras abiertas 3 de 6 lugares ocupados', 'PVC espumado 3 mm 2 compras abiertas 4 de 7 lugares ocupados', 'Vidrio float 4 mm 2 compras abiertas 4 de 6 lugares ocupados',
    'Chapa de aluminio 1 mm 2 compras abiertas 3 de 6 lugares ocupados', 'Cartón gris 2 mm 1 compra abierta 3 de 4 lugares ocupados', 'Mármol 20 mm 2 compras abiertas 4 de 6 lugares ocupados', 'Granito 20 mm 1 compra abierta 2 de 3 lugares ocupados',
    'Cerámico 8 mm 2 compras abiertas 4 de 7 lugares ocupados', 'Placa de cemento 8 mm 2 compras abiertas 4 de 6 lugares ocupados',
    'Denim 1 mm 2 compras abiertas 4 de 6 lugares ocupados', 'Cuerina 1 mm 1 compra abierta 2 de 4 lugares ocupados', 'Lona vinílica 1 mm 2 compras abiertas 4 de 7 lugares ocupados', 'Cuero vacuno 2 mm 2 compras abiertas 4 de 6 lugares ocupados',
  ])
  // Said next to the numbers: these shops and people are made up.
  await expect(page.getByText('Tocá un material para ver sus compras abiertas y cuántos lugares quedan. Tocalo de nuevo para ver todo. Son compras de ejemplo, con comercios y personas inventados.', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  // On a computer the materials use the whole width, and not one narrow column.
  await page.setViewportSize({ width: 1280, height: 800 })
  const tops = await open.evaluateAll((all) => all.map((one) => one.getBoundingClientRect().top))
  expect(tops.filter((top) => top === tops[0]).length).toBeGreaterThan(3)
  await page.setViewportSize({ width: 360, height: 740 })
  // Each button shows a sample of its material.
  await expect(page.locator('[data-testid=open-of] .sample')).toHaveCount(18)
  // A search that was still on would hide what the number counts, so choosing a material clears it.
  await page.getByRole('searchbox').fill('acrílico')
  await expect(open).toHaveCount(0)
  await openBy(page, 'Por material')
  await expect(page.getByRole('searchbox')).toHaveValue('acrílico')
  const marble = open.filter({ hasText: 'Mármol' })
  await marble.click()
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await expect(marble).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('shop')).toHaveCount(0)
  await expect(page.getByTestId('row')).toHaveCount(2)
  for (const card of await page.getByTestId('row').all()) await expect(card.locator('.name')).toHaveText('Mármol')
  // The orders are further down than the buttons, so the focus goes to their title, and one button leads back.
  const chosen = page.getByRole('heading', { name: 'Mármol · 20 mm · 2 compras abiertas' })
  await expect(chosen).toBeFocused()
  await expect(chosen).toBeInViewport()
  await page.getByRole('button', { name: 'Ver todos los materiales' }).click()
  await expect(page.getByRole('heading', { name: 'Compras abiertas por material' })).toBeFocused()
  await expect(marble).toHaveAttribute('aria-pressed', 'false')
  await marble.click()
  await expect(page.getByTestId('row')).toHaveCount(2)
  // The same button lets it go, with the keyboard too, and the focus stays on it.
  await marble.press('Enter')
  await expect(marble).toHaveAttribute('aria-pressed', 'false')
  await expect(marble).toBeFocused()
  await expect(page.getByTestId('row')).toHaveCount(0)
  // The shops are the other way in, with everything each one has open.
  await openBy(page, 'Por comercio')
  await expect(page.getByTestId('shop')).toHaveCount(8)
  await openBy(page, 'Por material')
  // The list is what the number said: a leftover or a full sheet of that material is not an open order.
  for (const [material, orders] of [['Eucalipto', 2], ['MDF', 3], ['Fenólico', 2], ['Granito', 1], ['Chapa de aluminio', 2], ['PVC espumado', 2]] as const) {
    await open.filter({ hasText: material }).click()
    await expect(page.locator('.gallery > *')).toHaveCount(orders)
    await expect(page.locator('.gallery .name').filter({ hasText: material })).toHaveCount(orders)
  }
  await open.filter({ hasText: 'Granito' }).click()
  await page.goto('/?lang=en#/explore')
  await openBy(page, 'By material')
  await expect(page.getByRole('heading', { name: 'Open orders by material' })).toBeVisible()
  await expect(open.filter({ hasText: 'Marble' })).toHaveText('Marble 20 mm 2 open orders 4 of 6 spots taken')
  await expect(open.filter({ hasText: 'Plywood' })).toHaveText('Plywood 18 mm 2 open orders 4 of 6 spots taken')
  await expect(open.filter({ hasText: 'Granite' })).toHaveText('Granite 20 mm 1 open order 2 of 3 spots taken')
  await expect(open.filter({ hasText: 'Aluminium' })).toHaveText('Aluminium panel 1 mm 2 open orders 3 of 6 spots taken')
  await expect(open.filter({ hasText: 'PVC' })).toHaveText('Foamed PVC board 3 mm 2 open orders 4 of 7 spots taken')
  await expect(open.filter({ hasText: 'Gray cardboard' })).toHaveText('Gray cardboard 2 mm 1 open order 3 of 4 spots taken')
  await expect(page.getByText('Tap a material to see its open orders and how many spots are left. Tap it again to see everything. These are example orders, with made-up shops and people.', { exact: true })).toBeVisible()
  await open.filter({ hasText: 'Marble' }).click()
  await expect(page.getByTestId('row')).toHaveCount(2)
  await open.filter({ hasText: 'Marble' }).click()
  await expect(page.getByTestId('row')).toHaveCount(0)
})

test('Each person on a sheet has a colour of their own, the same in the drawing and in their circle', async ({ page }) => {
  /** The colours of one sheet: of each place in its drawing and of each circle, in the same order. */
  const coloursOf = (sheet: Element) => {
    const of = (one: Element) => {
      const { color, backgroundColor } = getComputedStyle(one)
      // An open one is not painted: its outline and its words have the colour.
      return one.classList.contains('open') ? `open ${color}` : backgroundColor
    }
    return { places: [...sheet.querySelectorAll('.plan .piece')].map(of), circles: [...sheet.querySelectorAll('.people i')].map(of) }
  }
  const check = async (sheets: Locator, many: number) => {
    await expect(sheets).toHaveCount(many)
    for (const sheet of await sheets.all()) {
      await expect(sheet.locator('.people i').first()).toBeAttached()
      const { places, circles } = await sheet.evaluate(coloursOf)
      const said = (await sheet.textContent())!
      expect(circles.length, said).toBeGreaterThan(1)
      expect(new Set(circles).size, said).toBe(circles.length)
      // One place for each person: an open one is one rectangle, also when it is several tiles.
      expect(places, said).toEqual(circles)
    }
  }
  await page.goto('/#/explore/shops')
  // Every sheet of the shops, and the one of the demo with its own line of people.
  const rows = page.locator('.shop .open-row')
  await check(rows, 33)
  const last = rows.filter({ hasText: '¡Último lugar!' })
  await expect(last).toHaveCount(1)
  await expect(last.getByRole('img', { name: '2 de 3 personas' })).toBeVisible()
  await page.goto('/#/bulk')
  await part(page, 'Compartir material')
  await page.getByRole('button', { name: 'Ver las 33 compras' }).click()
  await check(page.getByRole('tabpanel').getByRole('listitem'), 33)
  // With two people missing, each one has a colour, inside the sheet too.
  await page.goto('/#/sheet/mdf-three')
  await check(page.locator('main'), 1)
})

test('N3: the pieces of Cut go along to Explore, and each open place of that material says whether they go in', async ({ page }) => {
  await page.goto('/#/explore')
  await expect(page.getByTestId('fit')).toHaveCount(0)
  await expect(page.getByTestId('fits')).toHaveCount(0)
  // The button opens Cut with one example piece to change, not with the three pieces of the shared sheet.
  await page.getByRole('button', { name: '¿Entra mi pieza? Cargala en Cortes' }).click()
  await expect(page).toHaveURL(/#\/cut\/mdf\/460x304$/)
  await expect(page.getByText('Empieza con una pieza de ejemplo. Cambiá la medida por la tuya.')).toBeVisible()
  await expect(page.getByRole('group', { name: /^Pieza / })).toHaveCount(1)
  // Searching without editing gives an answer that is not "No entra" everywhere.
  await part(page, 'Compartir material')
  await page.getByRole('button', { name: 'Buscar una compra abierta donde entren' }).click()
  await expect(page).toHaveURL(/#\/explore$/)
  await expect(page.locator('.card').filter({ hasText: '¡Último lugar!' }).getByTestId('fits')).toHaveText('Entra')
  await expect(page.getByTestId('fits').filter({ hasText: 'No entra' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Quitar mis piezas' }).click()
  // Outside the guided demo, the search explains who the three example pieces belong to.
  await page.goto('/#/cut')
  await part(page, 'Costos')
  await page.getByRole('button', { name: 'Simular con mis propias tarifas' }).click()
  await part(page, 'Compartir material')
  await way(page, 'Sumarme')
  await expect(page.getByText('Estas son las tres piezas del ejemplo. Cargá la tuya antes de buscar.')).toBeVisible()
  await part(page, 'Piezas')
  await page.getByLabel('Ancho').first().fill('600')
  await expect(page.getByText('Estas son las tres piezas del ejemplo.')).toHaveCount(0)
  const carry = async (plan: string) => {
    await page.goto('/#/explore')
    await page.goto(`/#/cut/${plan}`)
    await part(page, 'Compartir material')
    await way(page, 'Sumarme')
    await page.getByRole('button', { name: 'Buscar una compra abierta donde entren' }).click()
    await expect(page).toHaveURL(/#\/explore$/)
  }
  const panel = page.getByTestId('fit')
  const card = (text: string) => (text.includes('!') ? page.locator('.card') : page.getByTestId('row')).filter({ hasText: text })
  const label = (text: string) => card(text).getByTestId('fits')
  const [last, thirds, halves] = ['¡Último lugar!', 'Taller Norte', 'Dos Tablas']

  // One piece of the size of the last spot: straight there, turned in a third of a sheet.
  await carry('mdf/460x304')
  await expect(panel.getByRole('heading', { name: '¿Entra mi pieza?' })).toBeVisible()
  await expect(panel).toContainText('Tus piezas de Cortes: MDF · 3 mm · A 460 × 304 mm')
  await expect(panel).toContainText('Que la superficie alcance no quiere decir que entren.')
  await expect(panel).toContainText('Pagás el lugar entero aunque tu pieza sea más chica.')
  await expect(panel).toContainText('El taller tiene que confirmar el plano antes de cortar.')
  await expect(page.getByRole('searchbox')).toHaveValue('MDF')
  await expect(page.locator('.gallery .card')).toHaveCount(4)
  await expect(label(last)).toHaveText('Entra')
  await expect(label(thirds)).toHaveText('Entra girada')
  await expect(label(halves)).toHaveText('Entra')
  // The last spot says the same on its own screen, with the piece drawn on the open place.
  await card(last).getByRole('button').first().click()
  await expect(page).toHaveURL(/#\/last-spot$/)
  await expect(page.getByTestId('fit')).toContainText('¿Entra mi pieza? Entra')
  await expect(page.getByTestId('fit')).toContainText('Tus piezas están dibujadas en el lugar libre.')
  await expect(page.getByTestId('fit')).toContainText('Pagás el lugar entero aunque tu pieza sea más chica. El taller tiene que confirmar el plano antes de cortar.')
  await expect(page.locator('.plan .piece.mine')).toHaveText(['A'])
  await expect(page.locator('.plan .piece')).toHaveCount(4)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.goBack()
  await expect(label(last)).toHaveText('Entra')
  // The price of the place is the same as without pieces.
  await expect(card(thirds).filter({ hasText: 'MDF' }).locator('.price')).toHaveText('18,72 USDC')
  // Other materials say nothing, and the cards stay in their order.
  await page.getByRole('searchbox').fill('')
  await expect(page.getByTestId('fits')).toHaveCount(3)
  const order = await page.locator('.gallery .card .name').allInnerTexts()
  expect(order.length).toBeGreaterThan(10)
  await page.getByLabel('Ver solo donde entra').check()
  await expect(page.locator('.gallery .card')).toHaveCount(3)
  await page.getByLabel('Ver solo donde entra').uncheck()
  expect(await page.locator('.gallery .card .name').allInnerTexts()).toEqual(order)
  // On the sheet the piece is drawn in the open place, with the reason and the same price.
  await page.goto('/#/sheet/mdf-three')
  const told = page.getByTestId('fit')
  await expect(told).toContainText('¿Entra mi pieza? Entra girada')
  await expect(told).toContainText('Entra si girás alguna pieza. Si la veta importa consultalo.')
  await expect(told).toContainText('Pagás el lugar entero aunque tu pieza sea más chica. El taller tiene que confirmar el plano antes de cortar.')
  await expect(page.locator('.plan .piece.mine')).toHaveText(['A'])
  await expect(page.getByTestId('trip')).toContainText('18,72 USDC')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(told).toContainText('Does my piece fit? Fits if rotated')
  await page.goto('/#/explore')
  await expect(panel).toContainText('Your pieces from Cut: MDF · 3 mm · A 460 × 304 mm')
  await page.getByRole('searchbox').fill('MDF')
  await expect(label('Last spot!')).toHaveText('Fits')
  await page.getByRole('button', { name: 'Ver en español' }).click()
  // Another material has no word at all.
  await page.goto('/#/sheet/wood-four')
  await expect(page.getByRole('button', { name: 'Tomar este lugar' })).toBeVisible()
  await expect(told).toHaveCount(0)

  // Two pieces with surface to spare that our search cannot place: it does not say yes and it does not say no.
  await carry('mdf/250x250x2')
  await expect(panel).toContainText('A 250 × 250 mm (×2)')
  await expect(label(last)).toHaveText('Hay que revisarlo')
  await expect(label(thirds)).toHaveText('Entra')
  await page.goto('/#/sheet/mdf-three')
  await expect(told).toContainText('¿Entra mi pieza? Entra')
  await expect(page.locator('.plan .piece.mine')).toHaveText(['A', 'A'])

  // A piece larger than the place does not go in. With the filter only where it does is left.
  await carry('mdf/600x500')
  await expect(label(last)).toHaveText('No entra')
  await expect(label(thirds)).toHaveText('No entra')
  await expect(label(halves)).toHaveText('Entra girada')
  await page.getByLabel('Ver solo donde entra').check()
  await expect(page.locator('.gallery .card')).toHaveCount(1)
  await page.goto('/#/sheet/mdf-three')
  await expect(told).toContainText('¿Entra mi pieza? No entra')
  await expect(told).toContainText('Alguna pieza es más grande que el lugar o entre todas ocupan más que el lugar.')
  await expect(page.locator('.plan .piece.mine')).toHaveCount(0)
  // The last spot gives the reason too, and draws nothing.
  await page.goto('/#/last-spot')
  await expect(told).toContainText('¿Entra mi pieza? No entra')
  await expect(told).toContainText('Alguna pieza es más grande que el lugar o entre todas ocupan más que el lugar.')
  await expect(told).not.toContainText('dibujadas')
  await expect(page.locator('.plan .piece.mine')).toHaveCount(0)
  await expect(page.locator('.plan .piece').nth(2)).toHaveText('Lugar libre')
  // An offcut of the same material says it on its own page, where the whole piece is what is paid.
  await carry('eucalyptus/250x150')
  await page.locator('.card').filter({ hasText: 'Material sin costo' }).getByRole('button').first().click()
  await expect(page).toHaveURL(/#\/offer\/eucalyptus$/)
  const ofPiece = page.getByRole('dialog').getByTestId('fit')
  await expect(ofPiece).toContainText('¿Entra mi pieza? Entra')
  await expect(ofPiece).toContainText('El taller tiene que confirmar el plano antes de cortar.')
  await expect(ofPiece).not.toContainText('Pagás el lugar entero')
  await expect(ofPiece).not.toContainText('dibujadas')

  // The spare piece comes along with its letter.
  await carry('mdf/300x200/spare200x100')
  await expect(panel).toContainText('A 300 × 200 mm, R 200 × 100 mm')
  await expect(label(halves)).toHaveText('Entra')
  await page.goto('/#/sheet/mdf-two')
  await expect(page.locator('.plan .piece.mine')).toHaveText(['A', 'R'])
  // A full sheet has no place to look at.
  await page.getByRole('button', { name: 'Tomar este lugar' }).click()
  await expect(told).toHaveCount(0)
  await page.getByRole('button', { name: 'Probar otra vez' }).click()
  await expect(told).toBeVisible()

  // On the phone and with the letters at twice the size nothing is cut. Then the pieces are taken away.
  await page.goto('/#/explore')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(await page.locator('[data-testid=fit], [data-testid=fits]').evaluateAll((parts) => parts.filter((each) => each.scrollWidth > each.clientWidth + 1).length)).toBe(0)
  await page.getByRole('button', { name: 'Quitar mis piezas' }).click()
  await expect(panel).toHaveCount(0)
  await expect(page.getByTestId('fits')).toHaveCount(0)
  expect(await page.evaluate(() => sessionStorage.getItem('nestra-plan'))).toBeNull()
  await expect(page.getByRole('button', { name: '¿Entra mi pieza? Cargala en Cortes' })).toBeVisible()
  await page.goto('/#/sheet/mdf-two')
  await expect(page.getByRole('button', { name: 'Tomar este lugar' })).toBeVisible()
  await expect(told).toHaveCount(0)
})

test('N1: with a budget only what the guide admits for the use is offered, never a thinner or another material to reach the price', async ({ page }) => {
  // The budget is reached by tapping from Explore, and it is still there while something is searched.
  await page.goto('/#/explore')
  await page.getByRole('searchbox').fill('MDF')
  await expect(page.getByRole('button', { name: 'Comparar precio, espera y distancia' })).toBeVisible()
  await page.getByRole('button', { name: 'Tengo un presupuesto' }).click()
  await expect(page).toHaveURL(/#\/compare$/)
  const options = page.getByTestId('option')
  const budget = page.getByTestId('budget')
  const max = page.getByLabel('Lo máximo que podés pagar (en USDC de prueba)')
  // Six are seen first, and the rest when somebody asks for them.
  await expect(options).toHaveCount(6)
  await page.getByRole('button', { name: 'Ver las 33 opciones' }).click()
  await expect(options).toHaveCount(33)
  await expect(page.getByRole('button', { name: 'Ver las 33 opciones' })).toHaveCount(0)
  // It arrives unfolded.
  await expect(max).toBeVisible()
  await max.fill('15')
  // A sum alone picks nothing: the use is asked first.
  await expect(budget.getByText('Escribí tu máximo y contestá las cuatro preguntas.')).toBeVisible()
  await expect(options).toHaveCount(33)
  for (const answer of ['Una caja u organizador', 'Adentro', 'No, es liviano', 'Me da igual']) await budget.getByRole('button', { name: answer }).click()
  await expect(budget.getByText('Hay 3 opciones para ese uso hasta 15,00 USDC.')).toBeVisible()
  await expect(budget.getByText('Para ese uso la guía indica MDF · 3 mm, Cartón gris · 2 mm y Acrílico · 3 mm.')).toBeVisible()
  await expect(budget.getByText('Hay 18 opciones más dentro de tu máximo en materiales que la guía no indica para ese uso. No las mostramos.')).toBeVisible()
  await expect(budget.getByText('No bajamos el grosor para llegar al precio. Cada material tiene un solo grosor y está en su nombre.')).toBeVisible()
  await expect(budget.getByText('Comparamos tu máximo con el precio final en NESTRA. Tu viaje va aparte.')).toBeVisible()
  // The same order as Explore, the thickness in every name, the final price in every box, and the cheaper eucalyptus is not there.
  await expect(options.getByRole('heading')).toHaveText(['MDF · 3 mm', 'Acrílico · 3 mm', 'Cartón gris · 2 mm'])
  for (const [n, price] of ['14,68 USDC', '6,24 USDC', '2,86 USDC'].entries()) await expect(options.nth(n).locator('.line').filter({ hasText: 'Precio final en NESTRA' })).toContainText(price)
  await expect(page.locator('.compare')).not.toContainText('Eucalipto')
  await expect(page.getByRole('combobox', { name: 'Material' })).toHaveCount(0)
  await expect(page.getByText('Precio final con 4 % de servicio incluido.')).toBeVisible()
  await expect(options.nth(1)).toContainText('Ejemplo')
  // A piece passed on for a contribution is not priced with the 4 %, so with it on the list the sentence is not said.
  await budget.getByRole('button', { name: 'Un cartel' }).click()
  await expect(options.filter({ hasText: 'Materialoteca' })).toHaveCount(1)
  await expect(options.filter({ hasText: 'Materialoteca' }).locator('.line').filter({ hasText: 'Precio final en NESTRA' })).toContainText('2,00 USDC')
  await expect(page.getByText('Están en el mismo orden que en Explorar.')).toBeVisible()
  await expect(page.getByText('Precio final con 4 % de servicio incluido.')).toHaveCount(0)
  await budget.getByRole('button', { name: 'Una caja u organizador' }).click()
  await expect(page.getByText('Precio final con 4 % de servicio incluido.')).toBeVisible()
  // The answers are asked once: the guide of Explore already has them, and they come back with her.
  await page.evaluate(() => { location.hash = '/explore' })
  await page.getByText('¿Qué material me conviene?').click()
  for (const answer of ['Una caja u organizador', 'Adentro', 'No, es liviano', 'Me da igual']) await expect(page.getByRole('button', { name: answer })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Tengo un presupuesto' }).click()
  for (const answer of ['Una caja u organizador', 'Adentro', 'No, es liviano', 'Me da igual']) await expect(budget.getByRole('button', { name: answer })).toHaveAttribute('aria-pressed', 'true')
  await expect(budget.getByText('Escribí tu máximo y contestá las cuatro preguntas.')).toBeVisible()
  await max.fill('15')
  await expect(budget.getByText('Hay 3 opciones para ese uso hasta 15,00 USDC.')).toBeVisible()
  // A sheet that filled up is not a choice any more: it is neither counted nor listed.
  await options.filter({ hasText: 'Cartón gris' }).getByRole('button', { name: 'Ver esta opción' }).click()
  await page.getByRole('button', { name: 'Tomar este lugar' }).click()
  await expect(page.getByTestId('trip')).toContainText('Completa')
  await page.goBack()
  await budget.getByText('Tengo un presupuesto').click()
  await max.fill('15')
  await expect(budget.getByText('Hay 2 opciones para ese uso hasta 15,00 USDC.')).toBeVisible()
  await expect(options.getByRole('heading')).toHaveText(['MDF · 3 mm', 'Acrílico · 3 mm'])
  await expect(page.locator('.compare')).not.toContainText('Completa')
  await page.evaluate(() => { location.hash = '/sheet/card-four' })
  await page.getByRole('button', { name: 'Probar otra vez' }).click()
  await page.goBack()
  await budget.getByText('Tengo un presupuesto').click()
  await max.fill('15')
  await expect(budget.getByText('Hay 3 opciones para ese uso hasta 15,00 USDC.')).toBeVisible()
  await expect(page.getByText('Comercios, personas y precios inventados para esta demo.')).toBeVisible()
  expect(await page.locator('main').innerText()).not.toMatch(/mejor opción|recomendad|gratis/i)
  // A larger sum adds the other sheets of those materials and nothing else.
  await max.fill('30')
  await expect(budget.getByText('Hay 6 opciones para ese uso hasta 30,00 USDC.')).toBeVisible()
  for (const name of await options.getByRole('heading').allInnerTexts()) expect(['MDF · 3 mm', 'Acrílico · 3 mm', 'Cartón gris · 2 mm']).toContain(name.replace('\u00a0', ' '))
  await expect(options).toHaveCount(6)
  // Below everything: nothing is offered, and the lowest price of those materials is said.
  await max.fill('1')
  await expect(budget.getByText('Nada de lo que la guía indica para ese uso entra en 1,00 USDC. Lo de menor precio sale 2,86 USDC.')).toBeVisible()
  await expect(options).toHaveCount(0)
  // Something that is not a sum is said, and nothing is filtered by it.
  await max.fill('0')
  await expect(budget.getByText('Escribí un importe mayor que 0 y hasta 1000.')).toBeVisible()
  await expect(max).toHaveAttribute('aria-invalid', 'true')
  await page.getByRole('button', { name: 'Ver las 33 opciones' }).click()
  await expect(options).toHaveCount(33)
  // What has to hold a person has no material here, whatever the budget.
  await max.fill('1000')
  await budget.getByRole('button', { name: 'Una persona o un mueble' }).click()
  await expect(budget.getByText('Eso tiene que aguantar peso y con estas piezas no es seguro.')).toBeVisible()
  await expect(options).toHaveCount(0)
  await budget.getByRole('button', { name: 'No, es liviano' }).click()
  // On the phone and with the letters at twice the size nothing is cut, in both languages.
  await max.fill('15')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(budget.getByText('3 options for that use up to 15.00 USDC.')).toBeVisible()
  await expect(budget.getByText('18 more options are within your maximum in materials the guide does not list for that use. We do not show them.')).toBeVisible()
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: 'Ver en español' }).click()
  await budget.getByRole('button', { name: 'Quitar el presupuesto' }).click()
  await expect(options).toHaveCount(33)
  await expect(max).toHaveValue('')
  await expect(page.getByRole('combobox', { name: 'Material' })).toBeVisible()
})

test('Audit: Explore says what is shared next to its shops, and the glossary has the sheet, the cut and the spot', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.hero h1')).toHaveText('Comprá lo justo. Mejores precios. Menos desperdicio.')
  await expect(page.locator('.hero')).toContainText('¿Por qué pagar por más de lo que necesitás? Compartí la compra con otras personas, conseguí mejores precios y pagá solo por tu parte.')
  await expect(page.locator('.hero-savings strong')).toHaveText(['33% menos', '66% menos'])
  // Each section has a name in each language, and in Spanish it also says what it is.
  await expect(page.locator('nav').getByRole('button', { name: 'En grupo', exact: true })).toHaveAttribute('title', 'Comprar en grupo')
  await page.goto('/#/explore/shops')
  await expect(page.locator('.shops > p')).toContainText('Un material entero o una caja de cerámicos es demasiado para una sola persona. Acá se reparten entre varias y cada una paga su parte.')
  // Tiles and stone are not sheets, so the title does not call them that.
  await expect(page.getByRole('heading', { name: 'Comercios con algo para compartir' })).toBeVisible()
  for (const shop of await page.getByTestId('shop').all()) await expect(shop).toContainText('Ejemplo ·')
  await page.getByRole('link', { name: 'Glosario' }).click()
  for (const word of ['Placa', 'Corte', 'Lugar', 'En grupo']) await expect(page.locator('dt').getByText(word, { exact: true })).toBeVisible()
  await expect(page.getByText('Las medidas varían según el producto y el proveedor. En la demo usamos una placa de 1200 × 800 mm.')).toBeVisible()
  await page.getByRole('button', { name: 'View in English' }).click()
  // What a workshop does is "Cutting". "Cut" is only the section.
  for (const word of ['Panel', 'Cutting', 'Cut', 'Spot']) await expect(page.locator('dt').getByText(word, { exact: true })).toHaveCount(1)
  await page.evaluate(() => { location.hash = '/' })
  await expect(page.locator('.hero')).toContainText('Why pay for more than you need? Buy together, get better prices and pay only for your share.')
  await expect(page.locator('.hero-savings strong')).toHaveText(['33% less', '66% less'])
  await expect(page.locator('nav').getByRole('button', { name: 'Bulk', exact: true })).not.toHaveAttribute('title')
  await page.evaluate(() => { location.hash = '/explore/shops' })
  await expect(page.getByRole('heading', { name: 'Shops with something to share' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('On a phone nothing of the first view is behind the buttons: the prices of the last spot and the way there from the shop', async ({ page }) => {
  for (const [lang, width, height] of [['en', 390, 844], ['es', 390, 844], ['en', 360, 806]] as const) {
    await page.setViewportSize({ width, height })
    await page.goto(`/?lang=${lang}#/last-spot`)
    // The first visit has one more line, which says that it is a demo.
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear() })
    await page.reload()
    await expect(page.getByTestId('pretend')).toBeVisible()
    const foot = (await page.locator('.last-spot .side > .cta').boundingBox())!.y
    for (const who of ['signShop', 'maker']) await expect(page.getByTestId(who)).toBeHidden()
    for (const who of ['Sarah', 'Mike', 'emily']) {
      const row = (await page.getByTestId(who).boundingBox())!
      expect(row.y + row.height, `${lang} ${who}`).toBeLessThanOrEqual(foot)
    }
    const volume = page.getByText(lang === 'es' ? 'Ver el descuento por volumen' : 'See how the volume discount works', {exact:true})
    await volume.click()
    for (const who of ['signShop', 'maker']) {
      const order = page.getByTestId(who)
      await expect(order).toBeVisible()
      await order.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}))
      await expect.poll(async () => {
        const box = (await order.boundingBox())!
        return box.y >= 0 && box.y + box.height <= foot
      }).toBe(true)
    }
    if (width < 390) continue
    // The sections are at the top now, so the whole window is for the screen.
    await page.goto(`/?lang=${lang}#/seller`)
    const way = page.getByRole('button', { name: lang === 'en' ? 'See the last spot' : 'Ver el último lugar' })
    await expect(way).toBeVisible()
    const box = (await way.boundingBox())!
    // The bar with the sections is at the top, so the way there is between it and the end of the screen.
    const bar = (await page.locator('nav').boundingBox())!
    expect(box.y, `${lang} shop`).toBeGreaterThanOrEqual(bar.y + bar.height)
    expect(box.y + box.height, `${lang} shop`).toBeLessThanOrEqual(height)
  }
})

test('Judges: the example shows the problem and what the person pays, then the real purchase and the gains, in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/?lang=es#/judge')
  // The three are read one at a time: the real purchase first, then the saving and the gains.
  await expect(page.getByRole('tab')).toHaveText(['El caso real', 'El ahorro', 'Lo que ganás'])
  await part(page, 'El ahorro')
  const problem = page.getByTestId('problem')
  await checkSavings(problem, false)
  const alone = page.getByTestId('problem-alone')
  for (const text of ['Por tu cuenta', 'Sobra 85 %', '43,68 USDC', 'Pagás la placa completa, sin cortar', 'El 85 % queda en tu casa', 'Cargás una placa de 120 × 80 cm']) await expect(alone).toContainText(text)
  const shared = page.getByTestId('problem-with')
  for (const text of ['Con NESTRA', '14,68 USDC', 'Pagás solo tu pieza, ya cortada', 'Sin sobrante en tu casa', 'La llevás en la mano']) await expect(shared).toContainText(text)
  // The part nobody uses is an area of the drawing: all of the sheet but her piece.
  const [sheet, hers] = [(await alone.locator('.plan').boundingBox())!, (await alone.locator('.piece.mine').boundingBox())!]
  expect((hers.width * hers.height) / (sheet.width * sheet.height)).toBeCloseTo(0.15, 1)
  await expect(problem).toContainText('Son 29,00 USDC menos que la placa completa. La misma pieza cortada por separado cuesta 22,00 USDC.')
  // The step per sheet is the reason, said after what the person pays.
  await expect(problem).toContainText('En la demo baja de 43,68 USDC a 40,56 USDC.')
  await expect(problem).toContainText('Ejemplo · Con USDC de prueba y personas inventadas.')
  // Where each number comes from is one tap away, so the page is shorter.
  const how = problem.getByText('Los 14,68 USDC incluyen')
  await expect(how).toBeHidden()
  await problem.getByText('De dónde sale cada número').click()
  await expect(how).toBeVisible()
  await expect(problem).toContainText('Los 14,68 USDC incluyen el corte y el 4 % de servicio y valen si la placa se completa. Los 22,00 USDC de la pieza suelta son un precio de ejemplo que pusimos nosotros y no sale de un comercio. Los 43,68 USDC son una placa completa de MDF 3 mm comprada por NESTRA al primer precio de la demo, que vale desde 3 placas. Tienen el 4 % de servicio de NESTRA y no tienen corte. Sin ese servicio serían 42,00 USDC y la diferencia sería 27,32 USDC, un 65 %.')

  const gains = page.getByTestId('gains')
  await part(page, 'Lo que ganás')
  await expect(gains.getByRole('heading')).toHaveText('Lo que ganás es más que el descuento')
  await expect(gains.locator('li')).toHaveCount(6)
  for (const text of ['Dinero', 'Dinero inmovilizado', 'Espacio', 'Traslado', 'Tiempo', 'Desperdicio']) await expect(gains.locator('li b').getByText(text, { exact: true })).toBeVisible()
  await expect(gains).toContainText('En el ejemplo pagás 14,68 USDC y no 43,68 USDC.')
  await expect(gains).toContainText('No guardás el 85 % de una placa en tu casa.')
  // Delivery is a possibility. No shop agreed to anything.
  await expect(gains).toContainText('Más adelante un envío a tu casa podría costar menos según lo que se acuerde con cada comercio.')
  await expect(gains).toContainText('Un sobrante puede terminar tirado o arruinarse con el tiempo, la humedad, la lluvia o el calor. Es dinero invertido que termina en la basura.')
  await expect(gains).toContainText('El traslado, el tiempo y el desperdicio son lo que buscamos evitar.')
  await expect(gains).toContainText('La diferencia no queda inmovilizada en material que quizá nunca uses. La podés usar para el resto de tu proyecto.')
  // What the shop and the workshop get is in the same block, closed until it is asked for.
  await expect(gains.getByText('Vende la placa completa con el dinero ya depositado.')).toBeHidden()
  await gains.getByText('Y del otro lado del mostrador').click()
  for (const text of ['Vende la placa completa con el dinero ya depositado.', 'Corta una placa completa en un solo trabajo.', 'NESTRA cobra 4 % a quien compra y 4 % a quien vende']) await expect(gains.getByText(text)).toBeVisible()
  await expect(page.getByText('¿Qué gana cada parte?')).toHaveCount(0)

  const real = page.getByTestId('case')
  await part(page, 'El caso real')
  await expect(real.getByRole('heading')).toHaveText(['¿Por qué pagar por material que no vas a usar?', 'La historia detrás de NESTRA', '¿Y si lo que a nosotros nos sobraba era exactamente lo que otra persona necesitaba?', 'Qué nos contaron otros estudiantes'])
  for (const text of ['estación portátil de trabajo', '0,90 × 2,40 m', '12 cortes fueron gratuitos', 'Estimamos que quedó cerca de la mitad de la madera sin usar.', 'Más proyectos. Menos desperdicio.']) await expect(real).toContainText(text)
  await expect(real.getByRole('img', { name: /El proyecto universitario de Lucía, una estación portátil/ })).toBeVisible()
  await expect(real).toContainText('Datos aproximados basados en una experiencia real de compra.')
  await expect(real).toContainText('Lucía les preguntó a seis compañeros de Diseño Industrial de la FAU de la Universidad Nacional del Nordeste (UNNE) por su última compra de materiales. Fue una consulta informal, por mensaje y en persona. Guardamos tres respuestas por escrito, sobre MDF, cartón gris y plástico corrugado.')
  await expect(real).not.toContainText(/\bARS\b|\$|pesos/)
  await expect(real.getByRole('link', { name: 'Leer las notas de campo, en inglés' })).toHaveAttribute('href', 'https://github.com/jfacundoayala/nestra/blob/main/docs/field-notes.md')
  for (const name of ['El ahorro', 'Lo que ganás', 'El caso real']) {
    await part(page, name)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name).toBeLessThanOrEqual(0)
  }

  await page.getByRole('button', { name: 'View in English' }).click()
  await part(page, 'The saving')
  await checkSavings(problem, true)
  for (const text of ['On your own', '85% unused', '43.68 USDC', 'You pay for the whole board, uncut', '85% of it stays at your home', 'You carry a 120 × 80 cm board']) await expect(alone).toContainText(text)
  for (const text of ['With NESTRA', '14.68 USDC', 'You pay only for your piece, already cut', 'No leftover at your home', 'You carry it by hand']) await expect(shared).toContainText(text)
  await expect(problem).toContainText('That is 29.00 USDC less than the whole board. The same piece cut on its own costs 22.00 USDC.')
  await expect(problem).toContainText('In the demo it drops from 43.68 USDC to 40.56 USDC.')
  await expect(problem).toContainText('With test USDC and made-up people.')
  await expect(problem).toContainText('The 22.00 USDC for the piece on its own is an example price we set and it does not come from a shop.')
  await expect(problem).toContainText('Without that fee it would be 42.00 USDC and the difference would be 27.32 USDC, or 65%.')
  await part(page, 'What you gain')
  await expect(gains.getByRole('heading')).toHaveText('What you gain is more than the discount')
  for (const text of ['Money', 'Money tied up', 'Space', 'Transport', 'Time', 'Waste']) await expect(gains.locator('li b').getByText(text, { exact: true })).toBeVisible()
  await expect(gains).toContainText('Later a delivery to your home could cost less depending on what is agreed with each shop.')
  await expect(gains).toContainText('A leftover can end up thrown away or be ruined by time, humidity, rain or heat. That is money invested that ends in the bin.')
  await expect(gains).toContainText('Transport, time and waste are what we want to avoid.')
  await part(page, 'The real case')
  await expect(real.getByRole('heading')).toHaveText(['Why pay for material you won’t use?', 'The story behind NESTRA', 'What if the wood we had left over was exactly what someone else needed?', 'What other students told us'])
  for (const text of ['portable workstation', '0.90 × 2.40 m', '12 cuts done at no extra charge', 'We estimate that about half the wood went unused.', 'More projects. Less waste.']) await expect(real).toContainText(text)
  await expect(real).toContainText('Lucía asked six Industrial Design classmates at FAU of National University of the Northeast (Universidad Nacional del Nordeste, UNNE) about their last purchase of materials. She asked informally, by message and in person. We kept three written answers, about MDF, gray cardboard and corrugated plastic.')
  await expect(real.getByRole('link', { name: 'Read the field notes' })).toBeVisible()
  // With the letters at twice the size the two sides go one under the other and nothing is cut.
  await part(page, 'The saving')
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect((await shared.boundingBox())!.y).toBeGreaterThan((await alone.boundingBox())!.y)
})

test('Audit: the last spot says why the price drops, before and after', async ({ page }) => {
  await page.goto('/#/last-spot')
  const rule = 'El descuento empieza en cinco unidades. Las tres piezas del dibujo cuentan como una sola unidad cuando los tres pagan su parte.'
  await expect(page.getByTestId('rule')).toHaveText(rule)
  // What she pays comes first. The step per sheet is the reason and goes with the rule.
  await expect(page.locator('.lead')).toHaveText('Tu pieza ya cortada · 460 × 304 mm 14,68 USDC')
  await checkSavings(page.locator(".last-spot .side"), false)
  await expect(page.getByTestId('step')).toHaveText('Con tu pieza el precio por unidad baja de 43,68 USDC a 40,56 USDC. Cada pedido de dos unidades baja de 87,36 USDC a 81,12 USDC.')
  await expect(page.getByTestId('no-leftover')).toHaveText('Te llevás solo tu pieza, sin sobrante en tu casa.')
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  await expect(page.getByTestId('units')).toHaveText('5')
  await expect(page.getByTestId('rule')).toHaveText(rule)
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(page.getByTestId('rule')).toHaveText('The discount starts at five units. The three pieces in the diagram count as one unit once all three spots are funded.')
  await expect(page.getByTestId('no-leftover')).toHaveText('You take home only your piece, with no leftover at your home.')
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('The two pieces of the isotype fit once when the board is complete, and are still for who asks for less motion', async ({ page }) => {
  const moves = () => page.locator('.fitted').evaluate((words) => words.getAnimations({ subtree: true }).length)
  const together = () => page.locator('.fitted path').evaluateAll((pieces) => pieces.every((piece) => getComputedStyle(piece).transform === 'none'))
  await page.goto('/#/last-spot')
  await expect(page.locator('.fitted')).toHaveCount(0)
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  await expect(page.locator('.lead')).toHaveText('Todo encajó. Bajó el precio de todos')
  expect(await moves()).toBe(2)
  await expect.poll(moves).toBe(0)
  expect(await together()).toBe(true)
  // The same words and the same drawing where a sheet of another shop fills up.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/sheet/mdf-three')
  await page.getByRole('button', { name: 'Tomar este lugar' }).click()
  while (await page.getByRole('button', { name: 'Que llegue otra persona' }).count()) await page.getByRole('button', { name: 'Que llegue otra persona' }).click()
  await expect(page.locator('.fitted')).toHaveText('Todo encajó.')
  expect([await moves(), await together()]).toEqual([0, true])
  // On the narrowest phone the words go to the next line before they are cut, also twice as big.
  await page.setViewportSize({ width: 320, height: 700 })
  for (const size of ['100%', '200%']) {
    await page.addStyleTag({ content: `html { font-size: ${size} }` })
    expect(await page.locator('.fitted').evaluate((words) => words.getBoundingClientRect().right <= words.closest('.panel')!.getBoundingClientRect().right), size).toBe(true)
  }
})

test('Audit: after the demo the three ways, Bulk and Explore no longer offer the spot', async ({ page }) => {
  /** The three ways of buying are where the page offers that spot besides the lists. */
  const compare = async () => { await page.evaluate(() => { location.hash = '/' }) }
  await page.goto('/#/last-spot')
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  await compare()
  const ways = page.getByTestId('ways')
  // In the middle of an order there is nothing to start again.
  await expect(ways.getByTestId('took')).toContainText('Ya tomaste el último lugar.')
  await expect(ways.getByRole('button', { name: 'Probar la compra simulada' })).toHaveCount(0)
  await expect(ways.getByRole('button', { name: 'Empezar otra compra' })).toHaveCount(0)
  await ways.getByRole('button', { name: 'Ver mi compra' }).click()
  for (const name of ['Cerrar la compra', 'Recuperar 5,32', 'Simular aviso del comercio', 'Ya lo retiré']) await page.getByRole('button', { name }).click()
  await expect(page.getByText('Cómo se repartieron tus 14,68')).toBeVisible()
  await page.goto('/#/')
  await expect(ways.getByRole('button', { name: 'Probar la compra simulada' })).toHaveCount(0)
  // The same in the other places that offered it.
  await page.evaluate(() => { location.hash = '/bulk' })
  await part(page, 'Compartir material')
  await expect(page.getByRole('tabpanel').getByRole('listitem').filter({ hasText: 'Taller Norte' }).first()).toContainText('Grupo completo')
  await page.goto('/#/explore')
  const taken = page.locator('.card').filter({ hasText: 'Ya tenés tu lugar' })
  await expect(taken.locator('.price')).toHaveText('14,68 USDC')
  await expect(taken).toContainText('Grupo completo')
  await expect(page.getByText('Falta una persona para completar la placa. Con ella el pedido llega a 5 placas.')).toHaveCount(0)
  await page.goto('/#/')
  await page.getByRole('button', { name: 'View in English' }).click()
  await compare()
  await expect(ways.getByTestId('took')).toContainText('You took the last spot.')
  for (const name of ['See my order', 'Start another order']) await expect(ways.getByRole('button', { name })).toBeVisible()
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await ways.getByRole('button', { name: 'See my order' }).click()
  await expect(page.getByRole('heading', { name: 'My order' })).toBeVisible()
  await expect(page.getByTestId('paid-demo')).toHaveText('In this simulation the shop and the workshop are made up. Amounts are rounded to two decimals.')
  await expect(page.getByTestId('holds')).toContainText('In the version that uses Stellar 13.56 USDC would have left the program for the shop and the workshop.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  // The last spot offers another order too, and it starts on that same screen.
  await page.evaluate(() => { location.hash = '/last-spot' })
  await page.getByRole('button', { name: 'Start another order' }).click()
  await expect(page.getByTestId('units')).toHaveText('4')
  await compare()
  await expect(ways.getByRole('button', { name: 'Try the simulated purchase' })).toBeVisible()
  // And from the home.
  await page.evaluate(() => { location.hash = '/last-spot' })
  await page.getByRole('button', { name: 'Deposit 20.00' }).click()
  // What the group pays less is one sum, in the words and the decimal mark of each language.
  await page.getByText('See how you unlocked the discount', { exact: true }).click()
  await expect(page.getByTestId('together')).toHaveText('You and the two businesses pay 19.80 USDC less together.')
  await page.getByRole('button', { name: 'See my order' }).click()
  for (const name of ['Close the group order', 'Get 5.32 USDC back', 'Play the shop and say it’s ready', 'I picked it up']) await page.getByRole('button', { name }).click()
  await compare()
  await ways.getByRole('button', { name: 'Start another order' }).click()
  await expect(page.getByTestId('units')).toHaveText('4')
})

test('The four sections have their picture in the bar, at a size that is seen', async ({ page }) => {
  for (const [width, size] of [[1280, 24], [390, 22]] as const) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    for (const name of ['cut', 'bulk', 'explore', 'inspire']) {
      const picture = page.locator(`nav img[src="/${name}.svg"]`)
      await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth), name).toBeGreaterThan(0)
      expect((await picture.boundingBox())!.height, `${name} at ${width} px`).toBe(size)
    }
    // Home has its name alone, because the isotype is already next to NESTRA.
    await expect(page.locator('nav img')).toHaveCount(4)
  }
})

test('Home: two compositions with the search and the four steps between them and nothing else, in both languages', async ({ page }) => {
  await page.goto('/?lang=es')
  await expect(page.locator('.home > *')).toHaveCount(4)
  for (const [n, part] of ['.hero', '.seek', '.how-it-works', '.three-ways'].entries()) await expect(page.locator('.home > *').nth(n)).toHaveClass(new RegExp(part.slice(1)))
  // The example, the real purchase, the gains, the shops and their prices are in the sections they belong to.
  for (const id of ['problem', 'case', 'gains', 'savings', 'shop']) await expect(page.getByTestId(id), id).toHaveCount(0)
  for (const text of ['¿Por qué pagar por material que no vas a usar?', 'La historia detrás de NESTRA', '¿Y si lo que a nosotros nos sobraba era exactamente lo que otra persona necesitaba?', 'Lo que ganás es más que el descuento', 'Comercios con algo para compartir', 'Necesito una pieza a medida.', 'Sos María', 'huella']) await expect(page.locator('main'), text).not.toContainText(text)
  // One filled button in the first one, and it is in the first view of a phone.
  await expect(page.locator('.hero .cta')).toHaveText('Probá la demo')
  await expect(page.locator('.hero .cta')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('.hero').getByRole('button')).toHaveText(['Probá la demo', 'Ver compras abiertas'])
  await page.locator('.hero').getByRole('button', { name: 'Ver compras abiertas' }).click()
  await expect(page).toHaveURL(/#\/explore\/open$/)
  await expect(page.locator('nav').getByRole('button', { name: 'Explorar' })).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(page.locator('h1')).toHaveText('Buy what you need. Better prices. Less waste.')
  await expect(page.locator('.hero .notice')).toHaveText('Local simulation · No real money')
  await expect(page.getByRole('searchbox', { name: 'What materials are you looking for?' })).toBeVisible()
  await expect(page.locator('.three-ways h2')).toHaveText('One material. Three projects.')
  // The foot keeps the rest at hand, on one line of a computer.
  for (const name of ['Glossary', 'For judges', 'Try to cheat', 'Video', 'Code']) await expect(page.locator('footer').getByRole('link', { name })).toBeVisible()
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.locator('footer')).toContainText('© NESTRA')
  expect((await page.locator('footer').boundingBox())!.height).toBeLessThan(60)
})

test('What is left for another section arrives there: the open orders from the home, and a saved material on the table of Inspire', async ({ page }) => {
  await page.goto('/?lang=es#/')
  await page.getByRole('button', { name: 'Ver compras abiertas' }).click()
  await expect(page.getByRole('group', { name: 'Tipo de publicación' }).getByRole('button', { name: 'Compras abiertas' })).toHaveAttribute('aria-pressed', 'true')
  await page.evaluate(() => { localStorage.setItem('nestra-simulation', JSON.stringify({ materials: [{ id: 'k1', material: 'leather', w: 450, h: 330, mm: 2 }] })) })
  await page.goto('/?lang=es#/project/materials')
  await page.reload()
  await page.getByTestId('materials').getByRole('button', { name: 'Ideas' }).click()
  await expect(page).toHaveURL(/#\/inspire\/leather-450x330x2/)
  await expect(page.locator('main')).toContainText('450 × 330 × 2 mm')
})

test('Home: the search goes to Explore with Enter and with its button, and keeps what was written', async ({ page }) => {
  for (const send of ['Enter', 'button']) {
    await page.goto('/#/')
    const box = page.getByRole('searchbox', { name: '¿Qué materiales buscás?' })
    await box.fill(' denim ')
    await (send === 'Enter' ? box.press('Enter') : page.getByRole('button', { name: 'Buscar' }).click())
    await expect(page).toHaveURL(/#\/explore$/)
    await expect(page.getByRole('searchbox')).toHaveValue('denim')
  }
})

test('Home: the same piece in three ways moves the drawing and the values, with equal comparisons and the deposit apart', async ({ page }) => {
  await page.goto('/?lang=es')
  const [ways, told, board] = [page.getByTestId('ways'), page.getByTestId('way'), page.locator('.tilted')]
  const choose = (name: string) => ways.getByRole('button', { name, exact: true })
  await expect(ways).toContainText('Necesitás una pieza de MDF de 460 × 304 mm. Ana y Juan ya eligieron las suyas. Con tu pieza se completa la placa que comparten los tres.Esa placa se suma a otras cuatro del pedido. Al llegar a cinco, baja el precio para todo el grupo.')
  await expect(choose('Con NESTRA')).toHaveAttribute('aria-pressed', 'true')
  await expect(ways.getByRole('img', { name: 'Plano de la placa de 1200 × 800 mm. Piezas Ana 690 × 760 mm, Juan 460 × 456 mm, Tu pieza 460 × 304 mm.' })).toBeVisible()
  await expect(told.locator('.price')).toHaveText('14,68 USDC')
  await checkSavings(told, false)
  // What comes back is part of the deposit and is never told as a saving.
  await expect(page.getByTestId('deposit')).toContainText('Depósito inicial20,00 USDC')
  await expect(page.getByTestId('deposit')).toContainText('Si se completa, podés recuperar5,32 USDC')
  await expect(page.getByTestId('deposit')).not.toContainText(/ahorr|%/i)
  // The pieces keep the proportions of the plan.
  const share = await board.evaluate((sheet) => [...sheet.children].map((piece) => { const { offsetWidth: w, offsetHeight: h } = piece as HTMLElement; return (w * h) / ((sheet as HTMLElement).offsetWidth * (sheet as HTMLElement).offsetHeight) }))
  for (const [i, [w, h]] of [[690, 760], [460, 456], [460, 304]].entries()) expect(share[i]).toBeCloseTo((w! * h!) / (1200 * 800), 1)

  await choose('Placa completa').click()
  await expect(told.locator('.price')).toHaveText('43,68 USDC')
  await expect(told).toContainText('Tu pieza ocupa cerca del 15 % y el 85 % restante queda en tu casa.')
  await expect(board.getByText('Ana')).toBeHidden()
  await expect(page.getByTestId('deposit')).toHaveCount(0)
  await choose('Pieza individual').click()
  await expect(told.locator('.price')).toHaveText('22,00 USDC')
  await expect(ways.getByRole('img', { name: /460 × 304 mm/ })).toBeVisible()
  // The way back leaves the keyboard on what is chosen.
  await ways.getByRole('button', { name: 'Comparar con NESTRA' }).click()
  await expect(choose('Con NESTRA')).toBeFocused()
  await expect(board.getByText('Ana')).toBeVisible()

  const money = ways.getByText('un contrato guarda tu depósito hasta que confirmás el retiro')
  await expect(money).toBeHidden()
  await ways.getByText('¿Qué pasa con mi dinero?').click()
  await expect(money).toBeVisible()
  await page.getByRole('button', { name: 'View in English' }).click()
  await checkSavings(told, true)
  await ways.getByRole('button', { name: 'Plan my cuts' }).click()
  await expect(page).toHaveURL(/#\/cut$/)
  await page.goBack()
  await ways.getByRole('button', { name: 'Try the simulated purchase' }).click()
  await expect(page.getByTestId('units')).toHaveText('4')
})
test('Audit: after the demo the home leads to the order and to another one, and no longer offers the spot', async ({ page }) => {
  await page.goto('/#/last-spot')
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  await page.goto('/#/')
  const [hero, ways] = [page.locator('.hero'), page.getByTestId('ways')]
  // In the middle of an order there is nothing to start again.
  await expect(ways.getByTestId('took')).toHaveText('Ya tomaste el último lugar.')
  await expect(ways.getByRole('button', { name: 'Probar la compra simulada' })).toHaveCount(0)
  await expect(hero.getByRole('button', { name: 'Probá la demo' })).toHaveCount(0)
  await expect(ways.getByRole('button', { name: 'Empezar otra compra' })).toHaveCount(0)
  // Both of its main buttons lead to the order.
  await hero.getByRole('button', { name: 'Ver mi compra' }).click()
  await expect(page).toHaveURL(/#\/purchase$/)
  await page.goto('/#/')
  await ways.getByRole('button', { name: 'Ver mi compra' }).click()
  for (const name of ['Cerrar la compra', 'Recuperar 5,32', 'Simular aviso del comercio', 'Ya lo retiré']) await page.getByRole('button', { name }).click()
  await expect(page.getByText('Cómo se repartieron tus 14,68')).toBeVisible()
  await page.goto('/#/')
  await expect(ways.getByRole('button', { name: 'Probar la compra simulada' })).toHaveCount(0)
  await page.goto('/#/explore/shops')
  await expect(page.getByTestId('shop').first()).toContainText('Grupo completo')
  // The same in the other places that offered it.
  await page.goto('/#/explore')
  // Explore keeps the view by shop they were in.
  await only(page, 'Todas las publicaciones')
  const taken = page.locator('.card').filter({ hasText: 'Ya tenés tu lugar' })
  await expect(taken.locator('.price')).toHaveText('14,68 USDC')
  await expect(taken).toContainText('Grupo completo')
  await expect(page.getByText('Falta una persona para completar la placa. Con ella el pedido llega a 5 placas.')).toHaveCount(0)
  await page.goto('/#/')
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(ways.getByTestId('took')).toHaveText('You took the last spot.')
  for (const name of ['See my order', 'Start another order']) await expect(ways.getByRole('button', { name })).toBeVisible()
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await ways.getByRole('button', { name: 'See my order' }).click()
  await expect(page.getByRole('heading', { name: 'My order' })).toBeVisible()
  await expect(page.getByTestId('paid-demo')).toHaveText('In this simulation the shop and the workshop are made up. Amounts are rounded to two decimals.')
  await expect(page.getByTestId('holds')).toContainText('In the version that uses Stellar 13.56 USDC would have left the program for the shop and the workshop.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  // The last spot offers another order too, and it starts on that same screen.
  await page.evaluate(() => { location.hash = '/last-spot' })
  await page.getByRole('button', { name: 'Start another order' }).click()
  await expect(page.getByTestId('units')).toHaveText('4')
  await page.evaluate(() => { location.hash = '/' })
  await expect(ways.getByRole('button', { name: 'Try the simulated purchase' })).toBeVisible()
  // And from the home.
  await page.evaluate(() => { location.hash = '/last-spot' })
  await page.getByRole('button', { name: 'Deposit 20.00' }).click()
  await page.getByRole('button', { name: 'See my order' }).click()
  for (const name of ['Close the group order', 'Get 5.32 USDC back', 'Play the shop and say it’s ready', 'I picked it up']) await page.getByRole('button', { name }).click()
  await page.evaluate(() => { location.hash = '/' })
  await ways.getByRole('button', { name: 'Start another order' }).click()
  await expect(page.getByTestId('units')).toHaveText('4')
})

test('Audit: the agent screen is one tap away from the last spot and from My order, at every step', async ({ page }) => {
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  const agent = page.locator('.actions').getByRole('button', { name: 'Comprar con tu agente de IA' })
  await page.goto('/#/last-spot')
  await expect(agent).toBeVisible()
  // The finished order is on the test network. The simulation has none, so it offers none.
  await expect(page.getByRole('button', { name: 'Ver una compra de prueba terminada' })).toHaveCount(0)
  await fits()
  const big = await page.addStyleTag({ content: 'html { font-size: 200% }' })
  await fits()
  await page.getByRole('button', { name: /View in English/ }).click()
  await expect(page.locator('.actions').getByRole('button', { name: 'Buy with your AI agent' })).toBeVisible()
  await expect(page.locator('.lead')).toHaveText('Your piece, already cut · 460 × 304 mm 14.68 USDC')
  await checkSavings(page.locator(".last-spot .side"), true)
  await expect(page.getByTestId('step')).toHaveText('Your piece brings the unit price down from 43.68 USDC to 40.56 USDC. Each two-unit order drops from 87.36 USDC to 81.12 USDC.')
  await fits()
  await page.getByRole('button', { name: /Ver en español/ }).click()
  await big.evaluate((style) => (style as HTMLElement).remove())
  await page.getByRole('button', { name: 'Depositar 20,00' }).click()
  await page.getByRole('button', { name: 'Ver mi compra' }).click()
  // Before the pickup too, not only when the order is over.
  await expect(page.getByRole('button', { name: 'Empezar otra compra' })).toHaveCount(0)
  await expect(agent).toBeVisible()
  await fits()
  await agent.click()
  await expect(page.locator('main h1')).toHaveText('Comprar con tu agente de IA')
})

test('Audit: a case that takes a while says which step is running', async ({ page }) => {
  await page.goto('/#/what-if')
  const nobody = page.getByTestId('NobodyCame')
  await nobody.getByRole('button', { name: 'Que no se complete el grupo' }).click()
  await expect(nobody.getByTestId('doing')).toHaveText('Paso 1 de 4 · Preparando una compra de prueba…')
  await expect(nobody.getByTestId('doing')).toHaveText('Paso 3 de 4 · Devolviendo el dinero de Ana…')
  await expect(nobody.getByText('Volvieron a Juan 32,00 USDC.')).toBeVisible()
  // Once it is over there is no step left to name.
  await expect(nobody.getByTestId('doing')).toHaveCount(0)
  await page.getByRole('button', { name: 'View in English' }).click()
  await page.getByTestId('NoDelivery').getByRole('button', { name: 'Let the shop miss the deadline' }).click()
  await expect(page.getByTestId('NoDelivery').getByTestId('doing')).toHaveText('Step 2 of 3 · Waiting for the deadline to pass to ask for the refund…')
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('What happened: after the pickup the purchase is told step by step, as a simulation that says so', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  // Before buying anything the story only has what the automatic people did, and it is not finished.
  await page.goto('/#/happened')
  await expect(page.locator('main h1')).toHaveText('Qué pasó en esta compra')
  await expect(page.getByTestId('story').locator('li')).toHaveCount(7)
  await expect(page.getByTestId('story-totals')).toContainText('La compra no terminó.')

  await page.goto('/#/last-spot')
  for (const name of ['Depositar 20,00', 'Ver mi compra', 'Cerrar la compra', 'Recuperar 5,32', 'Simular aviso del comercio', 'Ya lo retiré']) await page.getByRole('button', { name }).click()
  await page.getByRole('button', { name: 'Qué pasó en esta compra' }).click()
  await expect(page.locator('main h1')).toHaveText('Qué pasó en esta compra')
  await expect(page.locator('main h1')).toBeFocused()

  // It is a simulation, and it says so before the first step. Nobody here is a real person and nobody saved money.
  const how = page.getByTestId('story-simulated')
  await expect(how).toContainText('Simulación')
  await expect(how).toContainText('Estos pasos son una simulación en tu navegador. No pasaron por Stellar y no se movió dinero. Por eso no tienen hora ni enlace.')
  await expect(how).toContainText('Ana, Juan, la cartelería y la emprendedora son personajes automáticos de la demo. No son personas reales.')
  await expect(how).toContainText('Los importes son un cálculo con USDC de prueba. Nadie ahorró dinero real.')
  expect(await how.evaluate((box) => box.compareDocumentPosition(document.querySelector('[data-testid=story]')!) & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy()

  // Who joined, each deposit, the sheet filling up, the step of the price, the change, the pickup and the payments.
  const story = page.getByTestId('story')
  await expect(story.locator('li')).toHaveCount(21)
  for (const line of [
    'El comercio publicó la compra.',
    'Ana tomó el lugar 1 de la placa compartida y depositó 58,00 USDC.',
    'La cartelería pidió 2 placas enteras y depositó 87,36 USDC.',
    'Tomaste el lugar 3 de la placa compartida y depositaste 20,00 USDC.',
    'La placa compartida se completó. Desde ahora cuenta como una placa más del grupo.',
    'La compra cerró con 5 placas. Sin la placa compartida eran 4 y cada una costaba 43,68 USDC. Con 5 cada placa cuesta 40,56 USDC con el servicio incluido.',
    'Recuperaste 5,32 USDC.',
    'El comercio avisó que el pedido está listo para retirar.',
    'Confirmaste que retiraste tu pedido. Salieron 5,99 USDC para el comercio y 7,56 USDC para el taller. Quedaron 1,13 USDC apartados en el programa por el servicio de NESTRA.',
    'La emprendedora recuperó 6,24 USDC.',
    'La emprendedora confirmó que retiró su pedido. Salieron 74,88 USDC para el comercio. Quedaron 6,24 USDC apartados en el programa por el servicio de NESTRA.',
  ]) await expect(story.getByText(line, { exact: true })).toBeVisible()
  // A simulation has no transactions, so nothing links to Stellar and nothing has a time.
  await expect(page.locator('main a[href*="stellar.expert"], main .story a, main time')).toHaveCount(0)

  // The sums add up to the cent: what went in is what went back plus what was paid.
  const totals = page.getByTestId('story-totals')
  for (const [label, amount] of [['Depositado entre todos', '284,72'], ['Volvió a los compradores', '41,36'], ['Pagado al comercio', '187,20'], ['Pagado al taller', '37,44'], ['Apartado por el servicio de NESTRA', '18,72'], ['Sigue guardado en el programa', '0,00']] as const) {
    await expect(totals.locator('.line', { hasText: label })).toContainText(`${amount} USDC`)
  }
  await expect(totals).toContainText('Las cuentas cierran. Todo lo depositado volvió o se pagó.')
  await expect(page.getByTestId('pretend')).toHaveCount(0) // said once, on the first screen
  await expect(page.getByTestId('whose')).toHaveText('Esta es tu compra en la simulación. Vos sos María.')

  // On a 360 px phone, also with the letters at twice the size, in both languages.
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await fits()
  /** No amount is cut in two rows. */
  const whole = async () => expect(await page.getByTestId('story-totals').locator('.line b').evaluateAll((all) => all.filter((one) => one.getClientRects().length > 1 || one.scrollWidth > one.clientWidth).length)).toBe(0)
  await whole()
  const big = await page.addStyleTag({ content: 'html { font-size: 200% }' })
  await fits()
  await whole()
  await page.getByRole('button', { name: /View in English/ }).click()
  await expect(page.locator('main h1')).toHaveText('What happened in this order')
  await fits()
  await whole()
  await big.evaluate((style) => (style as HTMLElement).remove())
  await expect(page.getByTestId('story-simulated')).toContainText('These steps are a simulation in your browser. They did not go through Stellar and no money moved.')
  await expect(page.getByTestId('story-simulated')).toContainText('The amounts are a calculation on test USDC. Nobody saved real money.')
  await expect(story.getByText('The group order closed with 5 units. Without the shared order there were 4 at 43.68 USDC each. With 5 each unit costs 40.56 USDC with the service included.', { exact: true })).toBeVisible()
  await expect(story.getByText('You confirmed the pickup. 5.99 USDC went to the shop and 7.56 USDC to the workshop. 1.13 USDC stayed set aside in the program for the NESTRA service.', { exact: true })).toBeVisible()
  await expect(page.getByTestId('story-totals')).toContainText('The sums add up. Everything deposited went back or was paid.')
  await page.getByRole('button', { name: /Ver en español/ }).click()

  // The way back, and the other way in: the finished purchase in My Projects.
  await page.getByRole('button', { name: '← Volver' }).click()
  await expect(page.locator('main h1')).toHaveText('Mi compra')
  await page.goto('/#/project/purchases')
  await page.getByTestId('history').getByRole('button', { name: 'Ver detalle' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Qué pasó en esta compra' }).click()
  await expect(page.getByTestId('story').locator('li')).toHaveCount(21)
  // The finished order of the team is on Stellar. The simulation has only theirs, and does not pass it off as that one.
  await page.goto('/#/happened/reference')
  await expect(page.getByTestId('whose')).toHaveText('Esto no es la compra de prueba terminada que hizo el equipo. Esa quedó en la red de prueba de Stellar y la simulación no la lee. Esta es tu compra en la simulación. Vos sos María.')
  // Before taking a spot there is no order of theirs to tell.
  await page.evaluate(() => localStorage.clear())
  await page.goto('/?lang=es#/happened/57')
  await expect(page.getByTestId('whose')).toHaveText('La simulación no lee la compra número 57. Las compras con número están en la red de prueba de Stellar. Todavía no tomaste tu lugar. Esto es lo que ya hicieron los personajes automáticos.')
  await page.goto('/?lang=es#/happened/abc')
  await expect(page.getByRole('alert')).toHaveText('Lo que sigue a la barra en esta dirección no es un número de compra.')
  await page.goto('/?lang=en#/happened')
  await expect(page.getByTestId('story-no-number')).toHaveCount(0)
  await expect(page.getByTestId('whose')).toHaveText('You have not taken your spot yet. This is what the automatic characters have done so far.')
  expect(errors).toEqual([])
})

test('Audit: the plan of Cut becomes a shared sheet that somebody else can join, and the simulation says it is one and links nothing', async ({ page }) => {
  const errors: string[] = []
  const asked: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => { if (/stellar-sdk|smart-account-kit|\/stellar\/(?!network)|assets\/(esm|xdr|contract)-/.test(request.url())) asked.push(request.url()) })
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.goto('/#/cut')
  await page.getByRole('checkbox', { name: 'C · 460 × 304 mm' }).uncheck()
  await page.getByRole('checkbox', { name: 'A · 690 × 760 mm' }).check()
  await part(page, 'Compartir material')
  const own = page.getByTestId('own')
  await expect(own.getByText('Compartí esta placa con otra persona')).toBeVisible()
  // Said before anything is tapped: it is a simulation, and whose prices these are.
  await expect(own.getByText('En esta simulación no se manda nada. En la versión que usa Stellar estos mismos números van al contrato de NESTRA. El contrato es el programa que guarda el dinero.', { exact: true })).toBeVisible()
  await own.getByText('Cómo funciona y de dónde salen los precios').click()
  await expect(own.getByText('El comercio de ejemplo vende 2 placas. Con una vendida cada placa cuesta 43,68 USDC y con las dos baja a 40,56 USDC para todos.', { exact: true })).toBeVisible()
  await expect(own.getByText('Es un precio de ejemplo. Es el mismo para cualquier material y medida. En Explorar cada comercio inventado tiene su propio precio.', { exact: true })).toBeVisible()
  // Whoever opens the sheet chooses how long it stays open. A day is marked, and a quarter of an hour is there to try the closing.
  const lasts = own.getByRole('group', { name: '¿Cuánto tiempo queda abierta?' }).getByRole('radio')
  await expect(lasts).toHaveCount(3)
  await expect(own.getByRole('radio', { name: '15 minutos · para probar cómo se cierra' })).not.toBeChecked()
  await expect(own.getByRole('radio', { name: '24 horas' })).toBeChecked()
  await own.getByRole('radio', { name: '7 días' }).check()
  await expect(own.getByRole('radio', { name: '24 horas' })).not.toBeChecked()
  await expect(own.getByText('En la simulación nada espera. En la versión que usa Stellar la compra se publica con ese plazo. Si nadie toma el otro lugar, cuando pasa ese tiempo la cerrás desde acá y el contrato te devuelve todo. Un comercio real pondría su propia fecha de cierre, de hasta 30 días.', { exact: true })).toBeVisible()
  // The biggest piece: 60 % of 42, plus 60 % of the 3.50 of cutting, plus 4 %.
  const deposit = own.locator('.line b').first()
  await expect(deposit).toHaveText('28,39 USDC')
  // The same with the lower price, which is the one they pay when the sheet fills.
  await expect(own.locator('.line b').nth(1)).toHaveText('26,52 USDC')
  await expect(own.locator('.line b').nth(2)).toHaveText('1,87 USDC')
  // Drawn as one place for each person, although two pieces go in the open one.
  await expect(own.locator('.plan .piece')).toHaveText(['Vos', 'B + C'])
  await expect(own.locator('.plan .piece.open')).toHaveCount(1)
  await expect(own.getByText('Incluye tu parte del corte y el 4 % de servicio.')).toBeVisible()
  // Somebody has to be left for the other spot, and somebody has to be them.
  const pick = (label: string) => own.getByLabel(label)
  const open = own.getByRole('button', { name: 'Simular compra compartida' })
  await pick('A · 690 × 760 mm').uncheck()
  await expect(open).toBeDisabled()
  await expect(own.getByText('Marcá al menos una pieza tuya y dejá al menos una para la otra persona.')).toBeVisible()
  await pick('C · 460 × 304 mm').check()
  await expect(deposit).toHaveText('7,57 USDC')
  // The other two do not make a rectangle, so they are drawn apart and in one colour.
  await expect(own.locator('.plan .piece')).toHaveText(['Vos', 'A', 'B'])
  await expect(own.locator('.plan .piece.open.color-0')).toHaveCount(2)
  // Without a price per cut there is no cutting in the deposit, and the note does not say there is.
  await part(page, 'Costos')
  await page.getByRole("button", { name: "Simular con mis propias tarifas" }).click()
  await page.getByText('Cambiar el precio del taller').click()
  await page.getByLabel('Precio por corte (en USDC de prueba)').fill('')
  await part(page, 'Compartir material')
  await expect(deposit).toHaveText('6,99 USDC')
  await expect(own.getByText('Incluye el 4 % de servicio. No incluye corte porque en Costos no hay un costo de corte calculado.')).toBeVisible()
  await expect(own.getByText(/Incluye su parte del corte/)).toHaveCount(0)
  // The cutting is the one of the page: another price per cut is another deposit.
  await part(page, 'Costos')
  await page.getByLabel('Precio por corte (en USDC de prueba)').fill('1')
  await part(page, 'Compartir material')
  await expect(deposit).toHaveText('8,15 USDC')
  await fits()

  await open.click()
  await expect(own.getByText('Lo que guardaría el contrato')).toBeVisible()
  const spots = own.locator('.own-spots li')
  await expect(spots).toHaveCount(2)
  // The share means something before its number, and the exact one is still there to compare with the contract.
  await expect(spots.nth(0)).toHaveText('C · 460 × 304 mm16,0 % de las piezas · 139.840 mm² · Corte 1,12 USDCTuyo · Depósito 8,15 USDCEl contrato guardaría su parte como 139840')
  await expect(spots.nth(1)).toHaveText('A · 690 × 760 mm + B · 460 × 456 mm84,0 % de las piezas · 734.160 mm² · Corte 5,88 USDCLugar libreEl contrato guardaría su parte como 734160')
  await expect(own.getByText('El contrato guarda la parte de cada lugar y lo que cobra el taller por él. La parte es el área de sus piezas en mm². El dibujo no se guarda. El contrato lo revisa en el paso del plano de corte.')).toBeVisible()
  await expect(own.getByText('En esta simulación no se manda nada. En la versión que usa Stellar estos mismos números van al contrato de NESTRA. El contrato es el programa que guarda el dinero.', { exact: true })).toBeVisible()
  // Nothing was sent, so there is no step, no link and no deposit to get back.
  await expect(own.getByRole('link')).toHaveCount(0)
  await expect(own.locator('.own-steps')).toHaveCount(0)
  await expect(own.getByRole('button', { name: /recuperar/ })).toHaveCount(0)
  await fits()
  const big = await page.addStyleTag({ content: 'html { font-size: 200% }' })
  await fits()
  await page.getByRole('button', { name: /View in English/ }).click()
  await expect(own.getByText('What the contract would store')).toBeVisible()
  await expect(spots.nth(1)).toHaveText('A · 690 × 760 mm + B · 460 × 456 mm84.0% of the pieces · 734,160 mm² · Cutting 5.88 USDCOpen spotThe contract would store its share as 734160')
  await expect(spots.nth(0)).toHaveText('C · 460 × 304 mm16.0% of the pieces · 139,840 mm² · Cutting 1.12 USDCYours · Deposit 8.15 USDCThe contract would store its share as 139840')
  await expect(own.getByText('This simulation sends nothing. In the version that uses Stellar these same numbers go to the NESTRA contract. The contract is the program that holds the money.', { exact: true })).toBeVisible()
  await fits()
  await own.getByRole('button', { name: 'Try another plan' }).click()
  await expect(own.getByRole('button', { name: 'Simulate shared order' })).toBeVisible()
  await own.getByText('How it works and where the prices come from').click()
  await expect(own.getByText('The example shop sells 2 units. With one sold each unit costs 43.68 USDC and with both it drops to 40.56 USDC for everyone.', { exact: true })).toBeVisible()
  await expect(own.getByText('It is an example price. It is the same for any material and size. In Explore each made-up shop has its own price.', { exact: true })).toBeVisible()
  // What was chosen is still chosen for the next plan.
  await expect(own.getByRole('group', { name: 'How long does it stay open?' }).getByRole('radio', { name: '7 days' })).toBeChecked()
  await expect(own.getByRole('radio', { name: '15 minutes · to try how it closes' })).toBeVisible()
  await expect(own.getByRole('radio', { name: '24 hours' })).not.toBeChecked()
  await fits()
  await big.evaluate((style) => (style as HTMLElement).remove())
  await fits()
  await page.getByRole('button', { name: /Ver en español/ }).click()

  // What the contract would refuse is said here, and then there is nothing to tap.
  await page.goto('/#/cut/mdf/690x760')
  await part(page, 'Compartir material')
  await expect(own.getByText('Para compartir una placa hacen falta de 2 a 40 piezas. Tu plano tiene 1.')).toBeVisible()
  await expect(own.getByRole('button')).toHaveCount(0)
  // A link needs the network, and here it says so instead of inventing a purchase.
  await page.goto('/#/join/41/0/mdf/690x760,460x456')
  await expect(page.getByText('Compartir una placa por link necesita la red de prueba de Stellar.')).toBeVisible()
  // Copies of one piece are told apart by their number.
  await page.goto('/#/cut/mdf/150x100x2,300x200')
  await part(page, 'Compartir material')
  await expect(own.locator('.own-pick label')).toHaveText([' A1 · 150 × 100 mm', ' A2 · 150 × 100 mm', ' B · 300 × 200 mm'])
  expect(asked).toEqual([])
  expect(errors).toEqual([])
})

test('Cut: a piece is duplicated without moving the others, and the sums say the people and their part', async ({ page }) => {
  const sum = (name: string) => page.locator('.sums > div').filter({ has: page.getByText(name, { exact: true }) }).locator('dd')
  const own = page.getByTestId('own')
  const pick = (label: string) => own.getByLabel(label)
  await page.goto('/#/cut')
  // While they set the pieces, how many went in. Nobody has to share anything yet.
  await page.getByRole('checkbox', { name: 'C · 460 × 304 mm' }).uncheck()
  await page.getByRole('checkbox', { name: 'A · 690 × 760 mm' }).check()
  await expect(page.locator('.sums dt')).toHaveText(['Aprovechamiento', 'Piezas ubicadas', 'Distribución'])
  await expect(sum('Distribución')).toHaveText('Completa')
  await expect(sum('Personas')).toHaveCount(0)
  // The cutting is in Costs, with the service in it, and nobody has to count cuts. The people there are an example.
  await part(page, 'Costos')
  await expect(page.getByTestId('passes').locator('.pass-plan').first()).toHaveText('Corte del taller3,64 USDC (ejemplo)')
  await expect(page.locator('.sums dt')).toHaveText(['Aprovechamiento', 'Personas', 'Tu parte estimada'])
  // In the part that shares, how many people and what theirs costs, which is what the form says.
  await part(page, 'Compartir material')
  await expect(page.locator('.sums dt')).toHaveText(['Aprovechamiento', 'Personas', 'Tu parte si se completa'])
  await expect(sum('Personas')).toHaveText('2')
  await expect(sum('Tu parte si se completa')).toHaveText('26,52 USDC')
  await pick('B · 460 × 456 mm').check()
  const mine = (await own.locator('.line b').nth(1).textContent())!
  await expect(sum('Tu parte si se completa')).toHaveText(mine)
  // Going through the other parts loses nobody and no amount.
  for (const name of ['Costos', 'Piezas', 'Compartir material']) await part(page, name)
  for (const label of ['A · 690 × 760 mm', 'B · 460 × 456 mm']) await expect(pick(label)).toBeChecked()
  await expect(pick('C · 460 × 304 mm')).not.toBeChecked()
  await expect(sum('Tu parte si se completa')).toHaveText(mine)
  // With nobody left for the other spot there is no part to say.
  await pick('C · 460 × 304 mm').check()
  await expect(sum('Personas')).toHaveCount(0)
  await expect(sum('Piezas ubicadas')).toHaveText('3 de 3')
  await pick('C · 460 × 304 mm').uncheck()
  // Once the sheet is opened the sums stay, and they are not those of another drawing.
  await own.getByRole('button', { name: 'Simular compra compartida' }).click()
  await expect(own.getByText('Lo que guardaría el contrato')).toBeVisible()
  await expect(sum('Personas')).toHaveText('2')
  await expect(sum('Tu parte si se completa')).toHaveText(mine)
  await part(page, 'Piezas')
  await page.getByLabel('Ancho').first().fill('600')
  await part(page, 'Compartir material')
  await expect(sum('Personas')).toHaveCount(0)
  await own.getByRole('button', { name: 'Probar con otro plano' }).click()

  // On a larger sheet the copy fits. It goes last, with its own letter, and only it changes.
  await part(page, 'Piezas')
  await page.getByLabel('Espesor').selectOption('5.5')
  await page.getByLabel('Cant.').nth(1).fill('2')
  await page.getByRole('button', { name: 'Duplicar la pieza B' }).click()
  const copy = page.getByRole('group', { name: 'Pieza D' })
  await expect(page.getByRole('group', { name: /^Pieza / })).toHaveCount(4)
  for (const [field, value] of [['Ancho', '460'], ['Alto', '456'], ['Cant.', '2']] as const) await expect(copy.getByLabel(field)).toHaveValue(value)
  await expect(copy.getByRole('button', { name: 'Ver la pieza D en el plano' })).toHaveAttribute('aria-pressed', 'true')
  await expect(copy.getByRole('button', { name: 'Ver la pieza D en el plano' })).toBeFocused()
  await copy.getByLabel('Ancho').fill('200')
  await expect(page.getByRole('group', { name: 'Pieza B' }).getByLabel('Ancho')).toHaveValue('460')
  await expect(page.locator('.preview .plan .piece')).toHaveText(['A', 'B', 'B', 'C', 'D', 'D'])
  // The spare one is drawn after the copy, and it is still theirs.
  await more(page)
  await page.getByLabel('Sumar una pieza de repuesto por si algo sale mal').check()
  await part(page, 'Compartir material')
  await pick('R · 600 × 760 mm').check()
  await part(page, 'Piezas')
  await page.getByRole('button', { name: 'Duplicar la pieza C' }).click()
  await part(page, 'Compartir material')
  await expect(pick('R · 600 × 760 mm')).toBeChecked()
  await expect(pick('E · 460 × 304 mm')).not.toBeChecked()
  await part(page, 'Piezas')
  await page.getByLabel('Sumar una pieza de repuesto por si algo sale mal').uncheck()
  await page.getByRole('button', { name: 'Quitar la pieza E' }).click()
  // Eight rows are the most, and then no row offers another copy.
  for (let n = 0; n < 4; n++) await page.getByRole('button', { name: 'Duplicar la pieza D' }).click()
  await expect(page.getByRole('group', { name: /^Pieza / })).toHaveCount(8)
  for (const button of await page.getByRole('button', { name: /^Duplicar la pieza / }).all()) await expect(button).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Ver la pieza H en el plano' })).toBeFocused()
  // On a phone each row stays on one line with its numbers whole, and every button is wide enough for a finger.
  await page.getByRole('group', { name: 'Pieza B' }).getByLabel('Alto').fill('1830')
  for (const width of [390, 360, 320]) {
    await page.setViewportSize({ width, height: 844 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    const row = page.getByRole('group', { name: 'Pieza B' })
    const [buttons, fields] = await Promise.all(['button', 'input'].map((each) => row.locator(each).evaluateAll((all) => all.map((one) => {
      const { bottom, width, height } = one.getBoundingClientRect()
      return { bottom: Math.round(bottom), least: Math.min(width, height), cut: one.scrollWidth > one.clientWidth }
    }))))
    expect(new Set([...buttons!, ...fields!].map(({ bottom }) => bottom)).size, `one line at ${width}`).toBe(1)
    for (const { least } of [...buttons!, ...fields!]) expect(least).toBeGreaterThanOrEqual(44)
    for (const { cut } of fields!) expect(cut, `a whole number at ${width}`).toBe(false)
    // The header is two lines, and only the one with the sections stays while the page moves.
    expect((await page.locator('header').boundingBox())!.height, `the header at ${width}`).toBeLessThan(115)
    await page.evaluate(() => scrollTo(0, 500))
    expect(await page.locator('header').evaluate((one) => one.getBoundingClientRect().bottom), `the header at ${width}, further down`).toBeLessThan(80)
  }
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(page.getByRole('button', { name: 'Duplicate piece A' })).toBeVisible()
  await expect(sum('Layout')).toHaveText('Complete')
})

test('Cut: a tap on a material shows it on the drawing at once, and it stays only when they say so', async ({ page }) => {
  const opener = page.getByRole('button', { name: /^Material: / })
  const list = page.getByRole('region', { name: 'Elegí un material' })
  const drawing = () => page.locator('.preview .plan .piece').first().evaluate((one) => getComputedStyle(one).backgroundImage)
  const places = () => page.locator('.preview .plan .piece').evaluateAll((all) => all.map((one) => one.getAttribute('style')!.replace(/background[^;]*;/g, '')))
  await page.goto('/#/cut')
  const [before, spots] = [await drawing(), await places()]
  await opener.click()
  // The first ones have a picture of the whole surface, and the list has every material and its two finishes.
  await expect(list.getByRole('heading')).toBeFocused()
  await expect(list.locator('.looks-list button b')).toHaveText(['Eucalipto', 'MDF', 'Acrílico bordó', 'Cuero vacuno', 'Tela floral', 'Cartón gris'])
  await expect(list.getByText('1 a 6 de 20')).toBeVisible()
  await expect(list.getByRole('button', { name: /^MDF/ })).toHaveAttribute('aria-pressed', 'true')
  await list.getByRole('button', { name: /^Tela floral/ }).click()
  await expect(page.locator('.preview h2')).toHaveText('Tela floral')
  expect(await drawing()).toContain('surface-floral')
  // Escape gives the one from before back, with the keyboard where it was.
  await page.keyboard.press('Escape')
  await expect(list).toHaveCount(0)
  await expect(opener).toBeFocused()
  expect(await drawing()).toBe(before)
  // All of them are there, a page at a time or by family, and a word nobody uses finds nothing.
  await opener.click()
  for (let n = 0; n < 3; n++) await list.getByRole('button', { name: 'Más materiales' }).click()
  await expect(list.getByText('19 a 20 de 20')).toBeVisible()
  await expect(list.getByRole('button', { name: 'Más materiales' })).toBeDisabled()
  await list.getByLabel('Familia').selectOption({ label: 'Plásticos' })
  await expect(list.locator('.looks-list button b')).toHaveText(['Acrílico bordó', 'Acrílico', 'PVC espumado'])
  await list.getByLabel('Buscar material').fill('zzz')
  await expect(list.getByRole('status')).toHaveText('No encontramos ese material. Probá con otra palabra.')
  await list.getByLabel('Buscar material').fill('bordo')
  await list.getByRole('button', { name: /^Acrílico bordó/ }).click()
  await list.getByRole('button', { name: 'Usar material' }).click()
  await expect(opener).toHaveAccessibleName('Material: Acrílico bordó')
  expect(await drawing()).toContain('surface-acrylic-red')
  // The technical drawing has every piece in the very same place.
  await page.getByRole('button', { name: 'Técnica' }).click()
  expect(await places()).toEqual(spots)
  // The finish is in the plan: going away and coming back keeps it, and so does a link.
  await page.evaluate(() => { location.hash = '#/explore' })
  await expect(page.locator('main h1')).toHaveText('Explorar')
  await page.evaluate(() => { location.hash = '#/cut' })
  await expect(opener).toHaveAccessibleName('Material: Acrílico bordó')
  await page.goto('/#/cut/floral/300x200')
  await expect(opener).toHaveAccessibleName('Material: Tela floral')
  await part(page, 'Compartir paño')
  await way(page, 'Sumarme')
  await expect(page.getByText('Las compras abiertas son de Denim · 1\u00a0mm. Tu plano usa otro acabado u otro espesor.')).toBeVisible()
})

test('Cut: centimetres change what is read and typed and not the size of anything', async ({ page }) => {
  const width = page.getByRole('group', { name: 'Pieza A' }).getByLabel('Ancho')
  const plan = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('nestra-cut') ?? '{}').plan)
  await page.goto('/#/cut')
  await page.getByLabel('Unidad de medida').selectOption('cm')
  await expect(width).toHaveValue('69')
  await expect(page.getByLabel('Medida de la placa').locator('option').first()).toHaveText(/^120 × 80 cm/)
  await expect(page.locator('.preview')).toContainText('C · 46 × 30,4 cm')
  await expect(page.locator('.measure.top').first()).toHaveText('120')
  await expect(page.getByText('Medidas del plano en cm · Margen y separación de 1 cm')).toBeVisible()
  await expect(page.locator('.preview .big')).toHaveText('91,0 %')
  expect(await plan()).toBe('mdf/690x760,460x456,460x304')
  await width.fill('45.5')
  await expect(page.locator('.preview')).toContainText('A · 45,5 × 76 cm')
  expect(await plan()).toBe('mdf/455x760,460x456,460x304')
  await page.reload()
  await expect(width).toHaveValue('45.5')
  await page.getByLabel('Unidad de medida').selectOption('mm')
  await expect(width).toHaveValue('455')
})

test('Cut: in Costs the example people come and go, and every number is worked out again', async ({ page }) => {
  const sum = (name: string) => page.locator('.sums > div').filter({ has: page.getByText(name, { exact: true }) }).locator('dd')
  const mine = page.getByTestId('your-part')
  const [ana, juan] = [page.getByRole('button', { name: /^Ana/ }), page.getByRole('button', { name: /^Juan/ })]
  await page.goto('/#/cut/eucalyptus/300x700')
  await page.getByRole('button', { name: 'Comparar costos' }).click()
  await expect(page.getByRole('tab', { name: 'Costos' })).toBeFocused()
  // The price of a whole sheet is the one of a made-up shop, and it says so.
  const whole = page.getByLabel('Placa completa · USDC')
  await expect(whole).toHaveValue('68')
  await expect(page.getByText('Es un precio de ejemplo. Cambialo por el de tu comercio.')).toBeVisible()
  for (const one of [ana, juan]) await expect(one).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.preview .plan .piece')).toHaveText(['A', 'Ana', 'Juan'])
  await expect(sum('Personas')).toHaveText('3')
  const three = (await mine.locator('.big').textContent())!
  await expect(sum('Tu parte estimada')).toHaveText(three)
  await expect(mine).toContainText(/Ahorro estimado para la pieza A: [\d,]+\sUSDC · \d+ %/)
  await juan.click()
  await expect(juan).toHaveAttribute('aria-pressed', 'false')
  await expect(sum('Personas')).toHaveText('2')
  const two = (await mine.locator('.big').textContent())!
  const number = (text: string) => Number(text.replace(/[^\d,]/g, '').replace(',', '.'))
  expect(number(two)).toBeGreaterThan(number(three))
  // Alone they pay the whole sheet and their cutting, and nobody calls it a saving.
  await ana.click()
  await expect(sum('Personas')).toHaveText('1')
  await expect(mine.locator('.big')).toHaveText('70,00 USDC')
  await expect(mine).toContainText('Es lo que pagás si comprás todo sin compartir.')
  await expect(mine).not.toContainText('Ahorrás')
  // The three ways of buying keep that price, and going back keeps the people.
  await page.getByRole('button', { name: 'Ver cómo compartir' }).click()
  await way(page, 'Individual')
  await expect(page.getByTestId('alone').locator('.big')).toHaveText('70,00 USDC')
  await part(page, 'Costos')
  await ana.click()
  await whole.fill('100')
  await expect(page.getByText('Es el precio que escribiste.')).toBeVisible()
  await page.goto('/#/explore')
  await page.goto('/#/cut')
  await part(page, 'Costos')
  await expect(whole).toHaveValue('100')
  await expect(sum('Personas')).toHaveText('2')
  for (const bad of ['', '0', '5000.01']) {
    await whole.fill(bad)
    await expect(page.getByText('Escribí un precio de hasta 5000.')).toBeVisible()
    await expect(mine.locator('.big')).toHaveText('Sin calcular')
    await expect(sum('Tu parte estimada')).toHaveText('Sin calcular')
  }
  // The sheet of the demo is full, so the others have pieces of the plan, the ones they did not mark as theirs.
  await page.goto('/#/cut/mdf/690x760,460x456,460x304')
  await page.reload()
  await part(page, 'Costos')
  await expect(mine).toContainText('Ana · 690 × 760 mm')
  await expect(mine).toContainText('Juan · 460 × 456 mm')
  await expect(mine.locator('.big')).toHaveText('14,68 USDC')
  await checkSavings(mine, false)
  await part(page, 'Compartir material')
  await expect(mine.locator('.big')).toHaveText('14,68 USDC')




})

test('Cut: the piece of the example has one price in the group order and another in an order of their own, and each one says which it is', async ({ page }) => {
  const sum = (name: string) => page.locator('.sums > div').filter({ has: page.getByText(name, { exact: true }) }).locator('dd')
  const [mine, own] = [page.getByTestId('your-part'), page.getByTestId('own')]
  const [group, versus] = [page.getByTestId('group-includes'), page.getByTestId('own-versus')]
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.goto('/#/cut')
  // The group order of the demo: three people on the sheet, with the setup and the cutting of that workshop.
  await part(page, 'Costos')
  await expect(mine).toContainText('Vos · 460 × 304 mm')
  await expect(mine.locator('.big')).toHaveText('14,68 USDC')
  await expect(sum('Personas')).toHaveText('3')
  await expect(mine).toContainText('Tu pieza incluye preparación, corte y servicio.')
  await expect(group).toHaveText('Precio de la compra grupal de ejemplo, con 3 personas en esta placa. En Crear compra el taller de ejemplo cobra solo por corte recto, por eso ahí esta pieza tiene otro precio.')
  await fits()
  // Joining is that same order, so it says the same.
  await part(page, 'Compartir material')
  await expect(mine.locator('.big')).toHaveText('14,68 USDC')
  await expect(group).toBeVisible()
  await expect(versus).toBeHidden()
  // An order of their own: 16 % of 39 and of the 3.50 of seven cuts, plus 4 %. It names the other price and says what changes.
  await way(page, 'Crear compra')
  await expect(group).toBeHidden()
  await expect(own.getByTestId('two')).toHaveText('En esta modalidad compartís con una sola persona. Vos te llevás C y la otra persona se lleva A y B.')
  await expect(own.locator('.line')).toHaveText([/^Depositás7,57\sUSDC$/, /^Si se completa, pagás7,07\sUSDC$/, /^Podés recuperar0,50\sUSDC$/])
  await expect(sum('Personas')).toHaveText('2')
  await expect(sum('Tu parte si se completa')).toHaveText('7,07 USDC')
  await expect(versus).toHaveText('En la compra grupal de ejemplo esta pieza sale 14,68 USDC porque ese taller cobra la preparación y el corte de cada pieza. Acá pagás solo por corte recto.')
  await fits()
  // The same in English.
  await page.getByRole('button', { name: /View in English/ }).click()
  await expect(own.locator('.line')).toHaveText([/^You deposit7\.57\sUSDC$/, /^If it fills up, you pay7\.07\sUSDC$/, /^You can get back0\.50\sUSDC$/])
  await expect(versus).toHaveText('In the example group order this piece is 14.68 USDC because that workshop charges setup and the cutting of each piece. Here you pay only per straight cut.')
  await fits()
  await page.getByRole('group', { name: 'How you buy it' }).getByRole('button', { name: 'Join' }).click()
  await expect(mine.locator('.big')).toHaveText('14.68 USDC')
  await expect(group).toHaveText('Price of the example group order, with 3 people on this unit. In Start an order the example workshop charges only per straight cut, so this piece has another price there.')
  await page.getByRole('button', { name: /Ver en español/ }).click()
  // Another piece is not the one of the group order, and a price somebody typed is not the example: nothing is compared then.
  await way(page, 'Crear compra')
  await own.getByLabel('C · 460 × 304 mm').uncheck()
  await own.getByLabel('B · 460 × 456 mm').check()
  await expect(own.getByTestId('two')).toContainText('Vos te llevás B')
  await expect(versus).toHaveCount(0)
  await own.getByLabel('B · 460 × 456 mm').uncheck()
  await own.getByLabel('C · 460 × 304 mm').check()
  await expect(versus).toBeVisible()
  await part(page, 'Costos')
  await page.getByRole('button', { name: 'Simular con mis propias tarifas' }).click()
  // Their own rates, with nothing typed yet: the same three people, 16 % of 42 and of the 3.50 of the cuts, plus 4 %. It says why it is not 14.68.
  const why = page.getByTestId('custom-why')
  await expect(group).toHaveCount(0)
  await expect(sum('Personas')).toHaveText('3')
  await expect(sum('Tu parte estimada')).toHaveText('7,57 USDC')
  await expect(why).toHaveText('Acá pagás solo por corte recto y sin el descuento grupal, por eso cambia el precio de la demo.')
  await fits()
  await page.getByRole('button', { name: /View in English/ }).click()
  await expect(sum('Your estimated part')).toHaveText('7.57 USDC')
  await expect(why).toHaveText('Here you pay only per straight cut and without the group discount, so the demo price changes.')
  await fits()
  await page.getByRole('button', { name: /Ver en español/ }).click()
  await page.getByText('Cambiar el precio del taller').click()
  await page.getByLabel('Precio por corte (en USDC de prueba)').fill('1')
  // A price somebody typed is theirs, so the note and the way back to the demo go.
  await expect(why).toHaveCount(0)
  await part(page, 'Compartir material')
  await way(page, 'Crear compra')
  await expect(own.locator('.line').nth(1)).toHaveText(/^Si se completa, pagás7,65\sUSDC$/)
  await expect(versus).toHaveCount(0)
  // Back on the demo rates the note leaves with them.
  await part(page, 'Costos')
  await page.getByLabel('Precio por corte (en USDC de prueba)').fill('0.50')
  await expect(why).toBeVisible()
  await page.getByRole('button', { name: 'Volver a la tarifa de la demo' }).click()
  await expect(why).toHaveCount(0)
  await expect(mine.locator('.big')).toHaveText('14,68 USDC')
})

test('Cut: joining shows a real open order where the pieces go in, and starting one can leave the rest for somebody else', async ({ page }) => {
  await page.goto('/#/cut/eucalyptus/300x200,200x150')
  await part(page, 'Compartir material')
  // There is an order with room, so that is the way it opens in: who is there, the spot and its price.
  const room = page.getByTestId('room')
  await expect(room).toContainText('Eucalipto · 15\u00a0mm · 1200 × 800 mm · Dos Tablas')
  await expect(room.locator('.line').last()).toHaveText('Vos2 piezas')
  await expect(room).toContainText('El comercio, las personas y el precio son de ejemplo.')
  const cost = (await room.locator('.big').textContent())!
  await expect(page.locator('.preview .plan .piece.other')).not.toHaveCount(0)
  await expect(page.locator('.sums .yours dd')).toHaveText(cost)
  await expect(page.locator('#part-share .cta:visible')).toHaveCount(1)
  await page.getByRole('button', { name: 'Ver esta compra y sumarme' }).click()
  await expect(page).toHaveURL(/#\/sheet\/wood-/)
  await expect(page.locator('main')).toContainText(cost)
  // An order of their own: what is left on the sheet becomes a piece for whoever comes, and theirs stay theirs.
  await page.goto('/#/cut/eucalyptus/300x200,200x150')
  await part(page, 'Compartir material')
  await way(page, 'Crear compra')
  await page.getByRole('button', { name: 'Dejar el espacio que sobra para otra persona' }).click()
  const own = page.getByTestId('own')
  await expect(own.locator('.own-pick label')).toHaveCount(3)
  for (const [n, on] of [true, true, false].entries()) expect(await own.locator('.own-pick input').nth(n).isChecked()).toBe(on)
  await expect(own.getByRole('button', { name: 'Simular compra compartida' })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Dejar el espacio que sobra para otra persona' })).toHaveCount(0)
})

test('Cut: a plan that is saved goes to My Projects once, with its link', async ({ page }) => {
  const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem('nestra-simulation') ?? '{}').makings ?? [])
  await page.goto('/#/cut/acrylic-red/300x200x2')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.locator('.preview [role=status]')).toHaveText('Guardado en Mis proyectos')
  expect(await kept()).toMatchObject([{ name: 'Plano de Acrílico bordó', state: 'idea', plan: 'acrylic-red/300x200x2', picture: '/photos/sample-acrylic-red.webp', materials: [{ material: 'acrylic', w: 300, h: 200, mm: 3, count: 2 }] }])
  // Buying alone has its own button for the same, and the same plan is not kept twice.
  await part(page, 'Compartir material')
  await way(page, 'Individual')
  await page.getByRole('button', { name: 'Guardar este plano' }).click()
  expect(await kept()).toHaveLength(1)
})

test('Cut: going to another section and back keeps the pieces, whose they are and the price of the workshop', async ({ page }) => {
  const width = (piece: string) => page.getByRole('group', { name: `Pieza ${piece}` }).getByLabel('Ancho')
  const section = (name: string) => page.locator('nav').getByRole('button', { name, exact: true }).or(page.locator('nav').getByRole('link', { name, exact: true })).filter({ visible: true }).first().click()
  const own = page.getByTestId('own')
  await page.goto('/#/cut')
  await width('C').fill('300')
  await page.getByRole('button', { name: 'Duplicar la pieza C' }).click()
  await width('D').fill('120')
  await part(page, 'Costos')
  await page.getByText('Cambiar el precio del taller').click()
  await page.getByLabel('Precio por corte (en USDC de prueba)').fill('1')
  await part(page, 'Compartir material')
  // With sizes of their own every piece starts as theirs, so they say which ones are for the other person.
  await expect(own.getByText('Tus piezas ocupan todo el espacio disponible para este pedido. Podés comprar la placa por tu cuenta o modificar el plano.')).toBeVisible()
  for (const piece of ['B · 460 × 456 mm', 'C · 300 × 304 mm']) await own.getByLabel(piece).uncheck()
  const mine = await own.locator('.line b').nth(1).textContent()
  // Through the menu, as a person goes.
  await section('Explorar')
  await expect(page).toHaveURL(/#\/explore$/)
  await section('Cortes')
  await expect(page.getByRole('group', { name: /^Pieza / })).toHaveCount(4)
  await expect(width('C')).toHaveValue('300')
  await expect(width('D')).toHaveValue('120')
  await part(page, 'Costos')
  await expect(page.getByLabel('Precio por corte (en USDC de prueba)')).toHaveValue('1')
  await part(page, 'Compartir material')
  await expect(own.getByLabel('A · 690 × 760 mm')).toBeChecked()
  await expect(own.getByLabel('D · 120 × 304 mm')).toBeChecked()
  await expect(own.getByLabel('B · 460 × 456 mm')).not.toBeChecked()
  expect(await own.locator('.line b').nth(1).textContent()).toBe(mine)
  // A link says which plan to open. Looking at it does not replace theirs, and neither does a size half typed.
  await page.goto('/#/cut/mdf/150x100,300x200')
  await expect(width('A')).toHaveValue('150')
  await page.goto('/#/cut')
  await expect(width('D')).toHaveValue('120')
  await width('D').fill('')
  await page.reload()
  await expect(page.getByRole('group', { name: /^Pieza / })).toHaveCount(4)
  // Starting over for somebody else forgets it.
  page.once('dialog', (dialog) => void dialog.accept())
  await page.locator('footer').getByRole('button', { name: 'Reiniciar demo para otra persona' }).click()
  await page.goto('/#/cut')
  await expect(page.getByRole('group', { name: /^Pieza / })).toHaveCount(3)
  await expect(width('C')).toHaveValue('460')
})

test('W2: once an order that came undone gave everything back, another one can start', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('nestra-simulation', JSON.stringify({ step: 'returned' })))
  await page.goto('/#/purchase')
  await page.reload()
  await page.getByRole('button', { name: 'Empezar otra compra' }).click()
  await expect(page).toHaveURL(/#\/last-spot$/)
  await expect(page.getByRole('button', { name: 'Depositar 20,00' })).toBeVisible()
})

test('Outside review: a shared link keeps the language and the simulation of who sends it', async ({ page }) => {
  for (const [from, way] of [['/?simulation&lang=en#/last-spot', '/?simulation&lang=en#/last-spot'], ['/?lang=en#/last-spot', '/?lang=en#/last-spot']] as const) {
    await page.goto(from)
    await page.getByText('Share this order').click()
    const message = new URL((await page.getByRole('link', { name: /Enviar invitación|Send invitation/ }).getAttribute('href'))!).searchParams.get('text')!
    expect(message.endsWith(new URL(way, page.url()).href), message).toBe(true)
  }
})

test('The demo says it is one on the first screen, and the foot of every screen keeps saying it', async ({ page }) => {
  // The home says it under its buttons and has no second line for it.
  await page.goto('/')
  await expect(page.locator('.hero .notice')).toHaveText('Simulación local · Sin dinero real')
  await expect(page.getByTestId('pretend')).toHaveCount(0)
  // Whoever comes in by another screen reads it there.
  await page.goto('about:blank')
  await page.goto('/#/explore')
  await expect(page.getByTestId('pretend')).toHaveText('Estás en una demo. No se cobra nada de verdad.')
  // Starting over says who it is for.
  await expect(page.locator('footer').getByRole('button', { name: 'Reiniciar demo para otra persona' })).toHaveAttribute('title', 'Borra de este navegador tu compra de prueba y lo que guardaste. Lo que se hizo en Stellar queda en la red de prueba.')
  for (const [says, change] of [['Simulación en tu navegador · Sin dinero real', 'View in English'], ['Simulation in your browser · No real money', 'Ver en español']] as const) {
    for (const screen of ['cut', 'bulk', 'explore', 'inspire', 'last-spot', 'purchase', 'seller', 'project', 'post', 'what-if', 'judge', 'cheat', 'agent', 'glossary', 'happened', 'sheet/mdf-three', 'home']) {
      await page.evaluate((to) => { location.hash = `/${to}` }, screen)
      await expect(page.locator('main h1')).toBeVisible()
      await expect(page.getByTestId('pretend'), screen).toHaveCount(0)
      await expect(page.locator('footer').getByText(says), screen).toBeVisible()
    }
    await page.getByRole('button', { name: change }).click()
  }
  await page.reload() // and not again on the next visit
  await expect(page.locator('main h1')).toBeVisible()
  await expect(page.getByTestId('pretend')).toHaveCount(0)
})

test('A broken link and a wrong number are explained in the language of the page', async ({ page }) => {
  await page.goto('/#/no-such-page')
  await expect(page.getByText('Esa página no existe. Te dejamos en el inicio.')).toBeVisible()
  await expect(page.locator('main h1')).toBeVisible()
  await page.goto('/#/bulk/long-gone')
  await expect(page.getByText('Esa compra ya no está. Estas son las que siguen abiertas.')).toBeVisible()
  await page.goto('/#/bulk')
  await expect(page.locator('main h1')).toBeVisible()
  await expect(page.locator('.lost')).toHaveCount(0)

  await page.goto('/#/cut')
  const width = page.getByRole('group', { name: 'Pieza A' }).getByRole('spinbutton', { name: 'Ancho' })
  await width.fill('99999')
  await expect(width).toHaveValue('5000')
  await expect(width).toHaveAccessibleDescription('El máximo es 5000')
  await width.fill('300')
  await expect(width).toHaveAccessibleDescription('')
  await width.fill('')
  await width.blur()
  await expect(width).toHaveAccessibleDescription('De 1 a 5000')
  await expect(width).toHaveAttribute('aria-invalid', 'true')

  await page.goto('/#/post')
  const next = page.getByRole('button', { name: 'Continuar', exact: true })
  await next.click()
  const wide = page.getByRole('spinbutton', { name: 'Ancho (mm)' })
  await wide.fill('')
  await next.click()
  await expect(wide).toBeFocused()
  await expect(wide).toHaveAccessibleDescription('De 1 a 5000')
  await wide.fill('400')
  await next.click()
  const city = page.getByLabel('Localidad, sin dirección exacta')
  await page.getByRole('button', { name: 'Publicar en la demo' }).click()
  await expect(city).toBeFocused()
  await expect(city).toHaveAccessibleDescription('Escribí en qué localidad está')
  await city.fill('Centro')
  await page.getByRole('button', { name: 'Publicar en la demo' }).click()
  await expect(page).toHaveURL(/#\/offer\/own-/)
})

/** The rows where a name and an amount share a line, with less than 12 px between them, and the amounts cut in two lines. */
const tight = () => [...document.querySelectorAll('main tr, main .line')].flatMap((row) => {
  const [name, amount] = row.matches('tr') ? [row.querySelector('th'), row.querySelector('td')] : [row.children[0], row.children[1]]
  if (!name || !amount || !/\d[.,]\d\d/.test(amount.textContent ?? '')) return []
  const text = (part: Element) => { const range = document.createRange(); range.selectNodeContents(part); return [...range.getClientRects()] }
  const prices = [...row.querySelectorAll('b, s')].filter((one) => /^[$\d]/.test(one.textContent ?? '') && text(one).some(({ top }, _, all) => Math.abs(top - all[0]!.top) > 4))
  const left = text(name), right = text(amount)
  const gaps = right.flatMap((b) => left.filter((a) => a.top < b.bottom - 2 && b.top < a.bottom - 2).map((a) => b.left - a.right))
  const gap = Math.min(99, ...gaps)
  return gap < 12 || prices.length ? [`${row.textContent} ${Math.round(gap)} px`] : []
})

test('Outside review: on a phone a name and its price never touch, and no price is cut in two lines', async ({ page }) => {
  test.setTimeout(150_000)
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('nestra-simulation', JSON.stringify({ step: 'picked' })))
  for (const step of ['none', 'picked']) {
    await page.evaluate((to) => localStorage.setItem('nestra-simulation', JSON.stringify({ step: to })), step)
    for (const lang of ['es', 'en']) {
      await page.goto(`/?lang=${lang}#/last-spot`)
      await page.reload()
      await expect(page.getByTestId('emily')).toBeVisible()
      for (const width of [320, 360, 390]) {
        await page.setViewportSize({ width, height: 740 })
        for (const screen of ['last-spot', 'purchase', 'seller', 'post', 'cut', 'offer/eucalyptus', 'sheet/mdf-three', 'happened']) {
          await page.evaluate((to) => { location.hash = `/${to}` }, screen)
          await expect(page.locator('main h1')).toBeVisible()
          expect(await page.evaluate(tight), `${screen} ${lang} ${width} ${step}`).toEqual([])
          expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${screen} ${lang} ${width}`).toBeLessThanOrEqual(0)
        }
      }
    }
  }
})

test('Outside review: with the keyboard the first stop skips the menu, and leaves the address alone', async ({ page, browserName }) => {
  await page.goto('/#/explore')
  const skip = page.getByRole('link', { name: 'Ir al contenido' })
  await expect(page.locator('main h1')).toBeVisible()
  await expect(skip).not.toBeInViewport()
  // Safari only stops on links with the keyboard when the person asks for it.
  if (browserName === 'webkit') await skip.focus()
  else await page.keyboard.press('Tab')
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await expect(page).toHaveURL(/#\/explore$/)
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(page.getByRole('link', { name: 'Skip to the content' })).toHaveCount(1)
})

test('Outside review: the drawing of a sheet is told in words, with its size and its pieces', async ({ page }) => {
  await page.goto('/#/last-spot')
  await expect(page.getByRole('img', { name: 'Plano de la placa de 1200 × 800 mm. Piezas Ana 690 × 760 mm, Juan 460 × 456 mm, Lugar libre 460 × 304 mm.' })).toBeVisible()
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(page.getByRole('img', { name: /^Plan of the 1200 × 800 mm unit\. Pieces Anna 690 × 760 mm, John 460 × 456 mm, Open spot 460 × 304 mm\.$/ })).toBeVisible()
  // The small ones are inside a button that says the same, and then they say nothing.
  await page.goto('/#/explore/shops')
  await expect(page.getByTestId('shop').first()).toBeVisible()
  expect(await page.locator('main button .plan:not([aria-hidden=true])').count()).toBe(0)
})

test('Outside review: on a computer the deposit stays in view, and what gets the focus is not behind it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/#/last-spot')
  const deposit = page.getByRole('button', { name: 'Depositar 20,00' })
  await expect(deposit).toBeInViewport({ ratio: 1 })
  await expect(page.getByTestId('term')).toHaveText('En la simulación no hay plazos. En la versión que usa Stellar la oferta queda abierta 29 días. Si el grupo no se completara, al terminar ese plazo cerrarías la compra y recuperarías todo. El comercio tendría hasta 7 días después de esos 29 para avisar que está listo, aunque la compra se cierre antes. Si no avisara podrías recuperar todo.')
  // Down the screen, field by field, nothing that has the focus is covered by the button.
  await unfold(page, 'Espera, distancia y tu viaje')
  const trip = page.getByLabel('Tu viaje ida y vuelta a Taller Norte (opcional, en USDC de prueba)')
  await trip.focus()
  const [field, button] = [(await trip.boundingBox())!, (await deposit.boundingBox())!]
  expect(field.y + field.height <= button.y || field.y >= button.y + button.height).toBe(true)
  await deposit.click()
  await expect(page.getByRole('button', { name: 'Ver mi compra' })).toBeInViewport({ ratio: 1 })
})

test('Outside review: Explore searches first, saving in Cut is not the main step, and the fee of NESTRA says what it is', async ({ page }) => {
  await page.goto('/#/explore')
  // The search comes before anything there is to choose from, and it is in view from the start.
  await expect(page.getByRole('searchbox')).toBeInViewport({ ratio: 1 })
  const [search, kinds, card] = [(await page.getByRole('searchbox').boundingBox())!, (await page.getByRole('group', { name: 'Material', exact: true }).boundingBox())!, (await page.locator('.card').first().boundingBox())!]
  expect(search.y).toBeLessThan(kinds.y)
  expect(kinds.y).toBeLessThan(card.y)
  await page.goto('/#/cut')
  await expect(page.getByRole('button', { name: 'Guardar' })).toHaveClass(/outline/)
  await page.goto('/#/agent')
  await page.getByRole('button', { name: 'Ver el último lugar' }).click()
  await expect(page).toHaveURL(/#\/last-spot$/)
  // Passing a leftover on has a contribution that is all for NESTRA, and selling it has 4 % on each side.
  const [fixed, sale] = [page.getByText('El servicio va entero a NESTRA por conectarlos y organizar la entrega.'), page.getByText('Comisión total de NESTRA · 4 % a cada parte sobre el precio base', { exact: true })]
  await page.goto('/#/post')
  await toPrice(page)
  await page.getByLabel('¿Cómo lo ofrecés?').selectOption('give')
  await expect(fixed).toBeVisible()
  await expect(page.locator('.line').filter({ hasText: 'Servicio de NESTRA' })).toContainText('2,00 USDC')
  await expect(page.getByText('Recibís', { exact: true })).toHaveCount(0)
  await expect(sale).toHaveCount(0)
  await page.getByLabel('¿Cómo lo ofrecés?').selectOption('sell')
  await expect(sale).toBeVisible()
  await expect(fixed).toHaveCount(0)
  await page.goto('/#/offer/eucalyptus')
  await expect(fixed).toBeVisible()
  await expect(page.getByText('Recibe quien lo ofrece', { exact: true })).toHaveCount(0)
  await page.goto('/#/offer/eucalyptus-sale')
  await page.getByText('Ver cómo se reparte el precio').click()
  await expect(sale).toBeVisible()
})

test('Explore: a search says how much it found, in view, and leads to it', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/#/explore')
  const box = page.getByRole('searchbox')
  await box.fill('denim')
  const cards = page.locator('.gallery > *')
  await expect(cards.first()).toContainText('Denim')
  await expect(page.getByRole('status')).toHaveText(`${await cards.count()} resultados · Ejemplos en USDC de prueba`)
  await expect(page.getByRole('status')).toBeInViewport()
  await expect(cards.first()).toBeInViewport()
  // The search key of the phone goes to the first one, also from the top of a page with the sizes unfolded.
  await page.getByRole('button', { name: 'Medidas' }).click()
  await page.evaluate(() => scrollTo(0, 0))
  await box.press('Enter')
  await expect(cards.first()).toBeInViewport({ ratio: 0.9 })
})

test('Explore: what is searched, its order and its place stay when a piece opens and closes, and when coming back', async ({ page }) => {
  await page.goto('/#/explore')
  const cards = page.locator('.gallery > *')
  await page.getByRole('group', { name: 'Material', exact: true }).getByRole('button', { name: 'Maderas', exact: true }).click()
  await only(page, 'Retazos')
  await page.getByLabel('Ordenar').selectOption('price')
  await expect(cards).toHaveCount(2)
  await expect(cards.first()).toContainText('300 × 200 mm')
  const same = async () => {
    await expect(page.getByRole('button', { name: 'Maderas', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'Retazos', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByLabel('Ordenar')).toHaveValue('price')
    await expect(cards).toHaveCount(2)
  }
  const piece = cards.last().getByRole('button').first()
  await piece.scrollIntoViewIfNeeded()
  const place = await page.evaluate(() => scrollY)
  expect(place).toBeGreaterThan(0)
  await piece.click()
  await expect(page).toHaveURL(/#\/offer\/eucalyptus-sale$/)
  await expect(page.getByRole('dialog', { name: 'Eucalipto' })).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Cerrar' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page).toHaveURL(/#\/explore$/)
  await same()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(place)
  // To the ideas for that piece and back with the browser.
  await piece.click()
  await page.getByRole('button', { name: 'Ver ideas para esta pieza' }).click()
  await expect(page).toHaveURL(/#\/inspire\/eucalyptus-sale$/)
  await page.goBack()
  await expect(page.getByRole('dialog', { name: 'Eucalipto' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await same()
})

test('Explore: the smallest size counts a piece on its side only while it may turn', async ({ page }) => {
  await page.goto('/#/explore')
  await only(page, 'Retazos')
  await page.getByRole('button', { name: 'Medidas' }).click()
  await page.getByLabel('Ancho mínimo (mm)').fill('500')
  await page.getByLabel('Alto mínimo (mm)').fill('800')
  const cards = page.locator('.gallery > *')
  await expect(cards.first()).toContainText('800 × 500 mm')
  const turned = await cards.count()
  await page.getByLabel('Permitir giro').uncheck()
  await expect(page.getByText('800 × 500 mm')).toHaveCount(0)
  expect(await cards.count()).toBeLessThan(turned)
})

/** A picture made here, so no file of anybody is in the tests. */
const drawn = async (page: Page, name: string, colour: string) => ({
  name, mimeType: 'image/png',
  buffer: Buffer.from((await page.evaluate((colour) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 1600, height: 1200 })
    const paper = canvas.getContext('2d')!
    paper.fillStyle = colour
    paper.fillRect(0, 0, 1600, 1200)
    return canvas.toDataURL('image/png')
  }, colour)).split(',')[1]!, 'base64'),
})

test('Post: photos are checked, made small and kept only in this browser, and going back keeps what was typed', async ({ page }) => {
  await page.goto('/#/explore')
  const sent: string[] = []
  page.on('request', (request) => { if (request.method() !== 'GET') sent.push(request.url()) })
  await page.getByRole('button', { name: '+ Publicar' }).click()
  const window = page.getByRole('dialog', { name: 'Publicar un retazo' })
  const files = window.getByLabel('Subir fotos')
  await files.setInputFiles([await drawn(page, 'uno.png', '#a00'), { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('no') }, await drawn(page, 'dos.png', '#00a')])
  await expect(window.getByText('nota.txt no es JPG, PNG ni WebP.')).toBeVisible()
  const mains = window.getByRole('button', { name: /^Usar la foto \d como principal$/ })
  await expect(mains).toHaveCount(2)
  // The one chosen as the main one goes first, and it is the one of the preview.
  const second = await mains.nth(1).locator('img').getAttribute('src')
  await mains.nth(1).click()
  await expect(mains.first().locator('img')).toHaveAttribute('src', second!)
  await expect(window.getByRole('complementary', { name: 'Vista previa' }).locator('img')).toHaveAttribute('src', second!)
  // No more than five.
  await files.setInputFiles(await Promise.all(['#111', '#222', '#333', '#444'].map((colour) => drawn(page, `${colour.slice(1)}.png`, colour))))
  await expect(window.getByText('Se guardan hasta 5 fotos.')).toBeVisible()
  await expect(mains).toHaveCount(5)
  await window.getByRole('combobox', { name: /^Material/ }).selectOption('denim')
  await window.getByRole('button', { name: 'Continuar' }).click()
  await window.getByLabel('Terminación').fill('Azul oscuro')
  await window.getByRole('button', { name: 'Continuar' }).click()
  // Without a town it goes nowhere, and says why.
  await window.getByRole('button', { name: 'Publicar en la demo' }).click()
  await expect(window.getByText('Escribí en qué localidad está')).toBeVisible()
  await window.getByLabel('Localidad, sin dirección exacta').fill('Resistencia')
  for (let step = 0; step < 2; step++) await window.getByRole('button', { name: 'Volver' }).click()
  await expect(mains).toHaveCount(5)
  await toPrice(page)
  await expect(window.getByLabel('Terminación')).toHaveValue('Azul oscuro')
  await expect(window.getByLabel('Localidad, sin dirección exacta')).toHaveValue('Resistencia')
  await window.getByRole('button', { name: 'Publicar en la demo' }).click()
  const piece = page.getByRole('dialog', { name: 'Denim' })
  await expect(piece.getByText('Listo. Quedó guardada solo en este navegador para la demo.')).toBeVisible()
  await expect(piece.getByRole('button', { name: 'Foto 5' })).toBeVisible()
  await piece.getByRole('button', { name: 'Cerrar' }).click()
  // It is the first of the list, also after loading the page again, and it was sent nowhere.
  await expect(page.locator('.gallery > *').first()).toContainText('Retazo · Tu publicación')
  await page.reload()
  await expect(page.locator('.gallery > *').first().locator('img').first()).toHaveAttribute('src', second!)
  expect(sent).toEqual([])
})

test('Post: with no room left in the browser it says so and loses nothing', async ({ page }) => {
  await page.goto('/#/post')
  const window = page.getByRole('dialog', { name: 'Publicar un retazo' })
  await window.getByRole('combobox', { name: /^Material/ }).selectOption('denim')
  const photo = await drawn(page, 'uno.png', '#a00')
  // Something else took all of it but a few characters.
  await page.evaluate(() => { for (let size = 4_000_000, n = 0; size > 200; ) try { localStorage.setItem(`full-${n++}`, 'x'.repeat(size)) } catch { size = Math.floor(size / 2) } })
  await window.getByLabel('Subir fotos').setInputFiles(photo)
  await expect(window.getByText('Este navegador no tiene lugar para esas fotos. Quitá alguna y probá otra vez. No se perdió nada.')).toBeVisible()
  await expect(window.getByRole('combobox', { name: /^Material/ })).toHaveValue('denim')
  await window.getByRole('button', { name: 'Continuar' }).click()
  await expect(window.getByLabel('Ancho (mm)')).toHaveValue('400')
})

test('Cut: which pieces are theirs is asked once and every part follows it, with one, two or all of them', async ({ page }) => {
  const [whose, mine, own] = [page.getByTestId('whose'), page.getByTestId('your-part'), page.getByTestId('own')]
  const [a, b, c] = ['A · 690 × 760 mm', 'B · 460 × 456 mm', 'C · 460 × 304 mm']
  const box = (label: string) => page.getByRole('tabpanel').getByLabel(label).filter({ visible: true })
  await page.goto('/#/cut')
  // The example starts with one piece theirs, and it says who takes the others.
  await expect(box(c!)).toBeChecked()
  for (const other of [a!, b!]) await expect(box(other)).not.toBeChecked()
  await part(page, 'Costos')
  await expect(whose).toContainText('Tu pieza es C. En esta simulación, Ana se lleva A y Juan se lleva B.')
  await expect(mine.locator('.big')).toHaveText('14,68 USDC')
  // Two of them, also after another section, a reload and the other language.
  await part(page, 'Piezas')
  await expect(box(c!)).toBeChecked()
  for (const other of [b!, c!]) await box(other).check()
  await part(page, 'Costos')
  await expect(whose).toContainText('Tus piezas son B y C.')
  await expect(whose).toContainText('Ana se lleva A')
  await expect(mine).toContainText('Ahorro estimado para las piezas B y C:')
  const both = (await mine.locator('.big').textContent())!
  await part(page, 'Compartir material')
  await expect(own.getByTestId('two')).toContainText('En esta modalidad compartís con una sola persona. Vos te llevás B y C y la otra persona se lleva A.')
  await page.evaluate(() => { location.hash = '#/explore' })
  await expect(page.locator('main h1')).toHaveText('Explorar')
  await page.evaluate(() => { location.hash = '#/cut' })
  await page.reload()
  await page.getByRole('button', { name: 'View in English' }).click()
  await expect(page.locator('main h1')).toHaveText('Cut plan')
  await page.getByRole('button', { name: 'Ver en español' }).click()
  await part(page, 'Costos')
  await expect(whose).toContainText('Tus piezas son B y C.')
  await expect(mine.locator('.big')).toHaveText(both)
  // All of them leave no room for anybody, and the page says so instead of making up more people.
  await part(page, 'Piezas')
  await box(a!).check()
  await part(page, 'Costos')
  await expect(page.locator('main')).toContainText('Tus piezas ocupan todo el espacio disponible para este pedido.')
  await expect(page.getByRole('button', { name: /^(Ana|Juan)/ })).toHaveCount(0)
})

test('A piece that is given away says the total before anybody takes it, and tiles are counted in boxes', async ({ page }) => {
  await page.goto('/#/offer/eucalyptus')
  await expect(page.getByRole('dialog').getByTestId('gift')).toHaveText(/Material\s*sin costo.*Servicio de NESTRA\s*2,00\sUSDC.*Total a pagar\s*2,00\sUSDC.*Quien publica recibe\s*0,00\sUSDC/i)
  await page.goto('/#/bulk')
  await expect(page.getByRole('tabpanel').getByRole('listitem').filter({ hasText: 'Cerámico' }).first()).toContainText(/\d+ de 10 cajas/)
  await page.goto('/#/explore')
  await page.getByRole('searchbox').fill('cerámico')
  await expect(page.locator('.card').filter({ hasText: 'de 10 cajas' }).first()).toContainText('Precio por caja')
  await expect(page.locator('.cards, main').first()).not.toContainText(/\d+ de 10 unidades/)
})

async function checkSavings(parent: Locator, english: boolean) {
  const cards = parent.locator('.demo-basis')
  await expect(cards).toHaveCount(2)
  await expect(cards.locator('strong')).toHaveText(english ? ['33% less', '66% less'] : ['33 % menos', '66 % menos'])
  await expect(cards.locator('span')).toHaveText(english
    ? ['22.00 USDC', 'You save 7.32 USDC', '43.68 USDC', 'You save 29.00 USDC']
    : ['22,00 USDC', 'Ahorrás 7,32 USDC', '43,68 USDC', 'Ahorrás 29,00 USDC'])
}
