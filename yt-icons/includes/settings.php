<?php
namespace YTIcons;

if (!defined('ABSPATH')) exit;

const SETTINGS_OPTION = 'yti_picker_visibility';
const SETTINGS_GROUP = 'yti_settings';

function default_visibility(): array
{
    return ['lucide'=>true,'tabler'=>true,'custom'=>true];
}

/** Stored preferences are picker-only; all saved IDs continue to render. */
function sanitize_visibility($input): array
{
    if (!is_array($input)) return default_visibility();
    $result=[];
    foreach (default_visibility() as $key=>$enabled) {
        $result[$key]=in_array($input[$key]??null,[true,1,'1'],true);
    }
    return $result;
}
function picker_visibility(): array
{
    $stored=get_option(SETTINGS_OPTION,default_visibility());
    if (!is_array($stored)) return default_visibility();
    // Defaults for missing preferences allow additions without disabling tabs.
    return sanitize_visibility(array_merge(default_visibility(),$stored));
}
function register_settings(): void
{
    register_setting(SETTINGS_GROUP,SETTINGS_OPTION,[
        'type'=>'array','default'=>default_visibility(),
        'sanitize_callback'=>__NAMESPACE__.'\\sanitize_visibility','show_in_rest'=>false,
    ]);
}
function register_settings_page(): void
{
    add_options_page('YT Icons','YT Icons','manage_options','yt-icons',__NAMESPACE__.'\\render_settings_page');
}
function settings_link(array $links): array
{
    array_unshift($links,'<a href="'.esc_url(admin_url('options-general.php?page=yt-icons')).'">Settings</a>');
    return $links;
}
function render_settings_page(): void
{
    if (!current_user_can('manage_options')) wp_die('Insufficient permission.');
    $theme=wp_get_theme(get_template());
    $detected=$theme->exists()?$theme->get('Name').' '.$theme->get('Version'):'Theme unavailable';
    $supported=supports_theme();
    $reviewed=$supported && version_compare((string)$theme->get('Version'),LAST_REVIEWED_THEME_VERSION,'<=');
    $dom=class_exists('DOMDocument');
    $stored=picker_visibility();
    $counts=wp_count_posts(CUSTOM_TYPE);
    ?>
    <div class="wrap">
        <h1>YT Icons</h1>
        <p><img src="<?php echo esc_url(plugins_url('assets/brand.svg',dirname(__DIR__).'/yt-icons.php')); ?>" width="48" height="48" alt=""></p>
        <h2>Compatibility</h2>
        <table class="widefat striped" style="max-width:680px">
            <tbody>
                <tr><th scope="row">Plugin version</th><td><?php echo esc_html(VERSION); ?></td></tr>
                <tr><th scope="row">WordPress</th><td><?php echo esc_html(get_bloginfo('version')); ?></td></tr>
                <tr><th scope="row">PHP</th><td><?php echo esc_html(PHP_VERSION); ?></td></tr>
                <tr><th scope="row">Parent theme</th><td><?php echo esc_html($detected); ?></td></tr>
                <tr><th scope="row">Minimum theme</th><td>YOOtheme Pro <?php echo esc_html(MIN_THEME_VERSION); ?> or newer</td></tr>
                <tr><th scope="row">Compatibility status</th><td><?php echo $supported?($reviewed?'Enabled — reviewed version':'Enabled — newer release, compatibility review pending'):'Requires YOOtheme Pro 5.0.58 or newer'; ?></td></tr>
                <tr><th scope="row">PHP DOM extension</th><td><?php echo $dom?'Available':'Unavailable — custom uploads and custom rendering disabled'; ?></td></tr>
                <tr><th scope="row">My Icons</th><td><?php echo esc_html((string)(int)($counts->publish??0)); ?> / <?php echo esc_html((string)CUSTOM_LIMIT); ?></td></tr>
            </tbody>
        </table>
        <?php if (!$supported): ?>
            <p><strong>Before upgrading YOOtheme:</strong> verify compatibility with the new version on a staging site. Versions below 5.0.58 and unrelated themes do not load plugin icons.</p>
        <?php endif; ?>
        <h2>Icon picker</h2>
        <p>Hide collections you do not need. Previously selected icons continue to render on supported versions, even when their tab is hidden.</p>
        <form method="post" action="options.php">
            <?php settings_fields(SETTINGS_GROUP); ?>
            <fieldset>
                <legend class="screen-reader-text">Visible collection tabs</legend>
                <?php foreach (['lucide'=>'Lucide','tabler'=>'Tabler','custom'=>'My Icons'] as $key=>$label): ?>
                    <p><label><input type="hidden" name="<?php echo esc_attr(SETTINGS_OPTION.'['.$key.']'); ?>" value="0">
                    <input type="checkbox" name="<?php echo esc_attr(SETTINGS_OPTION.'['.$key.']'); ?>" value="1" <?php checked($stored[$key]); ?>>
                    <?php echo esc_html($label); ?></label></p>
                <?php endforeach; ?>
            </fieldset>
            <p class="description">Changes take effect when the YOOtheme builder is reloaded. The original Icons tab is never changed.</p>
            <?php submit_button(); ?>
        </form>
        <h2>Storage and privacy</h2>
        <p>Custom SVGs are sanitized and saved in this site's WordPress database. They may be displayed publicly. Back up the database before replacing the plugin or moving the site. Deactivation does not delete custom icons or settings.</p>
        <p><a href="https://github.com/hankimuye/YT_icons">Project source on GitHub</a></p>
    </div>
    <?php
}

add_action('admin_init',__NAMESPACE__.'\\register_settings');
add_action('admin_menu',__NAMESPACE__.'\\register_settings_page');
add_filter('plugin_action_links_yt-icons/yt-icons.php',__NAMESPACE__.'\\settings_link');
