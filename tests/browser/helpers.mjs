/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Steps shared by the style comparisons (split-styles.spec.mjs, build-styles.spec.mjs).
 */
import { expect } from '@playwright/test'

export async function setVariant(page, variant) {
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

export async function settle(page) {
	await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {})
	await page.evaluate(() => document.fonts.ready)
	await page.waitForTimeout(1200)
}

/** Stops transitions and animations, so two reads of the same page never catch one halfway. */
export async function freeze(page) {
	await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}' })
}

/**
 * Points every theme stylesheet <link> at another file and waits until they are applied.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} mode "full" (css/<name>.css), "cut" (the page's sheet in css/apps/) or "reference"
 *     (css/<name>.css?nexeno-reference, which build-styles.spec.mjs answers from the saved reference).
 *     "cut" changes only the nexeno-theme sheets, the other modes every sheet of the theme.
 */
export async function useSheets(page, mode) {
	await page.evaluate(async (wanted) => {
		const app = document.documentElement.dataset.nexenoApp || ''
		const links = [...document.querySelectorAll('link[rel=stylesheet]')]
			.filter((link) => /\/nexeno_theme\/css\/(apps\/)?nexeno-[^/]*\.css/.test(link.href))
		await Promise.all(links.map(async (link) => {
			const url = new URL(link.href)
			const file = url.pathname.split('/').pop().replace(/\.css$/, '')
			const name = file.split('--')[0]
			// Only the nexeno-theme sheets have a cut version.
			if (wanted === 'cut' && !name.startsWith('nexeno-theme')) {
				return
			}
			const dir = url.pathname.replace(/\/css\/.*$/, '/css/')
			let target = dir + name + '.css'
			if (wanted === 'cut') {
				const own = dir + 'apps/' + name + '--' + app + '.css'
				const ok = app && (await fetch(own, { method: 'HEAD' })).ok
				target = ok ? own : dir + 'apps/' + name + '--other.css'
			} else if (wanted === 'reference') {
				target += '?nexeno-reference'
			}
			if (url.pathname + url.search === target) {
				return
			}
			await new Promise((resolve, reject) => {
				link.onload = resolve
				link.onerror = reject
				link.href = target
			})
		}))
	}, mode)
	await page.waitForTimeout(300)
	// While a sheet reloads, a scrolled area can shrink and lose its scroll position: that scroll event makes the
	// theme show the area's scroll bar for a moment (data-nexeno-scrolling, js/nexeno-state.js). Read after it.
	await page.waitForFunction(() => !document.querySelector('[data-nexeno-scrolling]'), null, { timeout: 10_000 }).catch(() => {})
}

/** One hash per element (document order) of its full computed style, ::before and ::after included. */
export async function styleHashes(page) {
	return page.evaluate(() => {
		const hash = (text) => {
			let h = 2166136261
			for (let i = 0; i < text.length; i++) {
				h = Math.imul(h ^ text.charCodeAt(i), 16777619)
			}
			return h >>> 0
		}
		const serialise = (style) => {
			let out = ''
			for (let i = 0; i < style.length; i++) {
				out += style[i] + ':' + style.getPropertyValue(style[i]) + ';'
			}
			return out
		}
		return [...document.querySelectorAll('*')].map((element) => {
			const path = element.tagName.toLowerCase() + (element.id ? '#' + element.id : '')
				+ (typeof element.className === 'string' && element.className ? '.' + element.className.trim().split(/\s+/).slice(0, 3).join('.') : '')
			return [path, hash(serialise(getComputedStyle(element)) + serialise(getComputedStyle(element, '::before')) + serialise(getComputedStyle(element, '::after')))]
		})
	})
}

/**
 * Reads every element's style with sheets "before", then "after", on the same page without reloading,
 * and fails on any element styled differently.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} before A useSheets() mode.
 * @param {string} after A useSheets() mode.
 * @param {string} message What a difference means.
 */
export async function compareSheets(page, before, after, message) {
	await freeze(page)
	let first = []
	let second = []
	// A panel still loading adds or removes elements between the two reads: read again until it holds still.
	for (let attempt = 0; attempt < 5; attempt++) {
		await useSheets(page, before)
		first = await styleHashes(page)
		await useSheets(page, after)
		second = await styleHashes(page)
		if (second.length === first.length) {
			break
		}
		await page.waitForTimeout(2000)
	}
	expect(second.length, 'the page changed while it was compared').toBe(first.length)
	const different = first.filter(([, h], i) => second[i][1] !== h).map(([path]) => path)
	expect(different, message).toEqual([])
}

/** Opens the page, and the menu or dialog when steps are given; skips what this instance lacks. */
export async function openTarget(test, page, path, steps = [], name = path) {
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
	if (steps.length > 0) {
		await settle(page)
	}
}
