<?php

namespace SEKEditor\Tests;

use SEKEditor\AdminPages;
use SEKEditor\ConfigFileManager;
use SEKEditor\ConfigFormHandler;
use SEKEditor\ConfigTransformer;
use SEKEditor\Tests\Support\EmulatesFieldEntryReconcile;
use Symfony\Component\Yaml\Yaml;

/**
 * Testable subclass that overrides terminate() to prevent exit killing the test runner.
 */
class TestableConfigFormHandler extends ConfigFormHandler
{
    public bool $terminated = false;

    protected function terminate(): void
    {
        $this->terminated = true;
    }
}

class ConfigFormHandlerTest extends \WP_UnitTestCase
{
    use EmulatesFieldEntryReconcile;

    private ConfigFileManager $fileManager;
    private TestableConfigFormHandler $handler;
    private int $adminUserId;
    private int $subscriberUserId;

    public function setUp(): void
    {
        parent::setUp();

        // M4: Use a mock ConfigFileManager as the default — most tests create their own mocks anyway
        $this->fileManager = $this->createMock(ConfigFileManager::class);
        $this->handler = new TestableConfigFormHandler($this->fileManager);

        $this->adminUserId = self::factory()->user->create(['role' => 'administrator']);
        $this->subscriberUserId = self::factory()->user->create(['role' => 'subscriber']);
    }

    public function tearDown(): void
    {
        unset(
            $_POST['sekeditor_config_nonce_field'],
            $_POST['sekeditor_config_data'],
            $_POST['sekeditor_config_path'],
            $_POST['sekeditor_config_type'],
            $_POST['sekeditor_config_action'],
            $_POST['sekeditor_config_original_path'],
            $_GET['page'],
            $_GET['notice'],
            $_GET['message']
        );
        parent::tearDown();
    }

    // -------------------------------------------------------------------------
    // Security: nonce verification
    // -------------------------------------------------------------------------

    public function test_handleSubmission_rejects_missing_nonce(): void
    {
        wp_set_current_user($this->adminUserId);
        // No nonce set in $_POST

        $this->expectException(\WPDieException::class);

        $this->handler->handleSubmission();
    }

    public function test_handleSubmission_rejects_invalid_nonce(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_config_nonce_field'] = 'invalid_nonce_value';

        $this->expectException(\WPDieException::class);

        $this->handler->handleSubmission();
    }

    // -------------------------------------------------------------------------
    // Security: capability check
    // -------------------------------------------------------------------------

    public function test_handleSubmission_rejects_unprivileged_user(): void
    {
        wp_set_current_user($this->subscriberUserId);
        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');

        $this->expectException(\WPDieException::class);

        $this->handler->handleSubmission();
    }

    // -------------------------------------------------------------------------
    // JSON validation
    // -------------------------------------------------------------------------

    public function test_handleSubmission_redirects_with_error_for_invalid_json(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']        = '{not valid json';
        $_POST['sekeditor_config_type']        = 'section';
        $_POST['sekeditor_config_action']      = 'update';
        $_POST['sekeditor_config_path']        = 'test.yaml';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $this->handler->handleSubmission();

        $this->assertNotNull($redirectUrl, 'Expected a redirect to occur');
        $this->assertStringContainsString('notice=error', $redirectUrl);
        $this->assertStringContainsString('page=sekeditor-config', $redirectUrl);

        // Regression pin (Strings::get('invalidJsonData', ...) wiring): the
        // redirect's `message` param carries the composed sprintf(__()) text,
        // not a stale key or an empty string, so a wrong-key wiring is caught.
        parse_str((string) parse_url($redirectUrl, PHP_URL_QUERY), $query);
        $this->assertStringStartsWith('Invalid JSON data: ', $query['message'] ?? '');
    }

    /**
     * pds-review-full L2: a body that is valid JSON but not an object used to reach
     * editorToConfig(array ...) and throw a TypeError (a 500). It now redirects with
     * the invalidJsonData notice and writes nothing.
     *
     * @dataProvider nonObjectJsonBodies
     */
    public function test_handleSubmission_redirects_with_error_for_a_non_object_json_body(string $body): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']        = $body;
        $_POST['sekeditor_config_type']        = 'section';
        $_POST['sekeditor_config_action']      = 'update';
        $_POST['sekeditor_config_path']        = 'test.yaml';

        $this->fileManager->expects($this->never())->method('writeFile');

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $this->handler->handleSubmission();

        $this->assertNotNull($redirectUrl, 'Expected a redirect to occur');
        $this->assertStringContainsString('notice=error', $redirectUrl);
        parse_str((string) parse_url($redirectUrl, PHP_URL_QUERY), $query);
        $this->assertSame('Invalid JSON data: expected a JSON object', $query['message'] ?? '');
    }

