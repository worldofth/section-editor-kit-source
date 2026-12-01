# Session 017 — Fix circular routing-protocol framing in frameworks/README.md

**Timestamp**: 2026-04-22T21:35:00Z
**Task**: post-hoc fix to far-7-1 / far-7-review deliverable
**Type**: deviation (manual edit outside /work-next pipeline)
**Status**: passed

## Context

While reading `frameworks/README.md` after Phase 7 closed, the user flagged a logic flaw in the Routing Protocol section. The original text contained a self-referential instruction: it told the reader "read this file when the user's message contains a framework signal" — but the reader can only act on that instruction *after* having already read the file. The gate was fiction.

The deeper issue: `frameworks/README.md` is not actually lazily loaded. `.claude/CLAUDE.md` auto-loads every session and unconditionally points at `frameworks/README.md`, so this file is read every session regardless of whether a framework signal is present. The "three hops" chain described a lazy-loading discipline that doesn't match how the files are actually used.

## Change

Rewrote the Routing Protocol opening paragraph in `frameworks/README.md`:

- **Removed**: the "Read this file when the user's message contains a framework signal" sentence and the enumerated four-step chain describing when each file loads.
- **Kept**: the accurate lazy-loading claim for files past this one (`routes.md` and `SKILL.md` files genuinely are lazily loaded — they are not auto-loaded by CLAUDE.md).
- **Kept**: the four routing cases unchanged — these are unambiguous "given you're here, here's how to route" instructions, which were already the useful content.

The replacement paragraph acknowledges that both `.claude/CLAUDE.md` and `frameworks/README.md` are in context from session start, then describes the lazy-loading discipline only where it actually applies (past this file).

## Rationale for not moving the framework-signal gate into CLAUDE.md

User's judgement: CLAUDE.md cannot decide "is there a framework signal?" without first knowing what counts as a framework, which requires reading `frameworks/README.md`. Gating READING of the registry on signal-detection that requires the registry is also circular. The correct model is: the registry is always in context (cheap), and the lazy discipline applies to the per-framework hops past it.

## Files Modified

- `frameworks/README.md` — Routing Protocol section opening paragraph condensed from ~10 lines to 1 paragraph.

## Lessons Applied

None explicit. Implicit reinforcement: review artefacts (including review-agent APPROVE verdicts) can miss logic flaws that surface on careful human re-reading. The phase-7-review report treated the protocol as valid; the user caught the circularity on first read.

## Deviation Recorded

Yes — this is a post-phase manual edit to a passed task's deliverable. Not registered in `tasks/index.yaml` deviations array because far-7-1 is already `passed`; the edit is a correction to a shipped artefact, not a deviation within an in-flight task.
