# Finder Handoff — php-free-plugin / inconsistent-patterns

**Audit:** 2026-06-11-1
**Area:** php-free-plugin (`site/web/app/plugins/wp-component-editor/`, excluding `dist/` and `vendor/`)
**Category:** inconsistent-patterns
**Finder run:** 2026-06-11

---

## Pre-filter output

The catalogue's deterministic pre-filter commands target `src/` (TypeScript). This is a PHP area; the commands were adapted to the PHP source tree. Raw adapted commands run:

```bash
# Error-handling / try-catch sites
rg -n 'try \{' site/web/app/plugins/wp-component-editor/includes/ site/web/app/plugins/wp-component-editor/wp-component-editor.php

# Hook-registration sites (add_action / add_filter)
rg -n 'add_action|add_filter' site/web/app/plugins/wp-component-editor/includes/ site/web/app/plugins/wp-component-editor/wp-component-editor.php

# admin_notices registration
rg -n 'add_action.*admin_notices' site/web/app/plugins/wp-component-editor/includes/ site/web/app/plugins/wp-component-editor/wp-component-editor.php

# wp_die call sites
rg -n 'wp_die' site/web/app/plugins/wp-component-editor/includes/ site/web/app/plugins/wp-component-editor/wp-component-editor.php

# Admin notice HTML markup
rg -n 'notice notice-error|notice notice-success|notice notice-warning' site/web/app/plugins/wp-component-editor/includes/ site/web/app/plugins/wp-component-editor/wp-component-editor.php
```

Pre-filter yielded candidates across three pattern groups:
1. `wp_die` call sites — mixed translated/bare string argument style across `AdminPages.php` and `ConfigFormHandler.php`
2. Admin notice markup — missing `is-dismissible` in `ConfigLoader.php` vs all other notice sites
3. Admin notice registration — inline closure self-registration (`ConfigLoader.php`, `AssetLoader.php`) vs entry-file method reference (`ConfigFormHandler.php`, `AdminPages.php`)

---

## Findings

