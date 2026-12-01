<?php

namespace SEKEditor\Tests;

use SEKEditor\ConfigFileManager;

class ConfigFileManagerTest extends \WP_UnitTestCase
{
    private string $themeDir;

    public function setUp(): void
    {
        parent::setUp();

        $this->themeDir = sys_get_temp_dir() . '/sek-cfm-test-' . uniqid();
        mkdir($this->themeDir . '/sections/heroes', 0755, true);
        mkdir($this->themeDir . '/sections/ctas', 0755, true);
        mkdir($this->themeDir . '/post-types', 0755, true);

        file_put_contents($this->themeDir . '/.sek.yml', "postTypes: post-types\nsections: sections\n");

        // Write fixture section YAML files
        $heroYaml = $this->buildSectionYaml('hero', 'Hero Section', 'heroes', [
            ['label' => 'Heading', 'handle' => 'heading', 'type' => 'text'],
            ['label' => 'Subheading', 'handle' => 'subheading', 'type' => 'text'],
            ['label' => 'Image', 'handle' => 'image', 'type' => 'image'],
        ]);
        file_put_contents($this->themeDir . '/sections/heroes/hero.yaml', $heroYaml);

        $ctaYaml = $this->buildSectionYaml('cta', 'Call to Action', 'ctas', [
            ['label' => 'Button Text', 'handle' => 'button_text', 'type' => 'text'],
            ['label' => 'Button URL', 'handle' => 'button_url', 'type' => 'url'],
        ]);
        file_put_contents($this->themeDir . '/sections/ctas/cta.yaml', $ctaYaml);

        // Root-level section (yml extension)
        $simpleYaml = $this->buildSectionYaml('simple', 'Simple Section', 'misc', []);
        file_put_contents($this->themeDir . '/sections/simple.yml', $simpleYaml);

        // Post-type fixture
        $postTypeYaml = "label: Page Config\nfields:\n  - label: Content\n    handle: content\n    type: sections\n    sections:\n      - hero\n      - cta\n";
        file_put_contents($this->themeDir . '/post-types/page.yaml', $postTypeYaml);
        file_put_contents($this->themeDir . '/post-types/post.yml', "label: Post Config\nfields: []\n");
    }

    public function tearDown(): void
    {
        $this->removeDir($this->themeDir);
        parent::tearDown();
    }

    private function removeDir(string $dir): void
    {
        if (!is_dir($dir)) {
            return;
        }
        $items = scandir($dir);
        foreach ($items as $item) {
            if ($item === '.' || $item === '..') {
                continue;
            }
            $path = $dir . '/' . $item;
            if (is_dir($path)) {
                $this->removeDir($path);
            } else {
                unlink($path);
            }
        }
        rmdir($dir);
    }

    /**
     * Builds a realistic section YAML string.
     */
    private function buildSectionYaml(string $handle, string $label, string $category, array $fields): string
    {
        $yaml = "label: {$label}\nhandle: {$handle}\ncategory: {$category}\n";
        if (!empty($fields)) {
            $yaml .= "fields:\n";
            foreach ($fields as $field) {
                $yaml .= "  - label: {$field['label']}\n";
                $yaml .= "    handle: {$field['handle']}\n";
                $yaml .= "    type: {$field['type']}\n";
            }
        }
        return $yaml;
    }

    // -------------------------------------------------------------------------
    // isConfigured()
    // -------------------------------------------------------------------------

    public function test_isConfigured_returns_true_when_sek_yml_exists_with_valid_dirs(): void
    {
        $manager = new ConfigFileManager($this->themeDir);
        $this->assertTrue($manager->isConfigured());
    }

    public function test_isConfigured_returns_false_when_sek_yml_missing(): void
    {
        unlink($this->themeDir . '/.sek.yml');
        $manager = new ConfigFileManager($this->themeDir);
        $this->assertFalse($manager->isConfigured());
    }

