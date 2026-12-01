<?php
/**
 * Config: find-us.yaml (section "find-us" in .sek.yml)
 * Fields:
 *   eyebrow      text     scalar string               -> uppercase label, via sekeditor_text()
 *   heading      text     scalar string               -> "Fieldwork" heading, via sekeditor_text()
 *   address      address  {formatted,lat,lng,placeId}  -> formatted studio address line, via sekeditor_text() on .formatted
 *                                                           only (.lat/.lng/.placeId are not re-rendered as text --
 *                                                           locationMap owns the geo-visual)
 *   locationMap  map      {lat,lng,address}            -> static map-pin tile, rendered via starterkit_classic_static_map() -- a
 *                                                           network-free render: no Maps JS, no API key, no external
 *                                                           request. Falls back to a "[ map pin ]" placeholder when
 *                                                           lat or lng is absent.
 *   email        email    scalar string                -> mailto link, guarded so an empty field never emits a
 *                                                           broken mailto: href
 *   phone        text     scalar string                -> phone number line, via sekeditor_text()
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$address = is_array($data['address'] ?? null) ? $data['address'] : null;
$locationMap = is_array($data['locationMap'] ?? null) ? $data['locationMap'] : null;
$email = $data['email'] ?? '';
$mapMarkup = $locationMap ? starterkit_classic_static_map($locationMap) : '';
?>
<section class="bg-surface"<?= $sekAttr ?>>
  <div class="mx-auto grid max-w-[72rem] items-center gap-12 px-8 py-24 md:grid-cols-2">
    <div>
      <p class="text-[length:var(--sek-font-size-xs)] font-semibold uppercase tracking-[0.18em] text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($data['eyebrow'] ?? '') ?></p>
      <h2 class="mt-3 font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-2xl)] font-semibold"><?= sekeditor_text($data['heading'] ?? '') ?></h2>
      <?php if ($address): ?>
        <p class="mt-5 text-[length:var(--sek-font-size-md)] leading-relaxed text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($address['formatted'] ?? '') ?></p>
      <?php endif; ?>
      <?php if ($email !== ''): ?>
        <p class="mt-4 text-[length:var(--sek-font-size-md)] text-[color:var(--sek-color-on-surface-variant)]"><a href="mailto:<?= esc_html($email) ?>" class="underline"><?= esc_html($email) ?></a></p>
      <?php endif; ?>
      <p class="text-[length:var(--sek-font-size-md)] text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($data['phone'] ?? '') ?></p>
    </div>
    <div class="flex min-h-64 items-center justify-center rounded-[4px] bg-[var(--sek-color-surface-variant)] text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]">
      <?php if ($mapMarkup): ?>
        <?= $mapMarkup ?>
      <?php else: ?>
        [ map pin ]
      <?php endif; ?>
    </div>
  </div>
</section>