    public static function nonObjectJsonBodies(): array
    {
        return [
            'integer' => ['5'],
            'null'    => ['null'],
            'string'  => ['"a string"'],
            'boolean' => ['true'],
        ];
    }

    // -------------------------------------------------------------------------
    // Missing config data
    // -------------------------------------------------------------------------

    public function test_handleSubmission_redirects_with_composed_message_for_missing_config_data(): void
    {
        wp_set_current_user($this->adminUserId);
        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        // sekeditor_config_data intentionally omitted.
        $_POST['sekeditor_config_type']   = 'section';
        $_POST['sekeditor_config_action'] = 'update';

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $this->handler->handleSubmission();

        $this->assertNotNull($redirectUrl, 'Expected a redirect to occur');
        $this->assertStringContainsString('notice=error', $redirectUrl);

        // Regression pin (Strings::get('missingConfigData') wiring).
        parse_str((string) parse_url($redirectUrl, PHP_URL_QUERY), $query);
        $this->assertSame('Missing config data.', $query['message'] ?? '');
    }

    // -------------------------------------------------------------------------
    // Create flow
    // -------------------------------------------------------------------------

    public function test_handleSubmission_create_calls_writeFile_with_correct_args(): void
    {
        wp_set_current_user($this->adminUserId);

        $data = ['handle' => 'hero', 'label' => 'Hero Section', 'fields' => []];

        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']        = json_encode($data);
        $_POST['sekeditor_config_path']        = 'hero.yaml';
        $_POST['sekeditor_config_type']        = 'section';
        $_POST['sekeditor_config_action']      = 'create';

        $writtenPath = null;
        $writtenData = null;
        $writtenType = null;

        // Use a mock that records calls
        $mock = $this->getMockBuilder(ConfigFileManager::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['listSections', 'listPostTypes', 'writeFile'])
            ->getMock();

        $mock->method('listSections')->willReturn([]);
        $mock->method('listPostTypes')->willReturn([]);
        $mock->expects($this->once())
            ->method('writeFile')
            ->with('hero.yaml', $this->anything(), 'sections')
            ->willReturnCallback(function (string $p, array $d, string $t) use (&$writtenPath, &$writtenData, &$writtenType): void {
                $writtenPath = $p;
                $writtenData = $d;
                $writtenType = $t;
            });

        $handler = new TestableConfigFormHandler($mock);

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $handler->handleSubmission();

        $this->assertSame('hero.yaml', $writtenPath);
        $this->assertEquals(['label' => 'Hero Section', 'handle' => 'hero', 'fields' => []], $writtenData);
        $this->assertSame('sections', $writtenType);

        $this->assertNotNull($redirectUrl);
        $this->assertStringContainsString('notice=saved', $redirectUrl);
        $this->assertStringContainsString('page=sekeditor-config', $redirectUrl);
    }

    public function test_handleSubmission_create_rejects_existing_path(): void
    {
        wp_set_current_user($this->adminUserId);

        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']        = json_encode(['handle' => 'hero']);
        $_POST['sekeditor_config_path']        = 'hero.yaml';
        $_POST['sekeditor_config_type']        = 'section';
        $_POST['sekeditor_config_action']      = 'create';

        $mock = $this->getMockBuilder(ConfigFileManager::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['listSections', 'writeFile'])
            ->getMock();

        $mock->method('listSections')->willReturn([
            ['path' => 'hero.yaml', 'handle' => 'hero', 'label' => 'Hero', 'category' => null],
        ]);
        $mock->expects($this->never())->method('writeFile');

        $handler = new TestableConfigFormHandler($mock);

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $handler->handleSubmission();

        $this->assertNotNull($redirectUrl);
        $this->assertStringContainsString('notice=error', $redirectUrl);

        // Regression pin (Strings::get('configFileAlreadyExists') wiring).
        parse_str((string) parse_url($redirectUrl, PHP_URL_QUERY), $query);
        $this->assertSame('A config file already exists at the specified path.', $query['message'] ?? '');
    }

