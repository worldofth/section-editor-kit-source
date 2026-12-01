<?php

namespace SEKEditor\Tests;

use SEKEditor\AdminPages;
use SEKEditor\ConfigFileManager;

/**
 * Testable AdminPages subclass for the field-type loader error-capture tests.
 *
 * Overrides the free-directory and extension-directory seams so each test can point at temp
 * directories rather than the real bundled configs. Exposes a test-only accessor
 * for $fieldTypeLoadErrors (no production caller — not on the AdminPages public
 * surface). Also spies on emitCollisionWarning so tests can assert the existing
 * warning channel is preserved alongside the new error-envelope.
 */
class TestableAdminPagesForLoaderTest extends AdminPages
{
    private string $freeDirOverride = '';
    /** @var list<string> */
    private array $extensionDirsOverride = [];
    /** @var list<string> */
    public array $collisionWarningsEmitted = [];

    protected function terminate(): void
    {
        // no-op: prevent exit() from killing the test runner
    }

    public function setFreeDirForTest(string $dir): void
    {
        $this->freeDirOverride = $dir;
    }

    /**
     * @param list<string> $dirs Extension field-type directories, in registration order.
     */
    public function setExtensionDirsForTest(array $dirs): void
    {
        $this->extensionDirsOverride = $dirs;
    }

    protected function getFieldTypesDirectory(): string
    {
        return $this->freeDirOverride !== '' ? $this->freeDirOverride : parent::getFieldTypesDirectory();
    }

    protected function getExtensionFieldTypesDirectories(): array
    {
        return $this->extensionDirsOverride;
    }

    protected function emitCollisionWarning(string $handle): void
    {
        $this->collisionWarningsEmitted[] = $handle;
    }

    /**
     * Test-only accessor for $fieldTypeLoadErrors.
     * Not added to the AdminPages public API — only used in this test class.
     *
     * @return list<array>
     */
    public function getFieldTypeLoadErrors(): array
    {
        $ref = new \ReflectionProperty(AdminPages::class, 'fieldTypeLoadErrors');
        $ref->setAccessible(true);
        return $ref->getValue($this);
    }

    /**
     * Test-only wrapper for the private loadFieldTypes() method.
     * Exposes it for direct invocation from tests without polluting AdminPages' public surface.
     *
     * @return list<array>
     */
    public function callLoadFieldTypes(): array
    {
        $method = new \ReflectionMethod(AdminPages::class, 'loadFieldTypes');
        $method->setAccessible(true);
        return $method->invoke($this);
    }

    /**
     * Test-only accessor for the private buildSchemaValidator() method.
     * Lets the test fixture build the shared validator in setUp() and pass it to
     * the (now-required) $validator parameter on scanFieldTypesDirectory().
     *
     * @return \Opis\JsonSchema\Validator|null
     */
    public function getValidatorForTest(): ?\Opis\JsonSchema\Validator
    {
        $method = new \ReflectionMethod(AdminPages::class, 'buildSchemaValidator');
        $method->setAccessible(true);
        return $method->invoke($this);
    }
}

/**
 * Tests for AdminPages field-type loader error capture (Phase 4, ftc-4-1).
 *
 * Covers: parse failures, non-array YAML, schema-validation failures,
 * handle collisions, malformed-file skip in mixed premium dirs, and the
 * clean-load happy-path baseline.
 *
 * Each test creates its own temp directory (wiped in tearDown) and never
 * touches the real configs/field-types/ directory.
 */
class AdminPagesFieldTypeLoaderTest extends \WP_UnitTestCase
{
    private TestableAdminPagesForLoaderTest $adminPages;
    private ?\Opis\JsonSchema\Validator $validator;
    /** @var list<string> Temp directories to unlink in tearDown. */
    private array $tempDirs = [];

    public function setUp(): void
    {
        parent::setUp();

        $configFileManager = $this->createMock(ConfigFileManager::class);
        $this->adminPages  = new TestableAdminPagesForLoaderTest($configFileManager);
        // Build the shared validator once for the whole test (matches how
        // loadFieldTypes() amortises validator construction in production).
        $this->validator = $this->adminPages->getValidatorForTest();
    }

