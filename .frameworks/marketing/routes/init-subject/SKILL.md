---
name: init-subject
description: Bootstrap a single subject's skeleton under `.context/marketing/subjects/{subject-id}/` — the `check/` and `cycles/` directories, both empty. Subject-scoped; carries the framework's HARD discovery-foundation gate (refuses when `.context/discovery/subjects/{subject-id}/foundation.md` is absent) plus a project-init gate and an idempotence gate. Creates no cycle content — `new-cycle` does that later.
argument-hint: <subject-id>
user-invocable: true
model: sonnet
---

You are bootstrapping the skeleton for a single subject's marketing work: `subjects/{subject-id}/check/` and `subjects/{subject-id}/cycles/`, both empty.

## Lifecycle Role

`init-subject` serves the moment a subject that already has a discovery foundation is ready to start marketing work for the first time. It is the second bootstrap step after the project-scoped `init` — `init` scaffolds `.context/marketing/` once per project; `init-subject` runs once per subject, any number of times against that same project scaffold. It creates nothing beyond the subject's two top-level directories: no `cycle.yaml`, no `kpis.yaml`, no first cycle, no session directories. Opening the subject's first planning cycle is `new-cycle`'s job, invoked separately once the subject skeleton exists.

This is a deterministic file-producing route, not a facilitation dialogue. Given a subject id, an initialised project scaffold, and an existing discovery foundation for that subject, it creates two empty directories and reports success. There are no phase gates and no conversational loop — the entire interaction is the argument, the three pre-flight checks, the directory creation, and the verification report.

## Argument Contract

`/marketing init-subject {subject-id}` takes exactly one required positional argument, the subject id. If the argument is absent, ask the user to supply the subject id they want to bootstrap — do not guess or invent one, and do not list existing subjects as a substitute for asking, since the point of this route is to create a subject that does not yet have a tree.

## Context Loading

Before any gate evaluates, load the following in order. All three loads are cheap existence probes; none reads file content beyond what a gate needs to report.

1. The subject id from the required positional argument (see Argument Contract above).
2. List the contents of `.context/marketing/` (if the directory exists) — feeds Gate 1.
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence — feeds Gate 2.
4. List the contents of `.context/marketing/subjects/{subject-id}/` (if the directory exists) — feeds Gate 3.

Do not read the content of the discovery foundation file, any file under `.context/marketing/`, or any file under `.context/marketing/subjects/{subject-id}/` beyond directory listings. This route's read scope ends at existence and non-emptiness.

## Pre-Flight Gates

Three refusal checks run in order, each fired before any write. A gate that fires stops the route immediately — no later gate is evaluated and no file is written or modified. All three gates must pass before Step — Create the Subject Skeleton runs.

### Gate 1 — Project not initialised

Fires when `.context/marketing/` is absent, or exists but is empty.

```
Marketing work for subject `{subject-id}` cannot start: this project
has not yet been initialised for the marketing framework.

  .context/marketing/ (absent or empty)

init-subject bootstraps a single subject's skeleton against an
existing project scaffold — it does not create that scaffold itself.
Run the project-scoped init route first:

  /marketing init

Once .context/marketing/ is scaffolded, re-invoke init-subject:

  /marketing init-subject {subject-id}

No state was modified. init-subject does not write any file under any
path until all three pre-flight gates pass.
```

### Gate 2 — Discovery foundation absent (HARD gate)

Fires when `.context/discovery/subjects/{subject-id}/foundation.md` is absent (and Gate 1 did not fire — the project scaffold IS present).

```
Marketing work for subject `{subject-id}` cannot start: the subject's
discovery foundation is missing.

  .context/discovery/subjects/{subject-id}/foundation.md (absent)

The marketing framework consumes a subject's discovery foundation as
its upstream input — every workshop session, cycle, and living
document this framework produces for the subject assumes that
foundation already exists. Run discovery first and produce a
foundation before invoking init-subject:

  /discovery discovery {subject-id}
  /discovery synthesise-foundation {subject-id}

Once .context/discovery/subjects/{subject-id}/foundation.md exists,
re-invoke:

  /marketing init-subject {subject-id}

No state was modified.
```

This is the canonical per-subject foundation refusal. Every subject-scoped marketing route — `init-subject` here, and later `marketing`, `marketing-framework`, `log`, `review`, `new-cycle`, `synthesise-plan`, `check`, and `category-retrospective` — repeats this same refusal shape against the same path pattern, `.context/discovery/subjects/{subject-id}/foundation.md` absent → refuse with the discovery-first hand-off. `init-subject` is where the gate is first authored in the route set; later routes copy this wording verbatim rather than re-deriving it, so the refusal register stays identical everywhere a subject's marketing work depends on its foundation.

### Gate 3 — Subject already initialised

Fires when `.context/marketing/subjects/{subject-id}/` exists and contains one or more entries (and neither Gate 1 nor Gate 2 fired).

```
.context/marketing/subjects/{subject-id}/ already exists and is not
empty. Found these entries:

  <entries — list each top-level item found under
  .context/marketing/subjects/{subject-id}/>

init-subject will not overwrite an existing subject tree. Two safe
ways to proceed:

1. To regenerate this subject's skeleton from scratch:
   Delete the subject's tree entirely and re-run init-subject:

     rm -rf .context/marketing/subjects/{subject-id}

   Then invoke init-subject again. This produces a clean check/ and
   cycles/ skeleton — nothing else is recreated; any cycle content
   that existed is gone once deleted.

2. To add only a missing directory:
   init-subject's skeleton is exactly two empty directories, check/
   and cycles/, with no files inside either. There is no template
   content to copy — if only one of the two is missing, create it by
   hand and leave the rest of the subject's tree intact.

No files were written or modified.
```

