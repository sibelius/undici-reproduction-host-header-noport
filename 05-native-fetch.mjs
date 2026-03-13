/**
 * Example 5: Node.js native fetch (uses undici under the hood)
 *
 * Same behavior as undici fetch — Host always includes port.
 */
import { Agent } from 'undici';

const PORT = 16522;
const url = `https://localhost:${PORT}/`;

const agent = new Agent({
  connect: { rejectUnauthorized: false },
});

console.log('=== Example 5: Node.js native fetch ===\n');

try {
  const res = await fetch(url, { dispatcher: agent });
  const text = await res.text();
  console.log(`[native-fetch] Status: ${res.status}, Body: ${text}`);
  console.log('[native-fetch] ✅ WORKS\n');
} catch (err) {
  console.log(`[native-fetch] ❌ FAILED — ${err.message}`);
  console.log('[native-fetch] Native fetch also sends Host with port\n');
}
