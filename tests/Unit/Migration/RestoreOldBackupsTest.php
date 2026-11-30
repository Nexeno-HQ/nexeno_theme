<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\NexenoTheme\Tests\Unit\Migration;

use OCA\NexenoTheme\Migration\RestoreOldBackups;
use OCP\Config\IUserConfig;
use OCP\IConfig;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

final class RestoreOldBackupsTest extends TestCase {
	public function testGivesBackEveryBackupAndSaysHowMany(): void {
		$step = $this->getMockBuilder(RestoreOldBackups::class)
			->setConstructorArgs([$this->createStub(IUserConfig::class), $this->createStub(IConfig::class)])
			->onlyMethods(['restoreAll'])
			->getMock();
		$step->expects(self::once())->method('restoreAll')->willReturn(3);
		$output = $this->createMock(IOutput::class);
		$output->expects(self::once())->method('info')->with('Restored the original appearance of 3 user(s).');

		$step->run($output);
	}

	public function testSaysNothingWhenNoUserHasABackup(): void {
		$userConfig = $this->createStub(IUserConfig::class);
		$userConfig->method('getValuesByUsers')->willReturn([]);
		$output = $this->createMock(IOutput::class);
		$output->expects(self::never())->method('info');

		(new RestoreOldBackups($userConfig, $this->createStub(IConfig::class)))->run($output);
	}

	public function testRestoreAllVisitsEveryUserWithABackup(): void {
		$userConfig = $this->createMock(IUserConfig::class);
		$userConfig->expects(self::once())->method('getValuesByUsers')
			->with(RestoreOldBackups::APP_ID, RestoreOldBackups::BACKED_UP)
			// PHP turns the key '42' into an int; it must still reach restore() as a string.
			->willReturn(['alice' => true, '42' => true]);
		$step = $this->getMockBuilder(RestoreOldBackups::class)
			->setConstructorArgs([$userConfig, $this->createStub(IConfig::class)])
			->onlyMethods(['restore'])
			->getMock();
		$restored = [];
		$step->expects(self::exactly(2))->method('restore')
			->willReturnCallback(static function (string $userId) use (&$restored): void {
				$restored[] = $userId;
			});

		self::assertSame(2, $step->restoreAll());
		self::assertSame(['alice', '42'], $restored);
	}

	public function testRestoreDoesNothingWithoutBackup(): void {
		$userConfig = $this->createMock(IUserConfig::class);
		$userConfig->expects(self::once())->method('getValueBool')
			->with('alice', RestoreOldBackups::APP_ID, RestoreOldBackups::BACKED_UP, false)
			->willReturn(false);
		$userConfig->expects(self::never())->method('deleteUserConfig');
		$config = $this->createMock(IConfig::class);
		$config->expects(self::never())->method('setUserValue');
		$config->expects(self::never())->method('deleteUserValue');

		(new RestoreOldBackups($userConfig, $config))->restore('alice');
	}

	public function testRestorePutsBackOldValuesAndClearsBackup(): void {
		$userConfig = $this->createMock(IUserConfig::class);
		$userConfig->method('getValueBool')->willReturn(true);
		$userConfig->method('getValueString')->willReturnMap([
			['alice', 'nexeno_theme', 'bg_backup_image', '', false, 'custom.jpg'],
			['alice', 'nexeno_theme', 'bg_backup_color', '', false, ''],
			['alice', 'nexeno_theme', 'bg_backup_primary', '', false, '#00679e'],
			['alice', 'nexeno_theme', 'bg_backup_themes', '', false, '["dark"]'],
		]);
		$config = $this->createMock(IConfig::class);
		$config->method('getUserValue')->willReturnMap([['alice', 'theming', 'userCacheBuster', '0', '4']]);

		$set = [];
		$config->method('setUserValue')->willReturnCallback(
			static function (string $user, string $app, string $key, string $value) use (&$set): void {
				$set[$app . '/' . $key] = $value;
			},
		);
		$config->expects(self::once())->method('deleteUserValue')
			->with('alice', 'theming', 'background_color');
		$deleted = [];
		$userConfig->expects(self::exactly(5))->method('deleteUserConfig')->willReturnCallback(
			static function (string $user, string $app, string $key) use (&$deleted): void {
				$deleted[] = $key;
			},
		);

		(new RestoreOldBackups($userConfig, $config))->restore('alice');

		self::assertSame([
			'theming/background_image' => 'custom.jpg',
			'theming/primary_color' => '#00679e',
			'theming/enabled-themes' => '["dark"]',
			'theming/userCacheBuster' => '5',
		], $set);
		self::assertSame(['bg_backup_image', 'bg_backup_color', 'bg_backup_primary', 'bg_backup_themes', 'bg_backed_up'], $deleted);
	}
}
