// Protocol and tools. No dependencies. handle() takes one JSON-RPC message and returns the reply (or null).
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const VERSION = '0.1.1';
const MODERN = ['2026-07-28'];
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const INFO = { name: 'electronic-parts-3d', title: 'Electronic parts 3D library', version: VERSION };
const M = 'io.modelcontextprotocol/';
const DEFAULT_BASE = 'https://sin1.studio/electronic-parts-3d/ai/';
const HOUR = 3600e3;

export const INSTRUCTIONS = `3D models and dimensions of electronic parts, for enclosure and mechanism design. Units are mm; z=0 is the board or mounting surface, +Z is up, pins go to -Z, the front is -Y.
Start with search_parts, then use the id with the other tools.
Always tell the user: the grade, values listed as estimated, cautions, and the license with its credit line.
Never guess hole or pin positions. If get_holes has none, say so and suggest measuring the part or reading the datasheet.
These are unofficial models and most were not measured in hand: ask the user to check critical dimensions on the real part before making anything. Not intended for PCB footprints or automatic wiring.
Some notes are in Japanese. Translate them into the user's language.`;

const GRADES = {
  A: 'Main dimensions come from drawings',
  B: 'Some dimensions were measured off a drawing or estimated',
  C: 'No dimension drawing. For appearance only',
  OFFICIAL: "Converted from the manufacturer's or project's public CAD data. Dimensions were not checked one by one",
  OWN: "sin1's studio product",
};

const idArg = { type: 'object', properties: { id: { type: 'string', maxLength: 100, description: 'Part id from search_parts, for example "sg90"' } }, required: ['id'], additionalProperties: false };
const ann = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
export const TOOLS = [
  {
    name: 'search_parts', title: 'Search parts', annotations: ann,
    description: 'Find electronic parts by name, part number, Akizuki shop code or use, in English or Japanese. Returns a short list with ids, model size (mm), grade and license. Leave out the query to browse by category or size.',
    inputSchema: {
      type: 'object', additionalProperties: false,
      properties: {
        query: { type: 'string', maxLength: 200, description: 'A few words, for example "SG90", "ESP32 board", "USB-C connector", "単3 電池ボックス"' },
        category: { type: 'string', maxLength: 80, description: 'Part of a category name, in English or Japanese. Categories: Switches; Connectors; Knobs and controls; Sensors; Displays and LEDs; Microcontroller boards; Motors; Boards and modules; Audio, cooling, other; Battery holders; Other (open data); sin1\'s studio boards; and official data from M5Stack, Waveshare, Adafruit, Espressif, Arduino and KiCad' },
        max_size_mm: { type: 'number', exclusiveMinimum: 0, description: 'Longest side of the model, including wires and pins' },
        has_holes: { type: 'boolean', description: 'true: only parts with recorded hole or pin positions' },
        has_step: { type: 'boolean', description: 'true: only parts with a STEP file' },
        limit: { type: 'integer', minimum: 1, maximum: 30, description: 'Default 10' },
      },
    },
  },
  { name: 'get_part', title: 'Get dimensions and cautions', annotations: ann, inputSchema: idArg,
    description: 'Dimensions, bounding box, model origin and direction, wire order, estimated values, cautions, grade and license of one part. Use get_holes for hole positions.' },
  { name: 'get_holes', title: 'Get hole and pin positions', annotations: ann, inputSchema: idArg,
    description: 'Mounting hole and pin hole diameters (d) and positions (x, y) in mm, in the coordinates of the model. Says clearly when positions are not recorded.' },
  { name: 'get_files', title: 'Get 3D files and license', annotations: ann, inputSchema: idArg,
    description: 'Download URLs (STEP, STL, color 3MF), picture, catalog page, license and the credit line to write.' },
];

class ToolError extends Error {}

