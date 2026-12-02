# Clinic Token

Live patient queue for clinics: patients scan a QR, get a token and watch the queue on their phone; reception calls the next patient with one tap; a waiting-room TV shows the current token and the next three.

Portfolio demo. Sunrise Clinic, Ahmedabad is a fictional clinic with sample data that resets every day (IST).

## Screens

| URL | Screen |
|---|---|
| `/` | Landing page with one-click "Try the demo" |
| `/join` | Patient sign-in (what the reception QR opens) |
| `/t/23` | Patient live status (polls every 5 s, alert when 2 away, WhatsApp share) |
| `/login` → `/reception` | Reception desk: next, skip, recall, walk-in, pause, stats, WhatsApp per patient, printable QR |
| `/tv` | Waiting-room TV (polls every 4 s) |

Demo login: `reception@sunriseclinic.demo` / `demo1234` (or the one-click button).

## Run locally

```
npm install
npm run dev      # http://localhost:3000
npm test         # queue logic self-check
```

No database needed locally: without `MONGODB_URI` the queue lives in memory and resets when the server restarts.

## Deploy on Vercel

1. Push this folder to a GitHub repo.
2. MongoDB Atlas (free M0): create a cluster, a database user, and allow access from `0.0.0.0/0` (Vercel has no fixed IP). Copy the connection string.
3. vercel.com → Add New → Project → import the repo. Framework is detected as Next.js.
4. Environment variables: `MONGODB_URI` = the Atlas string. Optional: `STAFF_EMAIL`, `STAFF_PASSWORD` to change the demo login.
5. Deploy. Open `/reception` and `/tv` in two tabs and `/join` on your phone to check.

Set `MONGODB_URI` on Vercel: without it each serverless instance keeps its own in-memory queue, so phone, desk and TV can disagree.

## Notes for a real clinic

- Staff login is a demo cookie. A real client needs proper accounts (hashed passwords, signed session).
- WhatsApp uses `wa.me` links (free, staff taps to send). The WhatsApp Business API can replace them for automatic messages.
- One clinic per deployment. Multi-clinic = key the queue document by clinic id.
