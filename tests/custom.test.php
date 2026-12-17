<?php
define('ABSPATH',__DIR__);
$allowed=[];$nonce=false;$hooks=[];
function add_action($name,$callback){global $hooks;$hooks[$name]=$callback;}
function current_user_can($permission){global $allowed;return in_array($permission,$allowed,true);}
function wp_verify_nonce($value,$action){global $nonce;return $nonce && $action==='yti_custom_icons' && $value==='valid';}
function wp_unslash($value){return $value;}
class Response extends Exception{}
function wp_send_json_error($data,$status){throw new Response($data['message'],$status);}
require __DIR__.'/../yt-icons/includes/custom.php';
use function YTIcons\custom_guard;
use function YTIcons\custom_uuid;
$count=0;
function check($ok,$label){global $count;if(!$ok){fwrite(STDERR,"FAIL $label\n");exit(1);}++$count;}
function denied($write,$status){try{custom_guard($write);return false;}catch(Response $e){return $e->getCode()===$status;}}
$_SERVER['REQUEST_METHOD']='POST';$_POST['nonce']='valid';
check(denied(true,403),'visitor cannot upload');
check(denied(false,403),'visitor cannot list');
$allowed=['edit_posts'];$nonce=true;
check(denied(true,403),'editor cannot upload');
custom_guard(false);check(true,'editor can list');
$allowed=['manage_options'];$nonce=false;
check(denied(true,403),'admin missing nonce');
$nonce=true;$_SERVER['REQUEST_METHOD']='GET';
check(denied(true,405),'GET cannot upload');
check(denied(false,405),'GET cannot list');
$_SERVER['REQUEST_METHOD']='POST';custom_guard(true);check(true,'admin valid POST');
$_POST['nonce']=['bad'];check(denied(true,403),'array nonce rejected');
unset($_POST['nonce']);check(denied(true,403),'missing POST nonce rejected');
check(custom_uuid('../secret')===null,'traversal rejected');
check(custom_uuid(['test'])===null,'array rejected');
check(custom_uuid('12345678-1234-4123-8123-123456789abc')!==null,'UUID v4 accepted');
check(isset($hooks['wp_ajax_nopriv_yti_custom_svg']),'public read only');
check(!isset($hooks['wp_ajax_nopriv_yti_custom_upload']) && !isset($hooks['wp_ajax_nopriv_yti_custom_list']) && !isset($hooks['wp_ajax_nopriv_yti_custom_update']),'no public management routes');
echo "PASS $count authorization checks\n";
