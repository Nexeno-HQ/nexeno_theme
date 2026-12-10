/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Saves the built full stylesheets (css/nexeno-*.css) as the reference that tests/browser/build-styles.spec.mjs
 * compares the next build with. Run it on the build that is known to be right, before changing the SCSS:
 *
 *   npm run build && npm run test:save-reference
 *   ... change the SCSS, npm run build ...
 *   npx playwright test build-styles      # any element styled differently fails
 */
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const appDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
export const CSS_DIR = path.join(appDir, 'css')
export const REFERENCE_DIR = path.join(appDir, 'tests', 'browser', '.reference-css')

/**
 * @param {string} cssDir The built css/ folder.
 * @return {string[]} The theme's full stylesheets in it.
 */
export function sheetNames(cssDir = CSS_DIR) {
	return fs.readdirSync(cssDir).filter((file) => /^nexeno-.*\.css$/.test(file))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const names = sheetNames()
	if (names.length === 0) {
		throw new Error('No css/nexeno-*.css: run "npm run build" first.')
	}
	fs.rmSync(REFERENCE_DIR, { recursive: true, force: true })
	fs.mkdirSync(REFERENCE_DIR, { recursive: true })
	names.forEach((name) => fs.copyFileSync(path.join(CSS_DIR, name), path.join(REFERENCE_DIR, name)))
	// eslint-disable-next-line no-console
	console.log(`Saved ${names.length} stylesheets as the reference in ${path.relative(appDir, REFERENCE_DIR)}/`)
}
