# 🛡️ BusFactor Zero — Developer Exit & Knowledge Handover Vault

**BusFactor Zero** is a full-stack MERN application built to eliminate single points of failure ("bus factor = 1") in engineering teams. It helps tech leads monitor service ownership risks, simulate the real-time impact of a departing developer, capture tribal knowledge/danger zones, and auto-generate trackable handover checklists.

---

## 📸 Screenshots

### 1. Risk Overview Dashboard
![Dashboard](./screenshots/dashboard.jpg)

### 2. Developer Exit Simulator
![Exit Simulator](./screenshots/exit-simulator.jpg)

### 3. Knowledge Vault & Danger Zones
![Knowledge Vault](./screenshots/knowledge-vault.jpg)

### 4. Handover Checklists
![Handover Checklists](./screenshots/handovers.png)

---

## ✨ Key Features

- **📊 Risk Overview Dashboard**
  - Real-time metrics: Total Modules, Average Bus Factor, Critical Risk Modules, and Danger Zones.
  - Modules table sorted by highest risk (`ORPHANED`, `CRITICAL`, `MEDIUM`, `LOW`).
- **🚨 Developer Exit Simulator**
  - Select any engineer to simulate their departure.
  - Instantly see which services become **Orphaned (Score 0)** or **Critical (Score 1)** along with remaining maintainers.
- **📚 Knowledge Vault & Danger Zones**
  - Searchable repository for runbooks, deployment guides, and critical production gotchas.
  - Filter by search query/tags and add new entries with severity levels (`info`, `warning`, `critical`).
- **✅ Handover Checklists**
  - Auto-generate knowledge transfer checklists between a departing developer and their replacement.
  - Live progress bar and persistent checkboxes synced directly with MongoDB Atlas.
- **🔐 JWT Authentication & Role-Based Access**
  - Secure login flow using JSON Web Tokens (JWT) and bcrypt password hashing.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, Axios, React Router DOM, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose 9, JWT, dotenv, CORS
- **Database:** MongoDB Atlas

---

## 📁 Project Structure

```text
busfactor-zero-vault/
├── screenshots/         # App screenshots for README
│   ├── dashboard.jpg
│   ├── exit-simulator.jpg
│   ├── knowledge-vault.jpg
│   └── handovers.png
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, Modules, Knowledge, Handovers, Analytics
│   ├── middleware/      # JWT auth protection
│   ├── models/          # Mongoose schemas (User, Project, Module, Knowledge, Handover)
│   ├── routes/          # Express API routes
│   ├── utils/           # Database seed script (seedData.js)
│   ├── .env             # Environment variables (ignored in Git)
│   └── server.js        # Entry point (Port 5000)
├── frontend/
│   ├── src/
│   │   ├── pages/       # Login, Dashboard, ExitSimulator, KnowledgeVault, Handovers
│   │   ├── api.js       # Axios instance with JWT interceptor
│   │   ├── App.jsx      # Router & sidebar layout
│   │   └── index.css    # Tailwind CSS import
│   └── vite.config.js   # Vite proxy (/api -> localhost:5000)
└── README.md