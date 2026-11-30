<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\NexenoTheme\Tests\Unit\Migration;

use PHPUnit\Framework\TestCase;

/**
 * An update from the Apps page runs the update's repair steps in the same PHP request that already loaded the
 * previous version's classes. A step that uses one of the theme's own classes then runs that class's old code,
 * which broke the update to 1.2.0 ("Call to undefined method"). Every update step must therefore use only
 * Nextcloud's interfaces. Install steps run on a fresh install, where no older class can be loaded, so they are
 * not checked.
 */
final class RepairStepIsolationTest extends TestCase {
	public function testUpdateStepsUseNoClassOfTheTheme(): void {
		$info = simplexml_load_file(__DIR__ . '/../../../appinfo/info.xml');
		self::assertNotFalse($info);
		$steps = [];
		foreach (['pre-migration', 'post-migration'] as $phase) {
			foreach ($info->{'repair-steps'}->{$phase}->step ?? [] as $step) {
				$steps[] = (string)$step;
			}
		}
		self::assertNotSame([], $steps, 'the update steps are listed in info.xml');

		foreach ($steps as $class) {
			$file = (new \ReflectionClass($class))->getFileName();
			self::assertIsString($file);
			$own = array_filter(
				// Any reference to the theme's own namespace other than the step's own declaration
				preg_split('/\R/', (string)file_get_contents($file)) ?: [],
				static fn (string $line): bool => str_contains($line, 'OCA\\NexenoTheme\\') && !str_starts_with(trim($line), 'namespace '),
			);
			self::assertSame([], array_values($own), $class . ' must use only Nextcloud\'s interfaces, not the theme\'s own classes');
		}
	}
}
