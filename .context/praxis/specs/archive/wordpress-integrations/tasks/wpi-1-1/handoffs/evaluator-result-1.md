# Evaluator Result: wpi-1-1

## Pre-flight

`validations` array for `wpi-1-1` in `tasks/index.yaml`: confirmed `[]` (empty). No mechanical validations to run. Evaluation proceeds through Phases S, P, Q; Phase Po is skipped per documented rationale in the evaluator prompt.

---

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

---

## Phase S: Structural Verification

### S1 — Diff scope

`git status` output (non-task-folder changes):

```
modified:   site/composer.json
modified:   site/composer.lock
```

Task-folder changes (untracked, expected artefacts):
- `.context/praxis/specs/wordpress-integrations/tasks/wpi-1-1/handoffs/index.yaml` (modified — handoff registration)
- `.context/praxis/specs/wordpress-integrations/tasks/wpi-1-1/handoffs/generator-result-1.md` (untracked)
- `.context/praxis/specs/wordpress-integrations/tasks/wpi-1-1/handoffs/process-reflection-generator.md` (untracked)

No source files (`.ts`, `.tsx`, `.php`), Docker compose changes, README edits, or plugin payload files under `site/web/app/plugins/` appear in `git status`. **S1: PASS.**

### S2 — composer.json contains the two new entries

```
$ rg -n 'wpackagist-plugin/contact-form-7' site/composer.json
43:    "wpackagist-plugin/contact-form-7": "^6.1",

$ rg -n 'wpackagist-plugin/wordpress-seo' site/composer.json
44:    "wpackagist-plugin/wordpress-seo": "^27.6",

$ rg -n '"wpackagist-plugin/contact-form-7": "\^6\.1"' site/composer.json
43:    "wpackagist-plugin/contact-form-7": "^6.1",

$ rg -n '"wpackagist-plugin/wordpress-seo": "\^27\.6"' site/composer.json
44:    "wpackagist-plugin/wordpress-seo": "^27.6",
```

All four greps return exactly one hit each. Version constraint shapes are exactly `^6.1` and `^27.6` as specified. **S2: PASS.**

### S3 — composer.json is well-formed JSON

```
$ node -e "JSON.parse(require('fs').readFileSync('site/composer.json', 'utf-8'))"
(no output)
exit code: 0
```

**S3: PASS.**

### S4 — composer.lock contains entries for both plugins

```
$ rg -n 'wpackagist-plugin/contact-form-7' site/composer.lock
1018:            "name": "wpackagist-plugin/contact-form-7",

$ rg -n 'wpackagist-plugin/wordpress-seo' site/composer.lock
1036:            "name": "wpackagist-plugin/wordpress-seo",
```

Both plugins present. Resolved versions:

```
$ rg -n -B1 -A8 '"name": "wpackagist-plugin/contact-form-7"' site/composer.lock | rg -n '"version"'
1019:            "version": "6.1.6",

$ rg -n -B1 -A8 '"name": "wpackagist-plugin/wordpress-seo"' site/composer.lock | rg -n '"version"'
1037:            "version": "27.6",
```

