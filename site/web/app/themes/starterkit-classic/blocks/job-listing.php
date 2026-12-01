<?php
/**
 * Config: job-listing.yaml (section "job-listing" in .sek.yml)
 * Fields:
 *   role          text            scalar string                        -> role heading, via sekeditor_text()
 *   salaryBand    range (dual)    "min,max" string, e.g. "40000,55000"  -> salary band formatted as a range ("£40k-£55k"), NOT a single number;
 *                                                                           bar fill width is computed from the field's own configured min/max
 *                                                                           (job-listing.yaml: 0-100000), mirrored here since the template only
 *                                                                           receives $data, never the field config
 *   contractType  radio           scalar option-value string            -> selected contract-type marker (filled/hollow dot) among full-time/part-time;
 *                                                                           labels mirrored via a small lookup (config option labels aren't available
 *                                                                           in $data)
 *   skills        select          array of option-value strings         -> skills tag row, via foreach; labels mirrored via a small lookup matching
 *                 (multiple)                                              this file's own YAML options, falling back to a Title-Case humanize for
 *                                                                          any value outside the mirrored set
 *   applyLink     link            {label,type,url,page,pageTitle,anchor,target} -> "Apply for this role" pill: href=applyLink.url, label=applyLink.label
 *                                                                                   via sekeditor_text() (only .url/.label read)
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$salaryMin = 0;
$salaryMax = 100000;
$parts = explode(',', $data['salaryBand'] ?? '');
$low = is_numeric($parts[0] ?? null) ? (float) $parts[0] : $salaryMin;
$high = is_numeric($parts[1] ?? null) ? (float) $parts[1] : $salaryMax;
$toK = static fn ($n) => number_format($n / 1000, $n % 1000 === 0 ? 0 : 1) . 'k';
$range = max(1, $salaryMax - $salaryMin);
$leftPct = round(max(0, min(100, ($low - $salaryMin) / $range * 100)), 2);
$widthPct = round(max(0, min(100 - $leftPct, ($high - $low) / $range * 100)), 2);

$contractType = $data['contractType'] ?? '';
$contractLabels = [
    'full-time' => 'Full-time',
    'part-time' => 'Part-time',
];

$skills = is_array($data['skills'] ?? null) ? $data['skills'] : [];
$skillLabels = [
    'sage' => 'Sage',
    'blade' => 'Blade',
    'typescript' => 'TypeScript',
    'wordpress' => 'WordPress',
    'php' => 'PHP',
    'react' => 'React',
];

$applyLink = $data['applyLink'] ?? [];
?>
<section class="bg-[var(--sek-color-surface-variant)]"<?= $sekAttr ?>>
  <div class="mx-auto max-w-[42rem] px-8 py-24">
    <p class="text-[length:var(--sek-font-size-xs)] font-semibold uppercase tracking-[0.18em] text-[color:var(--sek-color-on-surface-variant)]">We're hiring</p>
    <h2 class="mt-3 font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-xl)] font-semibold"><?= sekeditor_text($data['role'] ?? '') ?></h2>
    <div class="mt-6 space-y-4 text-[length:var(--sek-font-size-sm)] text-[color:var(--sek-color-on-surface-variant)]">
      <div>
        <p class="text-[length:var(--sek-font-size-xs)] uppercase tracking-wide text-[color:var(--sek-color-on-surface-variant)]">Salary band</p>
        <div class="mt-2 flex items-center gap-2">
          <span>&pound;<?= esc_html($toK($low)) ?></span>
          <span class="relative h-1.5 flex-1 rounded-full bg-surface">
            <span class="absolute h-1.5 rounded-full bg-[var(--sek-color-outline)]" style="left: <?= esc_html((string) $leftPct) ?>%; width: <?= esc_html((string) $widthPct) ?>%;"></span>
          </span>
          <span>&pound;<?= esc_html($toK($high)) ?></span>
        </div>
      </div>
      <p>
        <span class="text-[color:var(--sek-color-on-surface-variant)]">Contract:</span>
        <?php foreach ($contractLabels as $value => $label): ?>
          &nbsp; <?= esc_html($contractType === $value ? '●' : '○') ?> <?= esc_html($label) ?>
        <?php endforeach; ?>
      </p>
      <?php if (count($skills)): ?>
        <p class="flex flex-wrap items-center gap-1.5">
          <span class="text-[color:var(--sek-color-on-surface-variant)]">Skills:</span>
          <?php foreach ($skills as $skill): ?>
            <span class="rounded-[2px] bg-surface px-2 py-0.5"><?= esc_html($skillLabels[$skill] ?? ucwords(str_replace('-', ' ', $skill))) ?></span>
          <?php endforeach; ?>
        </p>
      <?php endif; ?>
    </div>
    <a href="<?= esc_url($applyLink['url'] ?? '#') ?>" class="mt-6 inline-block rounded-full bg-on-surface px-6 py-2.5 text-[length:var(--sek-font-size-sm)] font-semibold text-surface"><?= sekeditor_text($applyLink['label'] ?? '') ?></a>
  </div>
</section>
