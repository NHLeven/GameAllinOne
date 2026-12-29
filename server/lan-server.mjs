import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

// In-memory SSE rooms for local Wi-Fi relay: code -> Set<http.ServerResponse>
const rooms = new Map();

function sanitizeRoomCode(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

function getLocalAddresses() {
  const results = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const info of nets[name] || []) {
      if (info && info.family === 'IPv4' && !info.internal) {
        results.push(info.address);
      }
    }
  }
  return results;
}

function addClient(code, res) {
  let set = rooms.get(code);
  if (!set) {
    set = new Set();
    rooms.set(code, set);
  }
  set.add(res);
}

function removeClient(code, res) {
  const set = rooms.get(code);
  if (!set) return;
  set.delete(res);
  if (set.size === 0) rooms.delete(code);
}

function broadcastEvent(code, dataStr) {
  const set = rooms.get(code);
  if (!set) return 0;
  let count = 0;
  const payload = `data: ${dataStr}\n\n`;
  for (const client of set) {
    try {
      client.write(payload);
      count += 1;
    } catch {
      set.delete(client);
    }
  }
  if (set.size === 0) rooms.delete(code);
  return count;
}

function readBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(obj));
}

async function handleStatic(req, res, urlPath) {
  let relPath = decodeURIComponent(urlPath.split('?')[0]);
  if (relPath === '/' || relPath === '') relPath = '/index.html';

  const normalized = path.posix.normalize(relPath).replace(/^(\.\.\/)+/, '');
  const absPath = path.resolve(ROOT, '.' + normalized);

  // Guard against directory traversal
  if (!absPath.startsWith(ROOT + path.sep) && absPath !== path.join(ROOT, 'index.html')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(absPath);
    if (!stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(absPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const data = await fs.readFile(absPath);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300'
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
  }
}

const server = http.createServer(async (req, res) => {
  const reqUrl = req.url || '/';
  const pathname = reqUrl.split('?')[0];

  if (req.method === 'OPTIONS' && pathname.startsWith('/api/lan-room/')) {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  // SSE stream: GET /api/lan-room/:code/events
  const eventsMatch = pathname.match(/^\/api\/lan-room\/([^/]+)\/events$/);
  if (req.method === 'GET' && eventsMatch) {
    const code = sanitizeRoomCode(eventsMatch[1]);
    if (code.length < 4) {
      sendJson(res, 400, { ok: false, error: 'Invalid room code' });
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    });
    res.write(': connected\n\n');
    addClient(code, res);

    const keepAlive = setInterval(() => {
      try { res.write(': ping\n\n'); } catch { clearInterval(keepAlive); }
    }, 20000);

    req.on('close', () => {
      clearInterval(keepAlive);
      removeClient(code, res);
    });
    return;
  }

  // Message relay: POST /api/lan-room/:code/send
  const sendMatch = pathname.match(/^\/api\/lan-room\/([^/]+)\/send$/);
  if (req.method === 'POST' && sendMatch) {
    const code = sanitizeRoomCode(sendMatch[1]);
    if (code.length < 4) {
      sendJson(res, 400, { ok: false, error: 'Invalid room code' });
      return;
    }
    try {
      const bodyStr = await readBody(req);
      const parsed = JSON.parse(bodyStr);
      const delivered = broadcastEvent(code, JSON.stringify(parsed));
      sendJson(res, 200, { ok: true, delivered });
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid JSON payload' });
    }
    return;
  }

  await handleStatic(req, res, pathname);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('\nHội Cờ Việt — Local LAN Server');
  console.log(`  Local: http://localhost:${PORT}`);
  const ips = getLocalAddresses();
  for (const ip of ips) {
    console.log(`  Wi-Fi: http://${ip}:${PORT}`);
  }
  console.log('  SSE Relay: /api/lan-room/:code/events & /send\n');
});