    // -------------------------------------------------------------------------
    // Update flow
    // -------------------------------------------------------------------------

    public function test_handleSubmission_update_calls_writeFile_with_correct_args(): void
    {
        wp_set_current_user($this->adminUserId);

        $data = ['handle' => 'cta', 'label' => 'CTA', 'fields' => []];

        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']        = json_encode($data);
        $_POST['sekeditor_config_path']        = 'cta.yaml';
        $_POST['sekeditor_config_type']        = 'section';
        $_POST['sekeditor_config_action']      = 'update';

        $mock = $this->getMockBuilder(ConfigFileManager::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['writeFile'])
            ->getMock();

        $mock->expects($this->once())
            ->method('writeFile')
            ->with('cta.yaml', $data, 'sections');

        $handler = new TestableConfigFormHandler($mock);

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $handler->handleSubmission();

        $this->assertNotNull($redirectUrl);
        $this->assertStringContainsString('notice=saved', $redirectUrl);
    }

    // -------------------------------------------------------------------------
    // Path change flow
    // -------------------------------------------------------------------------

    public function test_handleSubmission_update_with_path_change_calls_renameFile_then_writeFile(): void
    {
        wp_set_current_user($this->adminUserId);

        $data = ['handle' => 'hero-renamed', 'label' => 'Hero Renamed', 'fields' => []];

        $_POST['sekeditor_config_nonce_field']  = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']         = json_encode($data);
        $_POST['sekeditor_config_path']         = 'hero-renamed.yaml';
        $_POST['sekeditor_config_type']         = 'section';
        $_POST['sekeditor_config_action']       = 'update';
        $_POST['sekeditor_config_original_path'] = 'hero.yaml';

        $callOrder = [];

        $mock = $this->getMockBuilder(ConfigFileManager::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['renameFile', 'writeFile'])
            ->getMock();

        $mock->expects($this->once())
            ->method('renameFile')
            ->with('hero.yaml', 'hero-renamed.yaml', 'sections')
            ->willReturnCallback(function () use (&$callOrder): void {
                $callOrder[] = 'rename';
            });

        $mock->expects($this->once())
            ->method('writeFile')
            ->with('hero-renamed.yaml', $data, 'sections')
            ->willReturnCallback(function () use (&$callOrder): void {
                $callOrder[] = 'write';
            });

        $handler = new TestableConfigFormHandler($mock);

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $handler->handleSubmission();

        $this->assertSame(['rename', 'write'], $callOrder, 'renameFile must be called before writeFile');
        $this->assertNotNull($redirectUrl);
        $this->assertStringContainsString('notice=saved', $redirectUrl);
    }

    /**
     * pds-4-review M2d: saving a starter section from the section config editor
     * keeps its top-level `description:`. The posted payload is the flat shape
     * the editor serialises when no top-level value is orphaned: the
     * ConfigTransformer::configToEditor() values of the real starter YAML plus
     * `_filePath`, with the description held by the Description field.
     */
    public function test_handleSubmission_update_preserves_a_starter_section_description(): void
    {
        wp_set_current_user($this->adminUserId);

        $yaml = \Symfony\Component\Yaml\Yaml::parseFile(dirname(__DIR__) . '/starter/sections/sek-hero.yaml');
        $this->assertIsString($yaml['description'] ?? null);

        $editorData = (new ConfigTransformer())->configToEditor($yaml, 'section');
        $editorData['_filePath'] = 'sek-hero.yaml';

        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']        = wp_slash(json_encode($editorData));
        $_POST['sekeditor_config_path']        = 'sek-hero.yaml';
        $_POST['sekeditor_config_type']        = 'section';
        $_POST['sekeditor_config_action']      = 'update';

        $written = null;
        $mock = $this->getMockBuilder(ConfigFileManager::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['writeFile'])
            ->getMock();
        $mock->expects($this->once())
            ->method('writeFile')
            ->willReturnCallback(function (string $path, array $config, string $type) use (&$written): void {
                $written = $config;
            });

        $handler = new TestableConfigFormHandler($mock);
        add_filter('wp_redirect', fn () => false);

        $handler->handleSubmission();

        $this->assertIsArray($written);
        $this->assertSame($yaml['description'], $written['description'] ?? null, 'The saved config must keep the description');
        $this->assertSame($yaml['label'], $written['label']);
        $this->assertSame($yaml['handle'], $written['handle']);
        $this->assertCount(count($yaml['fields']), $written['fields']);
    }

