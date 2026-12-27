import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleGideonChatRequest } from './server/gideon/chatHandler.mjs';

/**
 * Load server-only .env / .env.local variables into process.env during local Vite dev
 * without ever exposing them to the browser bundle.
 */
function loadServerEnvFiles(rootDir) {
  for (const filename of ['.env', '.env.local']) {
    const filePath = path.join(rootDir, filename);
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf-8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

function gideonDevApiPlugin() {
  return {
    name: 'gideon-dev-api',
    configureServer(server) {
      loadServerEnvFiles(server.config.root);

      server.middlewares.use('/api/gideon/chat', async (req, res) => {
        let rawBody = '';
        req.on('data', (chunk) => {
          rawBody += chunk;
          if (rawBody.length > 64_000) {
            req.destroy();
          }
        });

        req.on('end', async () => {
          let parsedBody = null;
          if (req.method === 'POST') {
            try {
              parsedBody = rawBody ? JSON.parse(rawBody) : null;
            } catch {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ code: 'INVALID_JSON', error: 'Invalid JSON payload.' }));
              return;
            }
          }

          const webResponse = await handleGideonChatRequest({
            method: req.method || 'GET',
            headers: req.headers || {},
            body: parsedBody,
            env: process.env,
            knowledgeRoot: path.resolve(server.config.root, 'gideon-knowledge'),
          });

          res.statusCode = webResponse.status;
          webResponse.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });

          if (!webResponse.body) {
            res.end();
            return;
          }

          const reader = webResponse.body.getReader();
          try {
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              res.write(Buffer.from(value));
            }
          } finally {
            reader.releaseLock();
            res.end();
          }
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), gideonDevApiPlugin()],
});
