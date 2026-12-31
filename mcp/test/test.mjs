// node --test test/      EP3D_DATA must point to an "ai" folder or URL (default: the public site)
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer, TOOLS, VERSION } from '../lib.mjs';

const base = process.env.EP3D_DATA, opt = base ? { base } : {}, h = createServer(opt);
const P = 'io.modelcontextprotocol/', meta = { [P + 'protocolVersion']: '2026-07-28', [P + 'clientCapabilities']: {} };
let n = 0;
const rpc = (method, params) => h({ jsonrpc: '2.0', id: ++n, method, params });
const raw = async (name, args) => (await rpc('tools/call', { name, arguments: args })).result;
const call = async (name, args) => { const r = await raw(name, args); assert.equal(r.isError, false, r.content[0].text); return JSON.parse(r.content[0].text); };
const ids = async (q, x = {}) => (await call('search_parts', { query: q, ...x })).parts.map(p => p.id);

test('2026-07-28: discover, list, version errors', async () => {
  const d = (await rpc('server/discover', { _meta: meta })).result;
  assert.equal(d.resultType, 'complete'); assert.ok(d.supportedVersions.includes('2026-07-28')); assert.equal(d.cacheScope, 'public'); assert.ok(d._meta[P + 'serverInfo'].version);
  const l = (await rpc('tools/list', { _meta: meta })).result;
  assert.equal(l.tools.length, 4); assert.equal(typeof l.ttlMs, 'number');
  const e = (await rpc('tools/list', { _meta: { ...meta, [P + 'protocolVersion']: '1900-01-01' } })).error;
  assert.equal(e.code, -32022); assert.equal(e.data.requested, '1900-01-01');
  assert.equal((await rpc('tools/list', { _meta: { [P + 'protocolVersion']: '2026-07-28' } })).error.code, -32602);
  assert.equal((await rpc('initialize', { _meta: meta })).error.code, -32601);
});
test('version in lib.mjs matches package.json', async () => {
  assert.equal(VERSION, JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')).version);
});
test('older clients: initialize', async () => {
  for (const [v, w] of [['2025-06-18', '2025-06-18'], ['2099-01-01', '2025-11-25']]) {
    const r = (await rpc('initialize', { protocolVersion: v, capabilities: {}, clientInfo: { name: 't', version: '1' } })).result;
    assert.equal(r.protocolVersion, w); assert.ok(r.serverInfo.name); assert.equal(r.resultType, undefined);
  }
  assert.equal(await h({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  assert.deepEqual((await rpc('ping')).result, {});
  assert.equal((await rpc('tools/list')).result.ttlMs, undefined);
});
test('bad messages and arguments', async () => {
  assert.equal((await h([])).error.code, -32600); assert.equal((await h(null)).error.code, -32600);
  assert.equal((await rpc('nope')).error.code, -32601);
  assert.equal((await rpc('tools/call', { name: 'nope' })).error.code, -32602);
  for (const [t, a] of [['get_part', {}], ['get_part', { id: 1 }], ['get_part', { id: '../index' }], ['get_part', { id: 'constructor' }], ['search_parts', { limit: 0 }], ['search_parts', { limit: 1.5 }], ['search_parts', { max_size_mm: 0 }], ['search_parts', { x: 1 }], ['search_parts', { toString: 1 }], ['search_parts', []], ['search_parts', { query: '!!' }], ['search_parts', { query: 'a'.repeat(201) }]])
    assert.equal((await raw(t, a)).isError, true, JSON.stringify([t, a]));
});
test('search: names, part numbers, codes, Japanese', async () => {
  for (const [q, id] of [['SG90', 'sg90'], ['sg-90', 'sg90'], ['28BYJ-48', 'byj48'], ['ATOM Lite', 'm5_atom_lite'], ['108914', 'sg92r'], ['アルディーノ メガ', 'mega2560'], ['Arduino Mega', 'mega2560'], ['SG92R マイクロサーボ', 'sg92r']]) assert.equal((await ids(q))[0], id, q);
  for (const [q, re] of [['USB-C connector', /usb/i], ['単3 電池ボックス', /./], ['単3電池ボックス2本', /./], ['micro servos', /./], ['Raspberry Pi 4', /pi/], ['すいっち', /./]]) { const r = await ids(q); assert.ok(r.length && re.test(r[0]), q + ' ' + r); }
  const cat = async q => (await call('search_parts', { query: q })).parts.map(p => p.category);
  assert.ok((await cat('モーター')).slice(0, 5).every(c => c === 'Motors')); assert.equal((await cat('servo'))[0], 'Motors');
  const eb = await ids('ESP32 board', { limit: 30 }); assert.ok(eb.some(i => i.startsWith('ws_')) && eb.some(i => i.startsWith('ada_')));
  assert.ok((await ids('camera', { limit: 30 })).some(i => i.startsWith('m5_')));
  assert.ok(!(await ids('speaker', { limit: 30 })).some(i => /^sg|^mg/.test(i)));
  const no = await call('search_parts', { query: 'warp drive xyzzy' }); assert.equal(no.total, 0); assert.ok(no.categories.length > 5);
  for (const p of (await call('search_parts', { query: 'ESP32', max_size_mm: 30, limit: 30 })).parts) assert.ok(Math.max(...p.size_mm) <= 30);
  assert.ok((await call('search_parts', { has_holes: true, has_step: true, limit: 30 })).parts.every(p => p.holes && p.step));
  assert.ok((await call('search_parts', { category: 'モーター', limit: 30 })).parts.every(p => p.category === 'Motors'));
  assert.equal((await call('search_parts', { query: 'サーボ', category: 'モーター' })).parts[0].category, 'Motors');
});
test('part, holes, files', async () => {
  const p = await call('get_part', { id: 'sg92r' });
  assert.ok(p.dimensions.some(d => d.nominal === 27.5)); assert.equal(p.grade, 'B'); assert.ok(p.estimated.length); assert.ok(p.license.credit);
  const o = await call('get_holes', { id: 'sg92r' }); assert.equal(o.items.length, 2); assert.equal(o.items[0].x - o.items[1].x, 27.5);
  const m = await call('get_holes', { id: 'm5_atom_lite' }); assert.equal(m.status, 'not_available'); assert.equal(m.items, undefined); assert.match(m.note, /Do not guess/);
  const f = await call('get_files', { id: 'mega2560' }); assert.equal(f.license.name, 'CC BY-SA 4.0'); assert.match(f.note, /Share-alike/);
  assert.equal((await call('get_files', { id: 'm5_atom_lite' })).license.name, 'MIT');
  assert.match((await raw('get_part', { id: 'sg91' })).content[0].text, /search_parts/);
});
test('every part answers every tool, with a license, and stays small', async () => {
  const read = base && !/^https?:/.test(base) ? async () => JSON.parse(await readFile(base + '/index.json', 'utf8')) : async () => (await fetch((base || 'https://sin1.studio/electronic-parts-3d/ai/') + 'index.json')).json();
  const all = (await read()).parts.map(p => p.id); let max = 0;
  assert.ok(all.length >= 514, String(all.length));
  for (const id of all) {
    for (const t of ['get_part', 'get_holes', 'get_files']) { const r = await raw(t, { id }); assert.equal(r.isError, false, id); max = Math.max(max, r.content[0].text.length); if (t === 'get_files') { const f = JSON.parse(r.content[0].text); assert.ok(f.license.name && f.license.credit && f.files.stl.length, id); } }
    assert.equal((await ids(id))[0], id, 'search by id: ' + id);
  }
  console.log('parts', all.length, 'largest answer', max);
});
test('no network: clear message, and an old copy is kept', async () => {
  const off = createServer({ base: 'https://example.invalid/', fetchImpl: async () => { throw new Error('offline'); } });
  const r = await off({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'search_parts', arguments: {} } });
  assert.equal(r.result.isError, true); assert.match(r.result.content[0].text, /Could not load/);
  let t = 0, up = true; const one = { version: '1', parts: [{ id: 'a', en: 'A', ja: 'A', mpn: 'A', maker: '', cat: 'C', catj: 'C', size: [1, 1, 1], k: '' }] };
  const s = createServer({ base: 'https://example.invalid/', now: () => t, fetchImpl: async () => { if (!up) throw new Error('x'); return { ok: true, json: async () => one }; } });
  const go = () => s({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'search_parts', arguments: {} } });
  assert.equal((await go()).result.isError, false); up = false; t = 9e6; assert.equal((await go()).result.isError, false);
});
test('stdio: one line per message, nothing else on stdout', async () => {
  const c = spawn(process.execPath, [new URL('../index.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')], { stdio: ['pipe', 'pipe', 'inherit'] });
  let out = ''; c.stdout.setEncoding('utf8').on('data', d => (out += d));
  for (const l of ['{bad', JSON.stringify({ jsonrpc: '2.0', id: 'a', method: 'tools/list' }), '', JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'search_parts', arguments: { query: 'スイッチ' } } })]) c.stdin.write(l + '\n');
  c.stdin.end(); assert.equal(await new Promise(r => c.on('close', r)), 0);
  const m = out.trim().split('\n').map(l => JSON.parse(l)); assert.equal(m.length, 3);
  assert.equal(m.find(x => x.id === null).error.code, -32700); assert.equal(m.find(x => x.id === 'a').result.tools.length, TOOLS.length); assert.ok(JSON.parse(m.find(x => x.id === 2).result.content[0].text).total > 5);
});
