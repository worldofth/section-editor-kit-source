<?php
/**
 * Bundled starter section: sek-hero (config: sek-hero.yaml).
 *
 * Self-contained classic template: no theme helpers, no theme classes. Every
 * class starts with `sek-starter-` and the styling is scoped under the root.
 *
 * Fields:
 *   eyebrow        text          scalar string                                   -> eyebrow label, via sekeditor_text()
 *   headline       text          scalar string                                   -> H1, via sekeditor_text()
 *   intro          wysiwyg       scalar string (HTML)                            -> intro paragraph, via sekeditor_text()
 *   backdropImage  image         {id,url,alt,thumbnail} | empty                  -> backdrop image, via sekeditor()->imageTag() (a legacy bare id still renders)
 *   primaryCta     link          {label,type,url,page,pageTitle,anchor,target}   -> button: href=url (esc_url), label via sekeditor_text()
 *   sectionPadding block-padding [{breakpoint,start,end}]                        -> padding-block: mobile entry is the base, desktop entry overrides at >=768px
 *   sectionId      hidden        scalar string (config-set)                      -> section id + padding-scope selector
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

$sekeditor_starter_entries = is_array($data['sectionPadding'] ?? null) ? $data['sectionPadding'] : [];
$sekeditor_starter_by_bp   = [];
foreach ($sekeditor_starter_entries as $sekeditor_starter_entry) {
    if (is_array($sekeditor_starter_entry) && ! empty($sekeditor_starter_entry['breakpoint'])) {
        $sekeditor_starter_by_bp[$sekeditor_starter_entry['breakpoint']] = $sekeditor_starter_entry;
    }
}
$sekeditor_starter_mobile  = $sekeditor_starter_by_bp['mobile'] ?? ['start' => '48px', 'end' => '48px'];
$sekeditor_starter_desktop = $sekeditor_starter_by_bp['desktop'] ?? $sekeditor_starter_mobile;
$sekeditor_starter_id      = preg_replace('/[^A-Za-z0-9_-]/', '', (string) ($data['sectionId'] ?? ''));
if ($sekeditor_starter_id === '') {
    $sekeditor_starter_id = 'sek-hero';
}

// Stored image shape: {id,url,alt,thumbnail}, written by both the editor and
// the demo importer (null when cleared). A bare attachment id, which older
// stored data may still hold, is accepted too.
$sekeditor_starter_image = $data['backdropImage'] ?? '';
if (is_array($sekeditor_starter_image)) {
    $sekeditor_starter_image = $sekeditor_starter_image['id'] ?? 0;
}
$sekeditor_starter_image_id = is_numeric($sekeditor_starter_image) ? (int) $sekeditor_starter_image : 0;
$sekeditor_starter_cta      = is_array($data['primaryCta'] ?? null) ? $data['primaryCta'] : [];
?>
<section id="<?php echo esc_attr($sekeditor_starter_id); ?>" class="sek-starter-hero"<?php echo $sekAttr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- pre-built attribute string; the id is esc_attr()'d where it is composed ?>>
  <style>
    .sek-starter-hero#<?php echo esc_html($sekeditor_starter_id); ?> { padding-block: <?php echo esc_html($sekeditor_starter_mobile['start'] ?? '48px'); ?> <?php echo esc_html($sekeditor_starter_mobile['end'] ?? '48px'); ?>; }
    @media (min-width: 768px) {
      .sek-starter-hero#<?php echo esc_html($sekeditor_starter_id); ?> { padding-block: <?php echo esc_html($sekeditor_starter_desktop['start'] ?? '80px'); ?> <?php echo esc_html($sekeditor_starter_desktop['end'] ?? '80px'); ?>; }
    }
    .sek-starter-hero { box-sizing: border-box; font-family: inherit; color: inherit; }
    .sek-starter-hero *, .sek-starter-hero *::before, .sek-starter-hero *::after { box-sizing: inherit; }
    .sek-starter-hero .sek-starter-hero__inner { display: grid; gap: 2rem; align-items: center; max-width: 72rem; margin-inline: auto; padding-inline: 1.5rem; }
    @media (min-width: 768px) {
      .sek-starter-hero .sek-starter-hero__inner { grid-template-columns: 1.1fr 1fr; gap: 3rem; padding-inline: 2rem; }
    }
    .sek-starter-hero .sek-starter-hero__eyebrow { margin: 0; font-size: 0.8125rem; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; opacity: 0.7; }
    .sek-starter-hero .sek-starter-hero__headline { margin: 1rem 0 0; font-size: clamp(2rem, 5vw, 3.25rem); font-weight: 700; line-height: 1.1; }
    .sek-starter-hero .sek-starter-hero__intro { margin-top: 1.25rem; max-width: 32rem; font-size: 1.125rem; line-height: 1.6; opacity: 0.85; }
    .sek-starter-hero .sek-starter-hero__intro > :first-child { margin-top: 0; }
    .sek-starter-hero .sek-starter-hero__intro > :last-child { margin-bottom: 0; }
    .sek-starter-hero .sek-starter-hero__cta { display: inline-block; margin-top: 1.75rem; padding: 0.75rem 1.75rem; border: 2px solid currentColor; border-radius: 999px; color: inherit; font-weight: 600; text-decoration: none; }
    .sek-starter-hero .sek-starter-hero__cta:hover, .sek-starter-hero .sek-starter-hero__cta:focus-visible { background: rgba(127, 127, 127, 0.18); }
    .sek-starter-hero .sek-starter-hero__media { display: flex; align-items: center; justify-content: center; min-height: 16rem; overflow: hidden; border-radius: 4px; background: rgba(127, 127, 127, 0.15); }
    .sek-starter-hero .sek-starter-hero__media img { display: block; width: 100%; height: 100%; max-height: 28rem; object-fit: cover; }
  </style>
  <div class="sek-starter-hero__inner">
    <div class="sek-starter-hero__text">
      <p class="sek-starter-hero__eyebrow"><?php echo sekeditor_text($data['eyebrow'] ?? ''); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- sekeditor_text() render contract (shortcode-expanded); neutralised at save time by SectionDataSanitizer per field type (sanitize_text_field for text/link, wp_kses_post for wysiwyg/textarea) for users without unfiltered_html, the same trust model as post content ?></p>
      <h1 class="sek-starter-hero__headline"><?php echo sekeditor_text($data['headline'] ?? ''); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- sekeditor_text() render contract (shortcode-expanded); neutralised at save time by SectionDataSanitizer per field type (sanitize_text_field for text/link, wp_kses_post for wysiwyg/textarea) for users without unfiltered_html, the same trust model as post content ?></h1>
      <div class="sek-starter-hero__intro"><?php echo sekeditor_text($data['intro'] ?? ''); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- sekeditor_text() render contract (shortcode-expanded); neutralised at save time by SectionDataSanitizer per field type (sanitize_text_field for text/link, wp_kses_post for wysiwyg/textarea) for users without unfiltered_html, the same trust model as post content ?></div>
      <a href="<?php echo esc_url($sekeditor_starter_cta['url'] ?? '#') ?>" class="sek-starter-hero__cta"><?php echo sekeditor_text($sekeditor_starter_cta['label'] ?? ''); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- sekeditor_text() render contract (shortcode-expanded); neutralised at save time by SectionDataSanitizer per field type (sanitize_text_field for text/link, wp_kses_post for wysiwyg/textarea) for users without unfiltered_html, the same trust model as post content ?></a>
    </div>
    <div class="sek-starter-hero__media">
      <?php if ($sekeditor_starter_image_id > 0): ?>
        <?php echo sekeditor()->imageTag($sekeditor_starter_image_id, 'full', ['class' => 'sek-starter-hero__image']); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image() markup, escaped by core ?>
      <?php endif; ?>
    </div>
  </div>
</section>
