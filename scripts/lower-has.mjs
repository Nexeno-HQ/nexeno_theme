/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Replaces the :has() conditions in the per-app stylesheets (css/apps, scripts/split-app-css.mjs) with
 * attributes that js/nexeno-has.js keeps up to date, and writes that script's table.
 *
 * Chromium pays for every :has() rule on each change to the page: with about 5,000 of them, opening a
 * menu cost 4 to 5 times more style work than in Nextcloud without the theme. An attribute costs nothing.
 *
 *   .modal-container:has(.edit-calendar-modal) .x
 *     → .modal-container:where([data-nexeno-has-k3x9q1]):not(.nexeno-has-x) .x
 *
 * Same elements, same specificity:
 *   - js/nexeno-has.js puts the attribute on every element that matches .modal-container:has(.edit-calendar-modal)
 *     (the browser's own :has(), run by the script), before the page is painted;
 *   - :where() adds no specificity, and the filler (:not(#nexeno-has-x), :not(.nexeno-has-x), :not(nexeno-has-x),
 *     which every element matches) adds exactly what the :has() added: the specificity of its most specific argument.
 *
 * Left as they are: a :has() inside another selector (:not(), :is()…), and one whose condition depends on
 * the user's state (hover, focus, checked…), which a page watcher cannot see.
 *
 * The full sheets (css/nexeno-theme*.css) keep their :has(): they are what pages load when a cut is out of
 * date (npm run watch), and what tests/browser/split-styles.spec.mjs compares the cuts with.
 *
 * Usage: node scripts/lower-has.mjs   (after scripts/split-app-css.mjs)
 */
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import postcss from 'postcss'
import parser from 'postcss-selector-parser'

const ATTRIBUTE_PREFIX = 'data-nexeno-has-'
const FILLER = { a: ':not(#nexeno-has-x)', b: ':not(.nexeno-has-x)', c: ':not(nexeno-has-x)' }

/** Pseudo-classes whose result changes without a change to the page's elements. */
const USER_STATE = /:(?:hover|focus|focus-visible|focus-within|active|checked|indeterminate|disabled|enabled|placeholder-shown|valid|invalid|user-valid|user-invalid|required|optional|read-only|read-write|target|target-within|visited|link|any-link|local-link|open|closed|popover-open|modal|fullscreen|default|in-range|out-of-range|autofill|playing|paused|current|past|future)(?![\w-])/

/**
 * @param {number[]} x A specificity.
 * @param {number[]} y Another one.
 * @return {number[]} Their sum.
 */
function add(x, y) {
	return [x[0] + y[0], x[1] + y[1], x[2] + y[2]]
}

/**
 * @param {number[]} x A specificity.
 * @param {number[]} y Another one.
 * @return {boolean} Whether x outweighs y.
 */
function greater(x, y) {
	for (let i = 0; i < 3; i++) {
		if (x[i] !== y[i]) {
			return x[i] > y[i]
		}
	}
	return false
}

/**
 * @param {import('postcss-selector-parser').Node[]} selectors A selector list.
 * @return {number[]} The specificity of its most specific selector.
 */
function maxOf(selectors) {
	return selectors.map(specificity).reduce((best, next) => (greater(next, best) ? next : best), [0, 0, 0])
}

/**
 * @param {import('postcss-selector-parser').Node} node A selector or a part of one.
 * @return {[number, number, number]} Its specificity (ids, classes, types).
 */
export function specificity(node) {
	if (node.type === 'selector' || node.type === 'root') {
		if (node.type === 'root') {
			return maxOf(node.nodes)
		}
		return node.nodes.reduce((sum, part) => add(sum, specificity(part)), [0, 0, 0])
	}
	switch (node.type) {
		case 'id':
			return [1, 0, 0]
		case 'class':
		case 'attribute':
			return [0, 1, 0]
		case 'tag':
			return [0, 0, 1]
		case 'universal':
		case 'combinator':
		case 'nesting':
		case 'comment':
			return [0, 0, 0]
		case 'pseudo': {
			const name = node.value.toLowerCase()
			if (name.startsWith('::') || ['::before', '::after', ':before', ':after', ':first-line', ':first-letter'].includes(name)) {
				return [0, 0, 1]
			}
			if (name === ':where') {
				return [0, 0, 0]
			}
			if ([':is', ':not', ':has', ':matches', ':-webkit-any'].includes(name)) {
				return maxOf(node.nodes)
			}
			if ((name === ':nth-child' || name === ':nth-last-child') && node.nodes.length > 0 && /\sof\s/.test(String(node))) {
				throw new Error(`specificity of ${node} is not supported`)
			}
			return [0, 1, 0]
		}
		default:
			throw new Error(`unknown selector part ${node.type}`)
	}
}

/**
 * Always-true pseudo-classes adding exactly this specificity.
 *
 * @param root0
 * @param root0."0"
 * @param root0."1"
 * @param root0."2"
 */
function filler([a, b, c]) {
	return FILLER.a.repeat(a) + FILLER.b.repeat(b) + FILLER.c.repeat(c)
}

/**
 * A short stable name for a condition: the same condition gets the same attribute in every sheet and build.
 *
 * @param text
 */
function token(text) {
	let hash = 2166136261
	for (let i = 0; i < text.length; i++) {
		hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
	}
	let second = 5381
	for (let i = 0; i < text.length; i++) {
		second = Math.imul(second, 33) ^ text.charCodeAt(i)
	}
	return (hash >>> 0).toString(36) + (second >>> 0).toString(36).slice(0, 3)
}

/**
 * The part of the :has()'s compound the script can test without the user's state: types, classes, ids,
 * attributes and :root. Broader than the compound, which is fine: the stylesheet keeps the whole compound.
 *
 * @param pseudo
 */
function staticSubject(pseudo) {
	const parts = []
	let start = pseudo.parent.index(pseudo)
	while (start > 0 && pseudo.parent.at(start - 1).type !== 'combinator') {
		start--
	}
	for (let i = start; i < pseudo.parent.length; i++) {
		const part = pseudo.parent.at(i)
		if (part.type === 'combinator') {
			break
		}
		if (['tag', 'class', 'id', 'attribute', 'universal'].includes(part.type) || (part.type === 'pseudo' && part.value === ':root')) {
			parts.push(String(part).trim())
		}
	}
	// A tag or * must come first in a compound.
	parts.sort((x, y) => Number(/^[a-z*]/i.test(y)) - Number(/^[a-z*]/i.test(x)))
	return parts.join('') || '*'
}

/**
 * Names the script must watch: classes, ids, tags and attributes the condition and its subject use.
 *
 * @param selectorText
 */
function features(selectorText) {
	const found = { classes: new Set(), ids: new Set(), tags: new Set(), attributes: new Set() }
	parser((root) => {
		root.walk((node) => {
			if (node.type === 'class') {
				found.classes.add(node.value)
			} else if (node.type === 'id') {
				found.ids.add(node.value)
			} else if (node.type === 'tag') {
				found.tags.add(node.value.toLowerCase())
			} else if (node.type === 'attribute') {
				found.attributes.add(node.attribute.toLowerCase())
			} else if (node.type === 'pseudo' && [':empty', ':first-child', ':last-child', ':only-child', ':nth-child', ':nth-last-child', ':first-of-type', ':last-of-type', ':only-of-type', ':nth-of-type', ':nth-last-of-type'].includes(node.value)) {
				// Position in the parent: any node added or removed can change it.
				found.tags.add('*')
			}
		})
	}).processSync(selectorText)
	return found
}

/**
 * @param {string} css A per-app stylesheet.
 * @param {Map<string, object>} table Conditions found so far, by attribute name; filled in.
 * @return {string} The stylesheet with the conditions replaced.
 */
export function lowerHas(css, table) {
	const root = postcss.parse(css)
	root.walkRules((rule) => {
		if (!rule.selector.includes(':has(')) {
			return
		}
		rule.selector = parser((selectors) => {
			// A :has() directly in a complex selector, or inside :not()/:is()/:where() of one (.a:not(:has(.b))):
			// both test the element of their compound, so the attribute goes on that element (the anchor's compound),
			// never on <html> or <body> unless the compound is theirs. A :has() inside another :has() stays.
			const found = []
			selectors.walkPseudos((pseudo) => {
				if (pseudo.value.toLowerCase() !== ':has') {
					return
				}
				let anchor = pseudo
				while (anchor.parent.parent !== selectors) {
					const outer = anchor.parent.parent
					if (outer.type !== 'pseudo' || ![':not', ':is', ':where', ':matches'].includes(outer.value.toLowerCase())) {
						return
					}
					anchor = outer
				}
				found.push([pseudo, anchor])
			})
			for (const [pseudo, anchor] of found) {
				const condition = pseudo.nodes.map((s) => String(s).trim()).join(', ')
				if (USER_STATE.test(condition)) {
					continue
				}
				const subject = staticSubject(anchor)
				const name = ATTRIBUTE_PREFIX + token(subject + '|' + condition)
				if (!table.has(name)) {
					const watched = features(subject + ' ' + pseudo.nodes.map((s) => String(s).trim().replace(/^[>+~]\s*/, '')).join(', '))
					table.set(name, { subject, condition, watched })
				}
				const replacement = parser.pseudo({ value: ':where' })
				replacement.append(parser.selector({}).append(parser.attribute({ attribute: name, raws: {} })))
				const extra = filler(specificity(pseudo))
				pseudo.replaceWith(replacement)
				if (extra) {
					replacement.parent.insertAfter(replacement, parser.string({ value: extra }))
				}
			}
		}).processSync(rule.selector)
	})
	return root.toString()
}

/**
 * The page script with the table of conditions (js/nexeno-has.js).
 *
 * @param table
 * @param template
 */
function pageScript(table, template) {
	const names = { classes: {}, ids: {}, tags: {}, attributes: {} }
	const conditions = []
	let index = 0
	for (const [name, { subject, condition, watched }] of table) {
		conditions.push([name, subject + ':has(' + condition + ')'])
		for (const kind of Object.keys(names)) {
			for (const value of watched[kind]) {
				(names[kind][value] ||= []).push(index)
			}
		}
		index++
	}
	const data = JSON.stringify({ conditions, ...names })
	return template.replace('/* TABLE */ null', data)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const appDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
	const cutDir = path.join(appDir, 'css', 'apps')
	// Run on fresh cuts only: on converted ones it would find no :has() and write an empty table, and every
	// page would lose the styles behind the attributes.
	const converted = fs.readdirSync(cutDir).filter((f) => f.endsWith('.css') && fs.readFileSync(path.join(cutDir, f), 'utf8').includes(ATTRIBUTE_PREFIX))
	if (converted.length > 0) {
		throw new Error(`css/apps is already converted (${converted[0]}…): run npm run build:split-css, which cuts the sheets again first`)
	}
	const table = new Map()
	let before = 0
	let after = 0
	for (const file of fs.readdirSync(cutDir).filter((f) => f.endsWith('.css'))) {
		const css = fs.readFileSync(path.join(cutDir, file), 'utf8')
		const lowered = lowerHas(css, table)
		before += (css.match(/:has\(/g) || []).length
		after += (lowered.match(/:has\(/g) || []).length
		fs.writeFileSync(path.join(cutDir, file), lowered)
	}
	// Size budget per sheet family (largest page sheet, KB): the build fails when a sheet grows past it,
	// so the per-page CSS cannot drift back up. Lower a number after each cut; raise one only on purpose.
	const BUDGET_KB = { 'nexeno-theme': 2000, 'nexeno-theme-nc32': 72, 'nexeno-theme-nc33': 122, 'nexeno-theme-nc35': 480 }
	const overBudget = fs.readdirSync(cutDir).filter((f) => f.endsWith('.css')).filter((file) => {
		const budget = BUDGET_KB[file.split('--')[0]]
		return budget !== undefined && fs.statSync(path.join(cutDir, file)).size > budget * 1024
	})
	if (overBudget.length > 0) {
		throw new Error(`over the CSS size budget (scripts/lower-has.mjs, BUDGET_KB): ${overBudget.join(', ')}`)
	}
	const template = fs.readFileSync(path.join(appDir, 'scripts', 'nexeno-has.template.js'), 'utf8')
	fs.writeFileSync(path.join(appDir, 'js', 'nexeno-has.js'), pageScript(table, template))
	// eslint-disable-next-line no-console
	console.log(`css/apps: ${before} :has() → ${after} left (inside other selectors or on hover, focus…), ${table.size} conditions in js/nexeno-has.js`)
}
