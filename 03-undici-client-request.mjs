/**
 * Example 3: undici Client.request
 *
 * With Client.request you have full control over the Host header.
 * - Host WITHOUT port → WORKS
 * - Host WITH port    → FAILS (ECONNRESET)
 */
import { Client } from 'undici';

const PORT = 16522;

const client = new Client(`https://localhost:${PORT}`, {
  connect: { rejectUnauthorized: false },
});

console.log('=== Example 3: undici Client.request ===\n');

// 3a: Host WITHOUT port → works
try {
  const { statusCode, body } = await client.request({
    path: '/',
    method: 'GET',
    headers: {
      Host: 'localhost', // no port → server accepts
    },
  });
  const text = await body.text();
  console.log(`[client-request no-port] Status: ${statusCode}, Body: ${text}`);
  console.log('[client-request no-port] ✅ WORKS — Host without port\n');
} catch (err) {
  console.log(`[client-request no-port] ❌ FAILED — ${err.message}\n`);
}

// 3b: Host WITH port → fails
try {
  const { statusCode, body } = await client.request({
    path: '/',
    method: 'GET',
    headers: {
      Host: `localhost:${PORT}`, // with port → server rejects
    },
  });
  const text = await body.text();
  console.log(`[client-request with-port] Status: ${statusCode}, Body: ${text}`);
  console.log('[client-request with-port] ✅ WORKS\n');
} catch (err) {
  console.log(`[client-request with-port] ❌ FAILED — ${err.message}`);
  console.log('[client-request with-port] Host with port causes ECONNRESET\n');
}

await client.close();
