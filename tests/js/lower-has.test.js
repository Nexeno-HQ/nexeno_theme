/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
const assert = require('node:assert')
const test = require('node:test')
const parser = require('postcss-selector-parser')

const load = () => import('../../scripts/lower-has.mjs')

async function specificityOf(selector) {
	const { specificity } = await load()
	return specificity(parser().astSync(selector).at(0))
}

test('a :has() becomes an attribute with the same specificity', async () => {
	const { lowerHas } = await load()
	const table = new Map()
	const before = '.modal-container:has(.modal-content .eventTitle) .x'
	const css = lowerHas(`${before}{color:red}`, table)
	const after = css.slice(0, css.indexOf('{'))
	assert.doesNotMatch(after, /:has\(/)
	assert.match(after, /^\.modal-container:where\(\[data-nexeno-has-[a-z0-9]+\]\)/)
	assert.deepStrictEqual(await specificityOf(after), await specificityOf(before))
	assert.deepStrictEqual([...table.values()].map((entry) => entry.subject + ':has(' + entry.condition + ')'), ['.modal-container:has(.modal-content .eventTitle)'])
})

test('the same condition gets the same attribute everywhere', async () => {
	const { lowerHas } = await load()
	const table = new Map()
	const first = lowerHas('body:has(.general-popup) li{color:red}', table)
	const second = lowerHas('body:has(.general-popup) ul{color:blue}', table)
	assert.strictEqual(table.size, 1)
	assert.strictEqual(first.match(/data-nexeno-has-[a-z0-9]+/)[0], second.match(/data-nexeno-has-[a-z0-9]+/)[0])
})

test('ids and tags in the condition keep their weight', async () => {
	const { lowerHas } = await load()
	const before = ':root[data-nexeno] body:has(#app-content main, div) .x'
	const css = lowerHas(`${before}{color:red}`, new Map())
	assert.deepStrictEqual(await specificityOf(css.slice(0, css.indexOf('{'))), await specificityOf(before))
})

test('a :has() inside :not() tests the element of its compound, with the same specificity', async () => {
	const { lowerHas } = await load()
	const table = new Map()
	const before = '.a:not(:has(.b .d)) .c'
	const css = lowerHas(`${before}{color:red}`, table)
	const after = css.slice(0, css.indexOf('{'))
	assert.match(after, /^\.a:not\(:where\(\[data-nexeno-has-[a-z0-9]+\]\)/)
	assert.deepStrictEqual(await specificityOf(after), await specificityOf(before))
	// On .a only: an attribute on <html> or <body> would make every change restyle the whole page.
	assert.deepStrictEqual([...table.values()].map((entry) => entry.subject), ['.a'])
})

test('a :has() on user state stays as it is', async () => {
	const { lowerHas } = await load()
	const table = new Map()
	const kept = [
		'.a:not(:has(:hover)) .c{color:red}',
		'.a:has(input:checked) .c{color:red}',
		'.a:has(:focus-visible){color:red}',
	]
	for (const rule of kept) {
		assert.strictEqual(lowerHas(rule, table), rule)
	}
	assert.strictEqual(table.size, 0)
})

test('specificity follows the selectors level 4 rules', async () => {
	assert.deepStrictEqual(await specificityOf('#a .b c'), [1, 1, 1])
	assert.deepStrictEqual(await specificityOf(':where(#a) .b'), [0, 1, 0])
	assert.deepStrictEqual(await specificityOf(':is(#a, .b) c::before'), [1, 0, 2])
	assert.deepStrictEqual(await specificityOf('.a:has(> .b .c)'), [0, 3, 0])
})
