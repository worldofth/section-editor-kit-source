# Process Reflection — ds-5-1 generator (tool-call friction only)

- **Stale `@ref` handles across a backgrounded click.** One `agent-browser
  click` was auto-run in the background; by the time I re-snapshotted, the
  navigation hadn't taken and the refs had rotated, leaving me on the pages list.
  A subsequent foreground `agent-browser eval "location.href"` also timed out
  once (90s) while a navigation was mid-flight. Recovery was clean: I read the
  edit URL straight from the DOM (`agent-browser eval` over
  `a[href*="post.php…action=edit"]`) and navigated directly to
  `post.php?post=4&action=edit` instead of chasing list refs. Lesson for browser
  legs: prefer direct URL navigation (post id) over clicking list-row refs when a
  prior click's refs may be stale, and don't background browser clicks whose
  result the next call depends on.

- **Confirm-remove is a two-step interaction.** Removing a section surfaced a
  "Confirm remove / Cancel remove" pair rather than deleting on the first click —
  expected once seen, but worth snapshotting between the click and the Update.

- **Everything else was frictionless.** `set media reduced-motion` →
  login-fill-submit → snapshot-driven picker inspection → screenshot with
  `--full <absolute path>` all behaved exactly as the environment doc described.
  Absolute screenshot paths wrote correctly on the first try (the fr-6-1 footgun
  did not recur because the environment doc flagged it up front).
