const http = require('node:http');
const { handleRequest } = require('./router');
const { sendJson } = require('./utils');

const port = Number(process.env.PORT) || 3000;

const server = http.createServer(async (req, res) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    console.log(`${new Date().toISOString()} ${req.method} ${url.pathname} ${res.statusCode} ${Date.now() - startedAt}ms`);
  });

  try {
    await handleRequest(req, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      sendJson(res, 500, { error: { status: 500, message: 'Internal server error' } });
    } else {
      res.destroy();
    }
  }
});

server.listen(port, () => {
  console.log(`Songs API listening on http://localhost:${port}`);
});