    public function test_isConfigured_returns_false_when_sek_yml_references_nonexistent_dirs(): void
    {
        file_put_contents($this->themeDir . '/.sek.yml', "postTypes: nonexistent-post-types\nsections: nonexistent-sections\n");
        $manager = new ConfigFileManager($this->themeDir);
        $this->assertFalse($manager->isConfigured());
    }

    // -------------------------------------------------------------------------
    // listSections()
    // -------------------------------------------------------------------------

    public function test_listSections_discovers_all_yaml_yml_files_recursively(): void
    {
        $manager = new ConfigFileManager($this->themeDir);
        $results = $manager->listSections();

        $paths = array_column($results, 'path');
        // Should find hero.yaml in heroes/, cta.yaml in ctas/, and simple.yml at root
        $this->assertCount(3, $results);
        $this->assertContains('heroes/hero.yaml', $paths);
        $this->assertContains('ctas/cta.yaml', $paths);
        $this->assertContains('simple.yml', $paths);
    }

    public function test_listSections_returns_correct_key_properties(): void
    {
        $manager = new ConfigFileManager($this->themeDir);
        $results = $manager->listSections();

        $byHandle = [];
        foreach ($results as $item) {
            $byHandle[$item['handle']] = $item;
        }

        $this->assertArrayHasKey('hero', $byHandle);
        $this->assertSame('Hero Section', $byHandle['hero']['label']);
        $this->assertSame('heroes', $byHandle['hero']['category']);

        $this->assertArrayHasKey('cta', $byHandle);
        $this->assertSame('Call to Action', $byHandle['cta']['label']);
        $this->assertSame('ctas', $byHandle['cta']['category']);
    }

    public function test_listSections_does_not_discover_files_in_post_types_dir(): void
    {
        $manager = new ConfigFileManager($this->themeDir);
        $results = $manager->listSections();

        $paths = array_column($results, 'path');
        foreach ($paths as $path) {
            $this->assertStringNotContainsString('post-types', $path);
        }
    }

    // -------------------------------------------------------------------------
    // listPostTypes()
    // -------------------------------------------------------------------------

    public function test_listPostTypes_discovers_yaml_and_yml_files(): void
    {
        $manager = new ConfigFileManager($this->themeDir);
        $results = $manager->listPostTypes();

        $paths = array_column($results, 'path');
        $this->assertCount(2, $results);
        $this->assertContains('page.yaml', $paths);
        $this->assertContains('post.yml', $paths);
    }

    public function test_listPostTypes_does_not_recurse_into_subdirectories(): void
    {
        // Create a subdir with a YAML file inside post-types
        mkdir($this->themeDir . '/post-types/sub', 0755, true);
        file_put_contents($this->themeDir . '/post-types/sub/nested.yaml', "label: Nested\n");

        $manager = new ConfigFileManager($this->themeDir);
        $results = $manager->listPostTypes();

        $paths = array_column($results, 'path');
        $this->assertNotContains('sub/nested.yaml', $paths);
        $this->assertCount(2, $results); // Only page.yaml and post.yml
    }

    public function test_listPostTypes_returns_correct_key_properties(): void
    {
        $manager = new ConfigFileManager($this->themeDir);
        $results = $manager->listPostTypes();

        $byPath = [];
        foreach ($results as $item) {
            $byPath[$item['path']] = $item;
        }

        $this->assertArrayHasKey('page.yaml', $byPath);
        $this->assertSame('Page Config', $byPath['page.yaml']['label']);
    }

    // -------------------------------------------------------------------------
    // readFile() / writeFile() round-trip
    // -------------------------------------------------------------------------

    public function test_write_and_read_roundtrip_produces_identical_structure(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $data = [
            'handle'   => 'roundtrip',
            'label'    => 'Round Trip Section',
            'category' => 'tests',
            'fields'   => [
                ['label' => 'Title', 'handle' => 'title', 'type' => 'text'],
                ['label' => 'Body', 'handle' => 'body', 'type' => 'textarea'],
                [
                    'label'  => 'Link',
                    'handle' => 'link',
                    'type'   => 'link',
                    'fields' => [
                        ['label' => 'URL', 'handle' => 'url', 'type' => 'url'],
                        ['label' => 'Text', 'handle' => 'text', 'type' => 'text'],
                    ],
                ],
            ],
        ];

        $manager->writeFile('roundtrip.yaml', $data);

        // Assert the file exists on disk
        $this->assertFileExists($this->themeDir . '/sections/roundtrip.yaml');

        $read = $manager->readFile('roundtrip.yaml');

        $this->assertSame($data, $read);
    }

