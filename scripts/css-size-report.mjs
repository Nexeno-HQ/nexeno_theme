/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Which SCSS files produce the most CSS. Compiles an entry in memory with a source map (css/ is not
 * touched), traces every output rule back to the SCSS line its selector comes from, and lists the files
 * by output size, with how many of their rules repeat a declaration block found elsewhere in the sheet.
 *
 *   node scripts/css-size-report.mjs [scss/nexeno-theme.scss] [--top 30]
 */
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import * as sass from 'sass'

const appDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const topIndex = args.indexOf('--top')
const top = topIndex === -1 ? 30 : Number(args[topIndex + 1])
const entry = path.resolve(appDir, args.find((arg, i) => !arg.startsWith('--') && i !== topIndex + 1) || 'scss/nexeno-theme.scss')

const result = sass.compile(entry, { style: 'compressed', sourceMap: true })
const root = postcss.parse(result.css, { from: entry.replace(/\.scss$/, '.css'), map: { prev: result.sourceMap } })

const blockCount = new Map()
const rules = []
root.walkRules((rule) => {
	if (rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) {
		return
	}
	const block = (rule.parent.type === 'atrule' ? `@${rule.parent.name} ${rule.parent.params}|` : '') + rule.nodes.map(String).join(';')
	blockCount.set(block, (blockCount.get(block) || 0) + 1)
	const origin = rule.source.start && rule.source.input.origin(rule.source.start.line, rule.source.start.column)
	const file = origin && origin.file ? path.relative(appDir, origin.file) : '(unknown)'
	rules.push({ file, block, bytes: rule.toString().length, selectorBytes: rule.selector.length })
})

const byFile = new Map()
rules.forEach(({ file, block, bytes, selectorBytes }) => {
	const row = byFile.get(file) || { file, rules: 0, bytes: 0, selectorBytes: 0, repeated: 0 }
	row.rules++
	row.bytes += bytes
	row.selectorBytes += selectorBytes
	row.repeated += blockCount.get(block) > 1 ? 1 : 0
	byFile.set(file, row)
})

const total = rules.reduce((sum, rule) => sum + rule.bytes, 0)
function kb(bytes) {
	return (bytes / 1024).toFixed(0).padStart(6) + ' KB'
}
const lines = [...byFile.values()].sort((a, b) => b.bytes - a.bytes).slice(0, top).map((row) => {
	const share = (100 * row.bytes / total).toFixed(1).padStart(5)
	const selectors = (100 * row.selectorBytes / row.bytes).toFixed(0).padStart(3)
	return `${kb(row.bytes)} ${share}%  selectors ${selectors}%  rules ${String(row.rules).padStart(5)}  repeated ${String(row.repeated).padStart(5)}  ${row.file}`
})
// eslint-disable-next-line no-console
console.log(`${path.relative(appDir, entry)}: ${kb(total).trim()} in ${rules.length} rules, ${blockCount.size} different declaration blocks\n${lines.join('\n')}`)
