<?php
/**
 * Config: event.yaml (section "event" in .sek.yml)
 * Fields:
 *   title      text        scalar string          -> event heading, via sekeditor_text()
 *   eventDate  calendar    scalar date string      -> date-tile day/month (e.g. "2026-09-12" -> "SEP" / "12")
 *   doorsOpen  datetime    scalar datetime string  -> "Doors 6:00pm" line
 *   startsAt   time        scalar time string      -> "Starts 6:30pm" line (joined with doorsOpen by middot when both present)
 *   eventRun   date-range  "start,end" string      -> "Runs 12-13 September 2026" line; a single comma-joined
 *                                                      string (not an object, and not the dual "min,max" band a
 *                                                      range field stores) -- split on the comma to render start/end
 *
 * All four date/time fields are opaque scalar strings -- the display formatting below (day/month
 * tile, "g:ia" time, same-month/year date-range collapse) is a theme-side choice, not a shape the
 * field type dictates. Every formatter guards strtotime() returning false so an unparsable/empty
 * stored string degrades to an empty line rather than a PHP warning or "Jan 1 1970".
 *
 * Raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already
 * neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4.
 */

if (! defined('ABSPATH')) {
    exit;
}

$eventDate = trim($data['eventDate'] ?? '');
$eventDay = '';
$eventMonth = '';
if ($eventDate !== '') {
    $eventTs = strtotime($eventDate);
    if ($eventTs !== false) {
        $eventDay = date('j', $eventTs);
        $eventMonth = strtoupper(date('M', $eventTs));
    }
}

$doorsOpen = trim($data['doorsOpen'] ?? '');
$doorsOpenLabel = '';
if ($doorsOpen !== '') {
    $doorsTs = strtotime($doorsOpen);
    if ($doorsTs !== false) {
        $doorsOpenLabel = 'Doors ' . strtolower(date('g:ia', $doorsTs));
    }
}

$startsAt = trim($data['startsAt'] ?? '');
$startsAtLabel = '';
if ($startsAt !== '') {
    $startsTs = strtotime($startsAt);
    if ($startsTs !== false) {
        $startsAtLabel = 'Starts ' . strtolower(date('g:ia', $startsTs));
    }
}

$eventRun = trim($data['eventRun'] ?? '');
$eventRunLabel = '';
if ($eventRun !== '') {
    $runParts = array_pad(array_map('trim', explode(',', $eventRun, 2)), 2, '');
    $runStartTs = $runParts[0] !== '' ? strtotime($runParts[0]) : false;
    $runEndTs = $runParts[1] !== '' ? strtotime($runParts[1]) : false;
    if ($runStartTs !== false && $runEndTs !== false) {
        $sameMonth = date('n-Y', $runStartTs) === date('n-Y', $runEndTs);
        $eventRunLabel = $sameMonth
            ? sprintf('Runs %s–%s %s', date('j', $runStartTs), date('j', $runEndTs), date('F Y', $runEndTs))
            : sprintf('Runs %s – %s', date('j F Y', $runStartTs), date('j F Y', $runEndTs));
    } elseif ($runStartTs !== false) {
        $eventRunLabel = 'Runs ' . date('j F Y', $runStartTs);
    }
}
?>
<section class="bg-[var(--sek-color-surface-variant)]"<?= $sekAttr ?>>
  <div class="mx-auto max-w-[42rem] px-8 py-24">
    <p class="text-[length:var(--sek-font-size-xs)] font-semibold uppercase tracking-[0.18em] text-[color:var(--sek-color-on-surface-variant)]">What's on</p>
    <h2 class="mt-3 font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-xl)] font-semibold"><?= sekeditor_text($data['title'] ?? '') ?></h2>
    <div class="mt-6 flex gap-5">
      <div class="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-[4px] bg-surface">
        <span class="text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]"><?= esc_html($eventMonth !== '' ? $eventMonth : '—') ?></span>
        <span class="font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-2xl)] font-semibold"><?= esc_html($eventDay !== '' ? $eventDay : '—') ?></span>
      </div>
      <div class="text-[length:var(--sek-font-size-md)] text-[color:var(--sek-color-on-surface-variant)]">
        <?php if ($doorsOpenLabel !== '' || $startsAtLabel !== ''): ?>
          <p>
            <?php if ($doorsOpenLabel !== ''): ?>
              <?= esc_html($doorsOpenLabel) ?>
            <?php endif; ?>
            <?php if ($doorsOpenLabel !== '' && $startsAtLabel !== ''): ?>
              &middot;
            <?php endif; ?>
            <?php if ($startsAtLabel !== ''): ?>
              <?= esc_html($startsAtLabel) ?>
            <?php endif; ?>
          </p>
        <?php endif; ?>
        <?php if ($eventRunLabel !== ''): ?>
          <p class="mt-1"><?= esc_html($eventRunLabel) ?></p>
        <?php endif; ?>
        <a href="#" class="mt-4 inline-block rounded-[4px] border border-[var(--sek-color-outline)] px-5 py-2 text-[length:var(--sek-font-size-sm)] text-on-surface">Add to calendar</a>
      </div>
    </div>
  </div>
</section>
