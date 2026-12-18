# Songs API — Assignment 1

Variant 7: Songs (/api/songs).

## Run

Requires Node.js 22 or newer. No third-party runtime dependencies are used.

```bash
npm install
npm start
```

The API listens on http://localhost:3000 by default. Set PORT to use another port.

## Student information

- Full name: Rakhmetolla Sultan-Ali
- Group: SE-2534
- Last digit of student ID: 7
- Variant: Songs

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | / | API information |
| GET | /api/songs?artist=Michael%20Jackson | List songs; optional exact, case-insensitive artist filter |
| GET | /api/songs/:id | Get one song |
| POST | /api/songs | Create a song |
| PUT | /api/songs/:id | Replace a song (all fields required) |
| PATCH | /api/songs/:id | Update selected fields |
| DELETE | /api/songs/:id | Delete a song |

Examples use curl. In Windows PowerShell, use curl.exe if curl is mapped to another command.

```bash
curl http://localhost:3000/
curl http://localhost:3000/api/songs
curl "http://localhost:3000/api/songs?artist=Michael%20Jackson"
curl http://localhost:3000/api/songs/SONG_ID
curl -X POST http://localhost:3000/api/songs -H "Content-Type: application/json" -d '{"title":"Example Song","artist":"Example Artist","genre":"Pop","durationSec":210}'
curl -X PUT http://localhost:3000/api/songs/SONG_ID -H "Content-Type: application/json" -d '{"title":"Updated Song","artist":"Example Artist","genre":"Rock","durationSec":220}'
curl -X PATCH http://localhost:3000/api/songs/SONG_ID -H "Content-Type: application/json" -d '{"genre":"Jazz"}'
curl -X DELETE http://localhost:3000/api/songs/SONG_ID
```

## Data fields

`title` and `artist` are required non-empty strings. `genre` is an optional non-empty string. `durationSec` is an optional positive integer. The server generates `id`, `createdAt`, and `updatedAt`.

## AI usage

OpenAI Codex was used to help scaffold the project and draft parts of the API implementation, README, sample data, and Postman collection. The student should review and be prepared to explain all code before the in-person defense.