    // -------------------------------------------------------------------------
    // Wrapped payload: top-level keys with no editor field (pds-4.5-1)
    // -------------------------------------------------------------------------
    //
    // HiddenInput.tsx posts `{ "$sekWrapper": true, "values": …, "lostValues": … }`
    // whenever the config has a top-level key the editor has no field for. Before
    // pds-4.5-1 the handler passed that wrapper to editorToConfig() unread, which
    // wrote `fields: []` and nothing else (pds-4-review observation).

    /**
     * Posts $payload through handleSubmission() and returns the config array
     * handed to ConfigFileManager::writeFile().
     */
    private function submitAndCaptureWrite(array $payload, string $type, string $path): array
    {
        wp_set_current_user($this->adminUserId);

        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']        = wp_slash(wp_json_encode($payload));
        $_POST['sekeditor_config_path']        = $path;
        $_POST['sekeditor_config_type']        = $type;
        $_POST['sekeditor_config_action']      = 'update';

        $written = null;
        $mock = $this->getMockBuilder(ConfigFileManager::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['writeFile'])
            ->getMock();
        $mock->expects($this->once())
            ->method('writeFile')
            ->with($path, $this->anything(), $type === 'content-type' ? 'postTypes' : 'sections')
            ->willReturnCallback(function (string $p, array $config) use (&$written): void {
                $written = $config;
            });

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        (new TestableConfigFormHandler($mock))->handleSubmission();

        $this->assertIsArray($written, 'writeFile() must receive the config');
        $this->assertStringContainsString('notice=saved', (string) $redirectUrl);

        return $written;
    }

    public function test_handleSubmission_writes_a_wrapped_section_payload_with_every_field_and_orphan(): void
    {
        $config = [
            'label'      => 'Hero',
            'handle'     => 'hero',
            'category'   => 'content',
            'fields'     => [
                ['label' => 'Heading', 'handle' => 'heading', 'type' => 'text'],
                ['label' => 'Intro', 'handle' => 'intro', 'type' => 'textarea'],
            ],
            'migrations' => [['from' => 'title', 'to' => 'heading']],
        ];
        $values = (new ConfigTransformer())->configToEditor($config, 'section');
        $values['_filePath'] = 'hero.yaml';
        $orphans = ['image' => 'images/hero.png', 'x_custom_note' => 'keep me'];

        $written = $this->submitAndCaptureWrite(
            ['$sekWrapper' => true, 'values' => $values, 'lostValues' => $orphans],
            'section',
            'hero.yaml'
        );

        $this->assertNotSame(['fields' => []], $written, 'The pre-pds-4.5-1 result');
        $this->assertEquals($config + $orphans, $written);
        $this->assertSame('images/hero.png', $written['image']);
        $this->assertSame('keep me', $written['x_custom_note']);
        $this->assertSame(['heading', 'intro'], array_column($written['fields'], 'handle'));
        $this->assertArrayNotHasKey('_filePath', $written);
    }

    public function test_handleSubmission_writes_a_wrapped_post_type_payload_with_every_field_and_orphan(): void
    {
        $config = [
            'preview'         => true,
            'previewDebounce' => 500,
            'fields'          => [
                ['label' => 'Page Sections', 'handle' => 'content', 'type' => 'sections', 'sections' => ['sek-hero']],
                ['label' => 'Subtitle', 'handle' => 'subtitle', 'type' => 'text'],
            ],
            'migrations'      => [['from' => 'old_subtitle', 'to' => 'subtitle']],
        ];
        $values = (new ConfigTransformer())->configToEditor($config, 'content-type');
        $values['_filePath'] = 'page.yaml';
        $orphans = ['sections' => ['sek-hero'], 'x_custom_note' => 'keep me'];

        $written = $this->submitAndCaptureWrite(
            ['$sekWrapper' => true, 'values' => $values, 'lostValues' => $orphans],
            'content-type',
            'page.yaml'
        );

        $this->assertNotSame(['fields' => []], $written, 'The pre-pds-4.5-1 result');
        $this->assertEquals($config + $orphans, $written);
        $this->assertSame(['sek-hero'], $written['sections']);
        $this->assertSame('keep me', $written['x_custom_note']);
        $this->assertArrayNotHasKey('_filePath', $written);
    }

