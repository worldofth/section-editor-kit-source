<?php
/**
 * Config: feature-highlights.yaml (section "feature-highlights" in .sek.yml)
 * Fields:
 *   eyebrow   text       scalar string                                    -> uppercase label above the heading, via sekeditor_text()
 *   heading   text       scalar string                                    -> section heading, via sekeditor_text()
 *   features  repeater   array of row objects {icon, title, description}  -> 3-column whitespace-grouped grid, one card per row; each row's fields are read flat off the row ($row['icon'] / $row['title'] / $row['description']), never nested under $row['values'][...] (that nesting is children/sections only). icon per row via icon(); degrades to an empty glyph slot for a symbol name outside the curated manifest
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$features = is_array($data['features'] ?? null) ? $data['features'] : [];
?>
<section class="bg-[var(--sek-color-surface-variant)]"<?= $sekAttr ?>>
  <div class="mx-auto max-w-[72rem] px-8 py-24">
    <p class="text-[length:var(--sek-font-size-xs)] font-semibold uppercase tracking-[0.18em] text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($data['eyebrow'] ?? '') ?></p>
    <h2 class="mt-3 font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-2xl)] font-semibold"><?= sekeditor_text($data['heading'] ?? '') ?></h2>
    <div class="mt-12 grid gap-10 md:grid-cols-3">
      <?php foreach ($features as $row): ?>
        <div>
          <div class="flex h-10 w-10 items-center justify-center rounded-[2px] border border-[var(--sek-color-outline-variant)] text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]">
            <?= icon($row['icon'] ?? '') ?>
          </div>
          <p class="mt-4 text-[length:var(--sek-font-size-lg)] font-semibold"><?= sekeditor_text($row['title'] ?? '') ?></p>
          <p class="mt-2 text-[length:var(--sek-font-size-md)] leading-relaxed text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($row['description'] ?? '') ?></p>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>
