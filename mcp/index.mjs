#!/usr/bin/env node
// stdio server: one JSON-RPC message per line. EP3D_DATA can point to another URL or a local "ai" folder.
import { createInterface } from 'node:readline';
import { createServer } from './lib.mjs';

const handle = createServer(process.env.EP3D_DATA ? { base: process.env.EP3D_DATA } : {});
const send = m => process.stdout.write(JSON.stringify(m) + '\n');
createInterface({ input: process.stdin }).on('line', async line => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); }
  const r = await handle(msg);
  if (r) send(r);
});
