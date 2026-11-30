<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\NexenoTheme\Tests\Unit\Service;

use OCA\NexenoTheme\Service\CoreTheming;
use OCP\Config\IUserConfig;
use OCP\IConfig;
use PHPUnit\Framework\TestCase;

final class CoreThemingTest extends TestCase {
	private function withEnabledThemes(string $raw): CoreTheming {
		$config = $this->createStub(IConfig::class);
		$config->method('getUserValue')->willReturnMap([
			['alice', 'theming', 'enabled-themes', '', $raw],
		]);
		return new CoreTheming($this->createStub(IUserConfig::class), $config);
	}

	public function testEnabledThemesDefaultsWhenUnset(): void {
		self::assertSame(['default'], $this->withEnabledThemes('')->enabledThemes('alice'));
	}

	public function testEnabledThemesDefaultsWhenInvalidOrEmpty(): void {
		self::assertSame(['default'], $this->withEnabledThemes('not json')->enabledThemes('alice'));
		self::assertSame(['default'], $this->withEnabledThemes('[]')->enabledThemes('alice'));
		self::assertSame(['default'], $this->withEnabledThemes('"dark"')->enabledThemes('alice'));
	}

	public function testEnabledThemesReadsUserChoice(): void {
		self::assertSame(['dark', 'opendyslexic'], $this->withEnabledThemes('["dark","opendyslexic"]')->enabledThemes('alice'));
	}

	public function testBodyThemesReplacesUserThemesWithVariant(): void {
		self::assertSame(['light'], $this->withEnabledThemes('["dark","opendyslexic-off"]')->bodyThemes('alice', 'light'));
	}

	public function testBodyThemesPassesHighContrastOnAsAMarker(): void {
		// The browser turns it into the one theme <body> gets: the chosen dark-highcontrast, which decides over Light.
		self::assertSame(['light', 'dark-highcontrast'], $this->withEnabledThemes('["dark-highcontrast"]')->bodyThemes('alice', 'light'));
	}

	public function testChosenHighContrast(): void {
		self::assertSame('dark-highcontrast', $this->withEnabledThemes('["dark-highcontrast"]')->chosenHighContrast('alice'));
		self::assertSame('light-highcontrast', $this->withEnabledThemes('["light-highcontrast","opendyslexic"]')->chosenHighContrast('alice'));
		self::assertNull($this->withEnabledThemes('["dark","opendyslexic"]')->chosenHighContrast('alice'));
		self::assertNull($this->withEnabledThemes('')->chosenHighContrast('alice'));
		// Stored by hand or by another app: not a list of strings.
		self::assertNull($this->withEnabledThemes('[7,["dark-highcontrast"]]')->chosenHighContrast('alice'));
	}

	public function testBodyThemesKeepsOpenDyslexicFont(): void {
		self::assertSame(['dark', 'opendyslexic'], $this->withEnabledThemes('["light","opendyslexic"]')->bodyThemes('alice', 'dark'));
	}

	public function testBodyThemesForSystemUsesNextcloudDefaultTheme(): void {
		self::assertSame(['default', 'opendyslexic'], $this->withEnabledThemes('["dark","opendyslexic"]')->bodyThemes('alice', 'system'));
	}

	public function testBodyThemesWhenOffReturnsUserThemesUnchanged(): void {
		self::assertSame(['dark', 'opendyslexic'], $this->withEnabledThemes('["dark","opendyslexic"]')->bodyThemes('alice', 'off'));
	}
}
