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

	const TABLE = {"conditions":[["data-nexeno-has-14zpbxv1kp",":root[data-nexeno]:has(.v-popper__inner ul li.action .action-button)"],["data-nexeno-has-stcmwesji",".v-popper__inner:has(.team-header__switcher)"],["data-nexeno-has-1vmqxi6mm6",":root[data-nexeno]:has(.app-api-popup)"],["data-nexeno-has-c4lprrw0",".checkbox-radio-switch:has(input[type=radio])"],["data-nexeno-has-xb2ggbfa6",".checkbox-radio-switch:has(input[type=checkbox])"],["data-nexeno-has-o4x3buv7u","body:has(.general-popup)"],["data-nexeno-has-38kbld1yc",".modal-container.general-popup.secondary-popup:has(.systemtags-picker__input)"],["data-nexeno-has-177gfb11k8",".modal-container.general-popup.secondary-popup:has(.file-request-dialog__form)"],["data-nexeno-has-jgw8z7jy7",".modal-container.general-popup.secondary-popup:has(.office-overview__create-form)"],["data-nexeno-has-tmu4so187","li:has(.action-checkbox)"],["data-nexeno-has-e5z6mbpod","li:has(.action-input__form)"],["data-nexeno-has-26w43yis3",":root[data-nexeno]:has(.manage-collaborators)"],["data-nexeno-has-1rzfs741s6",".modal-container.general-popup:has(.selector__search)"],["data-nexeno-has-1ku5wztsfz",".v-popper__inner:has(.profile-hover-card)"],["data-nexeno-has-b1naw11i0",".app-navigation__search:has(.navigation-buttons-container)"],["data-nexeno-has-14rayquae3",".app-navigation__body:has(.app-navigation-new)"],["data-nexeno-has-13d2xlqdtl","body:has(.account-management__navigation)"],["data-nexeno-has-92as0z4wz","li:has(.action-text__text)"],["data-nexeno-has-1g2d53p171",".v-popper__inner:has(.app-menu__grid)"],["data-nexeno-has-4u71frfpr",":root[data-nexeno]:has(.photos-filters-input)"],["data-nexeno-has-1f69z7nq1h",".sharing-entry__actions:has(>div:empty)"],["data-nexeno-has-1u79q5kvyg",".sharing-entry__actions:has(.action-item__menutoggle)"],["data-nexeno-has-i2a8dp3l8",".sharing-entry__actions:has(.sharing-entry__copy)"],["data-nexeno-has-1xh6bn354s","aside.app-sidebar:has(.app-sidebar-header__figure)"],["data-nexeno-has-ulevj21b2","aside.app-sidebar:has(.app-sidebar-header__figure:has(svg))"],["data-nexeno-has-dpadrplg9",".app-sidebar-header__figure:has(svg)"],["data-nexeno-has-1iqkg2nvj8",".app-sidebar-header__info:has(.app-sidebar-header__figure)"],["data-nexeno-has-11bi40f1yj",".header-menu__wrapper:has(.notification-container, .contactsmenu__menu)"],["data-nexeno-has-1tq5gbl1a7",".header-menu__content:has(.notification-container, .contactsmenu__menu)"],["data-nexeno-has-fair1x797",".header-menu__content[data-nexeno-scrolling]:has(.notification-container, .contactsmenu__menu)"],["data-nexeno-has-10qapex1d4",".notification-container:has(>.empty-content)"],["data-nexeno-has-h85dva1yu",".v-popper__inner:has(img.contact__action__icon)"],["data-nexeno-has-13g1lf21m2","li:has(.action-text)"],["data-nexeno-has-849mb8106","#rich-workspace:has(.text-menubar)"],["data-nexeno-has-oz7l4iavf","#rich-workspace:has(.text-menubar--hide)"],["data-nexeno-has-19hofy5fli",".files-list__row-icon:has(img[src*=\"/core/mimeicon\"])"],["data-nexeno-has-4zz3xgrgl","tr:has(>td.files-list__row-mtime)"],["data-nexeno-has-tcwcv37hp",".files-list__row-checkbox:has(span.hidden-visually)"],["data-nexeno-has-dmwdfz1w7",".files-list__row-icon:has(span.hidden-visually)"],["data-nexeno-has-om3bjavzw",".files-list__row-mtime:has(span.hidden-visually)"],["data-nexeno-has-12l4lzsc4m",".v-popper__wrapper:has([class*=_fileListFilters__popoverContainer_]:not(:where([class*=_fileListFilters__popoverContainer__])))"],["data-nexeno-has-o9q5411n4","ul:has(.app-navigation-caption)"],["data-nexeno-has-pixtup1c0","ul:has(li.action)"],["data-nexeno-has-1qox4hujxr","*:has(#rich-workspace)"],["data-nexeno-has-1q6pbb57cq","h2:has(+.statuses:empty)"],["data-nexeno-has-143u1qn1fc","h2:has(+.panels)"],["data-nexeno-has-ghw4fvjbk",".panel--content:has(a.item-list__entry[href*=\"/apps/calendar\"])"],["data-nexeno-has-10jcqun31t","ul:has(li)"],["data-nexeno-has-s0byi4101",".panel--content:has(#ulAnalytics>div:only-child)"],["data-nexeno-has-phd15q1om","div:has(>#ulAnalytics)"],["data-nexeno-has-wkys931s7",".panel--content:has(.empty-content)"],["data-nexeno-has-78wd2s18f","div:has(.dashboard-widget .empty-content)"],["data-nexeno-has-zg6pwuwzy","div:has(>.dashboard-widget .empty-content)"],["data-nexeno-has-1m41zswyk6","div:has(>.center-button)"],["data-nexeno-has-12ilq5w1o1",".empty-content:has(.empty-content__icon *)"],["data-nexeno-has-vovynht7l","a:has(>.button-vue)"],["data-nexeno-has-1bj3732irw",".v-popper__wrapper:has(.v-popper__inner>div:empty)"],["data-nexeno-has-1fyrahg5m4",".modal-wrapper:has(.modal-container.ctm-widget-modal)"],["data-nexeno-has-1k3e3kc1rc","li.list-item__wrapper:has(a#profile)"],["data-nexeno-has-ntj8wx1lg","li.list-item__wrapper.list-item__wrapper--active:has(a#profile)"],["data-nexeno-has-xktai31bm","label:has(.user-status-online-select__subline:empty)"],["data-nexeno-has-v86arz1tw",":root[data-nexeno]:has(.custom-input)"],["data-nexeno-has-19ow2skw5f",":root[data-nexeno]:has(li#status-weather)"],["data-nexeno-has-3idcm21sa",".v-popper__inner:has(.action-input__icon.icon-rename)"],["data-nexeno-has-1nbergr1x1","li:has(.action-input)"],["data-nexeno-has-1h61vzqsj7",".action-input__container:has(.input-field__input.has-value)"],["data-nexeno-has-hbl20y197",".activity-app__container:has(.activity-app__content:empty)"],["data-nexeno-has-zp64nypzj",".app-discover-post__media:has(video)"],["data-nexeno-has-kxqs1f1ej",".app-discover:has(.app-discover-showcase)"],["data-nexeno-has-149vey21ma","body:has(main.talk)"],["data-nexeno-has-bfglf01pl","body:has(.app-settings main.saml)"],["data-nexeno-has-1m4l3s11ps",".modal-container.general-popup:has(.settings-modal-general-section)"],["data-nexeno-has-tsapb1g9",".v-select.select:has(.input-field__label)"],["data-nexeno-has-1p6a5wfk91",":root[data-nexeno]:has(.modal__content__empty, .item-actions)"],["data-nexeno-has-8fa9r51bs",".modal-container.general-popup:has(.modal__content__empty, .item-actions)"],["data-nexeno-has-5x6hwubhp",":root[data-nexeno]:has(.edit-calendar-modal)"],["data-nexeno-has-1sg9lz8mxr",".modal-container.general-popup:has(.edit-calendar-modal)"],["data-nexeno-has-1gb5vn61n0",":root[data-nexeno]:has(.proposal-editor__content)"],["data-nexeno-has-1lqytn01bj",".modal-container.general-popup:has(.proposal-editor__content)"],["data-nexeno-has-1q965tl1sc","aside.app-sidebar:has(.unscheduled-tasks-list)"],["data-nexeno-has-19bj3bmxmi",".modal-container.general-popup:has(.collective-name-and-emoji)"],["data-nexeno-has-vpwa0013g",".modal-container.general-popup:has(.tags-modal__input)"],["data-nexeno-has-9v6a81gj",":root[data-nexeno]:has(.property-repeat__options)"],["data-nexeno-has-15p3xua64c",".modal-container.general-popup:has(.property-repeat__options)"],["data-nexeno-has-tufnq5146",":root[data-nexeno]:has(.add-talk-modal)"],["data-nexeno-has-169mpgfkmh",".modal-container.general-popup:has(.general-settings-section)"],["data-nexeno-has-1dy6fbfz9m",".modal-container:has(#modal-inner)"],["data-nexeno-has-3p5kr81qc",".modal-container.general-popup:has(.address-books-section)"],["data-nexeno-has-1dcdwhd1un",".modal-container.general-popup:has(.note-mode-section-section)"],["data-nexeno-has-a5sac0n17",".modal-container.general-popup:has(.template-picker__list)"],["data-nexeno-has-1qn38sz1l9",".modal-container:has(.editor-hint-modal)"],["data-nexeno-has-sd48qk19p",".modal-container:has(.conflict-modal)"],["data-nexeno-has-174ixe212e",".v-popper__inner:has(.alphabetical-variant-icon)"],["data-nexeno-has-1v9gezyca1",".modal-container.general-popup:has(.talk_appearance-section)"],["data-nexeno-has-2x5nke145",".modal-container.general-popup:has(#settings-section_alias-settings)"],["data-nexeno-has-13xth4zic3","p:has(+.vue-treeselect)"],["data-nexeno-has-owt217104",".flex-row:has(.checkbox-radio-switch--button-variant)"],["data-nexeno-has-s09hehli8","div:has(>input[type=checkbox]:not(.checkbox))"],["data-nexeno-has-pi0gclxee",".modal-container.general-popup:has(#settings-section_about-settings)"],["data-nexeno-has-1xl5qlck5e",".modal-container.general-popup:has(#settings-section_privacy)"],["data-nexeno-has-17mnxpor7u",".modal-container.general-popup:has(.text-block-buttons)"],["data-nexeno-has-hd8vtlma2",".modal-container:has(.modal__content .headers-list)"],["data-nexeno-has-1sru7ao1t5",".modal-mask:has(.message-source)"],["data-nexeno-has-19qaq4oe3g",".modal-container:has(.modal-content .tag-title)"],["data-nexeno-has-lzgv1v1ww",".modal-container:has(.quick-actions-settings)"],["data-nexeno-has-dpj6oh16w",".modal-container:has(#settings-section_alias-settings)"],["data-nexeno-has-10xcts4rha",".modal-mask:has(.modal-content .eventTitle)"],["data-nexeno-has-140b6i01yv",".modal-container:has(.delegation-modal)"],["data-nexeno-has-1bwophsfxr",".modal-container.general-popup:has(.add-delegates-dialog__select)"],["data-nexeno-has-15runzh1jl",".modal-container.general-popup:has(.revoke-dialog__text)"],["data-nexeno-has-j4coq1aq",".v-popper__inner:has(.action--user-bubble)"],["data-nexeno-has-l6komkz9p","ul:has(>li.toggle-button)"],["data-nexeno-has-1cuch8s1rl",".v-popper__inner:has(.collective-selector-popover-content)"],["data-nexeno-has-pffi2v1mj",".page-filter-tags:has(.page-tags:empty)"],["data-nexeno-has-1krd0k3r2b",".app-navigation__body:has(.new-addressbook-entry:empty)"],["data-nexeno-has-e68j356qd",".contact-header__infos:has(.input-field)"],["data-nexeno-has-1e2cdnk3rl",".button-vue:has(.plus-icon)"],["data-nexeno-has-1g9aqjaqgq",".button-vue:has(.trash-can-outline-icon)"],["data-nexeno-has-b7iafxz62",".modal-mask:has(.batch)"],["data-nexeno-has-sb2i2y1et",".modal-mask:has(.merging)"],["data-nexeno-has-h22elnyw7",".modal-container.general-popup:has(.dialog)"],["data-nexeno-has-t83j0t1bu",".modal-container.general-popup:has(.qrcode)"],["data-nexeno-has-100nzdd5bj",".modal-container.general-popup:has(.batch)"],["data-nexeno-has-1yjkbda1oc",".modal-container.general-popup:has(.merging)"],["data-nexeno-has-1h6kgnw13d",".content-details-wrapper:has(>.central-empty-content:not([style*=none]))"],["data-nexeno-has-1urcnqkl75",".v-select.select.nc-select.vs--single:has(.input-field__label)"],["data-nexeno-has-mz4f7r13f",".input-field:has(.input-field__label)"],["data-nexeno-has-1kjvq2l1sy",".modal-container.general-popup:has(.modal__content .checkbox-radio-switch)"],["data-nexeno-has-1axkhh81i2",".modal-container.general-popup:has(.modal__card)"],["data-nexeno-has-b22rd766a",".modal-container.general-popup:has(.nc-generic-dialog)"],["data-nexeno-has-ozpbds16o",".card:has(.clock-outline-icon)"],["data-nexeno-has-5ez0j12ad",".card:has(.clock-icon)"],["data-nexeno-has-137l9dstsz",".card:has(.check-circle-icon)"],["data-nexeno-has-1jpid6dff4",".card:has(.duedate)"],["data-nexeno-has-1owm81vt2v",".due:has(.clock-icon)"],["data-nexeno-has-1idyuxmz1p",".due:has(.check-circle-icon)"],["data-nexeno-has-1vss0u0bwf",".modal-mask:has(.modal__card)"],["data-nexeno-has-11mt13b1j3",".modal-container:has(.modal__card)"],["data-nexeno-has-1y7khzr1yh",".modal-container:has(.modal__content>progress)"],["data-nexeno-has-9skjxzeub",".modal-container:has(.modal__content>.v-select)"],["data-nexeno-has-1prrdabbap",".modal-container.general-popup:has(.dialog__content>.input-field)"],["data-nexeno-has-1ke0g11mrl",".modal-container:has(.file-picker)"],["data-nexeno-has-1nqkdr5qp9","li.action:has(.action-text, .action-checkbox, .action-input)"],["data-nexeno-has-4thpru1l4","li.action:has(.action-text)"],["data-nexeno-has-41mn478k4","li.action:has(+.action-separator)"],["data-nexeno-has-uagljz5s9",".recipient-info__details:has(div:not(:empty))"],["data-nexeno-has-1jrgqyn12y","li.action:has(.action-input)"],["data-nexeno-has-1104ncw1fv",".photos-filters-input:has(.vs--open)"],["data-nexeno-has-1mzbm1343u",".app-navigation__content:has(.app-navigation__search:empty)"],["data-nexeno-has-nctvs2zs4","p:has(input.checkbox)"],["data-nexeno-has-dnxp0u1b6","p:has(span:empty)"],["data-nexeno-has-1p10zzg131",".check:has(.timeslot)"],["data-nexeno-has-1iqff7cc7s","p:has(.timeslot)"],["data-nexeno-has-ezhy0yg6i","label:has(.checkbox-radio-switch--checked)"],["data-nexeno-has-odtxr4vc1","div:has(.activity-frequency__label)"],["data-nexeno-has-158ln51jg","p:has(select)"],["data-nexeno-has-uc2vo7fif",".sharing__sub-section:has(.notecard)"],["data-nexeno-has-1yflkq1fnk",".sharing__sub-section:has(input[type=radio])"],["data-nexeno-has-199socb1sv",".sharing__sub-section:has(.textarea)"],["data-nexeno-has-11f3832joy",".checkbox-radio-switch.checkbox-radio-switch--checked:has(input[type=radio])"],["data-nexeno-has-1exw2mm5hx",".input-field:has(.input-field__icon)"],["data-nexeno-has-zn71qxu50",".checkbox-radio-switch:has(.material-design-icon__svg)"],["data-nexeno-has-5l4kdq44k",".checkbox-radio-switch.checkbox-radio-switch--checked:has(.material-design-icon__svg)"],["data-nexeno-has-du0axg1lp","p:has(.v-select)"],["data-nexeno-has-1m0o3na1vy",".col-12:has(.infobox)"],["data-nexeno-has-e9t35yegh",".button-vue--tertiary:has(.trash-can-outline-icon)"],["data-nexeno-has-17uzo7l1om",".button-vue--vue-tertiary:has(.trash-can-outline-icon)"],["data-nexeno-has-1d3zqdmy5r","li.action:has(.action-input__datetimepicker)"],["data-nexeno-has-14ilqgh1it",".dialog__content:has(>.input-field)"],["data-nexeno-has-jcvob8h5m",".modal-container:has(.poll-editor__wrapper)"],["data-nexeno-has-mknk4lmvd",".modal-container:has(.selector__search)"],["data-nexeno-has-1glqqp21ms",".dialog__content:has(>p)"],["data-nexeno-has-1tb20b79cr",".modal-container:has(.audio-dialog__radiogroup)"],["data-nexeno-has-enzwn517g",".modal-container:has(.drafts__empty)"],["data-nexeno-has-1y2ezrkjvy",".modal-container:has(.button-update-permission)"],["data-nexeno-has-ednfjseg8",".modal-container.general-popup:has(.basic-info-section)"],["data-nexeno-has-6fz8udak7",".button-vue--secondary:has(.button-vue__text:empty)"],["data-nexeno-has-9f217a113",".app-sidebar-tabs:has(.app-sidebar-tabs__nav)"],["data-nexeno-has-txpsfe11z",".app-sidebar__tab--active:has(.shared-items-tab)"],["data-nexeno-has-1m9pglfhqf",".app-sidebar-tabs:has(.search-messages-tab)"],["data-nexeno-has-6sq2x71f8",".wrapper:has(.new-message-form)"],["data-nexeno-has-n9opjvh0a","div:has(.empty-content)"],["data-nexeno-has-1l5xkq3uq0",".collections:has(>.empty-content)"],["data-nexeno-has-15v2b8nueb","div:has(>form>.transfer-select-row)"],["data-nexeno-has-133rgov10u",".settings-section:has(.federated-cloud__cloud-id)"],["data-nexeno-has-neohh11fu",".settings-section:has(.primary-color__wrapper)"],["data-nexeno-has-1j6tu1j1ei","aside.app-sidebar:has(.app-details)"],["data-nexeno-has-5nlst11ee","p:has(>strong:only-child)"],["data-nexeno-has-1dr564a1j9",".app-menu__popover:has(.app-menu__grid)"],["data-nexeno-has-1i3sa8g14u",".unified-search-modal__results:has(>:not(.hidden-visually))"],["data-nexeno-has-12rozoh1i2","body:has(.content.app-photos)"],["data-nexeno-has-plz8w41xa","li:has(.action-radio)"],["data-nexeno-has-gwztxv1uz",".modal-container.general-popup:has(.photo-metadata, .photo-metadata__loading, .metadata-editor, .metadata-editor__loading, .photo-tags, .photo-tags__loading, .dialog__content>p:only-child)"],["data-nexeno-has-1x80xyg1ux",".modal-container.general-popup.secondary-popup:has(.custom-reminder-modal)"],["data-nexeno-has-gl59p91cp",".v-popper__popper:has(.visibility-scope)"],["data-nexeno-has-9b0e7q17s","body:has(.visibility-scope)"],["data-nexeno-has-51f3x01it","body:has(.language-locale-settings)"],["data-nexeno-has-bjrjkw10j","body:has(main.notifications)"],["data-nexeno-has-dus57316d","body:has(main.server)"],["data-nexeno-has-132ik8o1qo","body:has(#vue-admin-team-folders)"],["data-nexeno-has-1oliwpe11q",".modal-container:has(.team-folders__dialog-options)"],["data-nexeno-has-1pfmb671sv","body:has(main.availability)"],["data-nexeno-has-1ycz9rm1cx","body:has(.content.app-teams)"],["data-nexeno-has-mx6zxwboo","li.action:has(>.action-text)"],["data-nexeno-has-4y3jm35b2","ul:has(>.app-navigation-caption)"],["data-nexeno-has-63indl11y",".modal-container:has(.team-wizard)"],["data-nexeno-has-n0v06o1i4",".modal-container:has(.team-settings-details)"],["data-nexeno-has-l8ronm1r7",".modal-container:has(.entity-picker)"],["data-nexeno-has-1o4125p1og",".file-container:has(.photo-actions--open)"],["data-nexeno-has-i57iha11o","li:has(>.file-container)"],["data-nexeno-has-1ukbq6cvnq",".row:has(>:only-child)"],["data-nexeno-has-p91f411tf",".sort-header:has(.sort_arrow)"]],"classes":{"v-popper__inner":[0,1,13,18,31,56,63,92,110,112],"action":[0,42,142,143,144,146,167,203],"action-button":[0],"team-header__switcher":[1],"app-api-popup":[2],"checkbox-radio-switch":[3,4,127,159,161,162],"general-popup":[5,6,7,8,12,71,74,76,78,80,81,83,85,87,88,89,93,94,98,99,100,108,109,120,121,122,123,127,128,129,140,175,192,193],"modal-container":[6,7,8,12,57,71,74,76,78,80,81,83,85,86,87,88,89,90,91,93,94,98,99,100,101,103,104,105,107,108,109,120,121,122,123,127,128,129,137,138,139,140,141,169,170,172,173,174,175,192,193,200,205,206,207],"secondary-popup":[6,7,8,193],"systemtags-picker__input":[6],"file-request-dialog__form":[7],"office-overview__create-form":[8],"action-checkbox":[9,142],"action-input__form":[10],"manage-collaborators":[11],"selector__search":[12,170],"profile-hover-card":[13],"app-navigation__search":[14,148],"navigation-buttons-container":[14],"app-navigation__body":[15,114],"app-navigation-new":[15],"account-management__navigation":[16],"action-text__text":[17],"app-menu__grid":[18,188],"photos-filters-input":[19,147],"sharing-entry__actions":[20,21,22],"action-item__menutoggle":[21],"sharing-entry__copy":[22],"app-sidebar":[23,24,79,186],"app-sidebar-header__figure":[23,24,25,26],"app-sidebar-header__info":[26],"header-menu__wrapper":[27],"notification-container":[27,28,29,30],"contactsmenu__menu":[27,28,29],"header-menu__content":[28,29],"empty-content":[30,50,51,52,54,181,182],"contact__action__icon":[31],"action-text":[32,142,143,203],"text-menubar":[33],"text-menubar--hide":[34],"files-list__row-icon":[35,38],"files-list__row-mtime":[36,39],"files-list__row-checkbox":[37],"hidden-visually":[37,38,39,189],"v-popper__wrapper":[40,56],"app-navigation-caption":[41,204],"statuses":[44],"panels":[45],"panel--content":[46,48,50],"item-list__entry":[46],"dashboard-widget":[51,52],"center-button":[53],"empty-content__icon":[54],"button-vue":[55,116,117],"modal-wrapper":[57],"ctm-widget-modal":[57],"list-item__wrapper":[58,59],"list-item__wrapper--active":[59],"user-status-online-select__subline":[60],"custom-input":[61],"action-input__icon":[63],"icon-rename":[63],"action-input":[64,142,146],"action-input__container":[65],"input-field__input":[65],"has-value":[65],"activity-app__container":[66],"activity-app__content":[66],"app-discover-post__media":[67],"app-discover":[68],"app-discover-showcase":[68],"talk":[69],"app-settings":[70],"saml":[70],"settings-modal-general-section":[71],"v-select":[72,125,139,163],"select":[72,125],"input-field__label":[72,125,126],"modal__content__empty":[73,74],"item-actions":[73,74],"edit-calendar-modal":[75,76],"proposal-editor__content":[77,78],"unscheduled-tasks-list":[79],"collective-name-and-emoji":[80],"tags-modal__input":[81],"property-repeat__options":[82,83],"add-talk-modal":[84],"general-settings-section":[85],"address-books-section":[87],"note-mode-section-section":[88],"template-picker__list":[89],"editor-hint-modal":[90],"conflict-modal":[91],"alphabetical-variant-icon":[92],"talk_appearance-section":[93],"vue-treeselect":[95],"flex-row":[96],"checkbox-radio-switch--button-variant":[96],"checkbox":[97,149],"text-block-buttons":[100],"modal__content":[101,127,138,139],"headers-list":[101],"modal-mask":[102,106,118,119,136],"message-source":[102],"modal-content":[103,106],"tag-title":[103],"quick-actions-settings":[104],"eventTitle":[106],"delegation-modal":[107],"add-delegates-dialog__select":[108],"revoke-dialog__text":[109],"action--user-bubble":[110],"toggle-button":[111],"collective-selector-popover-content":[112],"page-filter-tags":[113],"page-tags":[113],"new-addressbook-entry":[114],"contact-header__infos":[115],"input-field":[115,126,140,160,168],"plus-icon":[116],"trash-can-outline-icon":[117,165,166],"batch":[118,122],"merging":[119,123],"dialog":[120],"qrcode":[121],"content-details-wrapper":[124],"central-empty-content":[124],"nc-select":[125],"vs--single":[125],"modal__card":[128,136,137],"nc-generic-dialog":[129],"card":[130,131,132,133],"clock-outline-icon":[130],"clock-icon":[131,134],"check-circle-icon":[132,135],"duedate":[133],"due":[134,135],"dialog__content":[140,168,171,192],"file-picker":[141],"action-separator":[144],"recipient-info__details":[145],"vs--open":[147],"app-navigation__content":[148],"check":[151],"timeslot":[151,152],"checkbox-radio-switch--checked":[153,159,162],"activity-frequency__label":[154],"sharing__sub-section":[156,157,158],"notecard":[156],"textarea":[158],"input-field__icon":[160],"material-design-icon__svg":[161,162],"col-12":[164],"infobox":[164],"button-vue--tertiary":[165],"button-vue--vue-tertiary":[166],"action-input__datetimepicker":[167],"poll-editor__wrapper":[169],"audio-dialog__radiogroup":[172],"drafts__empty":[173],"button-update-permission":[174],"basic-info-section":[175],"button-vue--secondary":[176],"button-vue__text":[176],"app-sidebar-tabs":[177,179],"app-sidebar-tabs__nav":[177],"app-sidebar__tab--active":[178],"shared-items-tab":[178],"search-messages-tab":[179],"wrapper":[180],"new-message-form":[180],"collections":[182],"transfer-select-row":[183],"settings-section":[184,185],"federated-cloud__cloud-id":[184],"primary-color__wrapper":[185],"app-details":[186],"app-menu__popover":[188],"unified-search-modal__results":[189],"content":[190,202],"app-photos":[190],"action-radio":[191],"photo-metadata":[192],"photo-metadata__loading":[192],"metadata-editor":[192],"metadata-editor__loading":[192],"photo-tags":[192],"photo-tags__loading":[192],"custom-reminder-modal":[193],"v-popper__popper":[194],"visibility-scope":[194,195],"language-locale-settings":[196],"notifications":[197],"server":[198],"team-folders__dialog-options":[200],"availability":[201],"app-teams":[202],"team-wizard":[205],"team-settings-details":[206],"entity-picker":[207],"file-container":[208,209],"photo-actions--open":[208],"row":[210],"sort-header":[211],"sort_arrow":[211]},"ids":{"rich-workspace":[33,34,43],"ulAnalytics":[48,49],"profile":[58,59],"status-weather":[62],"modal-inner":[86],"settings-section_alias-settings":[94,105],"settings-section_about-settings":[98],"settings-section_privacy":[99],"vue-admin-team-folders":[199]},"tags":{"ul":[0,41,42,47,111,204],"li":[0,9,10,17,32,42,47,58,59,62,64,111,142,143,144,146,167,191,203,209],"input":[3,4,97,149,157,159],"body":[5,16,69,70,190,195,196,197,198,199,201,202],"div":[20,48,49,51,52,53,56,97,145,154,181,183],"*":[20,44,48,56,60,66,113,114,145,148,150,176,187,192,210],"aside":[23,24,79,186],"svg":[24,25],"img":[31,35],"tr":[36],"td":[36],"span":[37,38,39,150],"h2":[44,45],"a":[46,55,58,59],"label":[60,153],"video":[67],"main":[69,70,197,198,201],"p":[95,149,150,152,155,163,171,187,192],"progress":[138],"select":[155],"form":[183],"strong":[187]},"attributes":{"data-nexeno":[0,2,11,19,61,62,73,75,77,82,84],"type":[3,4,97,157,159],"data-nexeno-scrolling":[29],"src":[35],"class":[40],"href":[46],"style":[124]}}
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
