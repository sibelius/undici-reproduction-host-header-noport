/**
 * Example 6: Node.js native https module
 *
 * With https.request you have full control over the Host header → WORKS
 */
import https from 'node:https';

const PORT = 16522;

console.log('=== Example 6: Node.js https module ===\n');

await new Promise((resolve, reject) => {
  const req = https.request(
    {
      hostname: 'localhost',
      port: PORT,
      path: '/',
      method: 'GET',
      rejectAuthorized: false,
      agent: new https.Agent({ rejectUnauthorized: false }),
      headers: {
        Host: 'localhost', // no port
      },
    },
    (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        console.log(`[node-https] Status: ${res.statusCode}, Body: ${data}`);
        console.log('[node-https] ✅ WORKS — full control over Host header\n');
        resolve();
      });
    }
  );

  req.on('error', (err) => {
    console.log(`[node-https] ❌ FAILED — ${err.message}\n`);
    resolve();
  });

  req.end();
});
