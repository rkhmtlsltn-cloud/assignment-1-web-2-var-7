const { randomUUID } = require('node:crypto');
const { readAll, writeAll } = require('./storage');
const { FIELDS, validateSong, pickSongFields } = require('./validation');
const { sendJson, parseBody } = require('./utils');

const BASE_PATH = '/api/songs';
const ALLOWED_METHODS = 'GET, POST, PUT, PATCH, DELETE';

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  if (pathname === '/') {
    if (req.method !== 'GET') return methodNotAllowed(res, 'GET');
    return sendJson(res, 200, {
      name: 'Rakhmetolla Sultan-Ali',
      group: 'SE-2534',
      variant: 7,
      resource: 'Songs',
      endpoints: [
        'GET /', 'GET /api/songs', 'GET /api/songs/:id',
        'POST /api/songs', 'PUT /api/songs/:id',
        'PATCH /api/songs/:id', 'DELETE /api/songs/:id'
      ]
    });
  }

  if (pathname === BASE_PATH || pathname.startsWith(`${BASE_PATH}/`)) {
    return handleSongs(req, res, url);
  }

  return sendJson(res, 404, { error: { status: 404, message: 'Not found' } });
}

async function handleSongs(req, res, url) {
  const suffix = url.pathname.slice(BASE_PATH.length);
  const id = suffix.startsWith('/') ? decodeURIComponent(suffix.slice(1)) : null;
  if (suffix.includes('/', 1) || (suffix && !id)) {
    return sendJson(res, 404, { error: { status: 404, message: 'Not found' } });
  }

  try {
    if (req.method === 'GET' && !id) {
      let songs = await readAll();
      const artist = url.searchParams.get('artist');
      if (artist !== null) songs = songs.filter((song) => String(song.artist).toLowerCase() === artist.toLowerCase());
      return sendJson(res, 200, { count: songs.length, data: songs });
    }

    if (req.method === 'GET' && id) {
      const song = (await readAll()).find((item) => item.id === id);
      return song ? sendJson(res, 200, { data: song }) : notFound(res);
    }

    if (req.method === 'POST' && !id) {
      const body = await parseBody(req);
      const errors = validateSong(body);
      if (errors.length) return validationError(res, errors);
      const now = new Date().toISOString();
      const song = { ...pickSongFields(body), id: randomUUID(), createdAt: now, updatedAt: now };
      const songs = await readAll();
      songs.push(song);
      await writeAll(songs);
      return sendJson(res, 201, { data: song }, { Location: `${BASE_PATH}/${song.id}` });
    }

    if ((req.method === 'PUT' || req.method === 'PATCH' || req.method === 'DELETE') && id) {
      const songs = await readAll();
      const index = songs.findIndex((item) => item.id === id);
      if (index < 0) return notFound(res);

      if (req.method === 'DELETE') {
        songs.splice(index, 1);
        await writeAll(songs);
        res.writeHead(204);
        return res.end();
      }

      const body = await parseBody(req);
      const partial = req.method === 'PATCH';
      const errors = validateSong(body, { partial });
      if (errors.length) return validationError(res, errors);
      const updates = pickSongFields(body);
      const updated = {
        ...songs[index],
        ...(partial ? updates : { ...updates, genre: body.genre, durationSec: body.durationSec }),
        updatedAt: new Date().toISOString()
      };
      songs[index] = updated;
      await writeAll(songs);
      return sendJson(res, 200, { data: updated });
    }

    if (req.method === 'GET' || req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH' || req.method === 'DELETE') {
      return methodNotAllowed(res, ALLOWED_METHODS);
    }
    return methodNotAllowed(res, ALLOWED_METHODS);
  } catch (error) {
    if (error.status === 400) return sendJson(res, 400, { error: { status: 400, message: 'Validation failed', details: [error.message] } });
    console.error(error);
    return sendJson(res, 500, { error: { status: 500, message: 'Internal server error' } });
  }
}

function validationError(res, details) {
  return sendJson(res, 400, { error: { status: 400, message: 'Validation failed', details } });
}
function notFound(res) {
  return sendJson(res, 404, { error: { status: 404, message: 'Record not found' } });
}
function methodNotAllowed(res, allow) {
  res.setHeader('Allow', allow);
  return sendJson(res, 405, { error: { status: 405, message: 'Method not allowed' } });
}

module.exports = { handleRequest };
