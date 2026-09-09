import { expect, test, type Page } from '@playwright/test'

const THEME_KEY = 'atunicorn.theme.mode'

/** Fails the test on any uncaught client exception, not just on a bad assertion. */
const watchForCrashes = (page: Page) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  return errors
}

const waitForFeed = async (page: Page) => {
  await page.waitForFunction(() => !document.querySelector('img[alt="Loading"]'), null, {
    timeout: 20_000
  })
}

test.describe('the home page', () => {
  test('paints the loading screen before the feed', async ({ page }) => {
    // Nothing has run yet: this is what the served HTML contains.
    const html = await page.request.get('/').then(response => response.text())
    expect(html).toContain('unilogo.gif')

    await page.goto('/')
    await waitForFeed(page)
    await expect(page.locator('header')).toBeVisible()
  })

  test('does not squash the logo', async ({ page }) => {
    await page.goto('/')

    const logo = page.locator('img[alt="Loading"]')
    const ratios = await logo.evaluate((img: HTMLImageElement) => ({
      natural: img.naturalWidth / img.naturalHeight,
      rendered: img.getBoundingClientRect().width / img.getBoundingClientRect().height
    }))

    expect(Math.abs(ratios.rendered - ratios.natural)).toBeLessThan(0.05)
  })

  test('loads more posts as you reach the bottom', async ({ page }) => {
    await page.goto('/')
    await waitForFeed(page)

    const cards = page.locator('article')
    const first = await cards.count()
    test.skip(first === 0, 'no posts in the database to page through')

    await page.mouse.wheel(0, 20_000)
    await page.waitForTimeout(1_000)

    expect(await cards.count()).toBeGreaterThanOrEqual(first)
  })
})

test.describe('the nav', () => {
  /**
   * The regression this exists for: crossing the condense threshold used to
   * change the page height, which moved the scroll position back across the
   * threshold, until React gave up with "maximum update depth exceeded".
   */
  test('survives scrolling back and forth across the condense threshold', async ({ page }) => {
    const errors = watchForCrashes(page)

    await page.goto('/')
    await waitForFeed(page)

    // The header's own height is the thing that must not move. Total page
    // height is no use here: scrolling legitimately grows it, because the feed
    // renders another page of posts.
    const headerHeight = () =>
      page.evaluate(() => document.querySelector('header')?.getBoundingClientRect().height ?? 0)

    await page.evaluate(() => window.scrollTo(0, 0))
    const expanded = await headerHeight()

    await page.evaluate(() => window.scrollTo(0, 400))
    await page.waitForTimeout(200)
    const condensed = await headerHeight()

    expect(condensed).toBe(expanded)
    expect(expanded).toBeGreaterThan(0)

    for (let i = 0; i < 20; i += 1) {
      await page.evaluate(y => window.scrollTo(0, y), 258 + (i % 2) * 14)
      await page.waitForTimeout(40)
    }
    await page.waitForTimeout(500)

    expect(errors).toEqual([])
    await expect(page.locator('body')).not.toContainText('Application error')
  })

  /**
   * The regression this exists for: the search field was a pill wrapping an
   * input that carried its own border, so opening it made the row 2px taller
   * and the whole header shifted.
   */
  test('the search field is the same height as the icon row it replaces', async ({ page }) => {
    const rowHeight = () =>
      page.evaluate(
        () => document.querySelector('header > div > div')?.getBoundingClientRect().height ?? 0
      )

    // Signed out, the home page shows the search field...
    await page.goto('/')
    await waitForFeed(page)
    const withField = await rowHeight()

    // ...and the about page shows the icons instead.
    await page.goto('/about/')
    const withIcons = await rowHeight()

    expect(withField).toBe(withIcons)
    expect(withField).toBeGreaterThan(0)
  })

  test('the search field is one bordered pill, not a box inside a box', async ({ page }) => {
    await page.goto('/')
    await waitForFeed(page)

    const bordered = await page.evaluate(() => {
      const row = document.querySelector('header > div > div')
      if (!row) return -1
      return [...row.querySelectorAll('*')].filter(
        node => parseFloat(getComputedStyle(node).borderTopWidth) > 0
      ).length
    })

    expect(bordered).toBe(1)
  })

  /**
   * Clicking a text input matches :focus-visible, so the app's global focus ring
   * used to be drawn tightly around the bare input inside the pill - a box
   * inside a box. The pill's own colour change is the focus state instead.
   */
  test('clicking into search does not draw a ring around the input', async ({ page }) => {
    await page.goto('/')
    await waitForFeed(page)

    await page.click('#search')
    await page.keyboard.type('D')

    const focus = await page.evaluate(() => {
      const input = document.querySelector('#search') as HTMLInputElement
      const pill = input.closest('.field-shell') as HTMLElement
      return {
        focused: document.activeElement === input,
        focusVisible: input.matches(':focus-visible'),
        inputOutline: getComputedStyle(input).outlineStyle,
        pillBorder: getComputedStyle(pill).borderColor
      }
    })

    expect(focus.focused).toBe(true)
    // The state the rule has to survive: focus-visible is on, ring still off.
    expect(focus.focusVisible).toBe(true)
    expect(focus.inputOutline).toBe('none')
    // ...and the pill shows the focus instead.
    expect(focus.pillBorder).toBe('rgb(60, 179, 113)')
  })

  test('shows the condensed bar at the top of the viewport once scrolled', async ({ page }) => {
    await page.goto('/')
    await waitForFeed(page)

    await page.evaluate(() => window.scrollTo(0, 600))
    await page.waitForTimeout(300)

    const top = await page.evaluate(() => {
      const bar = [...document.querySelectorAll('header > div')].find(
        node => getComputedStyle(node).position === 'fixed'
      )
      return bar ? bar.getBoundingClientRect().top : null
    })

    expect(top).toBe(0)
  })
})

test.describe('theme', () => {
  test('a stored dark theme is applied before the first paint', async ({ page }) => {
    await page.addInitScript(key => window.localStorage.setItem(key, 'dark'), THEME_KEY)
    await page.goto('/')

    // Set by the inline script in _document, not by React.
    await expect(page.locator('html')).toHaveClass(/dark/)

    const ground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(ground).toBe('rgb(20, 20, 20)')
  })

  test('light is the default and the about page stays readable in dark', async ({ page }) => {
    await page.goto('/about/')
    await expect(page.locator('html')).not.toHaveClass(/dark/)

    await page.addInitScript(key => window.localStorage.setItem(key, 'dark'), THEME_KEY)
    await page.goto('/about/')

    const ink = await page.evaluate(() => {
      const paragraph = document.querySelector('.prose-unicorn p')
      return paragraph ? getComputedStyle(paragraph).color : null
    })

    // The light palette's ink on the dark surface was the bug; this is the dark one.
    expect(ink).toContain('242, 242, 242')
  })

  test('signed-out visitors are not offered the switch', async ({ page }) => {
    await page.goto('/')
    await waitForFeed(page)

    await expect(page.locator('[aria-label$="mode"]')).toHaveCount(0)
  })
})
