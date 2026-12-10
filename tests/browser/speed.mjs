/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Speed baseline: loads each page of targets.mjs with the theme on, with an empty cache, and opens each
 * menu or dialog, several times, and keeps the median of what Chrome reports: time spent recalculating
 * styles, in layout and in scripts, page load times and the theme CSS downloaded. Not a test: it measures,
 * so builds can be compared. Run against a TEST instance only, like the other browser tests:
 *
 *   NEXENO_USER=<test admin> NEXENO_PASSWORD=<password> node tests/browser/speed.mjs <label> [--runs 5] [--compare <label>]
 *
 * Results go to tests/browser/.speed/<label>.json.
 */
import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { INTERACTIONS, PAGES } from './targets.mjs'

const OUT_DIR = 'tests/browser/.speed'
const baseURL = process.env.NEXENO_URL || 'http://localhost:8080'
const args = process.argv.slice(2)
const option = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback)
const label = args[0] && !args[0].startsWith('--') ? args[0] : null
const runs = Number(option('--runs', 3))
const compareWith = option('--compare', null)
const METRICS = ['RecalcStyleDuration', 'LayoutDuration', 'ScriptDuration', 'TaskDuration']

if (!label) {
	throw new Error('Give a label for this measurement, e.g. "node tests/browser/speed.mjs before".')
}
if (!process.env.NEXENO_USER || !process.env.NEXENO_PASSWORD) {
	throw new Error('Set NEXENO_USER and NEXENO_PASSWORD to a test admin account (never a real one).')
}

function median(values) {
	const sorted = [...values].sort((a, b) => a - b)
	return sorted[Math.floor(sorted.length / 2)]
}

async function metrics(cdp) {
	const { metrics: list } = await cdp.send('Performance.getMetrics')
	return Object.fromEntries(list.filter((m) => METRICS.includes(m.name)).map((m) => [m.name, m.value * 1000]))
}

async function settle(page) {
	await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {})
	await page.waitForTimeout(1000)
}

async function login(browser) {
	const context = await browser.newContext({ baseURL })
	const page = await context.newPage()
	await page.goto('/login')
	await page.fill('#user', process.env.NEXENO_USER)
	await page.fill('#password', process.env.NEXENO_PASSWORD)
	await Promise.all([page.waitForURL((url) => !url.pathname.includes('/login')), page.press('#password', 'Enter')])
	const status = await page.evaluate(async () => {
		const response = await fetch(window.OC.generateUrl('/apps/nexeno_theme/variant'), {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json', requesttoken: window.OC.requestToken },
			body: JSON.stringify({ variant: 'light' }),
		})
		return response.status
	})
	if (status !== 200) {
		throw new Error(`Could not turn the theme on (HTTP ${status}).`)
	}
	const state = await context.storageState()
	await context.close()
	return state
}

/** One measurement of a page load (steps empty) or of opening a menu or dialog on it. */
async function measure(browser, state, path, steps) {
	// A new context each time: an empty cache, as on a first visit.
	const context = await browser.newContext({ baseURL, storageState: state, viewport: { width: 1440, height: 900 } })
	const page = await context.newPage()
	const cdp = await context.newCDPSession(page)
	await cdp.send('Performance.enable')
	const response = await page.goto(path)
	if (response === null || response.status() === 404) {
		await context.close()
		return null
	}
	await settle(page)
	const loaded = await metrics(cdp)
	const result = { ...loaded }
	const timing = await page.evaluate(() => {
		const nav = performance.getEntriesByType('navigation')[0]
		const css = performance.getEntriesByType('resource').filter((r) => /\/nexeno_theme\/css\//.test(r.name))
		return {
			domContentLoaded: nav.domContentLoadedEventEnd,
			load: nav.loadEventEnd,
			themeCssBytes: css.reduce((sum, r) => sum + r.decodedBodySize, 0),
		}
	})
	Object.assign(result, timing)
	if (steps.length > 0) {
		for (const step of steps) {
			const target = step(page)
			if (!await target.waitFor({ state: 'visible', timeout: 5000 }).then(() => true, () => false)) {
				await context.close()
				return null
			}
			await target.click()
		}
		await settle(page)
		// Only what opening it cost.
		const after = await metrics(cdp)
		METRICS.forEach((name) => {
			result[name] = after[name] - loaded[name]
		})
		delete result.domContentLoaded
		delete result.load
		delete result.themeCssBytes
	}
	await context.close()
	return result
}

const browser = await chromium.launch({ channel: 'chrome' })
const state = await login(browser)
const targets = [
	...PAGES.map(([name, path]) => [`page ${name}`, path, []]),
	...INTERACTIONS.map(([name, path, steps]) => [`open ${name}`, path, steps]),
]
const results = {}
for (const [name, path, steps] of targets) {
	const samples = []
	for (let run = 0; run < runs; run++) {
		const sample = await measure(browser, state, path, steps)
		if (sample === null) {
			break
		}
		samples.push(sample)
	}
	if (samples.length === 0) {
		console.log(`skipped  ${name} (not on this instance)`)
		continue
	}
	results[name] = Object.fromEntries(Object.keys(samples[0]).map((key) => [key, Math.round(median(samples.map((s) => s[key])))]))
	console.log(`measured ${name}`, results[name])
}
await browser.close()

fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(path.join(OUT_DIR, `${label}.json`), JSON.stringify({ date: new Date().toISOString(), runs, results }, null, '\t') + '\n')

const sum = (data, key) => Object.values(data).reduce((total, row) => total + (row[key] || 0), 0)
const totals = (data) => Object.fromEntries([...METRICS, 'themeCssBytes'].map((key) => [key, sum(data, key)]))
console.log(`\nTotals for "${label}" (ms, bytes):`, totals(results))
if (compareWith) {
	const before = JSON.parse(fs.readFileSync(path.join(OUT_DIR, `${compareWith}.json`), 'utf8')).results
	const common = Object.fromEntries(Object.keys(results).filter((name) => before[name]).map((name) => [name, results[name]]))
	const commonBefore = Object.fromEntries(Object.keys(common).map((name) => [name, before[name]]))
	const now = totals(common)
	const then = totals(commonBefore)
	console.log(`Compared with "${compareWith}" on the ${Object.keys(common).length} targets both have:`)
	Object.keys(now).forEach((key) => {
		const change = then[key] ? (100 * (now[key] - then[key]) / then[key]).toFixed(1) : 'n/a'
		console.log(`  ${key.padEnd(20)} ${String(then[key]).padStart(10)} → ${String(now[key]).padStart(10)}  (${change}%)`)
	})
}