    public function tearDown(): void
    {
        foreach ($this->tempDirs as $dir) {
            if (is_dir($dir)) {
                $this->removeDirectory($dir);
            }
        }
        $this->tempDirs = [];
        parent::tearDown();
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    /**
     * Creates a fresh temp directory and registers it for cleanup in tearDown.
     */
    private function makeTempDir(): string
    {
        $dir = sys_get_temp_dir() . '/sek-test-' . uniqid('', true) . '/';
        mkdir($dir, 0755, true);
        $this->tempDirs[] = $dir;
        return $dir;
    }

    /**
     * Recursively removes a directory.
     */
    private function removeDirectory(string $dir): void
    {
        $items = scandir($dir);
        foreach ($items as $item) {
            if ($item === '.' || $item === '..') {
                continue;
            }
            $path = $dir . $item;
            if (is_dir($path)) {
                $this->removeDirectory($path . '/');
            } else {
                @unlink($path);
            }
        }
        @rmdir($dir);
    }

    /**
     * Writes a YAML file to $dir and returns the full path.
     */
    private function writeYaml(string $dir, string $filename, string $content): string
    {
        $path = rtrim($dir, '/') . '/' . $filename;
        file_put_contents($path, $content);
        return $path;
    }

    /**
     * Returns a minimal valid field-type YAML string (all required fields present).
     */
    private function validFieldTypeYaml(string $handle = 'test-field', string $label = 'Test Field'): string
    {
        return <<<YAML
label: $label
handle: $handle
icon: type
description: A test field type.
category: Test
fields: []
YAML;
    }

    /**
     * Invokes the private scanFieldTypesDirectory() method via reflection,
     * passing the shared validator built in setUp().
     *
     * @return array{results: array<string, array>, errors: array<int, array>}
     */
    private function callScanFieldTypesDirectory(string $dir): array
    {
        $method = new \ReflectionMethod(AdminPages::class, 'scanFieldTypesDirectory');
        $method->setAccessible(true);
        return $method->invoke($this->adminPages, $dir, $this->validator);
    }

    // -------------------------------------------------------------------------
    // Test 1: parse failure captured
    // -------------------------------------------------------------------------

    public function test_loadFieldTypes_captures_parse_failure(): void
    {
        $dir = $this->makeTempDir();
        $this->writeYaml($dir, 'bad.yaml', "bad: [unclosed");

        $result = $this->callScanFieldTypesDirectory($dir);

        $this->assertCount(0, $result['results'], 'No results expected for invalid YAML');
        $this->assertCount(1, $result['errors'], 'Expected exactly one error entry');

        $error = $result['errors'][0];
        $this->assertSame('parse', $error['type'], 'Error type must be "parse"');
        $this->assertStringContainsString('bad.yaml', $error['file'], 'Error file must reference the bad file');
        $this->assertNotEmpty($error['error'], 'Error message must be populated');
    }

    // -------------------------------------------------------------------------
    // Test 2: non-array top-level YAML captured
    // -------------------------------------------------------------------------

    public function test_loadFieldTypes_captures_non_array_yaml(): void
    {
        $dir = $this->makeTempDir();
        $this->writeYaml($dir, 'scalar.yaml', "just-a-string\n");

        $result = $this->callScanFieldTypesDirectory($dir);

        $this->assertCount(0, $result['results'], 'No results expected for scalar YAML');
        $this->assertCount(1, $result['errors'], 'Expected exactly one error entry');

        $error = $result['errors'][0];
        $this->assertSame('parse', $error['type'], 'Non-array YAML produces a "parse" error');
        $this->assertStringContainsString('must parse to an array', $error['error'], 'Error message must mention array requirement');
        $this->assertStringContainsString('scalar.yaml', $error['file'], 'Error file must reference scalar.yaml');
    }

    // -------------------------------------------------------------------------
    // Test 3: schema-validation failure captured
    // -------------------------------------------------------------------------

    public function test_loadFieldTypes_captures_schema_validation_failure(): void
    {
        $dir = $this->makeTempDir();
        // Valid YAML syntax, valid array, but missing required 'handle'.
        $this->writeYaml($dir, 'no-handle.yaml', <<<YAML
label: Missing Handle
icon: type
description: A field missing the required handle.
category: Test
fields: []
YAML);

        $result = $this->callScanFieldTypesDirectory($dir);

        $this->assertCount(0, $result['results'], 'No results expected for schema-invalid YAML');
        $this->assertCount(1, $result['errors'], 'Expected exactly one error entry');

        $error = $result['errors'][0];
        $this->assertSame('schema', $error['type'], 'Error type must be "schema"');
        $this->assertArrayHasKey('path', $error, 'Schema errors must carry a JSON Pointer path');
        $this->assertNotEmpty($error['error'], 'Error message must be populated');
        // The missing "handle" property should be identified in the pointer path.
        $this->assertStringContainsString('no-handle.yaml', $error['file'], 'Error file must reference no-handle.yaml');
    }

    // -------------------------------------------------------------------------
    // Test 4: handle collision captured
    // -------------------------------------------------------------------------

    public function test_loadFieldTypes_captures_collision(): void
    {
        $freeDir    = $this->makeTempDir();
        $premiumDir = $this->makeTempDir();

        $this->writeYaml($freeDir, 'my-field.yaml', $this->validFieldTypeYaml('my-field', 'My Field Free'));
        $this->writeYaml($premiumDir, 'my-field.yaml', $this->validFieldTypeYaml('my-field', 'My Field Premium'));

        $this->adminPages->setFreeDirForTest($freeDir);
        $this->adminPages->setExtensionDirsForTest([$premiumDir]);

        $this->adminPages->callLoadFieldTypes();

        $errors = $this->adminPages->getFieldTypeLoadErrors();

        $collisionErrors = array_filter($errors, fn($e) => ($e['type'] ?? '') === 'collision');
        $this->assertCount(1, $collisionErrors, 'Expected exactly one collision error');

        $collision = reset($collisionErrors);
        $this->assertSame('collision', $collision['type']);
        $this->assertSame('my-field', $collision['handle'], 'Collision handle must match');
        $this->assertSame($premiumDir . 'my-field.yaml', $collision['file'], 'Collision must record extension file path');
        $this->assertSame($freeDir . 'my-field.yaml', $collision['otherFile'], 'Collision must record free file path');

        // Verify the existing cross-plugin warning channel is still fired (wp-cross-plugin-hook-contract).
        $this->assertCount(1, $this->adminPages->collisionWarningsEmitted, 'emitCollisionWarning must fire for collision');
        $this->assertSame('my-field', $this->adminPages->collisionWarningsEmitted[0], 'emitCollisionWarning must receive the colliding handle');
    }

    // -------------------------------------------------------------------------
    // Test 5: malformed premium YAML is skipped; valid YAML alongside is kept
    // -------------------------------------------------------------------------

    public function test_loadFieldTypes_skips_malformed_premium_yaml(): void
    {
        $freeDir    = $this->makeTempDir();
        $premiumDir = $this->makeTempDir();

        // No free field types.
        $this->writeYaml($premiumDir, 'bad.yaml', "bad: [unclosed");
        $this->writeYaml($premiumDir, 'good-premium.yaml', $this->validFieldTypeYaml('good-premium', 'Good Premium'));

        $this->adminPages->setFreeDirForTest($freeDir);
        $this->adminPages->setExtensionDirsForTest([$premiumDir]);

        // Must not throw.
        $merged = $this->adminPages->callLoadFieldTypes();

        // The valid YAML's handle must appear in results.
        $handles = array_column($merged, 'handle');
        $this->assertContains('good-premium', $handles, 'Valid premium YAML handle must be in merged results');

        // Exactly one parse error for the malformed file.
        $errors = $this->adminPages->getFieldTypeLoadErrors();
        $parseErrors = array_filter($errors, fn($e) => ($e['type'] ?? '') === 'parse');
        $this->assertCount(1, $parseErrors, 'Expected exactly one parse error for the malformed premium YAML');

        $parseError = reset($parseErrors);
        $this->assertStringContainsString('bad.yaml', $parseError['file'], 'Parse error must reference bad.yaml');
    }

    // -------------------------------------------------------------------------
    // Test 6: clean load produces empty errors
    // -------------------------------------------------------------------------

    public function test_loadFieldTypes_returns_empty_errors_for_clean_load(): void
    {
        $dir = $this->makeTempDir();
        $this->writeYaml($dir, 'text.yaml', $this->validFieldTypeYaml('text', 'Text'));
        $this->writeYaml($dir, 'number.yaml', $this->validFieldTypeYaml('number', 'Number'));

        $this->adminPages->setFreeDirForTest($dir);

        $merged = $this->adminPages->callLoadFieldTypes();

        $this->assertCount(2, $merged, 'Expected two field types to be loaded');
        $this->assertEmpty(
            $this->adminPages->getFieldTypeLoadErrors(),
            'No errors expected when all YAMLs are well-formed'
        );
    }

    // -------------------------------------------------------------------------
    // Test 7: two extension directories merge in registration order
    // -------------------------------------------------------------------------

    public function test_loadFieldTypes_merges_two_extension_directories_in_registration_order(): void
    {
        $freeDir = $this->makeTempDir();
        $extA    = $this->makeTempDir();
        $extB    = $this->makeTempDir();

        $this->writeYaml($freeDir, 'free-one.yaml', $this->validFieldTypeYaml('free-one', 'Free One'));
        $this->writeYaml($extA, 'ext-a.yaml', $this->validFieldTypeYaml('ext-a', 'Ext A'));
        $this->writeYaml($extB, 'ext-b.yaml', $this->validFieldTypeYaml('ext-b', 'Ext B'));
        // Same handle in both extension directories: the later directory wins, silently.
        $this->writeYaml($extA, 'shared.yaml', $this->validFieldTypeYaml('shared', 'Shared From A'));
        $this->writeYaml($extB, 'shared.yaml', $this->validFieldTypeYaml('shared', 'Shared From B'));

        $this->adminPages->setFreeDirForTest($freeDir);
        $this->adminPages->setExtensionDirsForTest([$extA, $extB]);

        $merged = $this->adminPages->callLoadFieldTypes();

        $labelsByHandle = array_column($merged, 'label', 'handle');
        $this->assertSame(['free-one', 'ext-a', 'shared', 'ext-b'], array_keys($labelsByHandle), 'Free first, then each extension directory in registration order');
        $this->assertSame('Shared From B', $labelsByHandle['shared'], 'A later extension directory overrides an earlier one');
        $this->assertEmpty($this->adminPages->collisionWarningsEmitted, 'Extension-over-extension is not a free/extension collision');
        $this->assertEmpty($this->adminPages->getFieldTypeLoadErrors(), 'No collision envelope for extension-over-extension');
    }

    // -------------------------------------------------------------------------
    // Test 8: a missing extension directory is skipped without error
    // -------------------------------------------------------------------------

    public function test_loadFieldTypes_ignores_missing_extension_directory(): void
    {
        $freeDir = $this->makeTempDir();
        $this->writeYaml($freeDir, 'free-one.yaml', $this->validFieldTypeYaml('free-one', 'Free One'));

        $this->adminPages->setFreeDirForTest($freeDir);
        $this->adminPages->setExtensionDirsForTest([sys_get_temp_dir() . '/sek-missing-ext-' . uniqid() . '/']);

        $merged = $this->adminPages->callLoadFieldTypes();

        $this->assertSame(['free-one'], array_column($merged, 'handle'));
        $this->assertEmpty($this->adminPages->getFieldTypeLoadErrors(), 'A missing extension directory is not an error');
    }

    // -------------------------------------------------------------------------
    // Test 9: the default seam reads the published registry
    // -------------------------------------------------------------------------

    public function test_default_seam_reads_directories_from_the_published_registry(): void
    {
        $freeDir = $this->makeTempDir();
        $ext     = $this->makeTempDir();
        $this->writeYaml($freeDir, 'free-one.yaml', $this->validFieldTypeYaml('free-one', 'Free One'));
        $this->writeYaml($ext, 'ext-a.yaml', $this->validFieldTypeYaml('ext-a', 'Ext A'));

        $registry = new \SEKEditor\ExtensionRegistryImpl();
        $registry->register_field_types_directory($ext);

        $hadRegistry = array_key_exists('sekeditor_extension_registry', $GLOBALS);
        $previous    = $GLOBALS['sekeditor_extension_registry'] ?? null;

        // A plain AdminPages (default seam), pointed at the temp free directory.
        $plain = new class($this->createMock(ConfigFileManager::class), $freeDir) extends AdminPages {
            public function __construct(ConfigFileManager $cfm, private string $freeDirForTest)
            {
                parent::__construct($cfm);
            }

            protected function getFieldTypesDirectory(): string
            {
                return $this->freeDirForTest;
            }

            public function load(): array
            {
                $m = new \ReflectionMethod(AdminPages::class, 'loadFieldTypes');
                $m->setAccessible(true);
                return $m->invoke($this);
            }
        };

        try {
            unset($GLOBALS['sekeditor_extension_registry']);
            $this->assertSame(['free-one'], array_column($plain->load(), 'handle'), 'No published registry: free directory only');

            $GLOBALS['sekeditor_extension_registry'] = $registry;
            // Same instance: the cache key includes the directory list, so it misses.
            $this->assertEqualsCanonicalizing(['free-one', 'ext-a'], array_column($plain->load(), 'handle'), 'Published registry: free plus extension directory');
        } finally {
            if ($hadRegistry) {
                $GLOBALS['sekeditor_extension_registry'] = $previous;
            } else {
                unset($GLOBALS['sekeditor_extension_registry']);
            }
        }
    }
}