    /**
     * Round trip through the real editor contract: a starter config, given the
     * schema-valid `image:` (sections only) and author keys the editor has no
     * field for, is rendered by AdminPages, split the way the editor's
     * reconcileValues() splits it (keys with a field in the data-config stay in
     * values, every other top-level key becomes a lostValues orphan, missing
     * fields get the editor's empty defaults), wrapped as HiddenInput.tsx
     * wraps it, and posted through handleSubmission(). The written config must
     * equal the original YAML.
     *
     * Field entries are reconciled too (pds-4.5-2), against the field-type
     * forms the page renders in its data-field-types script, as the editor's
     * reconcileSection() does (EmulatesFieldEntryReconcile). The cases with
     * `$fieldKeys` add author keys inside field configs, at the top level and
     * in a repeater's nested field; each must reach its entry's lostValues
     * and be written back at its own depth.
     *
     * The cases with `$appendFields` add whole fields (pds-4.5-3): fields of
     * types with no editor form (auto-uuid, migration-path, section-picker),
     * which the editor posts as lost-value stubs, and children fields whose
     * `sections:` are handle references, at the top level and inside the
     * repeater.
     *
     * Normalisation: map keys are sorted recursively before assertSame. YAML
     * maps are unordered, and the save writes the transformer's canonical key
     * order (known keys first, preserved keys after); list order is compared
     * as-is.
     *
     * @dataProvider roundTripConfigProvider
     */
    public function test_editor_round_trip_writes_back_the_original_yaml(string $starterFile, string $type, array $extraKeys, array $expectedOrphans, array $fieldKeys = [], array $appendFields = []): void
    {
        wp_set_current_user($this->adminUserId);

        $yaml = Yaml::parseFile(dirname(__DIR__) . '/starter/' . $starterFile) + $extraKeys;
        foreach ($appendFields as [$listPath, $newField]) {
            $list = &$yaml;
            foreach ($listPath as $step) {
                $list = &$list[$step];
            }
            $list[] = $newField;
            unset($list);
        }
        foreach ($fieldKeys as [$fieldPath, $key, $value]) {
            $field = &$yaml;
            foreach ($fieldPath as $step) {
                $field = &$field[$step];
            }
            $field[$key] = $value;
            unset($field);
        }
        $path = basename($starterFile);

        $reader = $this->createMock(ConfigFileManager::class);
        $reader->method('readFile')->willReturn($yaml);
        $reader->method('listSections')->willReturn([]);

        $_GET['type'] = $type;
        $_GET['path'] = $path;
        ob_start();
        (new AdminPages($reader))->renderEditPage();
        $output = (string) ob_get_clean();
        unset($_GET['type'], $_GET['path']);

        $this->assertSame(1, preg_match('/<script type="application\/json" data-config>(.*?)<\/script>/s', $output, $configMatch));
        $fields = json_decode($configMatch[1], true)['fields'];
        $this->assertSame(1, preg_match('/<input name="sekeditor_config_data" type="hidden" value="([^"]*)">/', $output, $valueMatch));
        $initial = json_decode(html_entity_decode($valueMatch[1], ENT_QUOTES), true);
        $this->assertIsArray($initial);
        $this->assertSame(1, preg_match('/<script type="application\/json" data-field-types>(.*?)<\/script>/s', $output, $typesMatch));
        $forms = array_column(json_decode($typesMatch[1], true)['fieldTypes'], 'fields', 'handle');
        $this->assertArrayHasKey('repeater', $forms);

        // reconcileValues(): one entry per field (empty default when absent),
        // every top-level key without a field moved to lostValues.
        $values = [];
        foreach ($fields as $field) {
            $default = in_array($field['type'], ['sections', 'repeater'], true) ? [] : '';
            $values[$field['handle']] = $initial[$field['handle']] ?? $default;
        }
        $orphans = array_diff_key($initial, $values);
        $this->assertSame($expectedOrphans, array_keys($orphans), 'The editor shows exactly these keys under Inactive Fields');

        // reconcileSection() on every field entry, recursively.
        $values['content'] = $this->reconcileFieldEntries($values['content'], $forms);
        if ($appendFields !== []) {
            $this->assertNotEmpty(
                array_filter($values['content'], fn (array $entry) => !isset($entry['values'])),
                'A form-less field is posted as the client\'s lost-value stub'
            );
        }
        foreach ($fieldKeys as [$fieldPath, $key, $value]) {
            // ['fields', 2, 'fields', 0] → content[2] → its values.fields[0].
            $list = $values['content'];
            foreach (array_chunk($fieldPath, 2) as $i => [, $index]) {
                $entry = $list[$index];
                $list  = $entry['values']['fields'] ?? [];
            }
            $this->assertSame([$key => $value], $entry['lostValues'] ?? null, "The field's card shows {$key} under its Inactive Fields");
        }

        $written = $this->submitAndCaptureWrite(
            ['$sekWrapper' => true, 'values' => $values, 'lostValues' => $orphans],
            $type,
            $path
        );

        $this->assertSame($this->sortMapKeys($yaml), $this->sortMapKeys($written));
    }

