<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\NexenoTheme\Migration;

use OCP\Config\IUserConfig;
use OCP\IConfig;
use OCP\Migration\IOutput;
use OCP\Migration\IRepairStep;

/**
 * Older versions of the theme kept a backup of each user's own Nextcloud background and colours. This gives
 * them back once, during the app update, instead of checking for a backup on every page load.
 *
 * Self-contained on purpose: an update from the Apps page runs this step in the same PHP request that already
 * loaded the previous version's classes, and PHP never reloads a class. Calling the theme's own services here
 * would run their old code (an update to 1.2.0 failed that way with "Call to undefined method"). So this step
 * uses only Nextcloud's interfaces and its own key names, and must stay that way;
 * tests/Unit/Migration/RepairStepIsolationTest.php checks it.
 */
class RestoreOldBackups implements IRepairStep {
	public const APP_ID = 'nexeno_theme';
	public const BACKED_UP = 'bg_backed_up';
	/** The theme's backup key => the Nextcloud theming key it was taken from */
	public const BACKUPS = [
		'bg_backup_image' => 'background_image',
		'bg_backup_color' => 'background_color',
		'bg_backup_primary' => 'primary_color',
		'bg_backup_themes' => 'enabled-themes',
	];
	private const THEMING = 'theming';

	public function __construct(
		private IUserConfig $userConfig,
		private IConfig $config,
	) {
	}

	public function getName(): string {
		return 'Give back the appearance backups of older Nexeno theme versions';
	}

	public function run(IOutput $output): void {
		$restored = $this->restoreAll();
		if ($restored > 0) {
			$output->info(sprintf('Restored the original appearance of %d user(s).', $restored));
		}
	}

	/**
	 * Gives back the backups older versions kept, for every user who still has one.
	 *
	 * @return int How many users got their appearance back.
	 */
	public function restoreAll(): int {
		$userIds = array_keys($this->userConfig->getValuesByUsers(self::APP_ID, self::BACKED_UP));
		foreach ($userIds as $userId) {
			// PHP turns numeric user ids used as array keys into ints.
			$this->restore((string)$userId);
		}
		return count($userIds);
	}

	/**
	 * Undoes the theming values older versions of the theme wrote for the user.
	 */
	public function restore(string $userId): void {
		if (!$this->userConfig->getValueBool($userId, self::APP_ID, self::BACKED_UP, false)) {
			return;
		}
		foreach (self::BACKUPS as $backupKey => $themingKey) {
			$value = $this->userConfig->getValueString($userId, self::APP_ID, $backupKey, '');
			if ($value === '') {
				$this->config->deleteUserValue($userId, self::THEMING, $themingKey);
			} else {
				$this->config->setUserValue($userId, self::THEMING, $themingKey, $value);
			}
			$this->userConfig->deleteUserConfig($userId, self::APP_ID, $backupKey);
		}
		$this->userConfig->deleteUserConfig($userId, self::APP_ID, self::BACKED_UP);

		$version = (int)$this->config->getUserValue($userId, self::THEMING, 'userCacheBuster', '0');
		$this->config->setUserValue($userId, self::THEMING, 'userCacheBuster', (string)($version + 1));
	}
}
