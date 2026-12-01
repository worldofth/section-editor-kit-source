<?php
/**
 * Kitchen-sink (free) section template, classic (plain-PHP) twin of
 * views/blocks/kitchen-sink-free.blade.php.
 *
 * Resolved by SectionRenderer::resolveTemplateFile() when the active render
 * mode is 'classic' (the plugin default; the free Docker site runs the
 * `starterkit-classic` theme): the e2e mu-plugin points `sekeditor/theme_directory`
 * at tests/e2e/fixtures, so templatePath "blocks.kitchen-sink-free" resolves
 * to this file. The Blade twin serves Sage-mode themes through the view
 * location the same mu-plugin adds. Keep the two in step: the kitchen-sink
 * specs assert the same markup against both render paths.
 *
 * Fields (tests/e2e/fixtures/sections/kitchen-sink-free.yaml), via $data:
 *   - heading      (text)
 *   - body_text    (textarea)
 *   - button_label (text)
 * plus the data-dump partial carrying the whole $data record as JSON.
 *
 * Escaping mirrors Blade's `{{ }}` (htmlspecialchars, ENT_QUOTES).
 */

if (! defined('ABSPATH')) {
    exit;
}

$sek_e2e_e = static fn ($value): string => htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?>
<section class="sek-kitchen-sink-free"<?= $sekAttr ?>>
    <?php if (! empty($data['heading'])) : ?>
        <h2 class="sek-kitchen-sink-free__heading"><?= $sek_e2e_e($data['heading']) ?></h2>
    <?php endif; ?>

    <?php if (! empty($data['body_text'])) : ?>
        <div class="sek-kitchen-sink-free__body"><?= $sek_e2e_e($data['body_text']) ?></div>
    <?php endif; ?>

    <?php if (! empty($data['button_label'])) : ?>
        <button type="button" class="sek-kitchen-sink-free__cta"><?= $sek_e2e_e($data['button_label']) ?></button>
    <?php endif; ?>

    <?php include __DIR__ . '/_test-data-dump.php'; ?>
</section>
