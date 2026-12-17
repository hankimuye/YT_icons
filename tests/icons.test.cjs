const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../yt-icons/assets/icons.js'), 'utf8');

function harness(context, delayed = false) {
  let registrations = [], events = [], listeners = [];
  const window = {};
  const setup = () => {
    window.UIkit = {icon: {add: entries => registrations.push(entries)}};
    window.Vue = {events: {on: (...args) => events.push(args)}};
  };
  if (!delayed) setup();
  const document = {currentScript: {getAttribute: () => context}, readyState:'loading',
    addEventListener(name, callback, options) { listeners.push({name,callback,options}); }};
  vm.runInNewContext(source, {window,document});
  return {registrations,events,listeners,setup};
}

test('editor and frontend use the same four SVG identifiers', () => {
  const editor = harness('editor');
  const frontend = harness('frontend');
  assert.equal(editor.registrations.length,1);
  assert.equal(frontend.registrations.length,1);
  assert.deepEqual(Object.keys(editor.registrations[0]),Object.keys(frontend.registrations[0]));
  for (const [id,svg] of Object.entries(editor.registrations[0])) {
    assert.match(id,/^yti-test-[a-z-]+$/);
    assert.match(svg,/^<svg /);
    assert.match(svg,/stroke="currentColor"/);
    assert.doesNotMatch(svg,/<script|onload=|href=|<foreignObject/i);
    assert.equal(svg,frontend.registrations[0][id]);
  }
  assert.equal(Object.keys(editor.registrations[0]).length,4);
  assert.equal(frontend.events.length,0);
});

test('native modal tab composes with previous extensions without mutation', () => {
  const {events} = harness('editor');
  assert.equal(events.length,1);
  const [name,callback,priority] = events[0];
  assert.equal(name,'iconsModalTabs');
  assert.equal(priority,-1000);
  const prior = Object.freeze([{name:'Other'}]);
  const tabs = callback({result:prior});
  assert.equal(prior.length,1);
  assert.equal(tabs[0],prior[0]);
  assert.equal(tabs[1].name,'YT Icons');
  assert.equal(callback({result:tabs}),undefined);
  assert.equal(callback({result:'incompatible'}),undefined);
  assert.equal(callback({}).length,1);
});

test('search by name, keywords, case-insensitive terms and no-match result', () => {
  const Component = harness('editor').events[0][1]({})[0].component;
  const search = value => Array.from(Component.computed.results.call({search:value}), x=>x.id);
  assert.equal(search('').length,4);
  assert.deepEqual(search('  SEA HARBOUR  '),['yti-test-lighthouse','yti-test-sailing-boat']);
  assert.deepEqual(search('ancient scripture'),['yti-test-scroll']);
  assert.deepEqual(search('impossible'),[]);
});

test('registers once when deferred UIkit/Vue appear before DOMContentLoaded', () => {
  const h = harness('editor',true);
  assert.equal(h.registrations.length,0);
  assert.equal(h.events.length,0);
  assert.equal(h.listeners.length,1);
  assert.equal(h.listeners[0].name,'DOMContentLoaded');
  assert.equal(h.listeners[0].options.once,true);
  h.setup();
  h.listeners[0].callback();
  h.listeners[0].callback();
  assert.equal(h.registrations.length,1);
  assert.equal(h.events.length,1);
});

test('missing registries and unexpected context fail safely', () => {
  const missing = harness('editor',true);
  assert.doesNotThrow(()=>missing.listeners[0].callback());
  assert.equal(missing.registrations.length,0);
  assert.equal(missing.events.length,0);
  const other = harness('unknown');
  assert.equal(other.registrations.length,0);
  assert.equal(other.listeners.length,0);
});
