/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * The pages and opened menus and dialogs the browser tests visit, shared by every spec.
 */

// Pages of the apps enabled on the test instance; a page whose app is missing is skipped.
export const PAGES = [
	['dashboard', '/apps/dashboard/'],
	['files', '/apps/files/'],
	['files-recent', '/apps/files/recent'],
	['photos', '/apps/photos/'],
	['activity', '/apps/activity/'],
	['deck', '/apps/deck/'],
	['talk', '/apps/spreed/'],
	['calendar', '/apps/calendar/dayGridMonth/2026-01-01'],
	['contacts', '/apps/contacts/'],
	['tasks', '/apps/tasks/'],
	['cospend', '/apps/cospend/'],
	['mail', '/apps/mail/'],
	['theme-page', '/apps/nexeno_theme/'],
	['profile', '/u/nexeno-vrt'],
	['settings-personal-info', '/settings/user'],
	['settings-appearance', '/settings/user/theming'],
	['settings-security', '/settings/user/security'],
	['settings-notifications', '/settings/user/notifications'],
	['settings-sharing', '/settings/user/sharing'],
	['admin-overview', '/settings/admin/overview'],
	['admin-basic', '/settings/admin'],
	['admin-sharing', '/settings/admin/sharing'],
	['admin-security', '/settings/admin/security'],
	['admin-theming', '/settings/admin/theming'],
	['admin-server-info', '/settings/admin/serverinfo'],
	['apps-installed', '/settings/apps/installed'],
	['users', '/settings/users'],
]

const byRole = (role, name) => (page) => page.getByRole(role, { name }).first()
const bySelector = (selector) => (page) => page.locator(selector).first()

// [name, page, steps]: each step is clicked in turn, then the screen is taken.
export const INTERACTIONS = [
	['user-menu', '/apps/dashboard/', [bySelector('#user-menu button')]],
	['user-status', '/apps/dashboard/', [bySelector('#user-menu button'), bySelector('#user-menu [href*="status"], #user-menu .user-status-menu-item, #user-menu li:has-text("status") button, #user-menu li:has-text("status") a')]],
	['notifications', '/apps/dashboard/', [byRole('button', /^Notifications/)]],
	['unified-search', '/apps/dashboard/', [byRole('button', /search/i)]],
	['contacts-menu', '/apps/dashboard/', [bySelector('#contactsmenu button, .contactsmenu button')]],
	['dashboard-customize', '/apps/dashboard/', [byRole('button', /Customize/)]],
	['files-new-menu', '/apps/files/', [byRole('button', /^New$/)]],
	['files-settings', '/apps/files/', [byRole('button', /Files settings/)]],
	['files-row-actions', '/apps/files/', [bySelector('tr.files-list__row .files-list__row-actions button')]],
	['files-grid', '/apps/files/', [byRole('button', /grid view/i)]],
	['files-sidebar', '/apps/files/', [bySelector('tr.files-list__row .files-list__row-actions button'), byRole('menuitem', /Details|Open details/)]],
	['talk-new-conversation', '/apps/spreed/', [byRole('button', /Create a new conversation|New conversation/)]],
	['talk-settings', '/apps/spreed/', [byRole('button', /Talk settings|Settings/)]],
	['calendar-new-event', '/apps/calendar/dayGridMonth/2026-01-01', [byRole('button', /^Event$|New event/)]],
	['calendar-settings', '/apps/calendar/dayGridMonth/2026-01-01', [byRole('button', /Calendar settings/)]],
	['contacts-new', '/apps/contacts/', [byRole('button', /New contact/)]],
	['deck-new-board', '/apps/deck/', [byRole('button', /Add board/), byRole('menuitem', /Add board/)]],
	['tasks-settings', '/apps/tasks/', [byRole('button', /Settings/)]],
	['cospend-new-project', '/apps/cospend/', [byRole('button', /New project/)]],
	['admin-users-new', '/settings/users', [byRole('button', /New account/)]],
	['appearance-background', '/settings/user/theming', []],
]