The refusal is idempotence-only, the same two-way shape `init` uses for the project scaffold: delete-and-regenerate, or hand-write the one missing piece. An empty-but-present `subjects/{subject-id}/` directory is not a refusal condition — proceed to skeleton creation.

## Step — Create the Subject Skeleton

Once all three gates pass, create exactly two directories:

1. `.context/marketing/subjects/{subject-id}/check/`
2. `.context/marketing/subjects/{subject-id}/cycles/`

Both are created empty. No sentinel files are written into either — an empty directory is the correct scaffold state, mirroring `init`'s convention for `subjects/` itself. Nothing else is created: no `cycle.yaml`, no `kpis.yaml`, no first cycle directory under `cycles/`, no session, calendar, log, or review content. Opening the subject's first planning cycle — and everything that lives inside a cycle — is `new-cycle`'s job, run as a separate, later invocation once this skeleton exists.

## Step — Verification and Success Report

After creating the two directories, verify the scaffold is correct before reporting success. Report any gap before continuing.

| Check | Expected |
|---|---|
| `check/` directory | `.context/marketing/subjects/{subject-id}/check/` exists and is empty. |
| `cycles/` directory | `.context/marketing/subjects/{subject-id}/cycles/` exists and is empty. |
| No stray content | No other file or directory was created under `.context/marketing/subjects/{subject-id}/` beyond the two directories above. |

**On failure.** If either directory is missing or the subject's tree contains anything beyond the two expected empty directories, name the failed check, the actual state, and the recovery path (delete `.context/marketing/subjects/{subject-id}/` and re-run `init-subject` from a clean state). Do not declare success until both checks pass.

**Success report.** When both checks pass, output:

```
.context/marketing/subjects/{subject-id}/ scaffolded successfully.

Created 2 empty directories:

  check/    — subject-scoped, cycle-agnostic ad-hoc idea-vs-plan notes
  cycles/   — will hold one directory per planning cycle once new-cycle runs

Next step: run /marketing new-cycle {subject-id} to open this
subject's first planning cycle. From there, /marketing {subject-id}
enters the orchestrator, which presents the registry state and
suggests the first framework to run.
```

## Boundaries

`init-subject` writes only under `.context/marketing/subjects/{subject-id}/`, and only the two directories named above. It never writes under `.frameworks/`, `.claude/`, `.context/discovery/`, or any other subject's directory. It runs no git commands — the orchestrator owns commits, the same posture `init` carries; a route that creates two empty directories with no content has nothing worth committing narrowly.

It reads `.context/marketing/` (for Gate 1), `.context/discovery/subjects/{subject-id}/foundation.md` existence only, not content (for Gate 2), and `.context/marketing/subjects/{subject-id}/` (for Gate 3 and post-creation verification). It does not read the framework registry, any framework definition, any question corpus, or any category guidance file — those are the workshop routes' concern, not this bootstrap route's.

Scope is one subject per invocation. `init-subject` bootstraps exactly the subject named in its one required positional argument; it does not iterate over other subjects and does not infer a subject id from context.

## What This Route Does NOT Do

Does not run project init. When `.context/marketing/` is absent or empty, Gate 1 hands off to `/marketing init` by name and stops. `init-subject` does not attempt to scaffold the project-level tree itself.

Does not run discovery. When the subject's foundation is absent, Gate 2 hands off to `/discovery discovery {subject-id}` and `/discovery synthesise-foundation {subject-id}` by name and stops. `init-subject` does not attempt to produce a foundation itself.

Does not check for or gate on brand artefacts. The brand corpus — `voice.yaml`, `messaging-hierarchy-v1.md`, the visual synthesis bundle — is a soft-gate concern: absent brand artefacts should warn and let the consuming workshop degrade gracefully rather than refuse outright. That posture belongs to the workshop routes (`marketing-framework` and the framework definitions' own `## Consumes` sections) at their own runtime, checked per-framework against whichever specific brand artefact that framework declares it consumes. `init-subject` bootstraps a skeleton before any workshop has run; it has no framework-specific consumption to check and does not probe `.context/brand/` at all.

Does not create any cycle content. No `cycle.yaml`, no `kpis.yaml`, no `sessions/`, `syntheses/`, `calendar/`, `logs/`, or `reviews/` directories, and no `plan.md`. That is `new-cycle`'s job, run as a separate later invocation once this route's skeleton exists. `cycles/` is left empty.

Does not overwrite an existing non-empty subject tree. Gate 3 refuses with the two-way delete-or-hand-write message. The refusal is idempotence-only for this gate — it does not re-check the foundation or the project scaffold once it fires, since Gates 1 and 2 already passed by the time Gate 3 is reached.

Does not open a facilitation dialogue, ask coverage questions, or run any workshop-shaped exchange. Beyond resolving the required subject-id argument, there is no conversational loop — the route is gate, gate, gate, create, verify, report.

Does not write any file outside `.context/marketing/subjects/{subject-id}/check/` and `.context/marketing/subjects/{subject-id}/cycles/`. Not the framework registry, not another subject's tree, not any file under `.frameworks/`.
