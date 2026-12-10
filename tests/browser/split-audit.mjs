/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Checks on a real page that none of the rules scripts/split-app-css.mjs left out of the page's
 * stylesheet matches anything: left-out rules must only be for other apps' pages.
 */
import { expect } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { splitByApp } from '../../scripts/split-app-css.mjs'

const CSS_DIR = 'css'

// States a screenshot cannot hold (hover, focus) and pseudo-elements are dropped: what is left matches
// at least every element the full selector could match.
const PSEUDO_ELEMENT = /::?(?:before|after|placeholder|marker|selection|backdrop|first-line|first-letter|file-selector-button|-webkit-[a-z-]+|-moz-[a-z-]+)(?:\([^()]*\))?/g
const USER_STATE = /:(?:hover|focus-visible|focus-within|focus|active|visited|target)(?![\w-])/g

const splits = fs.readdirSync(CSS_DIR)
	.filter((file) => /^nexeno-theme.*\.css$/.test(file))
	.map((file) => splitByApp(fs.readFileSync(path.join(CSS_DIR, file), 'utf8')))
const removedByApp = new Map()

function removedSelectors(app) {
	if (!removedByApp.has(app)) {
		const own = splits.some((split) => split.apps.includes(app)) ? app : null
		const selectors = new Map()
		splits.forEach((split) => split.removedFor(own).forEach((selector) => {
			selectors.set(selector, selector.replace(PSEUDO_ELEMENT, '').replace(USER_STATE, '').trim() || selector)
		}))
		// [broad, original]: the original is tried when the broad form is not a valid selector (":not(:hover)").
		removedByApp.set(app, [...selectors].map(([original, broad]) => [broad, original]))
	}
	return removedByApp.get(app)
}

/** @param {import('@playwright/test').Page} page A page with the theme on. */
export async function auditSplit(page) {
	const app = await page.evaluate(() => document.documentElement.dataset.nexenoApp || '')
	const selectors = removedSelectors(app || null)
	const matched = await page.evaluate((list) => list.filter(([broad, original]) => {
		for (const selector of [broad, original]) {
			try {
				return document.querySelector(selector) !== null
			} catch {
				// Not valid in this form: try the next.
			}
		}
		return false
	}).map(([, original]) => original), selectors)
	expect(matched, `rules left out of the "${app || 'other'}" sheet match on this page`).toEqual([])
}