```yaml
findings:

  - finding_id: "php-free-plugin-inconsistent-patterns-1"
    file: includes/AdminPages.php
    line: "130-975"
    category: "inconsistent-patterns"
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'wp_die' site/web/app/plugins/wp-component-editor/includes/ site/web/app/plugins/wp-component-editor/wp-component-editor.php"
          result: |
            includes/ConfigFormHandler.php:27:            wp_die('Security check failed.');
            includes/ConfigFormHandler.php:32:            wp_die('Insufficient permissions.');
            includes/AdminPages.php:130:            wp_die(__('You do not have sufficient permissions to access this page.'));
            includes/AdminPages.php:204:            wp_die(__('You do not have sufficient permissions to access this page.'));
            includes/AdminPages.php:263:            wp_die(__('You do not have sufficient permissions to access this page.'));
            includes/AdminPages.php:833:            wp_die('Security check failed.');
            includes/AdminPages.php:838:            wp_die('Insufficient permissions.');
            includes/AdminPages.php:965:            wp_die(__('Security check failed.'));
            includes/AdminPages.php:969:            wp_die(__('You do not have sufficient permissions to perform this action.'));
            includes/AdminPages.php:975:            wp_die(__('No file specified.'));
      cited_code: |
        // ConfigFormHandler.php:27-32 — bare string (no i18n wrapper)
        wp_die('Security check failed.');
        // ...
        wp_die('Insufficient permissions.');

        // AdminPages.php:130 — __() wrapped
        wp_die(__('You do not have sufficient permissions to access this page.'));

        // AdminPages.php:833-838 — bare string again (same file, different method)
        wp_die('Security check failed.');
        // ...
        wp_die('Insufficient permissions.');

        // AdminPages.php:965-975 — __() wrapped again (same file, different method)
        wp_die(__('Security check failed.'));
        wp_die(__('You do not have sufficient permissions to perform this action.'));
        wp_die(__('No file specified.'));
      references:
        - "includes/ConfigFormHandler.php:27"
        - "includes/ConfigFormHandler.php:32"
        - "includes/AdminPages.php:130"
        - "includes/AdminPages.php:204"
        - "includes/AdminPages.php:263"
        - "includes/AdminPages.php:833"
        - "includes/AdminPages.php:838"
        - "includes/AdminPages.php:965"
        - "includes/AdminPages.php:969"
        - "includes/AdminPages.php:975"
    what: "wp_die() is called with bare strings in some methods (ConfigFormHandler:27,32; AdminPages:833,838) and with __() i18n-wrapped strings in equivalent guard positions in other methods within the same files (AdminPages:130,204,263,965,969,975)."
    why: "All these call sites serve the same structural role — capability/nonce guard termination — so the decision of whether to i18n-wrap the message should be consistent; divergence means future contributors cannot infer the canonical convention."
    suggested_direction: "Align all wp_die() guard calls in AdminPages.php and ConfigFormHandler.php to a single convention (either bare string or __()-wrapped) for equivalent guard roles."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "php-free-plugin-inconsistent-patterns-2"
    file: includes/ConfigLoader.php
    line: 470
    category: "inconsistent-patterns"
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'notice notice-error|notice notice-success|notice notice-warning' site/web/app/plugins/wp-component-editor/includes/"
          result: |
            includes/ConfigLoader.php:470:            echo '<div class="notice notice-error"><p>' . esc_html($message) . '</p></div>';
            includes/ConfigFormHandler.php:112:            echo '<div class="notice notice-success is-dismissible"><p>...
            includes/ConfigFormHandler.php:115:            echo '<div class="notice notice-error is-dismissible"><p>...
            includes/AdminPages.php:780:            echo '<div class="notice notice-error is-dismissible"><p>' . $message . '</p></div>';
            includes/AdminPages.php:945:            echo '<div class="notice notice-success is-dismissible"><p>...
            includes/AdminPages.php:947:            echo '<div class="notice notice-success is-dismissible"><p>...
            includes/AdminPages.php:949:            echo '<div class="notice notice-success is-dismissible"><p>...
            includes/AdminPages.php:952:            echo '<div class="notice notice-error is-dismissible"><p>...
            includes/AssetLoader.php:90:                echo '<div class="notice notice-warning is-dismissible"><p>';
      cited_code: |
        // ConfigLoader.php:470 — no is-dismissible
        echo '<div class="notice notice-error"><p>' . esc_html($message) . '</p></div>';

        // ConfigFormHandler.php:115 — is-dismissible present
        echo '<div class="notice notice-error is-dismissible"><p>' . esc_html($message) . '</p></div>';

        // AdminPages.php:780 — is-dismissible present
        echo '<div class="notice notice-error is-dismissible"><p>' . $message . '</p></div>';
      references:
        - "includes/ConfigLoader.php:470"
        - "includes/ConfigFormHandler.php:112"
        - "includes/ConfigFormHandler.php:115"
        - "includes/AdminPages.php:780"
        - "includes/AdminPages.php:945"
        - "includes/AdminPages.php:947"
        - "includes/AdminPages.php:949"
        - "includes/AdminPages.php:952"
        - "includes/AssetLoader.php:90"
    what: "Admin error notices in ConfigLoader.php omit the is-dismissible CSS class, while all equivalent error and warning notices in ConfigFormHandler.php, AdminPages.php, and AssetLoader.php include it."
    why: "All notice sites serve the same structural purpose (surfacing PHP-layer errors in the admin UI); the class controls whether WordPress renders the dismiss button, so its inconsistent use leads to a permanently stuck error banner from ConfigLoader.php while other banners are dismissible."
    suggested_direction: "Add is-dismissible to the notice markup in ConfigLoader::addAdminNotice() to match the convention used across the other three classes."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "php-free-plugin-inconsistent-patterns-3"
    file: includes/ConfigLoader.php
    line: "467-472"
    category: "inconsistent-patterns"
    severity: low
    confidence: medium
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'add_action.*admin_notices' site/web/app/plugins/wp-component-editor/includes/ site/web/app/plugins/wp-component-editor/wp-component-editor.php"
          result: |
            wp-component-editor.php:72:add_action('admin_notices', [$configFormHandler, 'renderAdminNotice']);
            wp-component-editor.php:73:add_action('admin_notices', [$adminPages, 'renderFieldTypeLoadErrors']);
            includes/ConfigLoader.php:469:        add_action('admin_notices', function () use ($message) {
            includes/AssetLoader.php:89:            add_action('admin_notices', function (): void {
      cited_code: |
        // wp-component-editor.php:72-73 — entry-file registers admin_notices via method reference
        add_action('admin_notices', [$configFormHandler, 'renderAdminNotice']);
        add_action('admin_notices', [$adminPages, 'renderFieldTypeLoadErrors']);

        // ConfigLoader.php:467-472 — class self-registers admin_notices via inline closure
        private function addAdminNotice(string $message): void
        {
            add_action('admin_notices', function () use ($message) {
                echo '<div class="notice notice-error"><p>' . esc_html($message) . '</p></div>';
            });
        }

        // AssetLoader.php:89 — class self-registers admin_notices via inline closure
        add_action('admin_notices', function (): void {
            echo '<div class="notice notice-warning is-dismissible"><p>';
            ...
        });
      references:
        - "wp-component-editor.php:72"
        - "wp-component-editor.php:73"
        - "includes/ConfigLoader.php:467-472"
        - "includes/AssetLoader.php:89-97"
        - "includes/ConfigFormHandler.php:99"
        - "includes/AdminPages.php:731"
    what: "The admin_notices hook is registered in two different styles: ConfigFormHandler and AdminPages have their notice methods registered from the entry file (method-reference pattern), while ConfigLoader and AssetLoader register their own notice closures inline within class methods (self-registration pattern)."
    why: "Both patterns work but represent a structural inconsistency in who owns hook registration; the entry-file-registration pattern is more transparent (all hooks visible in one place), while self-registration scatters hook wiring across class bodies, making it harder to audit the full hook surface."
    suggested_direction: "Decide on one canonical hook-registration site (entry file or class-register method) and apply it uniformly across all admin_notices producers."
    tags: [fix, lesson-candidate]
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope observations

- **`wp_die` with no `__()` in ConfigFormHandler.php vs `__()` in AdminPages.php is the clearest divergence.** Within `AdminPages.php` itself, both bare-string and `__()` patterns coexist across different methods (`renderSectionsPage`/`renderContentTypesPage`/`renderEditPage` use `__()`, while `handleCreateConfig` uses bare strings), confirming this is multi-cycle authoring drift rather than a deliberate per-class choice.
- **`AdminPages.php:780` notice omits double-escaping.** The field-type-error notice uses `$message` directly (pre-escaped by `esc_html()` during `sprintf` formatting) rather than via a single `esc_html()` call at the echo site — this is not flagged here as it is an error-handling-theater concern, not an inconsistency concern, and the sibling finder-error-handling-theater already covers this area.
