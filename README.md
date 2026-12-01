# Omegle — Random Video Chat (MERN)

Omegle-style random video + text chat. No login, no registration: every visitor gets a temporary guest identity.

**Stack:** React + Vite + Tailwind + Zustand + Lucide · Node + Express · MongoDB (Mongoose) · Socket.IO · WebRTC

## Run locally

Requirements: Node 18+, MongoDB (optional in dev — the server falls back to in-memory storage if Mongo is unreachable; **required in production**).

```powershell
cd server; copy .env.example .env; npm install; npm run dev
cd client; npm install; npm run dev
```

Open http://localhost:5173 in two different browser windows/profiles (or two devices) and click **Start Video Chat** in both.
`getUserMedia` needs `localhost` or HTTPS. For testing on a phone, serve the client over HTTPS (e.g. a tunnel) or deploy.

## Architecture

```
server/src
  config/       env + MongoDB connection, ICE server config
  models/       Session (TTL), Report (TTL), Block (TTL)
  services/     sessionService (JWT guest sessions), matchService (queue/pairing),
                presenceService (online users), blockService (blocks/reports)
  socket/       Socket.IO auth, event validation, signaling relay, chat, safety
  controllers/ routes/ middleware/ utils/   REST (/api/session, /api/ice, /api/health), validation, rate limiter
client/src
  pages/ layouts/ components/ hooks/ context/ (Zustand store) services/ (chatController = socket + WebRTC) utils/ assets/
```

### Socket.IO events
Client→Server: `join_queue`, `leave_queue`, `next_partner`, `offer`, `answer`, `ice_candidate`, `send_message`, `disconnect_call`, `report_user`, `block_user`
Server→Client: `searching`, `partner_found`, `partner_disconnected`, `receive_message`, `message_ack`, `offer`, `answer`, `ice_candidate`, `call_ended`, `matching_error`, `online_count`

### How matching works
All matching is server-side. A user is `idle → queued → in_call`. Only queued users are paired, never with themselves, never with users already in a call, never with blocked/reported users, only within the same mode (video/text) and compatible language. Signaling messages are relayed only to the matched partner and only for the current room id.

## Safety & privacy
- Guest ID is random; no personal data stored. Partner identities are never sent to clients.
- Signed (JWT) guest sessions; sockets without a valid token are rejected. One live connection per guest.
- All socket payloads validated (type, size, enums); SDP/ICE size-limited.
- Rate limits: HTTP (express-rate-limit), queue joins, messages (6 per 5s + repeat-spam guard), reports, signaling.
- Report = save report + block; 3 distinct reporters ⇒ 15-minute suspension.
- Video/audio is peer-to-peer only and is never recorded. Chat is never stored on the server.
- Mongo TTL indexes delete inactive sessions (`SESSION_TTL_HOURS`), reports (30 days), blocks (7 days).
- 18+ gate and community guideline notice before first use; helmet + CORS allow-list.

## PWA / mobile app experience
- Installable (Android/desktop Chrome & Edge: native prompt via the **Install** buttons; iOS Safari: in-app "Add to Home Screen" guide). Works standalone/full-screen with its own icon, splash colour, maskable icon and shortcuts (Start Video Chat / Text Chat).
- Service worker (vite-plugin-pwa/Workbox) precaches the app shell for instant loads and offline start; `/api` and `/socket.io` are never cached. Updates apply automatically.
- App-like touches: safe-area insets (notches), settings bottom sheet, haptic feedback, screen wake lock during calls, swipe-left-on-video = Next, online/offline toasts, status-bar colour follows the theme, no double-tap zoom, installed mode hides marketing content and footer.
- Test the install flow on the deployed HTTPS site (service workers/installs require HTTPS or localhost). Run `npm run build && npm run preview` to test the production build locally.

## SEO
- `client/index.html`: title, description, keywords, canonical, Open Graph + Twitter cards, JSON-LD (`WebSite`, `WebApplication`, `FAQPage`), `<noscript>` fallback, web manifest.
- `client/vite.config.js` injects your domain and generates `robots.txt` and `sitemap.xml` at build. **Set `VITE_SITE_URL=https://your-domain.com`** (see `client/.env.example`) before `npm run build`.
- `/chat` is `noindex` and disallowed in robots.txt (it is an app screen, not content). The landing page has one `<h1>`, semantic sections and an FAQ that matches the FAQ structured data.
- The host must serve `index.html` for unknown paths (SPA fallback) and serve `robots.txt`/`sitemap.xml` as static files.
- Limitation: this is a client-rendered SPA. Google renders JS, but for maximum SEO consider prerendering the landing page (e.g. `vite-plugin-ssr`/prerender) and adding more content pages (blog, per-language landing pages).
- After deploying: submit the sitemap in Google Search Console and Bing Webmaster Tools, and check the share card with the Facebook/LinkedIn debuggers.

## Production notes / external infrastructure
1. **TURN server (important):** STUN alone fails for ~10–20% of users (symmetric NAT, corporate/mobile networks). Run [coturn](https://github.com/coturn/coturn) or use a provider (Twilio, Metered, Cloudflare) and set `TURN_URLS`, `TURN_USERNAME`, `TURN_CREDENTIAL` in `server/.env`. For production, use short-lived TURN credentials.
2. **HTTPS** is mandatory for camera access. Terminate TLS at a reverse proxy (Nginx/Caddy) that also proxies WebSocket upgrades on `/socket.io`.
3. **MongoDB:** set `MONGODB_URI` (Atlas works). Set a strong `JWT_SECRET` and `NODE_ENV=production`.
4. **Scaling beyond one Node process:** matching/presence state is in-memory. To scale horizontally add the Socket.IO Redis adapter plus a shared Redis queue (or sticky sessions with a single matcher).
5. Build the client with `npm run build` and serve `client/dist` from your web server; set `VITE_API_URL` if the API is on another origin.
6. Language selection affects matching and UI (English, Spanish, French and Hindi are translated; other languages still match but show English UI).
7. Browser-based reporting is user-driven; for real deployments add human moderation and legal review for your jurisdiction.
