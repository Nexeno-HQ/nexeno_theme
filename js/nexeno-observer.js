/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * One page watcher shared by the theme's page scripts. Each script registers a task and says which
 * page changes concern it; the watcher runs every concerned task at most once per frame.
 *
 * It replaces one MutationObserver per script. With one each, every page change woke every script,
 * each searched the whole page, and the classes one script added woke the others again on the next
 * frame. Changes the tasks make themselves are dropped after each run, so the theme never wakes
 * itself up.
 *
 * Loaded before the other page scripts (BeforeTemplateRenderedListener::THEME_SCRIPTS).
 */
(function() {
	'use strict'

	const tasks = []
	let observer = null
	let frameRequested = false

	const requestFrame = window.requestAnimationFrame
		? function(callback) { window.requestAnimationFrame(callback) }
		: function(callback) { window.setTimeout(callback, 0) }

	/**
	 * @param {boolean|string|((element: Element, record: MutationRecord) => boolean)} scope true for anywhere, a selector the target or one of its
	 *     ancestors must match, or a test that gets the target element and the MutationRecord.
	 * @param {MutationRecord} record The change.
	 */
	function inScope(scope, record) {
		if (scope === true) {
			return true
		}
		const target = record.target
		const element = target.nodeType === 1 ? target : target.parentElement
		if (!element) {
			return false
		}
		return typeof scope === 'function' ? scope(element, record) : !!element.closest(scope)
	}

	function concerns(task, record) {
		if (record.type === 'childList') {
			return task.childList !== false && inScope(task.childList, record)
		}
		if (record.type === 'characterData') {
			return !!task.text && inScope(task.text, record)
		}
		const scope = task.attributes[record.attributeName]
		return scope !== undefined && inScope(scope, record)
	}

	function flag(records) {
		let any = false
		for (let t = 0; t < tasks.length; t++) {
			const task = tasks[t]
			for (let r = 0; !task.pending && r < records.length; r++) {
				task.pending = concerns(task, records[r])
			}
			any = any || task.pending
		}
		if (any) {
			requestRun()
		}
	}

	function requestRun() {
		if (frameRequested) {
			return
		}
		frameRequested = true
		requestFrame(runPending)
	}

	function runTask(task) {
		try {
			task.run()
		} catch (error) {
			// Reported without stopping the tasks after it.
			window.setTimeout(function() {
				throw error
			})
		}
	}

	// What is queued after a run was done by the tasks themselves: the theme's own marks, not a page change.
	function dropOwnChanges() {
		if (observer) {
			observer.takeRecords()
		}
	}

	function runPending() {
		frameRequested = false
		if (observer) {
			flag(observer.takeRecords())
		}
		for (let t = 0; t < tasks.length; t++) {
			if (tasks[t].pending) {
				tasks[t].pending = false
				runTask(tasks[t])
			}
		}
		dropOwnChanges()
	}

	function observeOptions() {
		const names = {}
		let text = false
		tasks.forEach(function(task) {
			Object.keys(task.attributes).forEach(function(name) {
				names[name] = true
			})
			text = text || !!task.text
		})
		const attributeFilter = Object.keys(names)
		const options = { childList: true, subtree: true, characterData: text }
		if (attributeFilter.length > 0) {
			options.attributes = true
			options.attributeFilter = attributeFilter
		}
		return options
	}

	function observe() {
		if (typeof MutationObserver === 'undefined' || !document.body) {
			return
		}
		observer = observer || new MutationObserver(flag)
		// Observing the same node again replaces the options, so a task registered later is included.
		observer.observe(document.body, observeOptions())
	}

	/**
	 * Registers a task. It runs once when the page is ready, then in the next frame after each change
	 * that concerns it.
	 *
	 * @param {object} options
	 * @param {() => void} options.run The task.
	 * @param {boolean|string|((element: Element, record: MutationRecord) => boolean)} [options.childList] Nodes added or removed: true (default)
	 *     anywhere, false never, or a scope as in inScope().
	 * @param {object} [options.attributes] Attribute name → scope, for attribute changes.
	 * @param {boolean|string|((element: Element, record: MutationRecord) => boolean)} [options.text] Scope for text changes; none by default.
	 * @return {() => void} Asks for the task to run in the next frame, for events the watcher does not see.
	 */
	function watch(options) {
		const task = {
			run: options.run,
			childList: options.childList === undefined ? true : options.childList,
			attributes: options.attributes || {},
			text: options.text || false,
			pending: false,
		}
		tasks.push(task)

		function start() {
			observe()
			runTask(task)
			dropOwnChanges()
		}
		if (document.readyState === 'loading') {
			document.addEventListener('DOMContentLoaded', start)
		} else {
			start()
		}

		return function schedule() {
			task.pending = true
			requestRun()
		}
	}

	window.nexenoObserver = { watch }
})()
