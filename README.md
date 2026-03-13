# undici Host Header Port Reproduction

Reproduction for [undici#4034](https://github.com/nodejs/undici/issues/4034) — `fetch()` always includes the port in the `Host` header, even when explicitly set without one.

## The Problem

When using `fetch()` (both undici and Node.js native), the `Host` header always includes the port (e.g. `localhost:16522`), even if you explicitly set `Host: 'localhost'`. The user-provided `Host` header is overwritten.

Some real-world servers reject requests where the `Host` header contains a non-standard port, causing `ECONNRESET` errors.

## Setup

```bash
npm install
```

Certificates are auto-generated on first run (requires `openssl`).

## Usage

Run all examples at once:

```bash
npm start
```

Or run individual examples:

```bash
npm run 01  # node-fetch
npm run 02  # undici fetch
npm run 03  # undici Client.request
npm run 04  # undici fetch + dispatcher interceptor
npm run 05  # Node.js native fetch
npm run 06  # node:https
```

## Examples

| # | Approach | Host Header Control | Result |
|---|----------|-------------------|--------|
| 01 | `node-fetch` | Respects explicit `Host` | Pass |
| 02 | `undici fetch` | Overwrites `Host` with port | Fail |
| 03 | `undici Client.request` | Full control over `Host` | Pass |
| 04 | `undici fetch` + interceptor | `Host` set after interceptor runs | Fail |
| 05 | Node.js native `fetch` | Same as undici fetch | Fail |
| 06 | `node:https` | Full control over `Host` | Pass |

## How It Works

- **`server.mjs`** — HTTPS server that logs the `Host` header and rejects (via `ECONNRESET`) any request where `Host` contains a colon (i.e. includes a port).
- **`run-all.mjs`** — Starts the server, runs all 6 examples sequentially, and prints a summary.
- **`01`–`06`** — Individual reproduction scripts, each demonstrating a different HTTP client approach.

## Workaround

Use `undici.Client.request()` directly instead of `fetch()` — it gives full control over the `Host` header:

```js
import { Client } from 'undici';

const client = new Client('https://localhost:16522', {
  connect: { rejectUnauthorized: false },
});

const { statusCode, body } = await client.request({
  path: '/',
  method: 'GET',
  headers: {
    Host: 'localhost', // no port — this is respected
  },
});
```
