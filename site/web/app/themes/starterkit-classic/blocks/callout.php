<?php
/**
 * Config: callout.yaml (section "callout" in .sek.yml)
 * Fields:
 *   embeddedCta    sections (restricted to cta)    [{handle, values: {...}}]                   -> left-column heading + body, from the first embedded cta instance's values.heading / values.description; accessed as $instance['values']['heading'], never $instance['heading']
 *   newsletterForm shortcode                       {tag, atts, content?}                        -> right-column newsletter form, expanded via sekeditor_text() -> do_shortcode(); the render is whatever the stored tag resolves to (a registered form plugin, or the raw [tag]...[/tag] string when unregistered)
 *   primaryLink    link                            {label,type,url,page,pageTitle,anchor,target} -> "Start a project" primary CTA button; only .url/.label read
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$embeddedCta = is_array($data['embeddedCta'] ?? null) ? $data['embeddedCta'] : [];
$ctaInstance = is_array($embeddedCta[0] ?? null) ? $embeddedCta[0] : null;
$ctaValues = is_array($ctaInstance['values'] ?? null) ? $ctaInstance['values'] : [];
$ctaHeading = $ctaValues['heading'] ?? '';
$ctaDescription = $ctaValues['description'] ?? '';
$primaryLink = is_array($data['primaryLink'] ?? null) ? $data['primaryLink'] : [];
$primaryUrl = $primaryLink['url'] ?? '';
$primaryLabel = $primaryLink['label'] ?? '';
$formMarkup = trim(sekeditor_text($data['newsletterForm'] ?? ''));
?>
<section class="bg-on-surface text-surface"<?= $sekAttr ?>>
  <div class="mx-auto grid max-w-[64rem] items-center gap-12 px-8 py-28 md:grid-cols-2">
    <div>
      <?php if ($ctaHeading !== ''): ?>
        <h2 class="font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-3xl)] font-semibold leading-tight"><?= sekeditor_text($ctaHeading) ?></h2>
      <?php endif; ?>
      <?php if ($ctaDescription !== ''): ?>
        <p class="mt-4 text-[length:var(--sek-font-size-lg)] leading-relaxed text-[color:var(--sek-color-outline-variant)]"><?= sekeditor_text($ctaDescription) ?></p>
      <?php endif; ?>
      <?php if ($primaryUrl !== '' || $primaryLabel !== ''): ?>
        <a href="<?= esc_url($primaryUrl !== '' ? $primaryUrl : '#') ?>" class="mt-8 inline-block rounded-full bg-surface px-7 py-3 text-[length:var(--sek-font-size-md)] font-semibold text-on-surface"><?= sekeditor_text($primaryLabel) ?></a>
      <?php endif; ?>
    </div>
    <div class="text-[length:var(--sek-font-size-md)] leading-relaxed text-[color:var(--sek-color-outline-variant)]">
      <?php if ($formMarkup !== ''): ?>
        <?= $formMarkup ?>
      <?php else: ?>
        [ newsletter form ]
      <?php endif; ?>
    </div>
  </div>
</section>
