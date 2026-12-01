# Task Creation Result — bsh-1-1

## Task overview

`bsh-1-1` is the sole implementation task of Phase 1 (Pro-plugin REST boundary hardening) in the
`boundary-safety-hardening` spec. It is a coordinated fix bundling four findings from the 2026-06-12-1
audit that share one root cause — *boundary honesty* — and all live in one file,
`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`. The four are: H1 (the
three global-sections write handlers swallow their caught `RuntimeException` with no server log, and
the delete handler's catch is non-capturing so even logging is impossible), H2 (`migrations/apply`'s
`post_id` arg under-declares its precondition — it `absint`-clamps rather than rejecting `< 1`), H5
(`section_path` is read by the apply handler but absent from the route's `args` schema), and the
XOR-medium (the `migrations/preview` `section`/`content-type` exactly-one precondition is enforced
only at runtime, undeclared in `args`). The task closes the cluster in one commit with premium
PHPUnit regression coverage. The fix is deliberately additive — server-side `error_log('[WCE] …')`
diagnostics and additive REST `args` declarations — never a refactor, and never a change to the wire
response shape.

## Template catalogue patterns referenced

The generator prompt is built on `generator/coordinated-fix.md` as the structural backbone — the task
brief names four finding IDs fixed at task-creation time, all in one file with a shared root cause,
and the template's required sweep-discipline (walk every sibling write handler, both route args
blocks, and the apply handler's `section_path` read site, documented as a sweep table in the handoff)
is exactly what guards against the "close the obvious one, miss the sibling" failure mode this cluster
is prone to. The template's third-level-fix license is carried through verbatim (e.g. if `apply-all`
turns out to share the `post_id` precondition, fix it in the same change set). The save-surface
classification and `@foreach`-stored-shape subsections of the template were dropped as inapplicable —
this is a REST-boundary PHP task, not a React Save or Blade-loop task.

The evaluator adapts `evaluator/prompt.md` down to a PHP-only shape: the four TypeScript mechanical
checks are stripped (marked not-applicable), only `php-test` (`make test`) runs, the browser phase is
removed entirely, and the qualitative review is tuned to the task's domain (wire-message immutability,
`error_log` idiom fidelity, capturing-catch restore, args-triad correctness, optional-arg absence
safety, runtime XOR-guard preservation). The Docker preflight, the PHPUnit dot-progress-vs-named-test
discipline (`--testdox`/`--list-tests`), and the red-gate verdict discipline are preserved from the
template because they are universal to any PHP-test gate.

The documentation step uses `documentation/deviation.md` rather than `standard.md` because the plan
pre-flags one likely in-scope deviation (the XOR precondition landing as a route-level
`validate_callback` rather than per-arg declarations, since per-arg callbacks cannot cleanly see
sibling args) and the coordinated-fix shape licenses third-level fixes — both are deviation-shaped
outcomes the documentation step must record faithfully.

## Validations rationale

`validations: [php-test]`. The task modifies runtime PHP in the premium plugin and adds premium
PHPUnit tests; `php-test` maps to `make test` in `config/commands.json`, which runs both the free and
premium suites unconditionally (lesson `premium-suite-default-test` — the regression coverage for this
task lands in the premium suite, so a gate that ran only the free suite would silently skip it). No
TypeScript checks are included: there is no `.ts`/`.tsx` change, so `type-check`, `lint`, `test`
(Vitest), and `build` would be carried noise. `browser` is excluded: the change is server-side
observability + schema declaration with no user-facing UI flow to verify visually. All four
non-applicable checks exist in `config/commands.json` but are correctly omitted because the task does
not touch their surfaces.

## Prompt design choices

The generator prompt is optimised for getting the four findings closed correctly without leaking
diagnostic detail to the wire and without fatalling the delete handler. The load-bearing instructions
are: (1) the over-surfacing guardrail, stated up-front and repeated — full detail to `error_log` only,
wire message byte-identical to HEAD; (2) the explicit ordering constraint on H1c — restore the
capturing `catch (\RuntimeException $e)` *before* referencing `$e`, or it fatals; (3) the
`validate_callback => 'rest_validate_request_arg'` requirement for H2, called out as the load-bearing
half that converts `minimum` from a silent clamp into a 400 rejection; (4) the optional-arg
absence-safety rule for H5 (the shape-check must not reject the absent case); (5) preserve the runtime
XOR guard as authoritative. The prompt insists every site be re-located by identifier (function name,
route string, param key), never by the line numbers in the prompt or ground-truth — lesson
`handoff-runtime-read` (weight 5), reinforced because the ground-truth's line numbers are explicitly
spec-authoring snapshots and the file has already drifted slightly (verified at authoring time: the
handlers are at 728/791/872 and the delete catch at 879, versus the ground-truth's 753/825/877).

The generator prompt is self-contained: it names the four repo files to read at runtime with a
one-line rationale each (the target `RestController.php`; the `boundary-safety-hardening-ground-truth.md`
research for per-finding identifiers and the wire-already-sanitised correction; `RestControllerTest.php`
for the global-sections handler test harness; `Migrations/RestEndpointsTest.php` for the apply/preview
dispatch harness and the existing both/neither XOR assertions). The `context` array is left empty
rather than duplicating these as static context files — the ground-truth file is genuine curated
signal but it is a repo file the prompt already directs the agent to read, so a copy in the task folder
would only drift. All four paths were verified to exist at authoring time, and the key identifiers
(`handleCreateGlobalSection`/`handleUpdateGlobalSection`/`handleDeleteGlobalSection`, the
`migrations/apply` and `migrations/preview` route registrations, `rest_validate_request_arg` usages,
the `section_path` read, and the `rest_migrations_ambiguous_scope`/`missing_scope` codes) were all
confirmed present in current source.

The evaluator prompt has `{working-directory}` substituted with the literal
`/data/projects/wp-component-editor/` everywhere, so the `cd …` discipline is auditable rather than a
placeholder the executing agent might leave unsubstituted.

## Concerns and risks

The 4hr complexity is the largest in the phase and the task bundles four findings plus test authoring
across two distinct test harnesses (the global-sections handler harness and the migrations endpoint
harness) — a single generator session has to hold both. This is mitigated by the sweep-table
requirement and the explicit per-finding test specification, but it is the task most likely to need an
iterate cycle. The H1 test's `error_log` capture mechanism is the least-specified part: the prompt
tells the agent to read the existing suite for how it captures log output rather than prescribing a
mechanism, because the right approach depends on the suite's bootstrap (an `error_log`-capturing ini
setting, a log-file read, or a monkeypatch) which the task author should not guess. The XOR-at-args
expression is a known soft spot — per-arg `validate_callback`s cannot see sibling args, so a
route-level `validate_callback` is the likely landing; the prompt frames this as an acceptable in-scope
deviation so the generator does not burn an iteration treating it as a failure. Finally, the test that
asserts H1's delete-handler log doubles as the fatal-detector for an unrestored `$e`; if the generator
skips or weakens that test, a capturing-catch regression could pass — the evaluator's qualitative
review independently checks the source for the capturing form to backstop this.
