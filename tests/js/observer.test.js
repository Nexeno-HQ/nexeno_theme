/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * js/nexeno-observer.js: the one page watcher the page scripts share. A task runs once per frame at most,
 * only for changes in its scope, and never because of what the tasks changed themselves.
 */
const { test } = require('node:test')
const assert = require('node:assert')
const { openPage, settle } = require('./page.js')

function watchCounting(w, options) {
	const counter = { runs: 0 }
	w.nexenoObserver.watch({
		...options,
		run() {
			counter.runs++
			if (options.run) {
				options.run()
			}
		},
	})
	return counter
}

test('a task runs once when registered and once per frame of changes', async () => {
	const { w, doc } = openPage({ html: '<div id="list"></div>', scripts: [] })
	const counter = watchCounting(w, {})
	await settle(30)
	assert.strictEqual(counter.runs, 1, 'once when the page is ready')

	for (let i = 0; i < 5; i++) {
		doc.getElementById('list').appendChild(doc.createElement('p'))
	}
	await settle(60)
	assert.strictEqual(counter.runs, 2)
	w.close()
})

test('changes the tasks make themselves do not wake any task', async () => {
	const { w, doc } = openPage({ html: '<div class="target"></div>', scripts: [] })
	const marker = watchCounting(w, {
		run: () => doc.querySelector('.target').classList.toggle('marked'),
		attributes: { class: true },
	})
	const reader = watchCounting(w, { attributes: { class: true } })
	await settle(60)
	const before = [marker.runs, reader.runs]

	doc.body.appendChild(doc.createElement('span'))
	await settle(200)
	// One run each for the page change; the class the marker toggled wakes nobody.
	assert.deepStrictEqual([marker.runs - before[0], reader.runs - before[1]], [1, 1])
	w.close()
})

test('attribute changes outside the scope do not run the task', async () => {
	const { w, doc } = openPage({ html: '<div class="widget"><img src="a.png"></div><div class="menu" style=""></div>', scripts: [] })
	const counter = watchCounting(w, { childList: false, attributes: { style: '.widget', src: '.widget' } })
	await settle(60)
	const before = counter.runs

	doc.querySelector('.menu').style.top = '10px'
	await settle(60)
	assert.strictEqual(counter.runs, before, 'a menu moved: no run')

	doc.querySelector('.widget img').setAttribute('src', 'b.png')
	await settle(60)
	assert.strictEqual(counter.runs, before + 1, 'a widget image changed: one run')
	w.close()
})

test('text changes only count inside the text scope', async () => {
	const { w, doc } = openPage({ html: '<p class="chat">a</p><h3 class="entry">b</h3>', scripts: [] })
	const counter = watchCounting(w, { childList: false, text: '.entry' })
	await settle(60)
	const before = counter.runs

	doc.querySelector('.chat').firstChild.nodeValue = 'typing'
	await settle(60)
	assert.strictEqual(counter.runs, before)

	doc.querySelector('.entry').firstChild.nodeValue = 'renamed'
	await settle(60)
	assert.strictEqual(counter.runs, before + 1)
	w.close()
})

test('a failing task does not stop the others', async () => {
	const { w, doc } = openPage({ html: '<div></div>', scripts: [] })
	// The broken task's error is reported on the page; keep it out of the test output.
	w.addEventListener('error', (event) => event.preventDefault())
	w.nexenoObserver.watch({
		run() {
			throw new Error('broken task')
		},
	})
	const counter = watchCounting(w, {})
	await settle(30)
	doc.body.appendChild(doc.createElement('p'))
	await settle(60)
	assert.strictEqual(counter.runs, 2)
	w.close()
})
