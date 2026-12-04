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

const HOST = '127.0.0.1';
const START_PORT = 5500;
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
        const url = `http://${HOST}:${port}`;
        console.log('=====================================================');
        console.log(` PaintCraft 3D dang chay tai: ${url}`);
        console.log(' Nhan Ctrl + C de dung server.');
        console.log('=====================================================');
        if (SHOULD_OPEN) {
            openBrowser(url);
        }
    });
}

startServer(START_PORT);
