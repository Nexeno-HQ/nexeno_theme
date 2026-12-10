/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
const assert = require('node:assert')
const test = require('node:test')

test('a sheet within its limit passes; one over it or without a limit fails', async () => {
	const { overBudget } = await import('../../scripts/check-css-size.mjs')
	assert.deepStrictEqual(overBudget({ 'a.css': 100 }, { 'a.css': 100 }), [])
	assert.deepStrictEqual(overBudget({ 'a.css': 101 }, { 'a.css': 100 }), ['a.css: 101 bytes, limit 100'])
	assert.strictEqual(overBudget({ 'new.css': 1 }, {}).length, 1)
})