    /**
     * @return array<string, array{0: string, 1: string, 2: array<string, mixed>, 3: list<string>, 4?: list<array{0: list<string|int>, 1: string, 2: mixed}>, 5?: list<array{0: list<string|int>, 1: array<string, mixed>}>}>
     */
    public static function roundTripConfigProvider(): array
    {
        $authorKeys = [
            'x_custom_note' => 'keep me',
            'x_custom_map'  => ['owner' => 'tom', 'tags' => ['a', 'b'], 'count' => 3, 'on' => true],
        ];
        // pds-4.5-re-review M1's four fields at the top level, and a form-less
        // field and a handle-reference children field one level down.
        $formLessAndReferences = fn (array $nestedList) => [
            [['fields'], ['label' => 'Uid', 'handle' => 'uid', 'type' => 'auto-uuid']],
            [['fields'], ['label' => 'Mig', 'handle' => 'mig', 'type' => 'migration-path']],
            [['fields'], ['label' => 'Pick', 'handle' => 'pick', 'type' => 'section-picker', 'sections' => ['sek-hero']]],
            [['fields'], ['label' => 'Kids', 'handle' => 'kids', 'type' => 'children', 'multiple' => true, 'sections' => ['sek-hero']]],
            [$nestedList, ['label' => 'Item Id', 'handle' => 'itemId', 'type' => 'auto-uuid']],
            [$nestedList, ['label' => 'Related', 'handle' => 'related', 'type' => 'children', 'multiple' => true, 'sections' => ['sek-hero', 'sek-feature-highlights']]],
        ];

        return [
            'starter section sek-hero'   => [
                'sections/sek-hero.yaml',
                'section',
                ['image' => 'images/hero-preview.png'] + $authorKeys,
                ['x_custom_note', 'x_custom_map'],
            ],
            'starter post type page'     => [
                'post-types/page.yaml',
                'content-type',
                ['sections' => ['sek-hero']] + $authorKeys,
                ['sections', 'x_custom_note', 'x_custom_map'],
            ],
            'starter section sek-feature-highlights, field-level keys' => [
                'sections/sek-feature-highlights.yaml',
                'section',
                $authorKeys,
                ['x_custom_note', 'x_custom_map'],
                [
                    [['fields', 0], 'x_note', 'keep me'],
                    [['fields', 2, 'fields', 0], 'x_inner', ['owner' => 'tom', 'tags' => ['a', 'b']]],
                ],
            ],
            'starter post type page, field-level key' => [
                'post-types/page.yaml',
                'content-type',
                [],
                [],
                [[['fields', 0], 'x_note', 'keep me']],
            ],
            'starter section sek-feature-highlights, form-less fields and handle references' => [
                'sections/sek-feature-highlights.yaml',
                'section',
                $authorKeys,
                ['x_custom_note', 'x_custom_map'],
                [],
                $formLessAndReferences(['fields', 2, 'fields']),
            ],
            'starter post type page, form-less fields and handle references' => [
                'post-types/page.yaml',
                'content-type',
                [],
                [],
                [],
                [
                    [['fields'], ['label' => 'Rows', 'handle' => 'rows', 'type' => 'repeater', 'fields' => [['label' => 'Cell', 'handle' => 'cell', 'type' => 'text']]]],
                    ...$formLessAndReferences(['fields', 1, 'fields']),
                ],
            ],
        ];
    }

    /**
     * Recursively sorts associative-array keys; lists keep their order.
     */
    private function sortMapKeys(mixed $value): mixed
    {
        if (!is_array($value)) {
            return $value;
        }
        $value = array_map(fn ($v) => $this->sortMapKeys($v), $value);
        if (!array_is_list($value)) {
            ksort($value);
        }
        return $value;
    }

