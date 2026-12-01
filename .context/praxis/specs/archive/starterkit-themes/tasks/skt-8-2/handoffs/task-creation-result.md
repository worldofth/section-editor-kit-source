# Task Creation Result — skt-8-2

## Task overview

skt-8-2 — "Provision the free site — fresh DB, starterkit-classic theme, run demo importer, verify live
render", phase 8. It stands up the first of the two live starter-kit deployments: a real, standing,
screenshot-ready showcase of the no-build classic kit (`starterkit-classic`) on the free dev site
(`free.sek.dev.tom-hopkins.com`, free plugin only). This is the deliberate inverse of Phases 5-7, where every
theme activation and demo seed was torn down for fixture isolation — the Phase 7 review confirmed no standing
deployment ever existed on either URL, so Phase 8 exists to leave one running. The task creates a fresh
dedicated database (`wordpress_free_showcase`), repoints the site's gitignored `.env`, reinstalls WordPress,
activates the classic kit, runs the demo importer, and verifies the twelve-section showcase renders live —
then leaves it all up. It depends on skt-8-1 (the rename) for the theme slug it activates and the page slug
the importer creates.

## Template catalogue patterns referenced

Base `templates/base/standard-pipeline.yaml`. The generator DEPARTS from `templates/generator/general.md`
toward an ops/runbook shape: the deliverable is a live deployment (shell + wp-cli + docker + agent-browser),
and no catalogue template covers a WordPress-provisioning runbook, so the prompt is authored from scratch on
general.md's backbone (read-first runtime list, default-to-action, boundaries, output-format +
process-reflection) with a numbered runbook as the body. If skt-8-3 (which mirrors this shape for the premium
site plus a build leg) confirms the recurrence, a `generator/provisioning-runbook.md` catalogue pattern is
worth proposing — flagged for the phase review. The evaluator adapts `templates/evaluator/prompt.md` to a
browser-only shape (agent-browser, no mechanical source checks); documentation uses
`templates/documentation/deviation.md` (live-ops is deviation-prone, and the fixture-isolation inversion is
itself a recorded design choice).

## Validations rationale

`[browser]` (unchanged from the tasks index). The deliverable is a live standing deployment, so the only
meaningful gate is end-to-end verification through the real front end via agent-browser — the twelve sections
render with seeded content and the site is left running. No `php-test`/`lint-config`/`type-check`/`lint`/
`test`/`build` because this task changes no source code (it is provisioning + a gitignored `.env` repoint).
The browser gate is agent-browser, NOT Playwright, per `live-user-reproductions-belong-to-agent-browser-not-playwright`
(the verification surface is a live site, not a synthetic fixture). All commands confirmed present in
`.context/praxis/config/commands.json`.

## Prompt design choices

The prompt is optimised for two things. First, a **repeatable, gotcha-free runbook**: the numbered steps pin
the exact provisioning sequence (fresh DB → `.env` repoint → container recreate → `wp core install` →
activate plugin+theme → permalinks → importer → verify → leave running), and every Docker/wp-cli trap from
`config/commands.json` is named in-prompt so the generator does not re-derive it — the `wp db query` TLS
failure (use `wp eval` via `$wpdb` or the mysql container with the root pw read from `.env`), the
plugin-bootstrap-globals invisibility inside `wp eval` (re-instantiate `DemoImporter` with the bootstrap's
constructor args and prefer `docker cp` + `wp eval-file`), and container-name resolution via `make ps`.
Second, **fidelity to skt-8-1's actual output**: `handoff-runtime-read` is prescribed and load-bearing here —
the theme slug the task activates and the page slug the importer creates were just renamed by skt-8-1, so the
prompt directs the generator to read skt-8-1's generator-result for the authoritative landed names rather than
trusting the `starterkit-classic` / `starterkit-showcase` names quoted in the prompt. The "leave it running"
requirement is stated as an explicit acceptance criterion (and the evaluator checks the site is still up), so
the fixture-isolation muscle memory of Phases 5-7 does not tear the showcase down. Context array is empty
(runtime-read list): skt-8-1's handoff, the Makefile, the `.env`, and commands.json are all canonical/live.

## Concerns and risks

- **Live-ops fragility.** Provisioning against a real Docker stack has more moving parts than a code edit —
  a `wp core install` flag mismatch, a container that needs a recreate to pick up the new DB_NAME, a
  permalink flush. The gotchas are pre-named to cut re-derivation, but the generator may still absorb a
  detour in scope; the deviation-tolerant documentation template expects this.
- **Predecessor coupling to skt-8-1.** If skt-8-1 landed a different slug than `starterkit-classic` /
  `starterkit-showcase`, everything downstream keys off it. The `handoff-runtime-read` directive is the
  guard — the generator reads skt-8-1's actual output first.
- **Standing deployment as a lasting side effect.** Unlike every prior phase, this task leaves durable state
  (a new DB, a repointed `.env`, an active theme). That is intended, but it means a later re-run is not a
  clean no-op — the importer's idempotency (slug lookup, `already_imported`) is what keeps a re-run safe. The
  evaluator confirms seeded state rather than re-seeding.
- **`.env` is gitignored.** The DB repoint will not appear in the commit diff; the documentation step is told
  to state the local `.env` change in the session prose so the deployment's full scope is legible from the
  audit trail even though `git log` shows no `.env`.
