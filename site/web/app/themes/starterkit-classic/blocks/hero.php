<?php
/**
 * Config: hero.yaml (section "hero" in .sek.yml)
 * Fields:
 *   eyebrowIcon    icon          scalar string (icon symbol name)                -> optional accent glyph beside the eyebrow, via icon(); renders nothing for a symbol name outside the curated icon manifest
 *   eyebrow        text          scalar string                                   -> uppercase eyebrow label, via sekeditor_text()
 *   headline       text          scalar string                                   -> H1 display headline, via sekeditor_text()
 *   intro          wysiwyg       scalar string (HTML)                            -> intro paragraph, via sekeditor_text()
 *   backdropImage  image         {id,url,alt,thumbnail}                          -> backdrop image tile, via starterkit_classic_image(); "[ backdrop image ]" placeholder when empty
 *   primaryCta     link          {label,type,url,page,pageTitle,anchor,target}   -> CTA pill: href=primaryCta.url, label=primaryCta.label via sekeditor_text() (only .url/.label read)
 *   sectionPadding block-padding [{breakpoint,start,end}]                        -> section padding-block: mobile entry is the base, desktop entry overrides at >=768px
 *   sectionId      hidden        scalar string (config-set)                      -> section id + padding-scope selector, e.g. id="hero"
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$paddingEntries = is_array($data['sectionPadding'] ?? null) ? $data['sectionPadding'] : [];
$paddingByBreakpoint = [];
foreach ($paddingEntries as $entry) {
    if (! empty($entry['breakpoint'])) {
        $paddingByBreakpoint[$entry['breakpoint']] = $entry;
    }
}
$mobilePad = $paddingByBreakpoint['mobile'] ?? ['start' => '48px', 'end' => '48px'];
$desktopPad = $paddingByBreakpoint['desktop'] ?? $mobilePad;
$heroId = $data['sectionId'] ?? 'hero';
$eyebrowIcon = icon($data['eyebrowIcon'] ?? '');
$backdropImage = $data['backdropImage'] ?? '';
?>
<section id="<?= esc_html($heroId) ?>" class="bg-surface"<?= $sekAttr ?>>
  <style>
    #<?= esc_html($heroId) ?> { padding-block: <?= esc_html($mobilePad['start']) ?> <?= esc_html($mobilePad['end']) ?>; }
    @media (min-width: 768px) {
      #<?= esc_html($heroId) ?> { padding-block: <?= esc_html($desktopPad['start']) ?> <?= esc_html($desktopPad['end']) ?>; }
    }
  </style>
  <div class="mx-auto grid max-w-[72rem] items-center gap-12 px-8 md:grid-cols-[1.1fr_1fr]">
    <div>
      <p class="flex items-center gap-2 text-[length:var(--sek-font-size-xs)] font-semibold uppercase tracking-[0.18em] text-[color:var(--sek-color-on-surface-variant)]">
        <?php if ($eyebrowIcon): ?>
          <?= $eyebrowIcon ?>
        <?php endif; ?>
        <?= sekeditor_text($data['eyebrow'] ?? '') ?>
      </p>
      <h1 class="mt-5 font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-4xl)] font-semibold leading-[1.05]"><?= sekeditor_text($data['headline'] ?? '') ?></h1>
      <div class="mt-6 max-w-md text-[length:var(--sek-font-size-lg)] leading-relaxed text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($data['intro'] ?? '') ?></div>
      <a href="<?= esc_url($data['primaryCta']['url'] ?? '#') ?>" class="mt-8 inline-block rounded-full bg-on-surface px-7 py-3 text-[length:var(--sek-font-size-md)] font-semibold text-surface"><?= sekeditor_text($data['primaryCta']['label'] ?? '') ?></a>
    </div>
    <div class="flex h-80 w-full items-center justify-center overflow-hidden rounded-[4px] bg-[var(--sek-color-surface-variant)] text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]">
      <?php if ($backdropImage): ?>
        <?= starterkit_classic_image($backdropImage, 'full', ['class' => 'h-full w-full object-cover']) ?>
      <?php else: ?>
        [ backdrop image ]
      <?php endif; ?>
    </div>
  </div>
</section>
