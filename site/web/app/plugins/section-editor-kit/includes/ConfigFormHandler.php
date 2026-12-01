<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

class ConfigFormHandler
{
    private ConfigFileManager $fileManager;
    private ConfigTransformer $transformer;

    public function __construct(ConfigFileManager $fileManager, ?ConfigTransformer $transformer = null)
    {
        $this->fileManager  = $fileManager;
        $this->transformer  = $transformer ?? new ConfigTransformer();
    }

    /**
     * Hooked to admin_post_sekeditor_save_config.
     * Processes POST form submissions from the config editor's edit/create page.
     */
    public function handleSubmission(): void
    {
        // Step 1: Nonce verification
        if (
            !isset($_POST['sekeditor_config_nonce_field'])
            || !wp_verify_nonce(
                sanitize_text_field(wp_unslash($_POST['sekeditor_config_nonce_field'])),
                'sekeditor_config_nonce'
            )
        ) {
            wp_die(esc_html(Strings::get('securityCheckFailed')));
        }

        // Step 2: Capability check
        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDenied')));
        }

        // Step 3: JSON validation
        if (!isset($_POST['sekeditor_config_data'])) {
            $this->redirectWithError(Strings::get('missingConfigData'));
            return;
        }

        // Raw JSON body from the config editor; sanitize_text_field() would corrupt it. It sits behind the nonce
        // and manage_options checks above, is rejected below unless it decodes, and only reaches disk after
        // ConfigTransformer::editorToConfig() rebuilds the config array (known keys transformed, the config's other
        // top-level keys carried as plain data) and Yaml::dump() serialises that array as YAML data.
        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- raw JSON body, decoded and rebuilt as a config array before Yaml::dump() writes it as YAML data (see above)
        $rawData = wp_unslash($_POST['sekeditor_config_data']);
        $data = json_decode($rawData, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            $this->redirectWithError(Strings::get('invalidJsonData', json_last_error_msg()));
            return;
        }

        // A body that decodes to a scalar or null (`5`, `"x"`, `null`) is valid JSON but not a config object;
        // editorToConfig() takes an array, so passing it on would throw a TypeError (pds-review-full L2).
        if (!is_array($data)) {
            $this->redirectWithError(Strings::get('invalidJsonData', 'expected a JSON object'));
            return;
        }

        // Read form fields
        $path         = isset($_POST['sekeditor_config_path']) ? sanitize_text_field(wp_unslash($_POST['sekeditor_config_path'])) : '';
        $type         = isset($_POST['sekeditor_config_type']) ? sanitize_text_field(wp_unslash($_POST['sekeditor_config_type'])) : 'section';
        $action       = isset($_POST['sekeditor_config_action']) ? sanitize_text_field(wp_unslash($_POST['sekeditor_config_action'])) : 'update';
        $originalPath = isset($_POST['sekeditor_config_original_path']) ? sanitize_text_field(wp_unslash($_POST['sekeditor_config_original_path'])) : '';

        // Map sekeditor_config_type to ConfigFileManager type parameter
        $fileType = ($type === 'content-type') ? 'postTypes' : 'sections';

        // Transform the editor JSON to the YAML config structure. The payload is either the flat values record
        // or HiddenInput.tsx's `{ $sekWrapper, values, lostValues }` wrapper, which it posts whenever the config
        // has a top-level key the editor has no field for. editorToConfig() unwraps it and writes those keys back
        // verbatim. Before pds-4.5-1 the wrapper reached the transform as-is and the save wrote `fields: []` and
        // nothing else (pds-4-review observation).
        $configData = $this->transformer->editorToConfig($data, $type);

        try {
            if ($action === 'create') {
                // Validate that path does not already exist to prevent accidental overwrites
                $existingFiles = ($fileType === 'sections') ? $this->fileManager->listSections() : $this->fileManager->listPostTypes();
                foreach ($existingFiles as $file) {
                    if ($file['path'] === $path) {
                        $this->redirectWithError(Strings::get('configFileAlreadyExists'));
                        return;
                    }
                }

                $this->fileManager->writeFile($path, $configData, $fileType);
            } else {
                // Update: handle optional path change
                if ($originalPath !== '' && $originalPath !== $path) {
                    $this->fileManager->renameFile($originalPath, $path, $fileType);
                }

                $this->fileManager->writeFile($path, $configData, $fileType);
            }
        } catch (\InvalidArgumentException $e) {
            $this->redirectWithError($e->getMessage());
            return;
        } catch (\RuntimeException $e) {
            $this->redirectWithError($e->getMessage());
            return;
        }

        // Redirect to appropriate list page with success notice
        $listPage = $this->resolveListPage($type);
        wp_safe_redirect(admin_url('admin.php?page=' . $listPage . '&notice=saved'));
        $this->terminate();
    }

    /**
     * Hooked to admin_notices.
     * Displays success/error notices on config editor pages based on 'notice' query parameter.
     */
    public function renderAdminNotice(): void
    {
        // Use $_GET['page'] as the primary check — it is the most reliable indicator
        // of which admin page we are on, regardless of WordPress screen ID format.
        $configPages = ['sekeditor-config', 'sekeditor-config-content-types', 'sekeditor-config-edit'];
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only screen gate compared against a fixed whitelist, no state change
        $pageParam = isset($_GET['page']) ? sanitize_text_field(wp_unslash($_GET['page'])) : '';
        if (!in_array($pageParam, $configPages, true)) {
            return;
        }

        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only notice selector compared against fixed values, no state change
        $notice = isset($_GET['notice']) ? sanitize_text_field(wp_unslash($_GET['notice'])) : '';

        if ($notice === 'saved') {
            echo '<div class="notice notice-success is-dismissible"><p>' . esc_html(Strings::get('configSavedSuccessfully')) . '</p></div>';
        } elseif ($notice === 'error') {
            // redirectWithError() rawurlencode()s the message once and PHP decodes $_GET once, so no further
            // urldecode() is applied.
            // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only notice text, sanitized and escaped, no state change
            $message = isset($_GET['message']) ? sanitize_text_field(wp_unslash($_GET['message'])) : Strings::get('anErrorOccurred');
            echo '<div class="notice notice-error is-dismissible"><p>' . esc_html($message) . '</p></div>';
        }
    }

    /**
     * Redirects back to the appropriate list page with an error notice.
     */
    private function redirectWithError(string $message): void
    {
        // phpcs:ignore WordPress.Security.NonceVerification.Missing -- only called from handleSubmission() after its sekeditor_config_nonce and capability checks pass; the value only picks the list page to redirect to
        $type = isset($_POST['sekeditor_config_type']) ? sanitize_text_field(wp_unslash($_POST['sekeditor_config_type'])) : 'section';
        $listPage = $this->resolveListPage($type);
        wp_safe_redirect(admin_url('admin.php?page=' . $listPage . '&notice=error&message=' . rawurlencode($message)));
        $this->terminate();
    }

    /**
     * Returns the admin page slug for the given config type.
     */
    private function resolveListPage(string $type): string
    {
        return ($type === 'content-type') ? 'sekeditor-config-content-types' : 'sekeditor-config';
    }

    /**
     * Terminates the request after a redirect.
     * Extracted to a protected method so tests can override it.
     */
    protected function terminate(): void
    {
        exit;
    }
}
