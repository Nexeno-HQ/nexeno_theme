/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
(function() {
	'use strict'

	// Shared rule, from nexeno-filetypes.js (loaded first).
	const classOfFile = window.nexenoFileType

	const FOLDER_ICONS = '.folder-icon, .folder-open-icon'
	const SHARE_OVERLAYS = ['account-plus-icon', 'account-group-icon', 'link-icon']
		.map(function(icon) {
			return '.files-list__row-icon-overlay:not(.files-list__row-icon-overlay--file).' + icon
		})
		.join(', ')

	const SHARE_BUTTON = '[data-cy-files-list-row-action="sharing-status"]'
	const RESTORE_BUTTON = '[data-cy-files-list-row-action="restore"], [data-cy-files-list-row-action="restore-share"]'
	const SHARED_CLASS = 'is-shared'
	const FILES_LIST = '.files-list'
	const DELETED_FILES_CLASS = 'deleted-files'
	const TRASHBIN_PATH = /\/apps\/files\/trashbin(\/|$)/
	const MARK_ATTR = 'data-nexeno-type'

	function isVisible(el) {
		return !!el && el.offsetWidth > 0 && el.offsetHeight > 0
	}

	function hasVisibleShareOverlay(icon) {
		const overlays = icon.querySelectorAll(SHARE_OVERLAYS)
		for (let i = 0; i < overlays.length; i++) {
			if (isVisible(overlays[i])) {
				return true
			}
		}
		return false
	}

	function classOfRow(row) {
		const icon = row.querySelector('.files-list__row-icon')
		if (icon && icon.querySelector(FOLDER_ICONS)) {
			return hasVisibleShareOverlay(icon) ? 'folder-shared' : 'folder'
		}
		return classOfFile(row.getAttribute('data-cy-files-list-row-name') || '')
	}

	function classOfRecommendation(item) {
		const a = item.querySelector('a')
		if (!a) {
			return 'file'
		}
		const thumb = a.querySelector('.thumbnail')
		if (thumb && thumb.querySelector('svg')) {
			return 'folder'
		}
		const path = a.getAttribute('title') || ''
		return classOfFile(path.slice(path.lastIndexOf('/') + 1))
	}

	function mark(el, next) {
		const previous = el.getAttribute(MARK_ATTR) || ''
		if (previous === next) {
			if (!el.classList.contains(next)) {
				el.classList.add(next)
			}
			return
		}
		if (previous) {
			el.classList.remove(previous)
		}
		el.classList.add(next)
		el.setAttribute(MARK_ATTR, next)
	}

	// The share button's text in the user's language ("Geteilt" in German); English if the translation is not loaded.
	function sharedLabel() {
		return typeof window.t === 'function' ? window.t('files_sharing', 'Shared') : 'Shared'
	}

	function markShared(row) {
		const button = row.querySelector(SHARE_BUTTON)
		if (button) {
			const text = (button.textContent || '').trim()
			button.classList.toggle(SHARED_CLASS, text === sharedLabel())
		}
		const restore = row.querySelector(RESTORE_BUTTON)
		if (restore) {
			// toggle(…, true), not add(): add() counts as a change even when the class is there, which woke this script every frame.
			restore.classList.toggle(SHARED_CLASS, true)
		}
	}

	function markFilesList() {
		const list = document.querySelector(FILES_LIST)
		if (!list) {
			return
		}
		list.classList.toggle(DELETED_FILES_CLASS, TRASHBIN_PATH.test(window.location.pathname))
	}

	function markRows() {
		// The Nexeno styles only apply while the theme is on, so leave the page as Nextcloud made it otherwise.
		if (!document.documentElement.hasAttribute('data-nexeno')) {
			return
		}
		markFilesList()

		const rows = document.querySelectorAll('tr.files-list__row')
		for (let i = 0; i < rows.length; i++) {
			mark(rows[i], classOfRow(rows[i]))
			markShared(rows[i])
		}

		const items = document.querySelectorAll('li.recommendation-item')
		for (let j = 0; j < items.length; j++) {
			mark(items[j], classOfRecommendation(items[j]))
		}
	}

	// Attribute changes matter only where this script reads them: in the file list and the recommendations.
	const MARKED_AREAS = FILES_LIST + ', li.recommendation-item'

	window.nexenoObserver.watch({
		run: markRows,
		attributes: {
			'data-cy-files-list-row-name': MARKED_AREAS,
			class: MARKED_AREAS,
			title: MARKED_AREAS,
		},
	})
})()
