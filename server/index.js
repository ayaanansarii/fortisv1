import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';

const app = createApp();

const server = app.listen(port, host, () => {
  console.log(`Fortis server listening at http://${host}:${port}`);
});

// Harden HTTP server socket and header timeouts against slowloris / stalled requests
server.requestTimeout = 15_000;
server.headersTimeout = 10_000;
server.keepAliveTimeout = 5_000;
