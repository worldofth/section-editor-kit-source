<?php
/**
 * Config: pricing.yaml (section "pricing" in .sek.yml)
 * Fields:
 *   eyebrow       text                    scalar string                                  -> uppercase label, via sekeditor_text()
 *   heading       text                    scalar string                                  -> section heading, via sekeditor_text()
 *   periodToggle  button-group (single)   scalar option-value string ("per-project" |     -> two-pill period label, current selection highlighted;
 *                                           "monthly-retainer")                              labels mirrored via a small lookup ($data only holds the
 *                                                                                             stored value, never the field config's option labels)
 *   plans         repeater                array of row objects {planName, price, popular, -> 3-up plan columns. Row access is flat ($row['planName'] etc.),
 *                                           included, accentColor, cta}                       never nested under 'values' -- that nesting is
 *                                                                                             children/sections only
 *
 * plans row sub-fields:
 *   planName     text                  scalar string
 *   price        number                scalar string, may be empty ("") -- falls back to a static "Custom" label rather than rendering an empty/zero price
 *   popular      switch                scalar string "true"/"false", NOT a native bool -- a naive truthy check (`$row['popular'] ? ... : ...`) is WRONG
 *                                       here, since the string "false" is itself PHP-truthy. Compare with strict equality instead:
 *                                       `$row['popular'] === true || $row['popular'] === 'true'`.
 *   included     checkbox              array of option-value strings, via foreach; labels mirrored via a small lookup matching this file's own YAML options
 *   accentColor  color                 hex string -> threaded as the card's background fill only on the popular=true plan; other plans stay plain/bordered
 *   cta          link                  {label, type, url, page, pageTitle, anchor, target} -> href=cta.url, label=cta.label via sekeditor_text() (only .url/.label read)
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$plans = is_array($data['plans'] ?? null) ? $data['plans'] : [];
$periodLabels = [
    'per-project' => 'Per project',
    'monthly-retainer' => 'Monthly retainer',
];
$periodToggle = $data['periodToggle'] ?? 'per-project';
$includedLabels = [
    'discovery' => 'Discovery',
    'design' => 'Design',
    'build' => 'Build',
    'care-3-month' => '3-month care',
    'everything-in-studio' => 'Everything in Studio',
    'ongoing-retainer' => 'Ongoing retainer',
];
?>
<section class="bg-surface"<?= $sekAttr ?>>
  <div class="mx-auto max-w-[72rem] px-8 py-24">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-[length:var(--sek-font-size-xs)] font-semibold uppercase tracking-[0.18em] text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($data['eyebrow'] ?? '') ?></p>
        <h2 class="mt-3 font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-2xl)] font-semibold"><?= sekeditor_text($data['heading'] ?? '') ?></h2>
      </div>
      <?php if (count($periodLabels)): ?>
        <div class="inline-flex overflow-hidden rounded-[2px] border border-[var(--sek-color-outline-variant)] text-[length:var(--sek-font-size-xs)]">
          <?php foreach ($periodLabels as $value => $label): ?>
            <span class="px-3 py-1 <?= esc_html($periodToggle === $value ? 'bg-on-surface text-surface' : 'text-[color:var(--sek-color-on-surface-variant)]') ?>"><?= esc_html($label) ?></span>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>
    <div class="mt-12 grid gap-8 md:grid-cols-3">
      <?php foreach ($plans as $plan): ?>
        <?php
        $isPopular = ($plan['popular'] ?? false) === true || ($plan['popular'] ?? '') === 'true';
        $price = $plan['price'] ?? '';
        $priceDisplay = ($price === '' || $price === null) ? 'Custom' : ('&pound;' . number_format((float) $price));
        $included = is_array($plan['included'] ?? null) ? $plan['included'] : [];
        $accentColor = $plan['accentColor'] ?? '';
        $cta = $plan['cta'] ?? [];
        ?>
        <div
          class="flex flex-col <?= esc_html($isPopular ? 'rounded-[4px] p-7' : '') ?>"
          <?php if ($isPopular && $accentColor): ?> style="background-color: <?= sanitize_hex_color($accentColor) ?>;" <?php endif; ?>
        >
          <div class="flex items-center gap-2">
            <p class="text-[length:var(--sek-font-size-lg)] font-semibold"><?= sekeditor_text($plan['planName'] ?? '') ?></p>
            <?php if ($isPopular): ?>
              <span class="rounded-[2px] bg-surface px-2 py-0.5 text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]">Most popular</span>
            <?php endif; ?>
          </div>
          <p class="mt-3 font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-3xl)] font-semibold"><?= $priceDisplay ?></p>
          <ul class="mt-6 flex-1 space-y-2 text-[length:var(--sek-font-size-md)] text-[color:var(--sek-color-on-surface-variant)]">
            <?php foreach ($included as $item): ?>
              <li>&#10003; <?= esc_html($includedLabels[$item] ?? ucwords(str_replace('-', ' ', $item))) ?></li>
            <?php endforeach; ?>
          </ul>
          <a
            href="<?= esc_url($cta['url'] ?? '#') ?>"
            class="mt-6 inline-block text-center text-[length:var(--sek-font-size-sm)] <?= esc_html($isPopular ? 'rounded-full bg-on-surface px-5 py-2.5 font-semibold text-surface' : 'rounded-[4px] border border-[var(--sek-color-outline)] px-5 py-2.5') ?>"
          ><?= sekeditor_text($cta['label'] ?? '') ?></a>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>
