/**
 * HTTPS server that logs the Host header and rejects requests
 * where the Host header includes a port number.
 *
 * This simulates real-world servers that expect Host without port.
 */
import https from 'node:https';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Generate self-signed certs if they don't exist
const certDir = path.join(import.meta.dirname, 'certs');
if (!fs.existsSync(certDir)) {
  fs.mkdirSync(certDir);
  execSync(
    `openssl req -x509 -newkey rsa:2048 -keyout ${certDir}/server.key -out ${certDir}/server.crt -days 365 -nodes -subj "/CN=localhost"`,
    { stdio: 'inherit' }
  );
}

const PORT = parseInt(process.env.PORT || '16522', 10);

const server = https.createServer(
  {
    key: fs.readFileSync(path.join(certDir, 'server.key')),
    cert: fs.readFileSync(path.join(certDir, 'server.crt')),
  },
  (req, res) => {
    const host = req.headers.host;
    console.log(`[server] Host header: "${host}"`);

    // Simulate a server that rejects Host headers with port
    if (host && host.includes(':')) {
      console.log(`[server] REJECTING — Host contains port: "${host}"`);
      req.socket.destroy(); // simulate ECONNRESET
      return;
    }

    console.log(`[server] OK — Host without port: "${host}"`);
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('OK');
  }
);

server.listen(PORT, () => {
  console.log(`[server] Listening on https://localhost:${PORT}`);
  console.log(`[server] Will reject requests where Host header includes the port\n`);
});

export { PORT };
