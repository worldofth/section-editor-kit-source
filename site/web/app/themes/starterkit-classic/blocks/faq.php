<?php
/**
 * Config: faq.yaml (section "faq" in .sek.yml)
 * Fields:
 *   detailTabs  tabs  inner fields nested under tab-handle keys -- $data['detailTabs']['process']['heading'],
 *               NEVER $data['process']['heading']. Tab handles: process, tech, handover, each carrying
 *               heading (text) + body (wysiwyg).
 *
 * Static render only: the tab switch is an intentionally unimplemented interaction -- the rail
 * always shows all three tab labels (process/tech/handover headings), the panel always shows the
 * "process" tab's heading + body.
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$detailTabs = is_array($data['detailTabs'] ?? null) ? $data['detailTabs'] : [];
$process = is_array($detailTabs['process'] ?? null) ? $detailTabs['process'] : [];
$tech = is_array($detailTabs['tech'] ?? null) ? $detailTabs['tech'] : [];
$handover = is_array($detailTabs['handover'] ?? null) ? $detailTabs['handover'] : [];
?>
<section class="bg-surface"<?= $sekAttr ?>>
  <div class="mx-auto grid max-w-[64rem] gap-10 px-8 py-24 sm:grid-cols-[14rem_1fr]">
    <div>
      <p class="text-[length:var(--sek-font-size-xs)] font-semibold uppercase tracking-[0.18em] text-[color:var(--sek-color-on-surface-variant)]">The detail</p>
      <div class="mt-4 space-y-1 text-[length:var(--sek-font-size-md)]">
        <p class="border-l-2 border-on-surface px-4 py-2 font-semibold"><?= sekeditor_text($process['heading'] ?? '') ?></p>
        <p class="px-4 py-2 text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($tech['heading'] ?? '') ?></p>
        <p class="px-4 py-2 text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($handover['heading'] ?? '') ?></p>
      </div>
    </div>
    <div>
      <h2 class="font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-xl)] font-semibold"><?= sekeditor_text($process['heading'] ?? '') ?></h2>
      <div class="mt-3 text-[length:var(--sek-font-size-md)] leading-relaxed text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($process['body'] ?? '') ?></div>
    </div>
  </div>
</section>
