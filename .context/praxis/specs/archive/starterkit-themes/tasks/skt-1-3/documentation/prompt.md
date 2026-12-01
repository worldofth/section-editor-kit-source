# Documentation — skt-1-3: Port the /sek/v1/shortcodes/registered REST route into the free RestController

You are the documentation step. The generator was expected to deviate (it ports the route as a **move** — adding to free and removing the redundant pro copy — to avoid a duplicate-registration `_doing_it_wrong` on premium). Follow `.context/praxis/templates/documentation/deviation.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-1-3`. Task title: "Port the /sek/v1/shortcodes/registered REST route into the free RestController". Complexity: 2hr.

Do NOT run any state-changing git command — the orchestrator owns the commit (it will commit the free additions and the pro `git rm`). Read-only git is encouraged. Do not modify source or run gates.

Follow the deviation template's Steps 1–7. Task-specific handling:

1. **Record the deviation (Step 4).** The generator's port-as-a-move (add to free, remove pro registration + handler + pro `ShortcodesRegisteredRouteTest.php`, retain pro `editPostsPermission`) is the expected, pre-settled deviation. Record it in this task's `deviations` array with `pre_approved: true` and `budget_counted: false` (it was settled at task-creation time as the approved resolution of the duplicate-registration, not a runtime scope surprise). Description: the route was ported as a move to avoid a premium `_doing_it_wrong` duplicate registration; the premium ShortcodeField consumer still resolves the route via the free controller. Because `budget_counted: false`, do NOT increment `meta.deviation_tracking.current_count`; DO add `skt-1-3` to `tasks_with_deviations`. Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check afterward and confirm `skt-1-3` is not in the output (its array is populated).

2. **Lessons Applied.** Prescribed: `premium-suite-default-test`. Record it in the session and the progress-index `lessons_applied`, describing how it applied (both PHPUnit suites ran under `make test`, proving the pro removal did not break premium and the free route is covered).

3. **Assumption Validation Log audit (Step 3a).** `spec.md` has an Assumption Validation Log (confirm with `rg -n 'Assumption Validation Log' .context/praxis/specs/starterkit-themes/spec.md`). This task is the "small REST-route port" that A9 ("Eight of nine gated field types are clean feature-flag flips; only `shortcode` needs a small REST-route port") already anticipated as `Confirmed`. The port completing does not itself change a row's status, but note in your "Assumption Log audit" block that A9's `shortcode`-port clause is now realised. Do not overclaim any row on this evidence beyond what is genuine.

4. **Diagrams (Step 4/5).** This task's `diagrams` array is `[architecture/wordpress-integration-bridge.md]`. Read `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` and assess whether moving the shortcodes REST route from the pro to the free RestController changes what it depicts (the REST surface / free↔premium boundary). Direct `/mermaid-diagram update` only if mechanical and unambiguous; otherwise flag `outdated`. When in doubt, flag for review.

Commit type: `feat` (a new REST endpoint ships on the free build — a user-visible capability that was not possible before: the shortcode field's dropdown populates on free). First line under 72 chars. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
