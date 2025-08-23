# Railway Deploy (Free, with Volume)

## Steps
1. Push this repo to GitHub.
2. In Railway: **New Project → Deploy from GitHub** → choose this repo.
3. After it creates the service:
   - Go to **Settings → Volumes → New Volume**:
     - Mount path: **/data**
     - Size: **1 GB**
   - Go to **Variables** and add:
     - `DATA_DIR=/data`
     - `PORT=8080`
4. Click **Deploy** (or it will auto-deploy after changes). Open your service URL.
5. Log in with a name and click dates — they will persist (SQLite at `/data/db.sqlite`).

## Local dev
- Backend: `cd backend && npm install && npm run server` (http://localhost:8080/health)
- Frontend: `cd frontend && npm install && npm start` (proxies /api to 8080)

