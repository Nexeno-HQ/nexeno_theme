/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * js/nexeno-has.js is built from scripts/nexeno-has.template.js by scripts/lower-has.mjs: edit the template.
 *
 * Keeps the data-nexeno-has-* attributes that stand in for :has() in the per-app stylesheets: each
 * attribute is on exactly the elements that match its condition, e.g. .modal-container:has(.edit-calendar-modal).
 * The browser's own :has() decides (querySelectorAll), so the result is the one the stylesheet had.
 *
 * Loaded in <head> before the page is parsed (BeforeTemplateRenderedListener), so the attributes are there
 * before the first paint. A MutationObserver runs before every paint too; after a change it only checks
 * again the conditions that use a class, id, tag or attribute of what changed.
 */
(function() {
	'use strict'

	const TABLE = /* TABLE */ null
	if (!TABLE || typeof MutationObserver === 'undefined' || window.nexenoHasStarted) {
		return
	}
	window.nexenoHasStarted = true

	const conditions = TABLE.conditions
	const holders = conditions.map(function() {
		return []
	})
	const dirty = new Set()
	const watchesEveryNode = TABLE.tags['*'] || []

	function evaluate(index) {
		const name = conditions[index][0]
		let found
		try {
			// Never inside an editor (Text's ProseMirror): it redraws any node given an attribute it did not set,
			// so marking its <ul> looped forever and froze the page (issue #2).
			found = new Set(Array.prototype.filter.call(document.querySelectorAll(conditions[index][1]), function(element) {
				return !element.closest('[contenteditable]')
			}))
		} catch {
			// A selector this browser does not know: its rules cannot match here either.
			return
		}
		holders[index].forEach(function(element) {
			if (!found.has(element)) {
				element.removeAttribute(name)
			}
		})
		found.forEach(function(element) {
			if (!element.hasAttribute(name)) {
				element.setAttribute(name, '')
			}
		})
		holders[index] = Array.from(found)
	}

	function mark(indexes) {
		if (indexes) {
			for (let i = 0; i < indexes.length; i++) {
				dirty.add(indexes[i])
			}
		}
	}

	function markElement(element) {
		mark(TABLE.tags[element.localName])
		if (element.id) {
			mark(TABLE.ids[element.id])
		}
		element.classList.forEach(function(name) {
			mark(TABLE.classes[name])
		})
		for (let i = 0; i < element.attributes.length; i++) {
			mark(TABLE.attributes[element.attributes[i].name])
		}
	}

	// An element added or removed, with everything inside it.
	function markTree(node) {
		if (node.nodeType !== 1 || dirty.size === conditions.length) {
			return
		}
		markElement(node)
		const inside = node.getElementsByTagName('*')
		for (let i = 0; i < inside.length && dirty.size < conditions.length; i++) {
			markElement(inside[i])
		}
	}

	function words(value) {
		return value ? value.split(/\s+/).filter(Boolean) : []
	}

	function onChanges(records) {
		for (let r = 0; r < records.length; r++) {
			const record = records[r]
			if (record.type === 'childList') {
				mark(watchesEveryNode)
				record.addedNodes.forEach(markTree)
				record.removedNodes.forEach(markTree)
			} else if (record.attributeName === 'class') {
				// Conditions such as [class*="_dialog_"] read the whole attribute.
				mark(TABLE.attributes.class)
				const before = words(record.oldValue)
				const after = words(record.target.getAttribute('class'))
				before.forEach(function(name) {
					if (after.indexOf(name) === -1) {
						mark(TABLE.classes[name])
					}
				})
				after.forEach(function(name) {
					if (before.indexOf(name) === -1) {
						mark(TABLE.classes[name])
					}
				})
			} else if (record.attributeName === 'id') {
				mark(TABLE.attributes.id)
				mark(TABLE.ids[record.oldValue])
				mark(TABLE.ids[record.target.id])
			} else {
				mark(TABLE.attributes[record.attributeName])
			}
		}
		dirty.forEach(evaluate)
		dirty.clear()
	}

	const observer = new MutationObserver(onChanges)
	observer.observe(document.documentElement, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeOldValue: true,
		attributeFilter: ['class', 'id'].concat(Object.keys(TABLE.attributes)),
	})
	for (let i = 0; i < conditions.length; i++) {
		evaluate(i)
	}
})()
