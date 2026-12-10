/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * A new build must style every element exactly as the saved reference build does (zero UI change).
 * On each page and opened menu or dialog, the computed style of every element (and of its ::before and
 * ::after) is read with the reference stylesheets, then with the new ones, on the same page without
 * reloading. The reference is served from tests/browser/.reference-css/ (scripts/save-css-reference.mjs).
 *
 * This compares the full sheets. split-styles.spec.mjs proves each page's cut equals the full sheets, so
 * the two together prove the sheets a page really loads are unchanged.
 */
import { test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { REFERENCE_DIR } from '../../scripts/save-css-reference.mjs'
import { STATE_FILE } from './global-setup.mjs'
import { compareSheets, openTarget, setVariant } from './helpers.mjs'
import { INTERACTIONS, PAGES } from './targets.mjs'

test.use({ storageState: STATE_FILE, viewport: { width: 1440, height: 900 } })
test.setTimeout(240_000)

test.beforeAll(() => {
	if (!fs.existsSync(REFERENCE_DIR)) {
		throw new Error('No reference: run "npm run test:save-reference" on the build known to be right.')
	}
})

test.beforeEach(async ({ page }) => {
	await page.route(/\/nexeno_theme\/css\/nexeno-[^/?]*\.css\?nexeno-reference/, async (route) => {
		const name = new URL(route.request().url()).pathname.split('/').pop()
		const file = path.join(REFERENCE_DIR, name)
		if (!fs.existsSync(file)) {
			// A sheet the reference build did not have: the comparison cannot hold.
			await route.fulfill({ status: 404, body: `${name} is not in the reference` })
			return
		}
		await route.fulfill({ status: 200, contentType: 'text/css', body: fs.readFileSync(file) })
	})
})

const MESSAGE = 'elements styled differently by the new build than by the reference'

for (const variant of ['light', 'dark']) {
	test.describe(`${variant} build`, () => {
		test.beforeAll(async ({ browser }) => {
			const context = await browser.newContext({ storageState: STATE_FILE })
			await setVariant(await context.newPage(), variant)
			await context.close()
		})

		for (const [name, path] of PAGES) {
			test(`page ${name}`, async ({ page }) => {
				await openTarget(test, page, path)
				await compareSheets(page, 'reference', 'full', MESSAGE)
			})
		}

		for (const [name, path, steps] of INTERACTIONS) {
			test(`open ${name}`, async ({ page }) => {
				await openTarget(test, page, path, steps, name)
				await compareSheets(page, 'reference', 'full', MESSAGE)
			})
		}
	})
}
