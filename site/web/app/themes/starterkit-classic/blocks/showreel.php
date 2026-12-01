<?php
/**
 * Config: showreel.yaml (section "showreel" in .sek.yml)
 * Fields:
 *   eyebrow      text     scalar string               -> uppercase label, via sekeditor_text()
 *   reel         oembed   scalar string (embed URL)    -> embedded studio reel tile; the plugin stores only the raw embed URL, oembed HTML resolution happens theme-side via wp_oembed_get() (guarded: false/empty falls back to a plain link, empty URL falls back to a placeholder)
 *   gallery      gallery  [{id, url, alt, thumbnail}]   -> 2x2 project-shot grid beside the reel, first 4 items; each item's fields land flat ($item['thumbnail'] / $item['url'] / $item['alt'])
 *   deckFile     file     {id, url, filename, mime}     -> "Download our capabilities deck (PDF)" link, href=deckFile.url; label is static copy, not deckFile.filename
 *   posterImage  image    {id, url, alt, thumbnail}      -> reel poster/thumbnail; declared but intentionally not drawn as a distinct tile
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$reelUrl = $data['reel'] ?? '';
$reelEmbed = $reelUrl ? wp_oembed_get($reelUrl) : false;
$gallery = is_array($data['gallery'] ?? null) ? $data['gallery'] : [];
$deckFile = is_array($data['deckFile'] ?? null) ? $data['deckFile'] : null;
?>
<section class="bg-on-surface text-surface"<?= $sekAttr ?>>
  <div class="mx-auto max-w-[72rem] px-8 py-24">
    <p class="text-[length:var(--sek-font-size-xs)] font-semibold uppercase tracking-[0.18em] text-[color:var(--sek-color-outline-variant)]"><?= sekeditor_text($data['eyebrow'] ?? '') ?></p>
    <div class="mt-8 grid gap-4 lg:grid-cols-3">
      <div class="flex h-96 items-center justify-center overflow-hidden rounded-[4px] bg-[var(--sek-color-on-surface-variant)] text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-outline-variant)] lg:col-span-2">
        <?php if ($reelEmbed): ?>
          <div class="h-full w-full [&_iframe]:h-full [&_iframe]:w-full"><?= $reelEmbed ?></div>
        <?php elseif ($reelUrl): ?>
          <a href="<?= esc_url($reelUrl) ?>" class="underline"><?= esc_html($reelUrl) ?></a>
        <?php else: ?>
          [ embedded studio reel ]
        <?php endif; ?>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <?php if (empty($gallery)): ?>
          <div class="col-span-2 flex min-h-28 items-center justify-center rounded-[4px] bg-[var(--sek-color-on-surface-variant)] text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-outline-variant)]">[ project gallery ]</div>
        <?php else: ?>
          <?php foreach (array_slice($gallery, 0, 4) as $item): ?>
            <div class="flex min-h-28 items-center justify-center overflow-hidden rounded-[4px] bg-[var(--sek-color-on-surface-variant)] text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-outline-variant)]">
              <img src="<?= esc_url(($item['thumbnail'] ?? '') ?: ($item['url'] ?? '')) ?>" alt="<?= esc_html($item['alt'] ?? '') ?>" class="h-full w-full object-cover" />
            </div>
          <?php endforeach; ?>
        <?php endif; ?>
      </div>
    </div>
    <?php if ($deckFile && ! empty($deckFile['url'])): ?>
      <a href="<?= esc_url($deckFile['url']) ?>" class="mt-8 inline-block rounded-[4px] border border-[var(--sek-color-outline)] px-6 py-2.5 text-[length:var(--sek-font-size-sm)] text-surface">Download our capabilities deck (PDF)</a>
    <?php endif; ?>
  </div>
</section>