CF7 resolved to `6.1.6` — satisfies `^6.1` and is within the `6.1.*` range (spec deliberately avoids 6.2's PHP 8.3+ requirement). Yoast SEO resolved to `27.6` — satisfies `^27.6`. **S4: PASS.**

### S5 — Plugin payloads exist on disk

```
$ ls site/web/app/plugins/contact-form-7/ | head
admin
assets
includes
languages
modules
license.txt
load.php
readme.txt
uninstall.php
wp-contact-form-7.php

$ ls site/web/app/plugins/wordpress-seo/ | head
admin
blocks
css
images
inc
js
lib
packages
src
vendor
```

Both directories populated. **S5: PASS.**

### S6 — Both Docker sites have both plugins active

`make wp SITE=<site> plugin list --status=active --fields=name,version,status` fails due to `make` parsing `--status` and `--fields` as its own option flags — this is documented in the generator's Deviations section and confirmed here. Verification was performed with `make wp SITE=<site> plugin list` (no flags), which produces the same plugin table without filtering:

**Free site:**
```
$ make wp SITE=free plugin list
name              status    update  version  update_version  auto_update
contact-form-7    active    none    6.1.6                    off
wp-component-editor  active none   1.0.0                    off
wordpress-seo     active    none    27.6                     off
bedrock-autoloader  must-use                                 off
```

**Premium site:**
```
$ make wp SITE=premium plugin list
name                      status    update  version  update_version  auto_update
contact-form-7            active    none    6.1.6                    off
wp-component-editor       active    none    1.0.0                    off
wp-component-editor-pro   active    none    1.0.0                    off
wordpress-seo             active    none    27.6                     off
bedrock-autoloader        must-use                                   off
```

Both `contact-form-7` (6.1.6) and `wordpress-seo` (27.6) appear with `status: active` on both sites. This matches the generator's captured output verbatim (same plugin names, same versions, same active status). **S6: PASS.**

---

## Phase P: Pattern-Parity

Full `git diff site/composer.json`:

```diff
@@ -40,6 +40,8 @@
     "roots/bedrock-disallow-indexing": "^2.0",
     "roots/wordpress": "6.9.1",
     "roots/wp-config": "1.0.0",
+    "wpackagist-plugin/contact-form-7": "^6.1",
+    "wpackagist-plugin/wordpress-seo": "^27.6",
     "wpackagist-theme/twentytwentyfive": "^1.0"
   },
```

Single contiguous hunk. The two added lines are the CF7 and Yoast SEO entries. No trailing-comma adjustment was needed on the preceding `roots/wp-config` line because the new entries were inserted before the existing `wpackagist-theme/twentytwentyfive` line (not appended after the last entry) — the JSON remains valid. All other fields (`name`, `type`, `license`, `description`, `keywords`, `repositories`, `php` constraint, `composer/installers`, `vlucas/phpdotenv`, `oscarotero/env`, `roots/*` entries, `wpackagist-theme/twentytwentyfive`, `require-dev`, `config`, `allow-plugins`, `minimum-stability`, `prefer-stable`, `installer-paths`, `scripts`) are byte-identical to pre-edit. **Phase P: PASS.**

---

## Phase Po: Skipped

Skipped per documented rationale in evaluator prompt. The deliverable is a project-bound Bedrock PHP dependency manifest edit; portability across projects is not a goal.

---

## Phase Q: Qualitative Review

### Q1 — Version pins match the spec's requirements

`site/composer.json` lines 43–44 contain `"wpackagist-plugin/contact-form-7": "^6.1"` and `"wpackagist-plugin/wordpress-seo": "^27.6"` verbatim. Both constraints match the spec exactly. **Q1: PASS.**

### Q2 — Allow-plugins surface unchanged

`config.allow-plugins` block (lines 53–56):
```json
"allow-plugins": {
  "composer/installers": true,
  "roots/wordpress-core-installer": true
}
```

No CF7 or Yoast SEO entries added. Unchanged from pre-edit. **Q2: PASS.**

### Q3 — Bedrock installer-paths route remains intact

`extra.installer-paths` block (lines 61–65):
```json
"installer-paths": {
  "web/app/mu-plugins/{$name}/": ["type:wordpress-muplugin"],
  "web/app/plugins/{$name}/": ["type:wordpress-plugin"],
  "web/app/themes/{$name}/": ["type:wordpress-theme"]
}
```

Byte-identical to pre-edit. The `type:wordpress-plugin` route correctly targets `web/app/plugins/{$name}/`. **Q3: PASS.**

### Q4 — Activation evidence matches live state

Generator's captured output (via `docker exec`):
- Free site: `contact-form-7 6.1.6 active`, `wordpress-seo 27.6 active`
- Premium site: `contact-form-7 6.1.6 active`, `wordpress-seo 27.6 active`

Live verification (via `make wp SITE=<site> plugin list`):
- Free site: `contact-form-7 active 6.1.6`, `wordpress-seo active 27.6`
- Premium site: `contact-form-7 active 6.1.6`, `wordpress-seo active 27.6`

Names, versions, and active status match exactly. No divergence. **Q4: PASS.**

### Q5 — Plugin payloads are gitignored

```
$ git status 2>&1 | rg 'contact-form-7|wordpress-seo'
(no output — NOT FOUND)
```

Neither `site/web/app/plugins/contact-form-7/` nor `site/web/app/plugins/wordpress-seo/` appears in `git status`. The `.gitignore` route is intact. **Q5: PASS.**

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

All Phase S checks pass. Phase P shows a single contiguous hunk with no parity violations. Phase Po is skipped with documented rationale. All Phase Q dimensions pass. No qualitative issues found.
