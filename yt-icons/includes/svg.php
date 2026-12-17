<?php
namespace YTIcons;

// Fixed, minimal icon subset. Never return user-supplied markup directly.
const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_SVG_BYTES = 65536;
const MAX_SVG_NODES = 512;

function svg_number_list(string $value, ?int $count = null): ?array
{
    $parts = preg_split('/[\s,]+/', trim($value), -1, PREG_SPLIT_NO_EMPTY);
    if (!$parts || ($count !== null && count($parts) !== $count)) {
        return null;
    }
    foreach ($parts as $part) {
        if (!preg_match('/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/D', $part)
            || !is_finite((float) $part) || abs((float) $part) > 1000000) {
            return null;
        }
    }
    return $parts;
}

function safe_svg_attribute(string $name, string $value, bool $theme_color): ?string
{
    if ($name === 'd') {
        if ($value === '' || !preg_match('/^[MmZzLlHhVvCcSsQqTtAa0-9eE+.,\s-]+$/D',$value)) return null;
        // Bound path coordinates just as for other geometry. Compact notation
        // (e.g. M10-20) and scientific notation remain supported.
        preg_match_all('/[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/',$value,$numbers);
        foreach ($numbers[0] as $number) {
            if (!is_finite((float)$number) || abs((float)$number)>1000000) return null;
        }
        return $value;
    }
    if ($name === 'points') {
        $parts = svg_number_list($value);
        return $parts && count($parts) % 2 === 0 ? implode(' ', $parts) : null;
    }
    if (in_array($name, ['fill', 'stroke'], true)) {
        if (!preg_match('/^(?:none|currentColor|#[0-9a-f]{3,4}|#[0-9a-f]{6}|#[0-9a-f]{8}|[a-z]{1,24})$/iD', $value)) {
            return null;
        }
        // No url(), CSS var(), styles or external references.
        return $theme_color && strtolower($value) !== 'none' ? 'currentColor' : $value;
    }
    if (in_array($name, ['fill-rule', 'clip-rule'], true)) {
        return in_array($value, ['nonzero', 'evenodd'], true) ? $value : null;
    }
    if ($name === 'stroke-linecap') {
        return in_array($value, ['butt', 'round', 'square'], true) ? $value : null;
    }
    if ($name === 'stroke-linejoin') {
        return in_array($value, ['miter', 'round', 'bevel'], true) ? $value : null;
    }
    if ($name === 'transform') {
        if (!preg_match('/^(?:(?:matrix|translate|scale|rotate|skewX|skewY)\s*\([\d.eE+,\s-]+\)\s*)+$/D', $value)) {
            return null;
        }
        preg_match_all('/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/', $value, $matches, PREG_SET_ORDER);
        $counts = ['matrix'=>[6], 'translate'=>[1,2], 'scale'=>[1,2], 'rotate'=>[1,3], 'skewX'=>[1], 'skewY'=>[1]];
        foreach ($matches as $match) {
            $parts = svg_number_list($match[2]);
            if (!$parts || !in_array(count($parts), $counts[$match[1]], true)) {
                return null;
            }
        }
        return $value;
    }
    if (in_array($name, ['opacity', 'fill-opacity', 'stroke-opacity'], true)) {
        $parts = svg_number_list($value, 1);
        return $parts && (float)$parts[0] >= 0 && (float)$parts[0] <= 1 ? $parts[0] : null;
    }
    if (in_array($name, ['x','y','x1','y1','x2','y2','cx','cy','r','rx','ry','width','height','stroke-width','stroke-miterlimit'], true)) {
        $parts = svg_number_list($value, 1);
        if (!$parts || (in_array($name,['r','rx','ry','width','height','stroke-width','stroke-miterlimit'],true) && (float)$parts[0]<0)) {
            return null;
        }
        return $parts[0];
    }
    return null;
}

