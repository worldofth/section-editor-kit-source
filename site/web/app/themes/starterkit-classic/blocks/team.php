<?php
/**
 * Config: team.yaml (section "team" in .sek.yml)
 * Fields:
 *   eyebrow  text                              scalar string                       -> uppercase label above the heading, via sekeditor_text()
 *   heading  text                              scalar string                       -> section heading, via sekeditor_text()
 *   members  children (team-member instances)  Section[], each {id, handle: "team-member", values: {headshot, name, role, email, profileUrl, department}}
 *            -> 3-column card grid, one per member. Access as $member['values']['name'] etc.,
 *            NEVER $member['name'] -- children instances always nest their fields under
 *            'values'. Sub-fields: headshot (image, {id,url,alt,thumbnail}, via starterkit_classic_image();
 *            "[ headshot ]" placeholder when empty) / name, role (text, via sekeditor_text()) /
 *            email (mailto: link) / profileUrl (url, rendered as visible link text) /
 *            department (select single, scalar option-value string e.g. "design" --
 *            mirrored to a display label via a small lookup, since the template only
 *            receives $data, never the field config's option labels; falls back to a
 *            generic Title-Case humanize for any value outside the mirrored set)
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$members = is_array($data['members'] ?? null) ? $data['members'] : [];
$departmentLabels = [
    'design' => 'Design',
    'engineering' => 'Engineering',
    'care' => 'Care',
];
?>
<section class="bg-[var(--sek-color-surface-variant)]"<?= $sekAttr ?>>
  <div class="mx-auto max-w-[72rem] px-8 py-24">
    <p class="text-[length:var(--sek-font-size-xs)] font-semibold uppercase tracking-[0.18em] text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($data['eyebrow'] ?? '') ?></p>
    <h2 class="mt-3 font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-2xl)] font-semibold"><?= sekeditor_text($data['heading'] ?? '') ?></h2>
    <div class="mt-12 grid gap-10 md:grid-cols-3">
      <?php foreach ($members as $member): ?>
        <?php
        $values = $member['values'] ?? [];
        $headshot = $values['headshot'] ?? '';
        $department = $values['department'] ?? '';
        $departmentLabel = $departmentLabels[$department] ?? ($department ? ucwords(str_replace('-', ' ', $department)) : '');
        $email = $values['email'] ?? '';
        $profileUrl = $values['profileUrl'] ?? '';
        ?>
        <div>
          <div class="flex h-40 w-full items-center justify-center overflow-hidden rounded-[4px] bg-surface text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]">
            <?php if ($headshot): ?>
              <?= starterkit_classic_image($headshot, 'medium', ['class' => 'h-full w-full object-cover']) ?>
            <?php else: ?>
              [ headshot ]
            <?php endif; ?>
          </div>
          <div class="mt-4 flex items-center justify-between gap-2">
            <p class="text-[length:var(--sek-font-size-lg)] font-semibold"><?= sekeditor_text($values['name'] ?? '') ?></p>
            <?php if ($departmentLabel): ?>
              <span class="shrink-0 rounded-[2px] bg-surface px-2 py-0.5 text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]"><?= esc_html($departmentLabel) ?></span>
            <?php endif; ?>
          </div>
          <p class="mt-1 text-[length:var(--sek-font-size-md)] text-[color:var(--sek-color-on-surface-variant)]"><?= sekeditor_text($values['role'] ?? '') ?></p>
          <p class="mt-2 text-[length:var(--sek-font-size-sm)] text-[color:var(--sek-color-on-surface-variant)]">
            <?php if ($email): ?>
              <a href="mailto:<?= esc_html($email) ?>" class="underline"><?= esc_html($email) ?></a>
            <?php endif; ?>
            <?php if ($email && $profileUrl): ?>
              &middot;
            <?php endif; ?>
            <?php if ($profileUrl): ?>
              <a href="<?= esc_url($profileUrl) ?>" class="underline"><?= esc_html($profileUrl) ?></a>
            <?php endif; ?>
          </p>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>
