<?php

/**
 * Theme helper functions for Blade templates.
 *
 * Delegate to SEKEditor\SectionRenderer for the actual implementation.
 * These global functions provide short syntax in Blade templates.
 */

/**
 * Resolve an attachment ID from an image field value.
 *
 * Image fields store objects with an 'id' key. Extracts the ID
 * for passing to wp_get_attachment_image().
 */
function sage_resolve_attachment_id($value)
{
    if (is_array($value) && isset($value['id'])) {
        return $value['id'];
    }

    return $value;
}

function sage_image($attachmentId, $size = 'full', $attr = [])
{
    return sekeditor()->imageTag(sage_resolve_attachment_id($attachmentId), $size, $attr);
}

function sage_image_url($attachmentId, $size = 'full')
{
    return sekeditor()->imageUrl(sage_resolve_attachment_id($attachmentId), $size);
}
