```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "composer not available on host; had to use make composer target"
    detail: >
      The prompt said to run `cd /data/projects/wp-component-editor/site/ && composer install`.
      PHP and composer are not installed on the host; they live inside Docker containers.
      Used `make composer update ... SITE=premium` instead (the Makefile target delegates to
      docker compose exec). Discovered via `which composer` and `which php` returning not found.
    count: 1

  - pattern: "composer install vs composer update confusion"
    detail: >
      `make composer install SITE=premium` failed with exit code 4 because the new packages
      were not in composer.lock. The correct invocation for packages added manually to
      composer.json is `composer update <package> <package>`. One failed attempt before
      switching to update.
    count: 1

  - pattern: "make wp --flags conflict with make's own option parsing"
    detail: >
      `make wp SITE=free plugin list --status=active --fields=name,version,status` failed
      because make interprets `--status` and `--fields` as its own flags. Had to use
      `docker exec <container> wp plugin list --status=active --fields=name,version,status
      --allow-root --path=/var/www/html/web/wp` directly. Discovered the conflict from
      make's error output.
    count: 1

clean_runs:
  - "Edit tool added both composer.json entries correctly in one call with no retry needed."
  - "make up SITE=free started all free-site containers cleanly on first attempt."
  - "make wp SITE=free plugin activate contact-form-7 wordpress-seo succeeded on first call."
  - "make wp SITE=premium plugin activate contact-form-7 wordpress-seo succeeded on first call."
  - "docker exec wp plugin list verification worked first time on both containers."
  - "Self-containment rg checks all returned correct hits on first attempt."

suggestions:
  - >
    For the composer friction: the prompt should specify `make composer update <pkg> <pkg> SITE=<site>`
    rather than `cd site/ && composer install` — the host has no PHP/composer, and `composer update`
    is the correct command when adding packages by hand. Adding a note that `composer install` fails
    with a lock-file mismatch would prevent the one failed attempt.
  - >
    For the make wp --flags issue: the prompt's step-5 verification command uses `--status=active`
    and `--fields=...` which make parses as its own flags. The prompt (or docker/README.md) should
    document the `docker exec <container> wp ...` form for any WP-CLI invocation that requires
    `--` flags, or use the `make wp` target without those flags.
```
