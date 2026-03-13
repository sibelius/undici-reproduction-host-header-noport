/**
 * Example 2: undici fetch (and native Node.js fetch)
 *
 * undici fetch ALWAYS sends Host WITH port (e.g. "localhost:16522")
 * even if you explicitly set the Host header → FAILS
 *
 * This is the core bug: fetch overwrites the user-provided Host header.
 */
import { fetch, Agent } from 'undici';

const PORT = 16522;
const url = `https://localhost:${PORT}/`;

const agent = new Agent({
  connect: { rejectUnauthorized: false },
});

console.log('=== Example 2: undici fetch ===\n');

// 2a: fetch without explicit Host header
try {
  const res = await fetch(url, { dispatcher: agent });
  const text = await res.text();
  console.log(`[undici-fetch] Status: ${res.status}, Body: ${text}`);
  console.log('[undici-fetch] ✅ WORKS\n');
} catch (err) {
  console.log(`[undici-fetch] ❌ FAILED — ${err.message}`);
  console.log('[undici-fetch] fetch always sends Host with port (e.g. localhost:16522)\n');
}

// 2b: fetch WITH explicit Host header (still overwritten by undici)
try {
  const res = await fetch(url, {
    dispatcher: agent,
    headers: {
      Host: 'localhost', // undici ignores this and sends localhost:16522
    },
  });
  const text = await res.text();
  console.log(`[undici-fetch+host] Status: ${res.status}, Body: ${text}`);
  console.log('[undici-fetch+host] ✅ WORKS\n');
} catch (err) {
  console.log(`[undici-fetch+host] ❌ FAILED — ${err.message}`);
  console.log('[undici-fetch+host] Even explicit Host header is overwritten with port\n');
}
