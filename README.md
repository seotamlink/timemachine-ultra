# 🕐 TimeMachine Ultra

> Archive Explorer & Time Traveler — Explore the Wayback Machine history of up to 5 websites simultaneously.

![TimeMachine Ultra](./docs/preview.png)

## ✨ Features

- **Multi-site search** — Check up to 5 URLs at once
- **Visual thumbnail previews** — See how sites actually looked
- **HTTP status history** — Track 200, 301, 404 and other status codes over time
- **Snapshot detail modal** — Click any card for full details + archive link
- **Wayback Machine API** — Powered by `web.archive.org` CDX API

---

## 🚀 Quick Start (Local Dev)

### Prerequisites
- Node.js 18+
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/timemachine-ultra.git
cd timemachine-ultra

# Backend
cd backend
cp .env.example .env
npm install

# Frontend (new terminal)
cd ../frontend
npm install
```

### 2. Run Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev
# → http://localhost:3001

# Terminal 2 - Frontend
cd frontend
npm run dev
# → http://localhost:5173
```

---

## 🐳 Docker Compose

```bash
docker compose up --build
# → Frontend: http://localhost:5173
# → Backend:  http://localhost:3001
```

---

## ☁️ Deploy to Digital Ocean

### Option A: App Platform (Recommended — Easiest)

1. Push code to GitHub

2. Go to [cloud.digitalocean.com/apps](https://cloud.digitalocean.com/apps) → **Create App**

3. Connect your GitHub repo

4. Use the spec file:
```bash
doctl apps create --spec deploy/do-app-spec.yaml
```

5. Update `deploy/do-app-spec.yaml`:
   - Replace `YOUR_GITHUB_USERNAME` with your GitHub username
   - Choose region (`sgp` = Singapore, `nyc` = New York, etc.)

**Estimated cost**: ~$12/month (Basic XXS + Static Site)

### Option B: Droplet + Docker

```bash
# On your Droplet (Ubuntu 22.04)
apt update && apt install -y docker.io docker-compose-plugin git

git clone https://github.com/YOUR_USERNAME/timemachine-ultra.git
cd timemachine-ultra

# Set env vars
echo "VITE_API_URL=https://yourdomain.com/api" > frontend/.env

docker compose -f docker-compose.yml up -d --build
```

Then configure Nginx/Caddy as a reverse proxy.

---

## 📡 API Reference

### POST `/api/snapshots`

Fetch archive snapshots for multiple URLs.

**Request:**
```json
{
  "urls": ["https://example.com", "github.com"]
}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "url": "https://example.com",
      "normalized": "example.com",
      "totalFound": 15,
      "snapshots": [
        {
          "timestamp": "20240115120000",
          "date": "2024-01-15 12:00",
          "url": "https://example.com/",
          "statuscode": "200",
          "statusLabel": "2xx OK",
          "statusColor": "green",
          "archiveUrl": "https://web.archive.org/web/20240115120000/https://example.com/",
          "thumbnailUrl": "https://web.archive.org/web/20240115120000im_/https://example.com/"
        }
      ],
      "latestSnapshot": { ... }
    }
  ]
}
```

### GET `/health`
Returns `{ "status": "ok" }`

---

## 🔧 Environment Variables

### Backend (`backend/.env`)
| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Server port |
| `FRONTEND_URL` | `*` | CORS allowed origin |
| `NODE_ENV` | `development` | Environment |

### Frontend (`frontend/.env`)
| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `/api` | Backend API URL |

---

## 📁 Project Structure

```
timemachine-ultra/
├── backend/
│   ├── server.js          # Express API server
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── Background.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── UrlInput.jsx
│   │   │   ├── ResultsGrid.jsx
│   │   │   ├── SnapshotCard.jsx
│   │   │   ├── SnapshotModal.jsx
│   │   │   └── EmptyState.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile
│   └── nginx.conf
├── deploy/
│   └── do-app-spec.yaml   # Digital Ocean App Platform spec
├── docker-compose.yml
└── README.md
```

---

## 🌐 Wayback Machine API

This project uses the **CDX API** (no key required):
- `http://web.archive.org/cdx/search/cdx` — Search snapshots
- `https://archive.org/wayback/available` — Check availability
- `https://web.archive.org/web/{timestamp}im_/{url}` — Thumbnail images

Rate limits: ~100 req/min. The backend includes rate limiting to stay within bounds.

---

## 📝 License

MIT
