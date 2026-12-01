# Pre-pinned server-side resolution for cross-boundary fields

**What we learned**: When a feature needs derived data that flows across the PHP / React boundary, and one side already has the helpers required to compute that data (config tree walk, transform helpers, YAML loading, etc.), pre-pin the computation on that side at task-creation time rather than letting the generator weigh placement options at iter-1. Pre-pinning keeps the consumer-side island a pure renderer, prevents iteration burn on a question the task-author can answer with the architecture map, and avoids re-litigation in the evaluator → generator loop.

**Origin story**: Phase 6 (ifm-6-1) and Phase 7 (ifm-7-2) of inactive-fields-and-migrations both extended the `PendingChange` shape with fields whose computation required walking a section's config tree + applying a transform. The task-creation prompt for ifm-7-2 named server-side computation explicitly (PHP populates `sectionId`, `templatePath`, `proposedValues`) with the rationale that the PHP side already owned the section-tree walk and the path/transform helpers (`setValueAtPath`, `removeValueAtPath`, `Path::dottedToPath`); the React island had no equivalent and would have needed YAML loading to derive `templatePath`. The generator implemented per the pre-pin without re-litigating placement at iter-1, and the dialog landed as a pure renderer that consumes a fully-resolved `proposedValues` record. The same shape applied earlier in ifm-6-1 when the PHP `RestController::buildPendingChange` ownership was chosen at task-creation time.

**When it applies**:
- A feature requires data that crosses the PHP / React boundary AND one side has the helpers (config tree walk, transform, YAML loading, deep-path get/set) the other side does not.
- The data is derived from existing inputs rather than user-input live state (so deferring computation to the client doesn't unlock interactivity).
- The consumer-side surface benefits from being a pure renderer (testability, no YAML loading in the browser, simpler component shape).
- Server-side computation is one-shot per request, not per-keystroke or per-frame.

**Counter-examples**:
- When the data must update in response to client-side interactive state (typing into an inline editor, drag operations) — the round-trip to the server would be too slow; compute client-side.
- When the helpers genuinely don't exist on either side yet — pre-pinning to one side without checking helper availability invents work; verify the helpers first.
- When the data is hot-path render output that the server is already busy emitting (e.g., section HTML fragments) — the fragment endpoint is the right shape; don't synthesise a parallel non-fragment computation path.

**Validation**: Twice proven. ifm-6-1 server-side PendingChange shape decision (Phase 6) plus ifm-7-2 server-side `sectionId` / `templatePath` / `proposedValues` extension (Phase 7). Weight 2 (repeated). Promotion candidate at weight 3 (established) after a third unrelated cross-boundary feature applies the same pre-pin discipline.
