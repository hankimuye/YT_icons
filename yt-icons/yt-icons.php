<?php
/**
 * Plugin Name: YT Icons
 * Description: Native SVG icon collections for YOOtheme Pro 5.0.58 or newer.
 * Version: 1.0.3
 * Requires at least: 6.1
 * Requires PHP: 7.4
 * License: GPL-3.0-only
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: yt-icons
 */

// Copyright (C) 2026 YT Icons contributors.
// SPDX-License-Identifier: GPL-3.0-only
// See LICENSE.txt. Bundled third-party icon collections retain their notices.

namespace YTIcons;

if (!defined('ABSPATH')) {
    exit;
}

const VERSION = '1.0.3';
const MIN_THEME_VERSION = '5.0.58';
const LAST_REVIEWED_THEME_VERSION = '5.0.59';
require_once __DIR__ . '/includes/custom.php';
require_once __DIR__ . '/includes/settings.php';

/**
 * The editor hook is qualified against YOOtheme Pro at or above the minimum required version.
 * Check the parent theme, so child themes work as well.
 */
function supports_theme(): bool
{
    $theme = wp_get_theme(get_template());
    return $theme->exists()
        && $theme->get('Name') === 'YOOtheme'
        && version_compare((string)$theme->get('Version'), MIN_THEME_VERSION, '>=');
}

function print_script(string $context): void
{
    if (!supports_theme()) {
        return;
    }
    $src = plugins_url('assets/icons.js', __FILE__);
    $src = add_query_arg('ver', VERSION, $src);
    // A classic, non-deferred script registers before DOMContentLoaded.
    // The editor's Vue event bus is available after its module executes.
    if ($context === 'editor') {
        $css = add_query_arg('ver', VERSION, plugins_url('assets/picker.css', __FILE__));
        printf('<link rel="stylesheet" href="%s" />' . "\n", esc_url($css));
    }
    $visible = $context === 'editor' ? picker_visibility() : default_visibility();
    printf(
        '<script src="%s" data-yti-context="%s" data-yti-endpoint="%s" data-yti-nonce="%s" data-yti-manage="%s" data-yti-tabs="%s"></script>' . "\n",
        esc_url($src),
        esc_attr($context),
        esc_url(admin_url('admin-ajax.php')),
        esc_attr($context === 'editor' ? wp_create_nonce('yti_custom_icons') : ''),
        esc_attr($context === 'editor' && current_user_can('manage_options') ? '1' : '0'),
        esc_attr(implode(',',array_keys(array_filter($visible))))
    );
}

function print_editor(): void
{
    print_script('editor');
}

function print_frontend(): void
{
    print_script('frontend');
}

// This is the actual customizer-specific WordPress hook in 5.0.58 and 5.0.59.
add_action('admin_head-yootheme-customizer', __NAMESPACE__ . '\\print_editor', 30);
// YOOtheme emits its frontend UIkit registry at wp_head priority 20.
add_action('wp_head', __NAMESPACE__ . '\\print_frontend', 30);
