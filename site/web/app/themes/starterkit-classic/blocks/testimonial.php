<?php
/**
 * Config: testimonial.yaml (section "testimonial" in .sek.yml)
 * Fields:
 *   quote        wysiwyg          scalar string (HTML)   -> large centred pull-quote, wrapped in literal curly quotes, via sekeditor_text(); rendered in a <div>, not a <p> -- TinyMCE already wraps wysiwyg HTML in its own <p>, which cannot legally nest inside another <p>
 *   attribution  text             scalar string           -> name + company beneath the quote, via sekeditor_text()
 *   portrait     image            {id,url,alt,thumbnail}   -> circular portrait above the quote, via starterkit_classic_image(); "[ portrait ]" placeholder when empty
 *   rating       range (single)   number string            -> star rating rendered "n / 5" with 5 filled/empty glyphs, clamped to 0-5; stored as a plain number string (e.g. "5"), not the dual "min,max" band shape a range field can also produce
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$rating = (int) ($data['rating'] ?? 0);
$rating = max(0, min(5, $rating));
$portrait = $data['portrait'] ?? '';
?>
<section class="bg-surface"<?= $sekAttr ?>>
  <div class="mx-auto max-w-[48rem] px-8 py-28 text-center">
    <div class="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[var(--sek-color-surface-variant)] text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]">
      <?php if ($portrait): ?>
        <?= starterkit_classic_image($portrait, 'thumbnail', ['class' => 'h-full w-full object-cover']) ?>
      <?php else: ?>
        [ portrait ]
      <?php endif; ?>
    </div>
    <div class="mt-8 font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-2xl)] leading-snug">&ldquo;<?= sekeditor_text($data['quote'] ?? '') ?>&rdquo;</div>
    <p class="mt-6 text-[length:var(--sek-font-size-md)] text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($data['attribution'] ?? '') ?></p>
    <p class="mt-2 text-[length:var(--sek-font-size-sm)] text-[color:var(--sek-color-on-surface-variant)]">
      <?php for ($i = 0; $i < 5; $i++): ?>
        <span aria-hidden="true"><?= esc_html($i < $rating ? '■' : '□') ?></span>
      <?php endfor; ?>
      &nbsp; <?= esc_html((string) $rating) ?> / 5
    </p>
  </div>
</section>
