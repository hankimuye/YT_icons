<?php
define('ABSPATH',__DIR__);
$option=null;$hooks=[];$registered=[];$themeName='YOOtheme';$themeVersion='5.0.58';
function add_action($name,$callback,$priority=10){global $hooks;$hooks[$name]=$callback;}
function add_filter($name,$callback){global $hooks;$hooks[$name]=$callback;}
function get_option($name,$default){global $option;return $option??$default;}
function register_setting($group,$name,$args){global $registered;$registered=[$group,$name,$args];}
function get_template(){return 'yootheme';}
function wp_get_theme($theme){return new class {function exists(){return true;} function get($key){global $themeName,$themeVersion;return $key==='Name'?$themeName:$themeVersion;}};}
function plugins_url($path,$file){return 'https://example.test/wp-content/plugins/yt-icons/'.$path;}
function add_query_arg($key,$value,$url){return $url.'?'.$key.'='.$value;}
function esc_url($value){return htmlspecialchars($value,ENT_QUOTES);}
function esc_attr($value){return htmlspecialchars($value,ENT_QUOTES);}
function admin_url($path){return 'https://example.test/wp-admin/'.$path;}
function wp_create_nonce($action){return 'testnonce';}
function current_user_can($permission){return true;}
require __DIR__.'/../yt-icons/yt-icons.php';
use function YTIcons\sanitize_visibility;
use function YTIcons\picker_visibility;
use function YTIcons\supports_theme;
use function YTIcons\print_editor;
use function YTIcons\print_frontend;
$checks=0;
function check($ok,$label){global $checks;if(!$ok){fwrite(STDERR,"FAIL $label\n");exit(1);}++$checks;}
check(picker_visibility()===['lucide'=>true,'tabler'=>true,'custom'=>true],'default all enabled');
check(sanitize_visibility(['lucide'=>'1','tabler'=>'0','custom'=>['1'],'unknown'=>'1'])===['lucide'=>true,'tabler'=>false,'custom'=>false],'strict allowlist');
check(sanitize_visibility('invalid')===YTIcons\default_visibility(),'malformed fallback');
$option=['lucide'=>false];check(picker_visibility()===['lucide'=>false,'tabler'=>true,'custom'=>true],'partial settings retain defaults');
$option=['lucide'=>false,'tabler'=>false,'custom'=>false];check(picker_visibility()===['lucide'=>false,'tabler'=>false,'custom'=>false],'all tabs hidden');
YTIcons\register_settings();
check($registered[0]==='yti_settings' && $registered[1]==='yti_picker_visibility' && !$registered[2]['show_in_rest'],'settings API registration');
check(isset($hooks['admin_menu'],$hooks['admin_init'],$hooks['plugin_action_links_yt-icons/yt-icons.php']),'admin registration');
check(supports_theme(),'exact qualified version');
ob_start();print_editor();$editor=ob_get_clean();
check(strpos($editor,'data-yti-tabs=""')!==false && strpos($editor,'data-yti-nonce="testnonce"')!==false,'editor visibility and nonce');
ob_start();print_frontend();$front=ob_get_clean();
check(strpos($front,'data-yti-tabs="lucide,tabler,custom"')!==false && strpos($front,'data-yti-nonce=""')!==false,'frontend unaffected and no nonce');
check(strpos($editor,'picker.css?ver=1.0.3')!==false,'editor CSS loaded and versioned');
check(strpos($front,'picker.css')===false,'no frontend CSS');
$themeVersion='5.0.59';check(supports_theme(),'new qualified patch version');
ob_start();print_editor();print_frontend();$new=ob_get_clean();check(strpos($new,'picker.css?ver=1.0.3')!==false,'new version scripts enabled');
$themeVersion='5.0.60';check(supports_theme(),'future patch enabled');
$themeVersion='5.1.0';check(supports_theme(),'future minor enabled');
$themeVersion='6.0.0';check(supports_theme(),'future major enabled');
ob_start();print_editor();print_frontend();$future=ob_get_clean();check(strpos($future,'picker.css?ver=1.0.3')!==false,'future editor and frontend scripts enabled');
$themeVersion='5.0.57';check(!supports_theme(),'below minimum rejected');
ob_start();print_editor();print_frontend();$unsupported=ob_get_clean();
check($unsupported==='','unsupported theme scripts disabled');
$themeName='Other';$themeVersion='5.0.58';check(!supports_theme(),'other theme rejected');
echo "PASS $checks settings and compatibility checks\n";