    public function test_write_and_read_roundtrip_with_optional_properties_omitted(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $data = [
            'handle' => 'minimal',
            'label'  => 'Minimal Section',
            'fields' => [],
        ];

        $manager->writeFile('minimal.yaml', $data);

        $this->assertFileExists($this->themeDir . '/sections/minimal.yaml');

        $read = $manager->readFile('minimal.yaml');

        $this->assertSame($data, $read);
    }

    public function test_writeFile_creates_parent_directories(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $data = ['handle' => 'new-type', 'label' => 'New Type'];
        $manager->writeFile('new-subdir/new-type.yaml', $data);

        $this->assertFileExists($this->themeDir . '/sections/new-subdir/new-type.yaml');
    }

    public function test_writeFile_disk_content_matches_written_data(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $data = ['handle' => 'disk-check', 'label' => 'Disk Check', 'category' => 'misc'];
        $manager->writeFile('disk-check.yaml', $data);

        $absolutePath = $this->themeDir . '/sections/disk-check.yaml';
        $this->assertFileExists($absolutePath);

        // Parse directly from disk and compare
        $onDisk = \Symfony\Component\Yaml\Yaml::parseFile($absolutePath);
        $this->assertSame($data, $onDisk);
    }

    /**
     * Round-trip test for deeply nested content-type-shaped data.
     *
     * Mirrors the structure of `themes/sage/config/post-types/main.yaml`:
     * `fields[0].fields[0].fields[0]` reaches a `sections` field at depth 3,
     * and `fields[0].fields[1].fields[0].options.options[0]` reaches a
     * select-option label at depth 6. This depth is sufficient to expose
     * inline-depth collapse (H3) and verbose sequence layout (H5) regressions
     * in `Yaml::dump()`.
     */
    public function test_writeFile_round_trip_preserves_block_style_for_deeply_nested_content_type_shape(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $data = [
            'preview'         => true,
            'previewDebounce' => 500,
            'fields'          => [
                [
                    'label'  => 'Page Layout',
                    'handle' => 'page_tabs',
                    'type'   => 'tabs',
                    'fields' => [
                        [
                            'label'  => 'Content',
                            'handle' => 'content_tab',
                            'type'   => 'tab',
                            'fields' => [
                                [
                                    'label'    => 'Page Sections',
                                    'handle'   => 'content',
                                    'type'     => 'sections',
                                    'sections' => [
                                        'hero',
                                        'tabs_container',
                                        'cta',
                                    ],
                                ],
                            ],
                        ],
                        [
                            'label'  => 'Settings',
                            'handle' => 'settings_tab',
                            'type'   => 'tab',
                            'fields' => [
                                [
                                    'label'                  => 'Background Color',
                                    'handle'                 => 'bg_color',
                                    'type'                   => 'select',
                                    'triggersPreviewRefresh' => true,
                                    'options'                => [
                                        'options' => [
                                            ['label' => 'White', 'value' => 'bg-white'],
                                            ['label' => 'Slate 50', 'value' => 'bg-slate-50'],
                                            ['label' => 'Blue 50', 'value' => 'bg-blue-50'],
                                        ],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ];

        $manager->writeFile('deep-nested.yaml', $data, 'postTypes');

        $absolutePath = $this->themeDir . '/post-types/deep-nested.yaml';
        $this->assertFileExists($absolutePath);

        $raw = file_get_contents($absolutePath);

        // No flow-style braces — block mapping should extend all the way down.
        // (There are no quoted-string values in this fixture, so any { or } in
        // the raw output would be a true flow-style marker.)
        $this->assertStringNotContainsString('{', $raw, 'Output must not contain flow-style mapping markers');
        $this->assertStringNotContainsString('}', $raw, 'Output must not contain flow-style mapping markers');

        // No expanded sequence-item layout. Symfony's default dumper emits
        // `-\n  key: val` for maps inside sequences; DUMP_COMPACT_NESTED_MAPPING
        // collapses that to `- key: val`. A bare `- ` at end-of-line (followed
        // by a newline and an indented key) is the signature of the expanded
        // form, so assert it never appears.
        $this->assertDoesNotMatchRegularExpression(
            "/^\\s*-\\s*\\n/m",
            $raw,
            'Output must use compact `- key: val` sequence layout, not expanded `-\\n  key: val`'
        );

        // Round-trip parse: the data we get back from disk must structurally
        // match what we wrote, down to every nested key.
        $parsed = \Symfony\Component\Yaml\Yaml::parseFile($absolutePath);
        $this->assertSame($data, $parsed);
    }

    // -------------------------------------------------------------------------
    // deleteFile()
    // -------------------------------------------------------------------------

    public function test_deleteFile_removes_file_from_disk(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->assertFileExists($this->themeDir . '/sections/heroes/hero.yaml');

        $manager->deleteFile('heroes/hero.yaml');

        $this->assertFileDoesNotExist($this->themeDir . '/sections/heroes/hero.yaml');
    }

    public function test_deleteFile_removed_file_no_longer_appears_in_listing(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $manager->deleteFile('heroes/hero.yaml');

        $results = $manager->listSections();
        $paths = array_column($results, 'path');
        $this->assertNotContains('heroes/hero.yaml', $paths);
    }

    public function test_deleteFile_throws_if_file_does_not_exist(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\RuntimeException::class);
        $manager->deleteFile('nonexistent.yaml');
    }

    // -------------------------------------------------------------------------
    // duplicateFile()
    // -------------------------------------------------------------------------

    public function test_duplicateFile_creates_new_file_with_modified_handle(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $newPath = $manager->duplicateFile('heroes/hero.yaml', 'hero-copy');

        $absoluteNew = $this->themeDir . '/sections/' . $newPath;
        $this->assertFileExists($absoluteNew);

        $parsed = \Symfony\Component\Yaml\Yaml::parseFile($absoluteNew);
        $this->assertSame('hero-copy', $parsed['handle']);
    }

    public function test_duplicateFile_original_file_is_unchanged(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $manager->duplicateFile('heroes/hero.yaml', 'hero-copy');

        // Original must still exist
        $this->assertFileExists($this->themeDir . '/sections/heroes/hero.yaml');

        // Original handle must be unchanged
        $original = \Symfony\Component\Yaml\Yaml::parseFile($this->themeDir . '/sections/heroes/hero.yaml');
        $this->assertSame('hero', $original['handle']);
    }

    public function test_duplicateFile_preserves_other_fields(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $newPath = $manager->duplicateFile('heroes/hero.yaml', 'hero-v2');

        $absoluteNew = $this->themeDir . '/sections/' . $newPath;
        $parsed = \Symfony\Component\Yaml\Yaml::parseFile($absoluteNew);

        $this->assertSame('Hero Section', $parsed['label']);
        $this->assertSame('heroes', $parsed['category']);
        $this->assertCount(3, $parsed['fields']);
    }

    public function test_duplicateFile_both_original_and_copy_exist_after(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $newPath = $manager->duplicateFile('heroes/hero.yaml', 'hero-dupe');

        $this->assertFileExists($this->themeDir . '/sections/heroes/hero.yaml');
        $this->assertFileExists($this->themeDir . '/sections/' . $newPath);
    }

    // -------------------------------------------------------------------------
    // renameFile()
    // -------------------------------------------------------------------------

    public function test_renameFile_old_path_no_longer_exists(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $manager->renameFile('heroes/hero.yaml', 'heroes/hero-renamed.yaml');

        $this->assertFileDoesNotExist($this->themeDir . '/sections/heroes/hero.yaml');
    }

    public function test_renameFile_new_path_exists_with_same_content(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $originalContent = file_get_contents($this->themeDir . '/sections/heroes/hero.yaml');
        $manager->renameFile('heroes/hero.yaml', 'heroes/hero-renamed.yaml');

        $this->assertFileExists($this->themeDir . '/sections/heroes/hero-renamed.yaml');
        $newContent = file_get_contents($this->themeDir . '/sections/heroes/hero-renamed.yaml');
        $this->assertSame($originalContent, $newContent);
    }

    public function test_renameFile_creates_parent_directory_if_needed(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $manager->renameFile('heroes/hero.yaml', 'moved/hero.yaml');

        $this->assertFileExists($this->themeDir . '/sections/moved/hero.yaml');
    }

    // -------------------------------------------------------------------------
    // Path traversal rejection
    // -------------------------------------------------------------------------

    public function test_validatePath_rejects_dotdot_at_start(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->readFile('../etc/passwd');
    }

    public function test_validatePath_rejects_absolute_path(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->readFile('/etc/passwd');
    }

    public function test_validatePath_rejects_dotdot_in_middle_of_path(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->readFile('subdir/../../etc/passwd');
    }

    public function test_validatePath_rejects_dotdot_write(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->writeFile('../outside.yaml', ['handle' => 'bad']);
    }

    public function test_validatePath_rejects_dotdot_delete(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->deleteFile('../something.yaml');
    }

    public function test_validatePath_rejects_null_byte(): void
    {
        // Parity with SectionRenderer::containsDangerousToken(), which also
        // rejects '\0'. The .yaml extension is valid so the null-byte check is
        // what must fire; assert on the message to pin that specifically.
        $manager = new ConfigFileManager($this->themeDir);

        try {
            $manager->readFile("hero\0.yaml");
            $this->fail('Expected InvalidArgumentException was not thrown');
        } catch (\InvalidArgumentException $e) {
            $this->assertStringContainsString('Null bytes', $e->getMessage());
        }
    }

    public function test_validatePath_rejects_symlink_escaping_scope(): void
    {
        // Create a symlink inside sections that points outside the scope dir
        $outsideDir = sys_get_temp_dir() . '/sek-outside-' . uniqid();
        mkdir($outsideDir, 0755, true);
        file_put_contents($outsideDir . '/secret.yaml', "secret: data\n");

        $symlinkPath = $this->themeDir . '/sections/escape-link.yaml';

        if (!@symlink($outsideDir . '/secret.yaml', $symlinkPath)) {
            // Symlinks not supported in this environment — skip
            $this->markTestSkipped('Symlink creation not supported in this environment.');
        }

        $manager = new ConfigFileManager($this->themeDir);

        // The symlink target resolves to outside the scope — should be rejected
        try {
            $manager->readFile('escape-link.yaml');
            $this->fail('Expected InvalidArgumentException was not thrown');
        } catch (\InvalidArgumentException $e) {
            $this->assertStringContainsString('escapes', $e->getMessage());
        } finally {
            @unlink($symlinkPath);
            $this->removeDir($outsideDir);
        }
    }

    // -------------------------------------------------------------------------
    // Extension whitelist (.yaml/.yml only) — rsh-4-1
    // -------------------------------------------------------------------------

    public function test_writeFile_rejects_php_extension(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->writeFile('evil.php', ['handle' => 'evil']);
    }

    public function test_writeFile_rejects_txt_extension(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->writeFile('notes.txt', ['handle' => 'notes']);
    }

    public function test_writeFile_rejects_no_extension(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->writeFile('noextension', ['handle' => 'noextension']);
    }

    public function test_writeFile_accepts_yaml_extension_and_actually_writes(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $manager->writeFile('whitelist-check.yaml', ['handle' => 'whitelist-check']);

        $this->assertFileExists($this->themeDir . '/sections/whitelist-check.yaml');
    }

    public function test_writeFile_accepts_yml_extension_and_actually_writes(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $manager->writeFile('whitelist-check.yml', ['handle' => 'whitelist-check']);

        $this->assertFileExists($this->themeDir . '/sections/whitelist-check.yml');
    }

    public function test_writeFile_accepts_uppercase_yaml_extension_case_insensitively(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $manager->writeFile('whitelist-check.YAML', ['handle' => 'whitelist-check']);

        $this->assertFileExists($this->themeDir . '/sections/whitelist-check.YAML');
    }

    public function test_duplicateFile_rejects_non_yaml_source_extension(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->duplicateFile('evil.php', 'hero-copy');
    }

    public function test_renameFile_rejects_non_yaml_target_extension(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        try {
            $manager->renameFile('heroes/hero.yaml', 'heroes/hero.php');
            $this->fail('Expected InvalidArgumentException was not thrown');
        } catch (\InvalidArgumentException $e) {
            // The whitelist rejection must fire before the rename, so the
            // original file is left untouched.
            $this->assertFileExists($this->themeDir . '/sections/heroes/hero.yaml');
        }
    }

    public function test_readFile_rejects_non_yaml_extension(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->readFile('heroes/hero.php');
    }

    public function test_deleteFile_rejects_non_yaml_extension(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->deleteFile('heroes/hero.txt');
    }

    // -------------------------------------------------------------------------
    // Post-type scope
    // -------------------------------------------------------------------------

    public function test_readFile_post_type_scope(): void
    {
        $manager = new ConfigFileManager($this->themeDir);
        $data = $manager->readFile('page.yaml', 'postTypes');

        $this->assertIsArray($data);
        $this->assertSame('Page Config', $data['label']);
    }

    public function test_writeFile_post_type_scope_roundtrip(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $data = ['label' => 'New Post Type', 'fields' => []];
        $manager->writeFile('custom.yaml', $data, 'postTypes');

        $this->assertFileExists($this->themeDir . '/post-types/custom.yaml');

        $read = $manager->readFile('custom.yaml', 'postTypes');
        $this->assertSame($data, $read);
    }

    public function test_deleteFile_post_type_scope(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $manager->deleteFile('page.yaml', 'postTypes');

        $this->assertFileDoesNotExist($this->themeDir . '/post-types/page.yaml');
    }

    public function test_validatePath_rejects_traversal_in_post_type_scope(): void
    {
        $manager = new ConfigFileManager($this->themeDir);

        $this->expectException(\InvalidArgumentException::class);
        $manager->readFile('../sections/hero.yaml', 'postTypes');
    }

    // -------------------------------------------------------------------------
    // H3: ParseException swallow sites now register admin notices (bsh-2-1)
    // -------------------------------------------------------------------------

    /**
     * Constructor: a malformed .sek.yml registers an admin notice and does NOT
     * silently swallow the parse failure.
     */
    public function test_malformed_sek_yml_triggers_admin_notice(): void
    {
        $countBefore = isset($GLOBALS['wp_filter']['admin_notices'])
            ? array_sum(array_map('count', $GLOBALS['wp_filter']['admin_notices']->callbacks))
            : 0;

        // Overwrite the valid .sek.yml with malformed YAML.
        file_put_contents($this->themeDir . '/.sek.yml', "key: value\n  bad indent: broken\n\ttab: mixed");

        new ConfigFileManager($this->themeDir);

        $countAfter = isset($GLOBALS['wp_filter']['admin_notices'])
            ? array_sum(array_map('count', $GLOBALS['wp_filter']['admin_notices']->callbacks))
            : 0;
        $this->assertGreaterThan($countBefore, $countAfter);

        // Capture output and assert the basename (not the absolute path) appears.
        ob_start();
        do_action('admin_notices');
        $out = ob_get_clean();

        $this->assertStringContainsString('.sek.yml', $out);

        // Regression pin: the operator-facing prefix our code composes must use
        // the basename form. The notice text is esc_html'd, so compare against the
        // escaped form of the literal composed prefix. This fails if the prefix
        // regresses from basename($absolutePath) to $absolutePath, without
        // colliding with Symfony's trailing absolute-path text in getMessage().
        $this->assertStringContainsString(
            esc_html('Section Editor Kit: Failed to parse ".sek.yml"'),
            $out
        );
    }

    /**
     * listSections(): a malformed section YAML registers an admin notice; the
     * valid section beside it still returns, and the continue still skips the
     * malformed file (return value unchanged).
     */
    public function test_malformed_section_yaml_triggers_admin_notice(): void
    {
        // Write a malformed section alongside the existing valid sections.
        file_put_contents($this->themeDir . '/sections/bad-section.yaml', "key: value\n  bad indent: broken\n\ttab: mixed");

        $manager = new ConfigFileManager($this->themeDir);

        $countBefore = isset($GLOBALS['wp_filter']['admin_notices'])
            ? array_sum(array_map('count', $GLOBALS['wp_filter']['admin_notices']->callbacks))
            : 0;

        $results = $manager->listSections();

        // A notice was registered during listSections().
        $countAfter = isset($GLOBALS['wp_filter']['admin_notices'])
            ? array_sum(array_map('count', $GLOBALS['wp_filter']['admin_notices']->callbacks))
            : 0;
        $this->assertGreaterThan($countBefore, $countAfter);

        // The valid sections (hero, cta, simple) are still returned.
        $paths = array_column($results, 'path');
        $this->assertNotContains('bad-section.yaml', $paths);
        $this->assertCount(3, $results);

        // Capture output: basename present, absolute theme-dir path absent.
        ob_start();
        do_action('admin_notices');
        $out = ob_get_clean();

        $this->assertStringContainsString('bad-section.yaml', $out);

        // Regression pin: the operator-facing prefix our code composes must use
        // the basename form. The notice text is esc_html'd, so compare against the
        // escaped form of the literal composed prefix. This fails if the prefix
        // regresses from basename($absolutePath) to $absolutePath, without
        // colliding with Symfony's trailing absolute-path text in getMessage().
        $this->assertStringContainsString(
            esc_html('Section Editor Kit: Failed to parse section config "bad-section.yaml"'),
            $out
        );
    }

    /**
     * listPostTypes(): a malformed post-type YAML registers an admin notice; the
     * valid post-type beside it still returns, and the continue still skips the
     * malformed file (return value unchanged).
     */
    public function test_malformed_post_type_yaml_triggers_admin_notice(): void
    {
        // Write a malformed post-type alongside the existing valid ones.
        file_put_contents($this->themeDir . '/post-types/bad-type.yaml', "key: value\n  bad indent: broken\n\ttab: mixed");

        $manager = new ConfigFileManager($this->themeDir);

        $countBefore = isset($GLOBALS['wp_filter']['admin_notices'])
            ? array_sum(array_map('count', $GLOBALS['wp_filter']['admin_notices']->callbacks))
            : 0;

        $results = $manager->listPostTypes();

        // A notice was registered during listPostTypes().
        $countAfter = isset($GLOBALS['wp_filter']['admin_notices'])
            ? array_sum(array_map('count', $GLOBALS['wp_filter']['admin_notices']->callbacks))
            : 0;
        $this->assertGreaterThan($countBefore, $countAfter);

        // The valid post-types (page, post) are still returned; bad-type is skipped.
        $paths = array_column($results, 'path');
        $this->assertNotContains('bad-type.yaml', $paths);
        $this->assertCount(2, $results);

        // Capture output: basename present, absolute theme-dir path absent.
        ob_start();
        do_action('admin_notices');
        $out = ob_get_clean();

        $this->assertStringContainsString('bad-type.yaml', $out);

        // Regression pin: the operator-facing prefix our code composes must use
        // the basename form. The notice text is esc_html'd, so compare against the
        // escaped form of the literal composed prefix. This fails if the prefix
        // regresses from basename($absolutePath) to $absolutePath, without
        // colliding with Symfony's trailing absolute-path text in getMessage().
        $this->assertStringContainsString(
            esc_html('Section Editor Kit: Failed to parse post-type config "bad-type.yaml"'),
            $out
        );
    }
}
