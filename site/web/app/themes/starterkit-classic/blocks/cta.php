<?php
/**
 * Config: cta.yaml (section "cta" in .sek.yml)
 * Reachable only via callout.yaml's embeddedCta picker, not the top-level showcase
 * list. When embedded in callout, this template is never invoked -- callout reads
 * $instance['values']['heading']/['description'] directly. This template only
 * renders when cta is added as a standalone section.
 * Fields:
 *   heading      text      scalar string -> heading, via sekeditor_text()
 *   description  textarea  scalar string -> supporting copy, via sekeditor_text()
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}
?>
<section class="bg-surface"<?= $sekAttr ?>>
  <div class="mx-auto max-w-[48rem] px-8 py-16 text-center">
    <?php if (($data['heading'] ?? '') !== ''): ?>
      <h2 class="font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-2xl)] font-semibold leading-tight"><?= sekeditor_text($data['heading'] ?? '') ?></h2>
    <?php endif; ?>
    <?php if (($data['description'] ?? '') !== ''): ?>
      <p class="mt-4 text-[length:var(--sek-font-size-lg)] leading-relaxed text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($data['description'] ?? '') ?></p>
    <?php endif; ?>
  </div>
</section>
