<?php

declare(strict_types=1);

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Demo/fallback shortcode provider for the bundled demo-content showcase.
 *
 * The showcase fixture (`demo-content/fixtures/starterkit-showcase.json`) stores
 * the callout section's `newsletterForm` value as a `shortcode`-field shape
 * (`{tag: "sekeditor_newsletter_signup", atts, content}`). In production an operator
 * installs a real forms/newsletter plugin that registers that tag; SEK core is
 * not a forms plugin. But with no such plugin present, `do_shortcode()` returns
 * the tag verbatim, so the "screenshot-ready" showcase page rendered the literal
 * string `[sekeditor_newsletter_signup ...]...[/sekeditor_newsletter_signup]` (Phase 8 review
 * finding L2).
 *
 * This class ships a lightweight, presentational fallback renderer so the demo
 * showcase renders a real-looking newsletter block out of the box. It is
 * deliberately:
 *   - guarded by `shortcode_exists()` and registered at a late `init` priority
 *     (20), so a real forms plugin that registers the same tag always wins;
 *   - inert (no form action / no submission endpoint) — it exists for the
 *     marketing capture, not to collect addresses;
 *   - theme-agnostic — styled with the shared `--sek-*` design tokens (both the
 *     Sage and classic kits define them) via inline styles, because a shortcode's
 *     arbitrary utility classes are not part of either theme's compiled Tailwind
 *     bundle.
 *
 * Wired in `section-editor-kit.php` via `add_action('init', [$demoShortcodes,
 * 'register'], 20)`.
 */
class DemoShortcodes
{
    private const NEWSLETTER_TAG = 'sekeditor_newsletter_signup';

    /**
     * Register the demo shortcode(s), yielding to any real provider that has
     * already claimed the tag.
     */
    public function register(): void
    {
        if (!shortcode_exists(self::NEWSLETTER_TAG)) {
            add_shortcode(self::NEWSLETTER_TAG, [$this, 'renderNewsletterSignup']);
        }
    }

    /**
     * Render the demo newsletter-signup block.
     *
     * @param mixed       $atts    Shortcode attributes (unused; `source` is demo metadata).
     * @param string|null $content Enclosed content — used as the intro copy.
     * @param string      $tag     The shortcode tag (unused).
     * @return string Self-contained, token-styled HTML.
     */
    public function renderNewsletterSignup($atts = [], $content = null, $tag = ''): string
    {
        $intro = is_string($content) ? trim($content) : '';

        $introHtml = $intro !== ''
            ? '<p style="margin:0;font-family:var(--sek-font-family-body, sans-serif);">' . esc_html($intro) . '</p>'
            : '';

        $inputStyle = 'flex:1 1 12rem;min-width:0;padding:0.65rem 1rem;border-radius:9999px;'
            . 'border:1px solid var(--sek-color-outline, rgba(255,255,255,0.4));'
            . 'background:var(--sek-color-surface, #ffffff);color:var(--sek-color-on-surface, #111111);'
            . 'font-family:var(--sek-font-family-body, sans-serif);';

        $buttonStyle = 'padding:0.65rem 1.5rem;border-radius:9999px;border:0;'
            . 'background:var(--sek-color-surface, #ffffff);color:var(--sek-color-on-surface, #111111);'
            . 'font-weight:600;font-family:var(--sek-font-family-body, sans-serif);cursor:pointer;';

        return '<div class="sek-demo-newsletter" style="display:flex;flex-direction:column;gap:0.85rem;">'
            . $introHtml
            . '<div style="display:flex;gap:0.5rem;flex-wrap:wrap;">'
            . '<input type="email" placeholder="you@example.com" aria-label="' . esc_attr__('Email address', 'section-editor-kit') . '" style="' . esc_attr($inputStyle) . '" />'
            . '<button type="button" style="' . esc_attr($buttonStyle) . '">' . esc_html__('Subscribe', 'section-editor-kit') . '</button>'
            . '</div>'
            . '</div>';
    }
}
