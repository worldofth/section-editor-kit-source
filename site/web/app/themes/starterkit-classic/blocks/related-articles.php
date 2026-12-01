<?php
/**
 * Config: related-articles.yaml (section "related-articles" in .sek.yml)
 * Fields:
 *   eyebrow      text                   scalar string                                   -> uppercase label above the heading, via sekeditor_text()
 *   heading      text                   scalar string                                   -> section heading, via sekeditor_text()
 *   articles     repeater (single       array of row objects {post: {id,title,type,url}|null} -> 3-up teaser cards. Row's
 *                post-object row)                                                          `post` cell is read FLAT as $row['post'], never
 *                                                                                            $row['values']['post'] -- that values-nesting is
 *                                                                                            children/sections only, not repeater rows. Guard
 *                                                                                            the |null case: rows exist in the repeater before
 *                                                                                            a post is picked in that row.
 *   tags         taxonomy (multiple)    [{id,name,slug,taxonomy}]                        -> tag row beneath the cards, via foreach
 *   author       user                   {id,name,avatar}|null                            -> "By {name}" byline, reused on every card (single
 *                                                                                            studio author, per the demo). Guard the |null case.
 *   readingMenu  menu                   {id,name,slug,locations}|null                    -> "More reading ->" link label, via sekeditor_text();
 *                                                                                            href="#" since a nav menu has no single canonical
 *                                                                                            URL, unlike post-object/link. Guard the |null case.
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$articles = is_array($data['articles'] ?? null) ? $data['articles'] : [];
$tags = is_array($data['tags'] ?? null) ? $data['tags'] : [];
$author = is_array($data['author'] ?? null) ? $data['author'] : null;
$authorName = $author['name'] ?? '';
$readingMenu = is_array($data['readingMenu'] ?? null) ? $data['readingMenu'] : null;
?>
<section class="bg-[var(--sek-color-surface-variant)]"<?= $sekAttr ?>>
  <div class="mx-auto max-w-[72rem] px-8 py-24">
    <div class="flex items-end justify-between">
      <div>
        <p class="text-[length:var(--sek-font-size-xs)] font-semibold uppercase tracking-[0.18em] text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($data['eyebrow'] ?? '') ?></p>
        <h2 class="mt-3 font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-2xl)] font-semibold"><?= sekeditor_text($data['heading'] ?? '') ?></h2>
      </div>
      <?php if ($readingMenu): ?>
        <a href="#" class="text-[length:var(--sek-font-size-sm)] text-[color:var(--sek-color-on-surface-variant)] underline"><?= sekeditor_text($readingMenu['name'] ?? '') ?> &rarr;</a>
      <?php endif; ?>
    </div>
    <div class="mt-12 grid gap-10 md:grid-cols-3">
      <?php foreach ($articles as $row): ?>
        <?php $post = is_array($row['post'] ?? null) ? $row['post'] : null; ?>
        <?php if ($post): ?>
          <div>
            <div class="flex h-40 w-full items-center justify-center rounded-[4px] bg-surface text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]">image</div>
            <a href="<?= esc_url($post['url'] ?? '#') ?>" class="mt-4 block text-[length:var(--sek-font-size-lg)] font-semibold leading-snug hover:underline"><?= sekeditor_text($post['title'] ?? '') ?></a>
            <?php if ($authorName !== ''): ?>
              <p class="mt-2 text-[length:var(--sek-font-size-xs)] uppercase tracking-wide text-[color:var(--sek-color-on-surface-variant)]">By <?= sekeditor_text($authorName) ?></p>
            <?php endif; ?>
          </div>
        <?php endif; ?>
      <?php endforeach; ?>
    </div>
    <?php if (count($tags) > 0): ?>
      <div class="mt-6 flex flex-wrap gap-2 text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]">
        <?php foreach ($tags as $tag): ?>
          <span class="rounded-[2px] bg-surface px-2 py-0.5"><?= sekeditor_text($tag['name'] ?? '') ?></span>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>
  </div>
</section>
