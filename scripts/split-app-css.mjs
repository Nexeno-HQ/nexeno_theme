/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Writes one stylesheet per app from each built css/nexeno-theme*.css, so a page loads only the rules
 * that can apply to it (about a third of the full sheet), not the rules of every other app.
 *
 *   css/nexeno-theme.css      → css/apps/nexeno-theme--<app>.css (one per app), css/apps/nexeno-theme--other.css
 *   css/nexeno-theme-nc35.css → css/apps/nexeno-theme-nc35--<app>.css, …
 *
 * Each sheet is the full sheet minus the rules that can only match on another app's page, in the
 * original order. Rules keep their order, so the cascade, and every computed style, is unchanged.
 * A rule is only left out when every one of its selectors requires another app's page:
 *
 *   [data-nexeno-app=<id>]               set on <html> from the page's app (BeforeTemplateRenderedListener)
 *   #content.app-<id>                    Nextcloud prints the page's app id there (core/templates/layout.user.php)
 *   .app-<id> alone, for the ids in VERIFIED_APP_CLASSES only
 *   .app-settings with a <main> inside it (the settings pages: the settings dialogs of other apps use
 *     the .app-settings class too, but have no <main>)
 *
 * Anything else, such as a :has() or :not() condition, keeps the rule in every sheet.
 * BeforeTemplateRenderedListener::stylesFor() picks the sheet; tests/browser/split.spec.mjs checks on
 * real pages that no rule left out matches anything.
 *
 * Usage: node scripts/split-app-css.mjs   (after the build and scripts/lower-app-has.mjs)
 */
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import postcss from 'postcss'

/**
 * Apps whose "app-<id>" class Nextcloud puts only on #content and #content-vue of their own pages
 * (core/templates/layout.user.php), checked on Nextcloud 35 pages and in every installed app's scripts.
 * The value is the page's app id ("app-talk" is on Talk's #content-vue).
 */
export const VERIFIED_APP_CLASSES = {
	activity: 'activity',
	appstore: 'appstore',
	calendar: 'calendar',
	contacts: 'contacts',
	cospend: 'cospend',
	dashboard: 'dashboard',
	deck: 'deck',
	files: 'files',
	// Mail's #content-vue (NcContent app-name="mail"); checked with Mail 5.13 on Nextcloud 35.
	mail: 'mail',
	office: 'office',
	photos: 'photos',
	profile: 'profile',
	spreed: 'spreed',
	talk: 'spreed',
	tasks: 'tasks',
}

// Only #content: the class on #content-vue (.content) is a name the app chooses ("app-talk" for spreed).
const PAGE_ELEMENT = /#content(?![\w-])/
const APP_CLASS = /\.app-([a-z0-9_]+)(?![\w-])/g
const APP_ATTRIBUTE = /\[data-nexeno-app=["']?([a-z0-9_]+)["']?\]/g
const COMBINATOR = /\s*[\s>+~]\s*/

/**
 * @param {string} selector One complex selector.
 * @return {string} The selector without what is inside brackets of :not(), :has(), :is() and the like.
 */
function topLevel(selector) {
	let depth = 0
	let out = ''
	for (const char of selector) {
		if (char === '(') {
			depth++
		}
		if (depth === 0) {
			out += char
		}
		if (char === ')') {
			depth--
		}
	}
	return out
}

/**
 * @param {string} selector One complex selector.
 * @return {string|null} The app whose pages it can only match on, or null for any page.
 */
export function appOfSelector(selector) {
	const compounds = topLevel(selector).trim().split(COMBINATOR)
	const apps = new Set()
	compounds.forEach((compound, index) => {
		for (const [, id] of compound.matchAll(APP_ATTRIBUTE)) {
			apps.add(id)
		}
		for (const [, id] of compound.matchAll(APP_CLASS)) {
			if (id === 'settings') {
				if (compounds.slice(index + 1).some((later) => /^main(?![\w-])/.test(later))) {
					apps.add('settings')
				}
			} else if (VERIFIED_APP_CLASSES[id]) {
				apps.add(VERIFIED_APP_CLASSES[id])
			} else if (PAGE_ELEMENT.test(compound)) {
				apps.add(id)
			}
		}
	})
	// Two different apps can never both be the page's app: such a selector matches nothing, but it is
	// kept everywhere rather than reasoned about.
	return apps.size === 1 ? [...apps][0] : null
}

/**
 * @param {import('postcss').Rule} rule
 * @return {Set<string>|null} The apps the rule can match on, or null for every page.
 */
function appsOfRule(rule) {
	const apps = new Set()
	for (const selector of rule.selectors) {
		const app = appOfSelector(selector)
		if (app === null) {
			return null
		}
		apps.add(app)
	}
	return apps
}

/**
 * Removes at-rules (media, supports, layer blocks) left without content.
 *
 * @param {import('postcss').Container} container The stylesheet or an at-rule in it.
 */
function pruneEmpty(container) {
	container.each((node) => {
		if (node.type === 'atrule' && node.nodes) {
			pruneEmpty(node)
			if (node.nodes.length === 0) {
				node.remove()
			}
		}
	})
}

/**
 * @param {string} css A built stylesheet.
 * @return {{ apps: string[], sheetFor: (app: string|null) => string }} The apps that have rules of their
 *     own, and the sheet for a page of one of them (null: any other page).
 */
export function splitByApp(css) {
	const root = postcss.parse(css)
	const appSets = new Map()
	const apps = new Set()
	root.walkRules((rule) => {
		if (rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) {
			return
		}
		const ruleApps = appsOfRule(rule)
		if (ruleApps !== null) {
			appSets.set(rule, ruleApps)
			ruleApps.forEach((app) => apps.add(app))
		}
	})

	function sheetFor(app) {
		const copy = root.clone()
		const originals = []
		root.walkRules((rule) => originals.push(rule))
		const copies = []
		copy.walkRules((rule) => copies.push(rule))
		copies.forEach((rule, i) => {
			const ruleApps = appSets.get(originals[i])
			if (ruleApps && !ruleApps.has(app)) {
				rule.remove()
			}
		})
		pruneEmpty(copy)
		return copy.toString()
	}

	/**
	 * @param {string|null} app The page's app (null: any other page).
	 * @return {string[]} Selectors of the rules left out of its sheet, for checks on real pages.
	 */
	function removedFor(app) {
		const selectors = []
		appSets.forEach((ruleApps, rule) => {
			if (!ruleApps.has(app)) {
				selectors.push(...rule.selectors)
			}
		})
		return selectors
	}

	return { apps: [...apps].sort(), sheetFor, removedFor }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const cssDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'css')
	const outDir = path.join(cssDir, 'apps')
	fs.rmSync(outDir, { recursive: true, force: true })
	fs.mkdirSync(outDir)
	for (const file of fs.readdirSync(cssDir).filter((f) => /^nexeno-theme.*\.css$/.test(f))) {
		const name = path.basename(file, '.css')
		const full = fs.readFileSync(path.join(cssDir, file), 'utf8')
		const { apps, sheetFor } = splitByApp(full)
		const other = sheetFor(null)
		fs.writeFileSync(path.join(outDir, `${name}--other.css`), other)
		for (const app of apps) {
			fs.writeFileSync(path.join(outDir, `${name}--${app}.css`), sheetFor(app))
		}
		// eslint-disable-next-line no-console
		console.log(`${file}: ${Math.round(full.length / 1024)} KB → ${Math.round(other.length / 1024)} KB for most pages, own sheets for ${apps.join(', ')}`)
	}
}