/** base: URL ending in "/" or a local folder that holds index.json and p/ */
export function createServer({ base = DEFAULT_BASE, fetchImpl = globalThis.fetch, now = Date.now } = {}) {
  const cache = new Map();
  const remote = /^https?:\/\//.test(base);
  async function load(path) {
    const c = cache.get(path);
    if (c && now() - c.t < HOUR) return c.v;
    try {
      let v;
      if (remote) {
        const r = await fetchImpl(new URL(path, base.endsWith('/') ? base : base + '/'), { signal: AbortSignal.timeout(15000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        v = await r.json();
      } else v = JSON.parse(await readFile(join(base, path), 'utf8'));
      cache.delete(path);
      cache.set(path, { t: now(), v });
      if (cache.size > 200) cache.delete(cache.keys().next().value);
      return v;
    } catch (e) {
      if (c) return c.v; // an old copy is better than nothing
      throw new ToolError(`Could not load the part data (${e.message}). Check the network connection and try again.`);
    }
  }

  // width, case, hiragana/katakana and hyphens do not matter
  const norm = s => s.normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96)).replace(/[-‐‑–—_]/g, '');
  const words = s => norm(s).split(/[\s,、。・/()[\]]+/).flatMap(w => w.match(/[a-z0-9.+×φ]+|[ァ-ヶー]+|[一-龠々]+/g) || []);
  let prep;
  async function index() {
    const d = await load('index.json');
    if (prep?.src !== d) prep = { src: d, rows: d.parts.map(p => ({ p, name: norm(`${p.id} ${p.en} ${p.ja}`), code: norm(p.mpn), cat: norm(`${p.cat} ${p.catj}${p.cat === 'Motors' ? ' servo サーボ' : ''}`), all: norm(`${p.id} ${p.en} ${p.ja} ${p.mpn} ${p.maker} ${p.cat} ${p.k}`), long: Math.max(...p.size) })) };
    return prep;
  }
  const stem = w => (/^[a-z]{4,}s$/.test(w) && !w.endsWith('ss') ? w.slice(0, -1) : w);
  function hit(r, w) { // part number > name > anywhere, and more if the category also fits
    const s = stem(w);
    const word = t => new RegExp(`(^|[^a-z0-9])${s.replace(/[.+]/g, '\\$&')}`).test(t);
    const latin = /^[a-z0-9.+×φ]+$/.test(s);
    const has = t => (latin && s.length < 4 ? word(t) : t.includes(s));
    return (has(r.code) ? (/\d/.test(s) ? 6 : 4) : has(r.name) ? 4 : has(r.all) ? 1 : 0) + (has(r.cat) ? 3 : 0);
  }
  const brief = p => ({ id: p.id, name: p.en, name_ja: p.ja === p.en ? undefined : p.ja, part_number: p.mpn, manufacturer: p.maker || undefined, category: p.cat, size_mm: p.size, grade: p.grade, step: p.step, holes: p.holes, license: p.lic });

  async function search({ query = '', category, max_size_mm, has_holes, has_step, limit = 10 }) {
    const { rows, src } = await index();
    const cat = category && norm(category);
    const pool = rows.filter(r => (!cat || norm(`${r.p.cat} ${r.p.catj}`).includes(cat)) && (!max_size_mm || r.long <= max_size_mm) && (has_holes === undefined || r.p.holes === has_holes) && (has_step === undefined || r.p.step === has_step));
    const q = [...new Set(words(query))];
    if (query.trim() && !q.length) throw new ToolError('The query has no letters or numbers. Try a part name or part number.');
    const flat = norm(query).replace(/\s+/g, '');
    let found = pool.map(r => {
      const s = q.map(w => hit(r, w));
      let score = s.reduce((a, b) => a + b, 0);
      if (flat && (norm(r.p.mpn).replace(/\s+/g, '') === flat || norm(r.p.id) === flat)) score += 100;
      return { r, score, n: s.filter(Boolean).length };
    });
    let note;
    if (q.length) {
      const full = found.filter(f => f.n === q.length || f.score >= 100);
      if (full.length) found = full;
      else {
        const best = Math.max(0, ...found.map(f => f.n));
        found = best && best >= q.length / 2 ? found.filter(f => f.n === best) : [];
        if (found.length) note = 'No part matched every word. These match some of the words, so check that they are what the user means.';
      }
      found.sort((a, b) => b.score - a.score || a.r.long - b.r.long);
    }
    const out = { library_version: src.version, total: found.length, parts: found.slice(0, limit).map(f => brief(f.r.p)) };
    if (note) out.note = note;
    if (!found.length) {
      out.note = 'Nothing matched. Do not invent a part. Try fewer or different words, or remove a filter. To request a part: https://github.com/sin1n24/electronic-parts-3d/issues';
      out.categories = [...new Set(rows.map(r => r.p.cat))];
    } else if (found.length > limit) out.note = [note, `Showing ${limit} of ${found.length}. Add words or filters to narrow it down.`].filter(Boolean).join(' ');
    return out;
  }

  async function part(id) {
    const { rows } = await index();
    const x = rows.find(r => r.p.id === id) || rows.find(r => norm(r.p.id) === norm(id));
    if (!x) {
      const near = (await search({ query: id, limit: 5 })).parts.map(p => p.id);
      throw new ToolError(`No part has the id "${id}".${near.length ? ` Similar ids: ${near.join(', ')}.` : ''} Use search_parts to find the id.`);
    }
    return load(`p/${x.p.id}.json`);
  }
  const top = p => ({ id: p.id, name: p.name_en, name_ja: p.name_ja, part_number: p.mpn });

  const run = {
    search_parts: search,
    async get_part({ id }) {
      const p = await part(id);
      const { files, image, holes, page_ja, name_en, name_ja, mpn, category_ja, license, ...rest } = p;
      return { ...top(p), grade_meaning: GRADES[p.grade], ...rest, id: p.id, measured_on_real_part: p.measured_on_real_part ?? 'unknown', holes: holes.status === 'listed' ? 'listed: use get_holes' : 'positions not recorded', files: Object.keys(files), license: { name: license.name, credit: license.credit } };
    },
    async get_holes({ id }) {
      const p = await part(id), h = p.holes, o = { ...top(p), grade: p.grade };
      if (h.status !== 'listed') return { ...o, status: h.status, note: (h.status === 'none_recorded' ? 'No hole or pin positions are recorded for this part. It may have none, or they may not be known.' : 'This model has no hole table.') + ' Do not guess positions. Measure the real part, read the datasheet, or measure the 3D file in CAD.', recorded_remark: h.tolerance, page: p.page_en };
      return { ...o, units: 'mm', origin: p.origin, orientation: p.orientation, ...h, note: 'x and y use the model coordinates (top view, front is -Y). Items without x and y have no recorded position. Read "tolerance": it says which values are estimated.', estimated: p.estimated, measured_on_real_part: p.measured_on_real_part };
    },
    async get_files({ id }) {
      const p = await part(id);
      const n = [];
      if (!p.files.step) n.push('There is no STEP file. STL and 3MF are meshes, so they are for checking fit rather than editing.');
      if (p.license.share_alike) n.push('Share-alike: if the user shares a changed version of this model, it must use the same license.');
      return { ...top(p), files: p.files, image: p.image, page: p.page_en, page_ja: p.page_ja, original: p.original, license: p.license, note: n.join(' ') || undefined };
    },
  };

  function check(tool, a) {
    const { properties: P, required = [] } = tool.inputSchema;
    if (a === null || typeof a !== 'object' || Array.isArray(a)) return 'arguments must be an object';
    for (const k of required) if (a[k] === undefined) return `"${k}" is required`;
    for (const [k, v] of Object.entries(a)) {
      const s = Object.hasOwn(P, k) ? P[k] : null;
      if (!s) return `unknown argument "${k}". Allowed: ${Object.keys(P).join(', ')}`;
      if (s.type === 'integer' ? !Number.isInteger(v) : typeof v !== s.type) return `"${k}" must be ${s.type === 'integer' ? 'an integer' : `a ${s.type}`}`;
      if (typeof v === 'string' && v.length > (s.maxLength ?? 100)) return `"${k}" is too long`;
      if (typeof v === 'number' && (!Number.isFinite(v) || v < (s.minimum ?? -Infinity) || v > (s.maximum ?? Infinity) || v <= (s.exclusiveMinimum ?? -Infinity))) return `"${k}" is out of range`;
    }
  }

  async function call(params) {
    const tool = TOOLS.find(t => t.name === params?.name);
    if (!tool) return { error: { code: -32602, message: `Unknown tool: ${String(params?.name).slice(0, 80)}` } };
    const args = params.arguments ?? {};
    const text = (t, isError) => ({ result: { content: [{ type: 'text', text: t }], isError } });
    const bad = check(tool, args);
    if (bad) return text(`Invalid arguments: ${bad}.`, true);
    try {
      return text(JSON.stringify(await run[tool.name](args)), false);
    } catch (e) {
      if (e instanceof ToolError) return text(e.message, true);
      throw e;
    }
  }

  return async function handle(msg) {
    const plain = msg !== null && typeof msg === 'object' && !Array.isArray(msg);
    const okId = plain && (typeof msg.id === 'string' || Number.isInteger(msg.id));
    if (!plain || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string' || (msg.id !== undefined && !okId))
      return plain && ('result' in msg || 'error' in msg) ? null : { jsonrpc: '2.0', id: okId ? msg.id : null, error: { code: -32600, message: 'Invalid request' } };
    if (msg.id === undefined) return null; // notification
    const meta = msg.params?._meta, v = meta?.[M + 'protocolVersion'];
    const modern = v !== undefined || msg.method === 'server/discover';
    const reply = r => {
      if (modern && r.result) r.result = { resultType: 'complete', ...r.result, _meta: { [M + 'serverInfo']: INFO } };
      return { jsonrpc: '2.0', id: msg.id, ...r };
    };
    const fail = (code, message, data) => reply({ error: { code, message, ...(data && { data }) } });
    if (modern) {
      if (typeof v !== 'string') return fail(-32602, `Missing _meta["${M}protocolVersion"]`);
      if (!MODERN.includes(v)) return fail(-32022, 'Unsupported protocol version', { supported: [...MODERN, ...LEGACY], requested: v });
      const c = meta[M + 'clientCapabilities'];
      if (c === null || typeof c !== 'object') return fail(-32602, `Missing _meta["${M}clientCapabilities"]`);
    }
    const hint = modern ? { ttlMs: HOUR, cacheScope: 'public' } : {};
    try {
      switch (msg.method) {
        case 'server/discover': return reply({ result: { supportedVersions: [...MODERN, ...LEGACY], capabilities: { tools: {} }, instructions: INSTRUCTIONS, ...hint } });
        case 'tools/list': return reply({ result: { tools: TOOLS, ...hint } });
        case 'tools/call': return reply(await call(msg.params));
      }
      if (!modern && msg.method === 'initialize') {
        const want = msg.params?.protocolVersion;
        return reply({ result: { protocolVersion: LEGACY.includes(want) ? want : LEGACY[0], capabilities: { tools: {} }, serverInfo: INFO, instructions: INSTRUCTIONS } });
      }
      if (!modern && msg.method === 'ping') return reply({ result: {} });
      return fail(-32601, `Method not found: ${msg.method.slice(0, 80)}`);
    } catch (e) {
      console.error(e);
      return fail(-32603, 'Internal error');
    }
  };
}
