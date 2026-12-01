<?php
/**
 * Bundled starter section: sek-feature-highlights (config: sek-feature-highlights.yaml).
 *
 * Self-contained classic template: no theme helpers, no theme classes. Every
 * class starts with `sek-starter-` and the styling is scoped under the root.
 *
 * Fields:
 *   eyebrow   text       scalar string                                -> uppercase label above the heading, via sekeditor_text()
 *   heading   text       scalar string                                -> section heading, via sekeditor_text()
 *   features  repeater   array of row objects {title, description}   -> 3-column grid, one card per row; each row's fields are read flat off the row ($row['title'] / $row['description']), never nested under $row['values'][...] (that nesting is children/sections only)
 *   sectionId hidden     scalar string (config-set)                   -> section id (the anchor the hero CTA links to)
 *
 * Raw sekeditor_text() sinks below are deliberate: sekeditor_text() is the render contract
 * (it expands shortcodes), so escaping at output would break shortcode output.
 * Save-time SectionDataSanitizer neutralises each sink by field type
 * (sanitize_text_field for text and link fields, wp_kses_post for wysiwyg and
 * textarea fields) for users without unfiltered_html; the sanitiser is skipped
 * for users who have it, the same trust model as post content.
 */

if (! defined('ABSPATH')) {
    exit;
}

$sekeditor_starter_features = is_array($data['features'] ?? null) ? $data['features'] : [];
$sekeditor_starter_id       = preg_replace('/[^A-Za-z0-9_-]/', '', (string) ($data['sectionId'] ?? ''));
if ($sekeditor_starter_id === '') {
    $sekeditor_starter_id = 'sek-features';
}
?>
<section id="<?php echo esc_attr($sekeditor_starter_id); ?>" class="sek-starter-features"<?php echo $sekAttr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- pre-built attribute string; the id is esc_attr()'d where it is composed ?>>
  <style>
    .sek-starter-features { box-sizing: border-box; padding-block: 4rem; font-family: inherit; color: inherit; }
    .sek-starter-features *, .sek-starter-features *::before, .sek-starter-features *::after { box-sizing: inherit; }
    .sek-starter-features .sek-starter-features__inner { max-width: 72rem; margin-inline: auto; padding-inline: 1.5rem; }
    .sek-starter-features .sek-starter-features__eyebrow { margin: 0; font-size: 0.8125rem; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; opacity: 0.7; }
    .sek-starter-features .sek-starter-features__heading { margin: 0.75rem 0 0; font-size: clamp(1.5rem, 3.5vw, 2.25rem); font-weight: 700; line-height: 1.2; }
    .sek-starter-features .sek-starter-features__grid { display: grid; gap: 1.5rem; margin-top: 2.5rem; }
    .sek-starter-features .sek-starter-features__card { padding: 1.5rem; border-radius: 4px; background: rgba(127, 127, 127, 0.12); }
    .sek-starter-features .sek-starter-features__title { margin: 0; font-size: 1.125rem; font-weight: 600; }
    .sek-starter-features .sek-starter-features__description { margin: 0.5rem 0 0; line-height: 1.6; opacity: 0.85; }
    @media (min-width: 768px) {
      .sek-starter-features { padding-block: 6rem; }
      .sek-starter-features .sek-starter-features__inner { padding-inline: 2rem; }
      .sek-starter-features .sek-starter-features__grid { grid-template-columns: repeat(3, 1fr); gap: 2rem; }
    }
  </style>
  <div class="sek-starter-features__inner">
    <p class="sek-starter-features__eyebrow"><?php echo sekeditor_text($data['eyebrow'] ?? ''); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- sekeditor_text() render contract (shortcode-expanded); neutralised at save time by SectionDataSanitizer per field type (sanitize_text_field for text/link, wp_kses_post for wysiwyg/textarea) for users without unfiltered_html, the same trust model as post content ?></p>
    <h2 class="sek-starter-features__heading"><?php echo sekeditor_text($data['heading'] ?? ''); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- sekeditor_text() render contract (shortcode-expanded); neutralised at save time by SectionDataSanitizer per field type (sanitize_text_field for text/link, wp_kses_post for wysiwyg/textarea) for users without unfiltered_html, the same trust model as post content ?></h2>
    <div class="sek-starter-features__grid">
      <?php foreach ($sekeditor_starter_features as $sekeditor_starter_row): ?>
        <div class="sek-starter-features__card">
          <p class="sek-starter-features__title"><?php echo sekeditor_text($sekeditor_starter_row['title'] ?? ''); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- sekeditor_text() render contract (shortcode-expanded); neutralised at save time by SectionDataSanitizer per field type (sanitize_text_field for text/link, wp_kses_post for wysiwyg/textarea) for users without unfiltered_html, the same trust model as post content ?></p>
          <p class="sek-starter-features__description"><?php echo sekeditor_text($sekeditor_starter_row['description'] ?? ''); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- sekeditor_text() render contract (shortcode-expanded); neutralised at save time by SectionDataSanitizer per field type (sanitize_text_field for text/link, wp_kses_post for wysiwyg/textarea) for users without unfiltered_html, the same trust model as post content ?></p>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>
