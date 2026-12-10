/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * The page's own cut of the stylesheets (scripts/split-app-css.mjs) must style every element exactly as
 * the full stylesheets do. On each page and opened menu or dialog, the computed style of every element
 * (and of its ::before and ::after) is read with the full sheets, then with the cut, on the same page
 * without reloading: the data on the page cannot change between the two, unlike between two screenshots.
 * Also runs scripts/split-app-css.mjs's check that no rule left out matches anything (split-audit.mjs).
 */
import { test } from '@playwright/test'
import { STATE_FILE } from './global-setup.mjs'
import { compareSheets, openTarget, setVariant } from './helpers.mjs'
import { auditSplit } from './split-audit.mjs'
import { INTERACTIONS, PAGES } from './targets.mjs'

test.use({ storageState: STATE_FILE, viewport: { width: 1440, height: 900 } })
// Reading every element's full style twice, sometimes again, takes longer than a screenshot.
test.setTimeout(240_000)

async function compare(page) {
	// SPLIT_CONTROL=1 reads the full sheets twice: what differs then is the page itself, not the cut.
	await compareSheets(page, 'full', process.env.SPLIT_CONTROL ? 'full' : 'cut', 'elements styled differently by the cut sheets')
	await auditSplit(page)
}

for (const variant of ['light', 'dark']) {
	test.describe(`${variant} split`, () => {
		test.beforeAll(async ({ browser }) => {
			const context = await browser.newContext({ storageState: STATE_FILE })
			await setVariant(await context.newPage(), variant)
			await context.close()
		})

		for (const [name, path] of PAGES) {
			test(`page ${name}`, async ({ page }) => {
				await openTarget(test, page, path)
				await compare(page)
			})
		}

		for (const [name, path, steps] of INTERACTIONS) {
			test(`open ${name}`, async ({ page }) => {
				await openTarget(test, page, path, steps, name)
				await compare(page)
			})
		}
	})
}
