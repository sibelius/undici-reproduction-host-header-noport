/**
 * Reproduction for https://github.com/nodejs/undici/issues/4034
 *
 * Problem: undici's fetch() always sends the Host header with port (e.g. "localhost:16522"),
 * even when explicitly setting Host without port. Some servers reject requests where
 * Host includes a non-standard port.
 *
 * This script starts a test server that rejects Host headers containing a port,
 * then runs all examples to show which approaches work and which fail.
 */
import https from 'node:https';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Generate self-signed certs if needed
const certDir = path.join(__dirname, 'certs');
if (!fs.existsSync(certDir)) {
  fs.mkdirSync(certDir);
  execSync(
    `openssl req -x509 -newkey rsa:2048 -keyout ${certDir}/server.key -out ${certDir}/server.crt -days 365 -nodes -subj "/CN=localhost"`,
    { stdio: 'inherit' }
  );
}

const PORT = 16522;

// Start server
const server = https.createServer(
  {
    key: fs.readFileSync(path.join(certDir, 'server.key')),
    cert: fs.readFileSync(path.join(certDir, 'server.crt')),
  },
  (req, res) => {
    const host = req.headers.host;
    console.log(`  [server] Received Host: "${host}"`);

    if (host && host.includes(':')) {
      console.log(`  [server] REJECTING — Host contains port`);
      req.socket.destroy();
      return;
    }

    console.log(`  [server] OK`);
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('OK');
  }
);

await new Promise((resolve) => server.listen(PORT, resolve));
console.log(`Server listening on https://localhost:${PORT}`);
console.log(`Server rejects requests where Host header includes the port\n`);
console.log('─'.repeat(60) + '\n');

// Run examples sequentially
const examples = [
  './01-node-fetch.mjs',
  './02-undici-fetch.mjs',
  './03-undici-client-request.mjs',
  './04-undici-fetch-dispatcher-intercept.mjs',
  './05-native-fetch.mjs',
  './06-node-https.mjs',
];

for (const example of examples) {
  try {
    await import(example);
  } catch (err) {
    console.log(`Error running ${example}: ${err.message}\n`);
  }
  console.log('─'.repeat(60) + '\n');
}

// Summary
console.log('\n📋 SUMMARY');
console.log('─'.repeat(60));
console.log('node-fetch:                    ✅ respects explicit Host header');
console.log('undici fetch:                  ❌ always sends Host with port');
console.log('undici fetch + Host header:    ❌ Host header is overwritten');
console.log('undici Client.request (no port): ✅ full control over Host');
console.log('undici Client.request (w/ port): ❌ ECONNRESET (expected)');
console.log('undici fetch + interceptor:    ❌ Host set after interceptor runs');
console.log('native fetch:                  ❌ same as undici fetch');
console.log('node:https:                    ✅ full control over Host header');
console.log('─'.repeat(60));
console.log('\nThe issue: fetch() per spec does not allow overriding the Host header.');
console.log('Workaround: use undici Client.request directly with explicit Host.\n');

server.close();