    // -------------------------------------------------------------------------
    // Path validation failure (InvalidArgumentException)
    // -------------------------------------------------------------------------

    public function test_handleSubmission_catches_invalid_argument_exception_and_redirects_with_error(): void
    {
        wp_set_current_user($this->adminUserId);

        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']        = json_encode(['handle' => 'bad']);
        $_POST['sekeditor_config_path']        = '../escape.yaml';
        $_POST['sekeditor_config_type']        = 'section';
        $_POST['sekeditor_config_action']      = 'update';

        $mock = $this->getMockBuilder(ConfigFileManager::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['writeFile'])
            ->getMock();

        $mock->method('writeFile')
            ->willThrowException(new \InvalidArgumentException('Path traversal via ".." is not allowed.'));

        $handler = new TestableConfigFormHandler($mock);

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $handler->handleSubmission();

        $this->assertNotNull($redirectUrl, 'Expected a redirect on InvalidArgumentException');
        $this->assertStringContainsString('notice=error', $redirectUrl);
    }

    // -------------------------------------------------------------------------
    // Config type routing
    // -------------------------------------------------------------------------

    public function test_handleSubmission_sections_redirect_to_sekeditor_config_page(): void
    {
        wp_set_current_user($this->adminUserId);

        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']        = json_encode(['handle' => 'hero']);
        $_POST['sekeditor_config_path']        = 'hero.yaml';
        $_POST['sekeditor_config_type']        = 'section';
        $_POST['sekeditor_config_action']      = 'update';

        $mock = $this->getMockBuilder(ConfigFileManager::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['writeFile'])
            ->getMock();
        $mock->method('writeFile')->willReturnCallback(function (): void {});

        $handler = new TestableConfigFormHandler($mock);

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $handler->handleSubmission();

        $this->assertNotNull($redirectUrl);
        $this->assertStringContainsString('page=sekeditor-config', $redirectUrl);
        $this->assertStringNotContainsString('sekeditor-config-content-types', $redirectUrl);
    }

    public function test_handleSubmission_content_types_redirect_to_sekeditor_config_content_types_page(): void
    {
        wp_set_current_user($this->adminUserId);

        $_POST['sekeditor_config_nonce_field'] = wp_create_nonce('sekeditor_config_nonce');
        $_POST['sekeditor_config_data']        = json_encode(['handle' => 'page']);
        $_POST['sekeditor_config_path']        = 'page.yaml';
        $_POST['sekeditor_config_type']        = 'content-type';
        $_POST['sekeditor_config_action']      = 'update';

        $mock = $this->getMockBuilder(ConfigFileManager::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['writeFile'])
            ->getMock();
        $mock->method('writeFile')->willReturnCallback(function (): void {});

        $handler = new TestableConfigFormHandler($mock);

        $redirectUrl = null;
        add_filter('wp_redirect', function (string $url) use (&$redirectUrl) {
            $redirectUrl = $url;
            return false;
        });

        $handler->handleSubmission();

        $this->assertNotNull($redirectUrl);
        $this->assertStringContainsString('page=sekeditor-config-content-types', $redirectUrl);
    }

    // -------------------------------------------------------------------------
    // renderAdminNotice() — regression pin (Strings::get('configSavedSuccessfully')
    // wiring); this surface had no prior literal-text coverage.
    // -------------------------------------------------------------------------

    public function test_render_admin_notice_shows_composed_success_message_on_saved_notice(): void
    {
        $_GET['page']   = 'sekeditor-config';
        $_GET['notice'] = 'saved';

        ob_start();
        $this->handler->renderAdminNotice();
        $output = ob_get_clean();

        $this->assertStringContainsString('notice-success', $output);
        $this->assertStringContainsString(esc_html('Config saved successfully.'), $output);
    }

    public function test_render_admin_notice_shows_generic_fallback_when_message_param_absent(): void
    {
        $_GET['page']   = 'sekeditor-config';
        $_GET['notice'] = 'error';
        // $_GET['message'] intentionally omitted.

        ob_start();
        $this->handler->renderAdminNotice();
        $output = ob_get_clean();

        $this->assertStringContainsString('notice-error', $output);
        $this->assertStringContainsString(esc_html('An error occurred.'), $output);
    }
}
