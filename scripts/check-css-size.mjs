/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Size limits for the built stylesheets, the last step of `npm run build`: a sheet larger than its limit
 * in scripts/css-size-budgets.json fails the build, so the CSS cannot quietly grow back.
 *
 *   node scripts/check-css-size.mjs            check
 *   node scripts/check-css-size.mjs --update   set every limit to today's size + HEADROOM (after a reviewed change)
 */
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const appDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const CSS_DIR = path.join(appDir, 'css')
const BUDGET_FILE = path.join(appDir, 'scripts', 'css-size-budgets.json')
// Room for ordinary feature work before a limit is hit.
const HEADROOM = 1.02

/**
 * @param {string} cssDir The built css/ folder.
 * @return {Object<string, number>} Size in bytes of each built theme stylesheet, by path in css/.
 */
export function sheetSizes(cssDir = CSS_DIR) {
	const sizes = {}
	for (const dir of ['', 'apps']) {
		if (!fs.existsSync(path.join(cssDir, dir))) {
			continue
		}
		for (const file of fs.readdirSync(path.join(cssDir, dir)).filter((f) => /^nexeno-.*\.css$/.test(f))) {
			const name = dir ? `${dir}/${file}` : file
			sizes[name] = fs.statSync(path.join(cssDir, name)).size
		}
	}
	return sizes
}

/**
 * @param {Object<string, number>} sizes
 * @param {Object<string, number>} budgets
 * @return {string[]} One line per sheet over its limit or without one.
 */
export function overBudget(sizes, budgets) {
	return Object.entries(sizes).flatMap(([name, size]) => {
		if (budgets[name] === undefined) {
			return [`${name}: no limit set (run with --update once it is reviewed)`]
		}
		return size > budgets[name] ? [`${name}: ${size} bytes, limit ${budgets[name]}`] : []
	})
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const sizes = sheetSizes()
	if (process.argv.includes('--update')) {
		const budgets = Object.fromEntries(Object.entries(sizes).sort().map(([name, size]) => [name, Math.ceil(size * HEADROOM)]))
		fs.writeFileSync(BUDGET_FILE, JSON.stringify(budgets, null, '\t') + '\n')
		// eslint-disable-next-line no-console
		console.log(`Set ${Object.keys(budgets).length} limits in ${path.relative(appDir, BUDGET_FILE)}`)
	} else {
		const problems = overBudget(sizes, JSON.parse(fs.readFileSync(BUDGET_FILE, 'utf8')))
		if (problems.length > 0) {
			// eslint-disable-next-line no-console
			console.error('CSS size limits exceeded:\n  ' + problems.join('\n  '))
			process.exit(1)
		}
	}
}
