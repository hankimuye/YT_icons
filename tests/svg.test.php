<?php
require __DIR__.'/../yt-icons/includes/svg.php';
use function YTIcons\sanitize_icon_svg;
$wrap=fn($inner,$attrs='')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 12" '.$attrs.'>'.$inner.'</svg>';
$checks=0;
function check($ok,$label){global $checks;if(!$ok){fwrite(STDERR,"FAIL $label\n");exit(1);}++$checks;}
$path='<path d="M1 1L12 10" stroke="#f00" fill="none"/>';
$clean=sanitize_icon_svg($wrap($path));
check($clean!==null,'simple path');
check(strpos($clean,'stroke="currentColor"')!==false,'theme color');
check(strpos($clean,'fill="none"')!==false,'no fill');
check(strpos($clean,'width="20"')!==false && strpos($clean,'height="10"')!==false,'aspect ratio');
$color=sanitize_icon_svg($wrap('<g transform="translate(2 3)">'.$path.'</g>'),false);
check($color!==null && strpos($color,'#f00')!==false,'original color and transform');
check(sanitize_icon_svg($color,false)!==null && strpos(sanitize_icon_svg($color,false),'#f00')!==false,'stable revalidation');
check(sanitize_icon_svg($wrap('<title>Title</title><circle cx="5" cy="5" r="3" id="a"/>'))!==null,'metadata and shape');
foreach ([
 'script'=>'<script>alert(1)</script>', 'event'=>'<path d="M1 1" onload="alert(1)"/>',
 'external paint'=>'<path d="M1 1" fill="url(https://evil.test/x)"/>',
 'css'=>'<path d="M1 1" style="fill:red"/>',
 'foreign'=>'<foreignObject/>','nested svg'=>'<svg/>','image'=>'<image href="https://evil.test/"/>',
 'use'=>'<use href="#a"/>','gradient'=>'<linearGradient/>','animation'=>'<animate/>',
 'invalid transform'=>'<g transform="rotate(1 2)">'.$path.'</g>',
 'bad opacity'=>'<path d="M1 1" opacity="1.1"/>','foreign namespace'=>'<x:path xmlns:x="https://evil.test/" d="M1 1"/>',
 'depth'=>str_repeat('<g>',17).$path.str_repeat('</g>',17),
 'node cap'=>str_repeat('<path d="M1 1"/>',512),
 'text'=>'hello','empty'=>'','comment'=>'<!-- hi -->'.$path,
] as $label=>$bad)check(sanitize_icon_svg($wrap($bad))===null,$label);
check(sanitize_icon_svg('<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///etc/passwd">]>'.$wrap($path))===null,'DTD');
check(sanitize_icon_svg(str_repeat(' ',65537))===null,'byte cap');
check(sanitize_icon_svg(str_replace('0 0 24 12','0 0 0 12',$wrap($path)))===null,'zero viewBox');
check(sanitize_icon_svg(str_replace('viewBox','unused',$wrap($path)))===null,'missing viewBox');
check(sanitize_icon_svg($wrap('<path d="M1 1" stroke="&#117;rl(https://evil.test/)"/>'))===null,'encoded URL');
check(sanitize_icon_svg($wrap('<path d="M1e999 1"/>'))===null,'non-finite path coordinate');
check(sanitize_icon_svg($wrap('<path d="M1000001 1"/>'))===null,'out-of-bounds path coordinate');
check(sanitize_icon_svg($wrap('<path d="M1-2L3.5.4Z"/>'))!==null,'compact path notation');
echo "PASS $checks SVG checks\n";
