/**
 * Example 1: node-fetch
 *
 * node-fetch sends Host WITHOUT port for non-standard ports → WORKS
 * (It respects the Host header you pass in.)
 */
import fetch from 'node-fetch';
import https from 'node:https';

const PORT = 16522;
const url = `https://localhost:${PORT}/`;

const agent = new https.Agent({ rejectUnauthorized: false });

console.log('=== Example 1: node-fetch ===\n');

try {
  // node-fetch: explicitly set Host without port
  const res = await fetch(url, {
    agent,
    headers: {
      Host: 'localhost', // node-fetch respects this
    },
  });
  const text = await res.text();
  console.log(`[node-fetch] Status: ${res.status}, Body: ${text}`);
  console.log('[node-fetch] ✅ WORKS — Host header without port is respected\n');
} catch (err) {
  console.log(`[node-fetch] ❌ FAILED — ${err.message}\n`);
}
