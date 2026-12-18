const fs = require('node:fs/promises');
const path = require('node:path');
const DATA_FILE = path.join(__dirname, '..', 'data', 'songs.json');

async function readAll() {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf8');
    const records = JSON.parse(content);
    if (!Array.isArray(records)) throw new Error('Data file must contain a JSON array');
    return records;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
    return [];
  }
}

async function writeAll(records) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
}

module.exports = { readAll, writeAll };
