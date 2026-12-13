# Interactive Photo Canvas — MERN

A responsive React + Express + MongoDB photo editor. Capture/upload a photo, draw with touch or mouse, add and manipulate stickers, then export a flattened PNG.

## Requirements
- Node.js 20+
- npm 10+
- MongoDB 6+ (local or Atlas) for saved-project API; the editor and PNG export work without MongoDB.
- Camera access requires HTTPS in production, or `localhost` during development. Grant browser camera permission.

## Run locally
1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`.
2. From this directory run `npm run install:all`.
3. Run `npm run dev`.
4. Open http://localhost:5173.

Frontend: http://localhost:5173. API: http://localhost:5000/api. Vite proxies `/api` to Express.

## Production
```bash
npm run install:all
npm run build
npm start --prefix server
```
Set `NODE_ENV=production`, `PORT`, `MONGODB_URI`, and `CLIENT_ORIGIN` in the server environment. Serve `client/dist` from a static host/CDN or configure your reverse proxy to route the frontend and `/api` to the Express server. Use HTTPS for camera access. Configure CORS to your deployed frontend origin.

## Figma sticker library
The twelve transparent sticker illustrations (`Group 81.png` through `Group 92.png`) are imported from `client/src/assets/stickers/` and shown in the editor picker. The original filenames and PNG data are preserved. `Rectangle 1.png` and `Rectangle 2.png` are near-opaque portrait purple panels, not standalone cut-out sticker artwork; they remain in the folder but are not placed over photos as stickers. Additional transparent PNG/SVG artwork can be imported in the editor or added to `stickers.js` with a source import.

## Functionality
- Camera capture with front/rear camera preference; gracefully falls back when unavailable.
- Upload image from device.
- Freehand touch/mouse drawing with preset and custom colors, adjustable brush size, eraser, undo, redo and clear.
- Add the supplied transparent sticker artwork or import transparent PNG/SVG stickers; select, drag, resize, rotate and delete.
- Import custom PNG/SVG sticker files.
- Flatten image + strokes + stickers to PNG download.
- Optional MongoDB project save/list/delete API. Image payloads are limited to 12 MB by default; tune `MAX_IMAGE_BYTES` if needed.

## API
- `GET /api/health`
- `POST /api/projects` — `{ name, imageData }`
- `GET /api/projects`
- `GET /api/projects/:id`
- `DELETE /api/projects/:id`

## Security / production notes
This is a production-oriented starter, not a substitute for deployment-specific security review. Configure HTTPS, origin allowlists, MongoDB credentials/network access, request-size limits, backups, monitoring and a retention policy before public launch. No image is uploaded unless the user explicitly chooses Save to cloud; camera capture and PNG export remain in the browser.

## Docker (API + MongoDB)
The included Compose file starts MongoDB and the API. Build the React app first (`npm install --prefix client && npm run build --prefix client`), then from the project root run `docker compose up --build`. Copy `client/dist` into the server image / deployment artifact for the Express static hosting fallback, or deploy the client separately and set `CLIENT_ORIGIN` to its exact HTTPS origin. For a simple single-container deployment, extend `server/Dockerfile` to copy the built `client/dist` folder into the matching `server/client/dist` location (the server resolves the bundled client at `server/client/dist`).

## Important deployment boundary
The hiring-task workflow (camera, editing, stickers and local PNG export) runs entirely client-side. The optional cloud-project API is a shared project store and does not implement user accounts/ownership. Do not expose its save/list/delete endpoints to untrusted public users as-is; add authentication, authorization/tenant scoping and a retention policy before enabling public cloud saves. The app's core capture/edit/export workflow does not depend on this optional API.
