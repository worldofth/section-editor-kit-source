# Review-Fix Result — ar-1-review (Phase 1: Test-suite subprocess hygiene)

## Execution path: Inline

Phase 1's remediation surface was two e2e spec files plus two praxis template
markdown files and one composition-diagram entry — small, contained, no
architectural change. All fixes applied inline (`refactors-replace`: the
problematic local const + stale comment were *replaced*, not worked around).
No task creation; no inline-threshold breach (2 spec files + 3 doc edits, no
new test coverage required).

Scope executed verbatim from `handoffs/human-decision-result-1.md`:
Decision 1 = REQUEST_CHANGES (fix both Lows L1 + L2); Decision 2 = no-op
(no additional lesson changes); Decision 3 = apply T1 + T2 inline.

## Findings addressed

| Finding | Status | What was done |
|---------|--------|---------------|
| **L1** — two sibling premium specs carry the hardcoded `DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` literal | **FIXED** | In both `tests/e2e/premium/migrations-content-type-tabs.spec.ts` and `tests/e2e/premium/mass-migration-content-type-scope.spec.ts`: added `import { DOCKER_CLI_CONTAINER_PREMIUM } from '../shared/docker-config';`, deleted the local `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';`, and repointed every `execFileSync` site from the local const to the shared import. Tabs spec: 4 sites (create / meta-update / delete / meta-get). Content-type-scope spec: 4 sites (beforeEach create / beforeEach meta-update / afterEach delete / Test-1 meta-get). |
| **L2** — `mass-migration-content-type-scope.spec.ts` comment frames the hardcoded const as the intentional convention | **FIXED** | Replaced the stale `DOCKER_PREMIUM_CLI` docblock (which said "a shared config module is out of scope here") with a comment naming `tests/e2e/shared/docker-config.ts` as the source, citing the `docker-exec-container-name-hardcoding-coupling` lesson — a rename is now a single-file edit with env-var override. Matching stale comment in the tabs spec (which said it "matches the convention established in mass-migration-content-type-scope.spec.ts") was also corrected to point at the shared config, since L1 removed the convention it referenced. |

No injection surface existed in either file (both already used `execFileSync`
with args arrays), so this was purely the `docker-exec-container-name-hardcoding-coupling`
lesson applied suite-wide — no security change, container-name decoupling only.

## Lesson changes applied

None. Decision 2 was a confirmed no-op: the ar-1-1 fold stands
(`subprocess-injection-via-args-array` held at weight 3,
`test-docker-exec-discipline` held at weight 1). No `lessons/index.yaml` or
`lessons/{id}.md` edits.

## Template changes applied (Decision 3)

| Rec | File | Change |
|-----|------|--------|
| **T1** | `.context/praxis/templates/evaluator/prompt.md` | Added a **"Make zero-match (must-be-zero) sweeps self-signalling"** callout to the Search-Tool Discipline block: a `;`-chained negative sweep should append a visible completion marker (`rg -F '<pat>' <path>; echo "SWEEP_DONE exit=$?"`) or capture `$?` per invocation so a zero-match success is distinguishable from a silently-errored command. Cites ar-1-1 evaluator. |
| **T2** | `.context/praxis/templates/generator/general.md` | Added a **task-author guidance** paragraph to the Self-Contained-Prompt / Runtime-Read-List subsection: for mechanical conversions across large multi-block files, annotate the runtime-read entry with a structured block inventory (block/test-body/method name + approximate line range + per-site shape note) so the generator targets each Edit confidently. Line ranges remain advisory per the line-number-drift discipline. Cites ar-1-1's 1324-line, 7-test-body `mass-migration-admin.spec.ts`. |

### composition-diagram.md kept in sync

Per the base template's "Update composition-diagram.md" requirement, both
Template Reference entries and both rolling-summary reference entries were
updated:

- `### evaluator/prompt.md` Template Reference: new bullet documenting the T1
  self-signalling-sweep addition.
- `### generator/general.md` Template Reference: appended an "As of the
  ar-1-review update (T2)" sentence to the Self-Contained-Prompt subsection
  description.
- Generator-Templates summary list (`- generator/general.md —`): appended the
  T2 sentence. (Only `general.md`'s entry was touched — the identical bsh
  subsection phrasing is shared by `react-component.md` and `coordinated-fix.md`,
  which T2 did NOT modify, so their summary entries were correctly left alone.)
- Evaluator-Templates summary list (`- evaluator/prompt.md —`): appended the
  T1 sentence.

## Validation outcome

| Check | Result |
|-------|--------|
| `npm run type-check` (`tsc -b --noEmit`) | **PASS** (exit 0, clean) |
| `npm run lint` (`eslint .`) | **PASS** (exit 0, clean) |
| `rg -F 'execSync(' tests/e2e/premium/*.spec.ts` | **zero** (exit 1 / `SWEEP_DONE exit=1`) — no residue across the whole premium spec dir |
| `rg -F 'DOCKER_PREMIUM_CLI'` in both fixed files | **zero** (exit 1) — local const fully removed |
| shared import present in both fixed files | **2 hits** (exit 0) — `DOCKER_CLI_CONTAINER_PREMIUM` from `../shared/docker-config` |

No pre-existing failures surfaced (`test-failures-never-out-of-scope`
vacuously satisfied — both gates green first run). The premium e2e suite was
not run (live Docker dependency, unchanged from ar-1-1); the deterministic
trio (type-check / lint / residue sweep) is the acceptance basis, consistent
with `premium-suite-default-test`.

No `git commit` was run — the orchestrator commits after the documentation step.

## Recommendation

Re-review to verify the remediation landed. The re-review surface is narrow:
the L1/L2 fixes in the two sibling premium specs (now importing the shared
`DOCKER_CLI_CONTAINER_PREMIUM`, with zero `execSync`/`DOCKER_PREMIUM_CLI`
residue), and the T1/T2 template edits with composition-diagram kept in sync.
With L1/L2 closed, the `docker-exec-container-name-hardcoding-coupling` lesson
is now fully applied across the premium e2e suite (all four premium specs that
shell out to Docker source the container name from the shared config).
