/**
 * Example 4: undici fetch + Dispatcher interceptor to strip port from Host
 *
 * Attempts to work around the issue by using a dispatcher that
 * intercepts requests and rewrites the Host header.
 */
import { fetch, Agent, DecoratorHandler } from 'undici';

class StripPortHandler extends DecoratorHandler {
  #host;

  constructor(handler, host) {
    super(handler);
    this.#host = host;
  }

  onRequestStart(controller, context) {
    // Try to rewrite the Host header before the request is sent
    if (context.headers) {
      for (let i = 0; i < context.headers.length; i += 2) {
        if (context.headers[i].toString().toLowerCase() === 'host') {
          context.headers[i + 1] = this.#host;
        }
      }
    }
    return super.onRequestStart(controller, context);
  }
}

const PORT = 16522;
const url = `https://localhost:${PORT}/`;

const agent = new Agent({
  connect: { rejectUnauthorized: false },
  interceptors: {
    Client: [
      (dispatch) => {
        return (opts, handler) => {
          // Rewrite host header before dispatch
          if (opts.headers) {
            if (Array.isArray(opts.headers)) {
              for (let i = 0; i < opts.headers.length; i += 2) {
                if (opts.headers[i].toLowerCase() === 'host') {
                  opts.headers[i + 1] = 'localhost';
                }
              }
            } else {
              opts.headers.host = 'localhost';
            }
          } else {
            opts.headers = { host: 'localhost' };
          }
          return dispatch(opts, handler);
        };
      },
    ],
  },
});

console.log('=== Example 4: undici fetch + Dispatcher interceptor ===\n');

try {
  const res = await fetch(url, { dispatcher: agent });
  const text = await res.text();
  console.log(`[fetch+interceptor] Status: ${res.status}, Body: ${text}`);
  console.log('[fetch+interceptor] ✅ WORKS — interceptor stripped port from Host\n');
} catch (err) {
  console.log(`[fetch+interceptor] ❌ FAILED — ${err.message}`);
  console.log(
    '[fetch+interceptor] Interceptor cannot override Host because fetch sets it after dispatch\n'
  );
}
