<?php
namespace YTIcons;

if (!defined('ABSPATH')) exit;
require_once __DIR__ . '/svg.php';

const CUSTOM_TYPE = 'yti_svg_icon';
const CUSTOM_LIMIT = 300;

function register_custom_type(): void
{
    register_post_type(CUSTOM_TYPE, [
        'public' => false, 'publicly_queryable' => false,
        'exclude_from_search' => true, 'show_ui' => false,
        'show_in_rest' => false, 'show_in_nav_menus' => false,
        'rewrite' => false, 'query_var' => false,
        'supports' => ['title'], 'can_export' => false,
        'map_meta_cap' => false,
        'capabilities' => array_fill_keys(['edit_post','read_post','delete_post','edit_posts','edit_others_posts','delete_posts','publish_posts','read_private_posts','delete_private_posts','delete_published_posts','delete_others_posts','edit_private_posts','edit_published_posts','create_posts'], 'manage_options'),
    ]);
}
function can_list_icons(): bool
{
    return current_user_can('manage_options') || current_user_can('edit_theme_options') || current_user_can('edit_posts');
}
function custom_guard(bool $write): void
{
    if (($write && !current_user_can('manage_options')) || (!$write && !can_list_icons())) {
        wp_send_json_error(['message'=>'Insufficient permission.'],403);
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        wp_send_json_error(['message'=>'POST required.'],405);
    }
    if (!isset($_POST['nonce']) || !is_string($_POST['nonce']) || !wp_verify_nonce(wp_unslash($_POST['nonce']),'yti_custom_icons')) {
        wp_send_json_error(['message'=>'Session expired. Reload the builder.'],403);
    }
}
function custom_uuid($value): ?string
{
    return is_string($value) && preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/D',$value) ? $value : null;
}
function custom_record(string $uuid): ?\WP_Post
{
    $post = get_page_by_path($uuid,OBJECT,CUSTOM_TYPE);
    return $post instanceof \WP_Post && $post->post_type === CUSTOM_TYPE
        && $post->post_status === 'publish' && $post->post_name === $uuid ? $post : null;
}
function custom_label(\WP_Post $post): array
{
    return ['id'=>'yti-custom-'.$post->post_name,'label'=>$post->post_title,
        'keywords'=>(string)get_post_meta($post->ID,'_yti_keywords',true)];
}
function list_custom_icons(): void
{
    custom_guard(false);
    $posts=get_posts(['post_type'=>CUSTOM_TYPE,'post_status'=>'publish','numberposts'=>CUSTOM_LIMIT,
        'orderby'=>'title','order'=>'ASC','suppress_filters'=>true]);
    $rows=[];
    foreach ($posts as $post) {
        if (custom_uuid($post->post_name)) $rows[]=custom_label($post);
    }
    wp_send_json_success($rows);
}
function upload_custom_icon(): void
{
    custom_guard(true);
    if (!class_exists('DOMDocument')) wp_send_json_error(['message'=>'PHP DOM extension is required.'],503);
    $file=$_FILES['svg'] ?? null;
    if (!is_array($file) || !isset($file['error'],$file['name'],$file['tmp_name']) ||
        $file['error']!==UPLOAD_ERR_OK || !is_string($file['name']) || !is_string($file['tmp_name']) ||
        strtolower(pathinfo($file['name'],PATHINFO_EXTENSION))!=='svg' || !is_uploaded_file($file['tmp_name'])) {
        wp_send_json_error(['message'=>'Choose a valid .svg file.'],400);
    }
    $size=filesize($file['tmp_name']);
    if ($size===false || $size<1 || $size>MAX_SVG_BYTES) {
        wp_send_json_error(['message'=>'SVG files must be 64 KiB or smaller.'],400);
    }
    $theme_color=$_POST['theme_color']??'1';
    if (!in_array($theme_color,['0','1'],true)) wp_send_json_error(['message'=>'Invalid colour setting.'],400);
    $raw=file_get_contents($file['tmp_name'],false,null,0,MAX_SVG_BYTES+1);
    $safe=is_string($raw)?sanitize_icon_svg($raw,$theme_color==='1'):null;
    if ($safe===null) {
        wp_send_json_error(['message'=>'Unsupported SVG. Use simple vector paths/shapes and a viewBox; no embedded CSS, links, gradients or scripts.'],400);
    }
    $counts=wp_count_posts(CUSTOM_TYPE);
    if ((int)($counts->publish??0)>=CUSTOM_LIMIT) {
        wp_send_json_error(['message'=>'The custom collection limit is 300 icons.'],409);
    }
    $name=sanitize_text_field(pathinfo(sanitize_file_name($file['name']),PATHINFO_FILENAME));
    $name=wp_html_excerpt(str_replace(['-','_'],' ',$name),100,'');
    if ($name==='') $name='Custom icon';
    $uuid=wp_generate_uuid4();
    $post_id=wp_insert_post(['post_type'=>CUSTOM_TYPE,'post_status'=>'publish','post_name'=>$uuid,
        'post_title'=>wp_slash($name),'post_author'=>get_current_user_id()],true);
    if (is_wp_error($post_id) || !$post_id) {
        wp_send_json_error(['message'=>'Unable to store the icon.'],500);
    }
    $post=get_post($post_id);
    if (!$post || $post->post_name!==$uuid || !add_post_meta($post_id,'_yti_svg',wp_slash($safe),true)) {
        wp_delete_post($post_id,true);
        wp_send_json_error(['message'=>'Unable to store the icon.'],500);
    }
    wp_send_json_success(custom_label($post));
}
function update_custom_icon(): void
{
    custom_guard(true);
    $uuid=custom_uuid($_POST['id']??null);
    $post=$uuid?custom_record($uuid):null;
    if (!$post) wp_send_json_error(['message'=>'Icon not found.'],404);
    $title=$_POST['label']??null;$keywords=$_POST['keywords']??null;
    if (!is_string($title)||!is_string($keywords)) wp_send_json_error(['message'=>'Invalid fields.'],400);
    $title=wp_html_excerpt(sanitize_text_field(wp_unslash($title)),100,'');
    $keywords=wp_html_excerpt(sanitize_text_field(wp_unslash($keywords)),300,'');
    if ($title==='') wp_send_json_error(['message'=>'Enter an icon name.'],400);
    $result=wp_update_post(['ID'=>$post->ID,'post_title'=>wp_slash($title),'post_name'=>$uuid],true);
    if (is_wp_error($result)||!$result) wp_send_json_error(['message'=>'Unable to update the icon.'],500);
    update_post_meta($post->ID,'_yti_keywords',wp_slash($keywords));
    wp_send_json_success(custom_label(get_post($post->ID)));
}
function get_custom_svg(): void
{
    // Uploaded icons are intentionally public artwork, not private files.
    $uuid=custom_uuid($_GET['id']??null);
    $post=$uuid?custom_record($uuid):null;
    if (!$post) wp_send_json_error(['message'=>'Icon not found.'],404);
    $stored=get_post_meta($post->ID,'_yti_svg',true);
    // Revalidate stored SVG before exposing it even if the database changes.
    $safe=is_string($stored)?sanitize_icon_svg($stored,false):null;
    if ($safe===null) wp_send_json_error(['message'=>'Icon unavailable.'],404);
    wp_send_json_success(['svg'=>$safe]);
}

add_action('init',__NAMESPACE__.'\\register_custom_type');
add_action('wp_ajax_yti_custom_list',__NAMESPACE__.'\\list_custom_icons');
add_action('wp_ajax_yti_custom_upload',__NAMESPACE__.'\\upload_custom_icon');
add_action('wp_ajax_yti_custom_update',__NAMESPACE__.'\\update_custom_icon');
add_action('wp_ajax_yti_custom_svg',__NAMESPACE__.'\\get_custom_svg');
add_action('wp_ajax_nopriv_yti_custom_svg',__NAMESPACE__.'\\get_custom_svg');
