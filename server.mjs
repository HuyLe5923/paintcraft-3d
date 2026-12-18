// ============================================================================
// SERVER.MJS - Local dev server nhe (khong can npm install) cho PaintCraft 3D
// Tu dong tim cong trong tren 127.0.0.1 (tranh loi trung cong 8080 / WinError 10013)
// ============================================================================

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname);

import { networkInterfaces } from 'node:os';
import { randomInt, randomUUID } from 'node:crypto';
import { LEVELS } from './js/levels.js';

const lan = process.argv.includes('--lan');
const HOST = lan ? '0.0.0.0' : '127.0.0.1';
const rooms = new Map();
const stages = LEVELS.flatMap((l, i) => l.isSandbox ? [] : [i]);

function expire(room, now) {
    if (!room.result && room.players.some(p => now - p.seen > 15000)) {
        room.result = 'left';
        room.end = now;
    }
    if (now - room.end > 30000 || now - room.created > 3600000) rooms.delete(room.code);
}
setInterval(() => {
    for (const room of rooms.values()) expire(room, Date.now());
}, 5000).unref();

function duel(req, res) {
    const reply = data => {
        res.writeHead(200, {'Content-Type':'application/json', 'Cache-Control':'no-store'});
        res.end(JSON.stringify(data));
    };
    const { 'x-action': action, 'x-room': id, 'x-player': key } = req.headers;
    if (req.method !== 'POST' || !action || (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host))
        return reply({error:'invalid'});
    const now = Date.now();
    let room = rooms.get(id);
    if (room) expire(room, now);
    if (action === 'create' && rooms.size < 128) {
        let code;
        do { code = String(randomInt(100000, 1000000)); } while (rooms.has(code));
        room = {code, created:now, players:[], stage:stages[randomInt(stages.length)]};
        rooms.set(code, room);
    } else if (!room || !rooms.has(id) || action === 'create') return reply({error:'invalid'});

    let player = room.players.find(p => p.key === key);
    if (action === 'create' || action === 'join') {
        if (room.start || room.result) return reply({error:'invalid'});
        player = {key:randomUUID(), score:0};
        room.players.push(player);
        if (room.players.length === 2) room.start = now + 4000;
    }
    if (!player) return reply({error:'invalid'});
    player.seen = now;
    const score = Number(req.headers['x-score']);
    if (!room.result) {
        if (action === 'leave') room.result = 'left';
        if (action === 'sync' && now >= room.start && Number.isInteger(score) && score >= 0 && score <= 100) {
            player.score = score;
            if (score === 100) room.result = player.key;
        }
        if (room.result) room.end = now;
    }
    const result = !room.result || room.result === 'left' ? room.result : room.result === player.key ? 'won' : 'lost';
    reply({code:room.code, key:player.key, stage:room.stage, result,
        wait:room.start ? Math.max(0, room.start-now) : null,
        rival:room.players.find(p => p !== player)?.score});
}
const START_PORT = lan ? 5600 : 5500;
const SHOULD_OPEN = process.argv.includes('--open');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css':  'text/css; charset=utf-8',
    '.js':   'application/javascript; charset=utf-8',
    '.mjs':  'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png':  'image/png',
    '.jpg':  'image/jpeg',
    '.svg':  'image/svg+xml',
    '.ico':  'image/x-icon',
    '.otf':  'font/otf',
    '.ttf':  'font/ttf',
    '.woff': 'font/woff',
    '.woff2':'font/woff2',
};

function createRequestHandler() {
    return (req, res) => {
        const rawUrl = (req.url || '/').split('?')[0];
        if (rawUrl === '/duel') return duel(req, res);
        let reqPath;
        try {
            reqPath = rawUrl === '/' ? '/index.html' : decodeURIComponent(rawUrl);
        } catch (_err) {
            res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('400 Bad Request');
            return;
        }
        const normalized = path.posix.normalize('/' + reqPath.replace(/\\/g, '/'));
        const filePath = path.resolve(rootDir, '.' + normalized);

        if (filePath !== rootDir && !filePath.startsWith(rootDir + path.sep)) {
            res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('403 Forbidden');
            return;
        }

        if (!/^\/(index\.html|style\.css|js\/[\w-]+\.js|fonts\/[\w.-]+\.otf)$/.test(normalized)) {
            res.writeHead(404).end();
            return;
        }
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('404 Not Found: ' + reqPath);
                return;
            }
            const ext = path.extname(filePath).toLowerCase();
            res.writeHead(200, {
                'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
                'Cache-Control': 'no-cache',
            });
            res.end(data);
        });
    };
}

function openBrowser(url) {
    if (process.platform === 'win32') {
        exec(`start "" "${url}"`);
    } else if (process.platform === 'darwin') {
        exec(`open "${url}"`);
    } else {
        exec(`xdg-open "${url}"`);
    }
}

function startServer(port) {
    const server = http.createServer(createRequestHandler());

    server.on('error', (err) => {
        if ((err.code === 'EADDRINUSE' || err.code === 'EACCES') && port < START_PORT + 50) {
            startServer(port + 1);
        } else {
            console.error('Khong the khoi dong server:', err.message);
            process.exit(1);
        }
    });

    server.listen(port, HOST, () => {
        const url = `http://127.0.0.1:${port}`;
        console.log('=====================================================');
        console.log(` PaintCraft 3D dang chay tai: ${url}`);
        console.log(' Nhan Ctrl + C de dung server.');
        console.log('=====================================================');
        if (lan) for (const net of Object.values(networkInterfaces()).flat()) {
            if (net.family === 'IPv4' && !net.internal) console.log(' LAN / Tailscale: http://' + net.address + ':' + port);
        }
        if (SHOULD_OPEN) {
            openBrowser(url);
        }
    });
}

startServer(START_PORT);
