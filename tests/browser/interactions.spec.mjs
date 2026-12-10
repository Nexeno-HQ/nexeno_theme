/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Screenshots of menus, dialogs and side panels, which the page screenshots (pages.spec.mjs) never open:
 * most of the theme's scripted marks and :has() rules are for them. Desktop only, Nexeno Light and Dark.
 * See playwright.config.mjs for how to run it. A step whose button is missing on the instance is skipped.
 */
import { expect, test } from '@playwright/test'
import { STATE_FILE } from './global-setup.mjs'
import { INTERACTIONS } from './targets.mjs'

test.use({ storageState: STATE_FILE, viewport: { width: 1440, height: 900 } })

async function setVariant(page, variant) {
	await page.goto('/settings/user/theming')
	const status = await page.evaluate(async (v) => {
		const response = await fetch(window.OC.generateUrl('/apps/nexeno_theme/variant'), {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json', requesttoken: window.OC.requestToken },
			body: JSON.stringify({ variant: v }),
		})
		return response.status
	}, variant)
	expect(status).toBe(200)
}

async function settle(page) {
	await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {})
	await page.evaluate(() => document.fonts.ready)
	await page.waitForTimeout(1200)
}

for (const variant of ['light', 'dark']) {
	test.describe(`${variant} interactions`, () => {
		test.beforeAll(async ({ browser }) => {
			const context = await browser.newContext({ storageState: STATE_FILE })
			await setVariant(await context.newPage(), variant)
			await context.close()
		})

		for (const [name, path, steps] of INTERACTIONS) {
			test(name, async ({ page }) => {
				const response = await page.goto(path)
				test.skip(response === null || response.status() === 404, `${path} is not available`)
				await settle(page)
				for (const step of steps) {
					const target = step(page)
					const found = await target.waitFor({ state: 'visible', timeout: 5000 }).then(() => true, () => false)
					test.skip(!found, `${name}: a button is missing on this instance`)
					await target.click()
					await page.waitForTimeout(600)
				}
				await settle(page)
				await expect(page).toHaveScreenshot(`${variant}/interactions/${name}.png`, {
					mask: [page.locator('time, .live-relative-timestamp, .dashboard__greeting, .nc-datetime')],
				})
			})
		}
	})
}
