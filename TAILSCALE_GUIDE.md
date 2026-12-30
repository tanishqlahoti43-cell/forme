# Local-First Hosting & Public Access (Tailscale Guide)

Your entire movie database lives locally in `data/movies.json` on your laptop—no Supabase, Firebase, MongoDB, or paid cloud database required.

## 1. Run Locally (Development)

Open two terminals in the project root:

```powershell
# Terminal 1 — Express backend + local JSON store (port 3001)
npm.cmd run server

# Terminal 2 — Vite React frontend (port 5173, proxies /api -> 3001)
npm.cmd run dev
```

Visit `http://localhost:5173`.

## 2. Production Single-Server Build

```powershell
npm.cmd run build
npm.cmd start
```

Express serves both the built React app (`dist/`) and the API (`/api/*`) from a single port (`3001`).

## 3. Secure Your Credentials Before Exposing Publicly

Edit `.env` (never commit it to Git):

```env
PORT=3001
ADMIN_PASSWORD=<choose-a-strong-unique-passphrase>
SESSION_SECRET=<generate-a-64-char-random-hex-string>
COOKIE_SECURE=true
ALLOWED_ORIGIN=
```

Generate a random secret in PowerShell/Node:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 4. Public Access with Tailscale Funnel (HTTPS)

1. Install [Tailscale](https://tailscale.com/) and sign in on your laptop.
2. Enable **HTTPS Certificates** and **Funnel** in your Tailscale admin console.
3. Run your production server: `npm.cmd start`
4. Expose only port `3001` publicly over HTTPS:

```powershell
tailscale funnel 3001
```

Tailscale provides a free HTTPS URL (`https://<machine-name>.<tailnet>.ts.net`).
- Public visitors can browse the archive and read-only `/api/movies` endpoints.
- All write endpoints (`POST`, `PUT`, `DELETE` under `/api/admin/movies`) require a valid HMAC-signed `HttpOnly`, `Secure`, `SameSite=Lax` session cookie.
- Login attempts are rate-limited (10 attempts per 15 minutes per IP) and verified using constant-time SHA-256 comparison (`crypto.timingSafeEqual`).
- Your laptop keeps full ownership of `data/movies.json`. Back it up anytime by copying that single file.

### Even Safer Option for `/admin`
If you want the admin desk reachable **only on your own devices** (never even showing a login screen to the public internet), you can run `tailscale serve` for private tailnet access instead of `tailscale funnel`, or block `/api/admin` at a reverse proxy for external IPs while accessing it locally via `http://localhost:3001/admin`.
