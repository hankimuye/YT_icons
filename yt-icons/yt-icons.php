<?php
/**
 * Plugin Name: YT Icons
 * Description: Experimental native SVG icon picker extension for YOOtheme Pro 5.0.58.
 * Version: 0.1.0-alpha.1
 * Requires at least: 6.1
 * Requires PHP: 7.4
 * Text Domain: yt-icons
 */

namespace YTIcons;

if (!defined('ABSPATH')) {
    exit;
}

/**
 * The editor hook is qualified against one exact version only.
 * Check the parent theme, so child themes work as well.
 */
function supports_theme(): bool
{
    $theme = wp_get_theme(get_template());
    return $theme->exists()
        && $theme->get('Name') === 'YOOtheme'
        && $theme->get('Version') === '5.0.58';
}

function print_script(string $context): void
{
    if (!supports_theme()) {
        return;
    }
    $src = plugins_url('assets/icons.js', __FILE__);
    $src = add_query_arg('ver', '0.1.0-alpha.1', $src);
    // A classic, non-deferred script registers before DOMContentLoaded.
    // The editor's Vue event bus is available after its module executes.
    printf(
        '<script src="%s" data-yti-context="%s"></script>' . "\n",
        esc_url($src),
        esc_attr($context)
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

// This is the actual customizer-specific WordPress hook in 5.0.58.
add_action('admin_head-yootheme-customizer', __NAMESPACE__ . '\\print_editor', 30);
// YOOtheme emits its frontend UIkit registry at wp_head priority 20.
add_action('wp_head', __NAMESPACE__ . '\\print_frontend', 30);