function copy_svg_node(\DOMElement $from, \DOMElement $to, \DOMDocument $doc, bool $theme_color, int $depth, int &$count): bool
{
    $tags = ['svg','g','path','circle','ellipse','rect','line','polygon','polyline'];
    if ($from->namespaceURI !== SVG_NS || !in_array($from->localName,$tags,true)
        || ($depth > 0 && $from->localName === 'svg') || $depth > 16 || ++$count > MAX_SVG_NODES) {
        return false;
    }
    foreach ($from->attributes as $attr) {
        $name = $attr->name;
        $value = trim($attr->value);
        if ($name === 'xmlns' && $depth === 0 && $value === SVG_NS) {
            continue;
        }
        if ($attr->namespaceURI !== null && $attr->namespaceURI !== '') {
            return false;
        }
        // Ignore identifiers/classes (never retain them or interpret CSS).
        if (in_array($name,['id','class'],true)) {
            continue;
        }
        if ($depth === 0 && in_array($name,['viewBox','width','height'],true)) {
            continue;
        }
        $clean = safe_svg_attribute($name,$value,$theme_color);
        if ($clean === null) {
            return false;
        }
        $to->setAttribute($name,$clean);
    }
    foreach ($from->childNodes as $child) {
        if ($child instanceof \DOMText && trim($child->textContent) === '') {
            continue;
        }
        if (!$child instanceof \DOMElement || $child->namespaceURI !== SVG_NS) {
            return false;
        }
        if (in_array($child->localName,['title','desc'],true)) {
            // Metadata text is not part of the rendered artwork. Drop it.
            foreach ($child->childNodes as $node) {
                if (!$node instanceof \DOMText) return false;
            }
            continue;
        }
        if (!in_array($from->localName,['svg','g'],true)) {
            return false;
        }
        $next = $doc->createElementNS(SVG_NS,$child->localName);
        if (!copy_svg_node($child,$next,$doc,$theme_color,$depth+1,$count)) {
            return false;
        }
        $to->appendChild($next);
    }
    return true;
}

/**
 * Returns a newly constructed SVG, or null on any unsupported input.
 * A viewBox is required. No DTD, entities, links, CSS, images, scripts,
 * animation, embedded HTML, masks, gradients or arbitrary namespaces.
 */
function sanitize_icon_svg(string $input, bool $theme_color = true): ?string
{
    if (strlen($input) === 0 || strlen($input) > MAX_SVG_BYTES || !class_exists('DOMDocument')
        || strpos($input,"\0") !== false || strpos($input,'<!') !== false
        || preg_match('/<\?(?!xml\s)/i',$input)) {
        return null;
    }
    $previous = libxml_use_internal_errors(true);
    try {
        $source = new \DOMDocument();
        if (!$source->loadXML($input,LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING) || $source->doctype) {
            return null;
        }
        $root = $source->documentElement;
        if (!$root || $root->localName !== 'svg' || $root->namespaceURI !== SVG_NS) {
            return null;
        }
        $view = svg_number_list($root->getAttribute('viewBox'),4);
        if (!$view || (float)$view[2]<=0 || (float)$view[3]<=0) {
            return null;
        }
        $doc = new \DOMDocument('1.0','UTF-8');
        $safe = $doc->createElementNS(SVG_NS,'svg');
        $doc->appendChild($safe);
        $count = 0;
        if (!copy_svg_node($root,$safe,$doc,$theme_color,0,$count) || $count < 2) {
            return null;
        }
        $safe->setAttribute('viewBox',implode(' ',$view));
        $largest = max((float)$view[2],(float)$view[3]);
        $safe->setAttribute('width',(string)max(0.01,round(20*(float)$view[2]/$largest,4)));
        $safe->setAttribute('height',(string)max(0.01,round(20*(float)$view[3]/$largest,4)));
        if ($safe->getElementsByTagNameNS(SVG_NS,'path')->length + $safe->getElementsByTagNameNS(SVG_NS,'circle')->length + $safe->getElementsByTagNameNS(SVG_NS,'ellipse')->length + $safe->getElementsByTagNameNS(SVG_NS,'rect')->length + $safe->getElementsByTagNameNS(SVG_NS,'line')->length + $safe->getElementsByTagNameNS(SVG_NS,'polygon')->length + $safe->getElementsByTagNameNS(SVG_NS,'polyline')->length === 0) return null;
        if (!$safe->hasAttribute('fill')) $safe->setAttribute('fill',$theme_color?'currentColor':'black');
        $result = $doc->saveXML($safe);
        return is_string($result) && strlen($result)<=MAX_SVG_BYTES ? $result : null;
    } catch (\Throwable $e) {
        return null;
    } finally {
        libxml_clear_errors();
        libxml_use_internal_errors($previous);
    }
}
