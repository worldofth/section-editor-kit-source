# Process Reflection — bsh-review-full review-fix

## Tool-call friction patterns

- **Batched context reads up front paid off.** Read the prompt, both review handoffs, the human-decision handoff, the lessons index, and commands.json in a single parallel Read batch. Scope was unambiguous from the human-decision handoff (Decision 1 APPROVE / no code; Decision 3 T1 Approve as the only work item), so no discovery round-trips were needed — the whole task was deterministic from the first batch.

- **One bash sweep located all edit surfaces.** A single `rg` over the three generator templates plus composition-diagram surfaced every Context-section anchor and every Template Reference entry, avoiding per-file blind reads. Only had to Read the specific regions actually being edited.

- **No line-number drift risk.** All edits were anchored on unique trailing-sentence substrings (e.g. each template's most-recent "As of the bsh-N-review update …" sentence), which are stable and unique — every Edit matched first try with no replace_all needed.

- **composition-diagram sync is the easy-to-forget half.** The review-fix prompt's "always inline" clause requires updating both the per-template H3 "What it contains" subsection AND the bottom `## Template Reference` list entry for each touched template. That is 6 edits for 3 templates; tracking them as 3×2 prevented a half-sync. The file's own H3 convention notes (backtick-wrapped paths; list-and-subsection must agree) were worth re-reading before editing.

## What went smoothly

The task was a clean markdown-only formalisation with no code, no validation gate, and a fully pre-decided scope. The main discipline was consistency: the same named subsection across three templates, each adapted to its existing prose (general.md cross-refs its line-number-drift + "static context declined" guidance; react-component.md cross-refs "walk the component tree"; coordinated-fix.md sits beside its Predecessor Output subsection), plus a parallel composition-diagram entry in each of the two required places.
