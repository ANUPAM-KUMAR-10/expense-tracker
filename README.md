# Expensio — Smart Expense Tracker

A lightweight, full-stack financial tracking application featuring a modern, custom dark UI. Built to monitor monthly outflows, establish category-specific budget limits, and visualize spending distributions without heavy external UI frameworks.

## 🛠️ Tech Stack

- **Frontend:** React 18 (Hooks), Recharts (Data Visualizations), Lucide React (Icons), Custom CSS Grid/Flexbox
- **Backend:** Node.js, Express.js
- **Database:** SQLite (via `better-sqlite3` for local, zero-config relational storage)
- **Security & Utilities:** Helmet (HTTP header protection), Express-Validator (Input sanitization), Morgan (HTTP request logging)

## ✨ Features

- **📊 Comprehensive Dashboard:** Real-time financial statistics showing current monthly spend compared against historical benchmarks.
- **🧾 Transaction Ledger:** Full CRUD operations allowing users to log, view, and delete itemized expenses.
- **🎯 Budget Allocator:** Custom progress bars tracking real-time expenditures against user-defined monthly category limits.
- **📈 Advanced Analytics:** Interactive data mapping displaying a daily spending trend area chart and a category volume distribution pie chart.
- **🛡️ Secure & Validated:** Backend data verification pipelines to prevent injection and malicious input payloads.

## 📂 Project Architecture

```text
expense-tracker/
├── backend/
│   ├── server.js     # Express server setup & API routes
│   ├── db.js         # SQLite schema initialization & category seeding
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx    # View router & state bridge
    │   ├── index.css  # Global dark UI design tokens
    │   ├── components/
    │   │   └── Sidebar.jsx
    │   └── pages/
    │       ├── Dashboard.jsx
    │       ├── Expenses.jsx
    │       ├── Budgets.jsx
    │       └── Analytics.jsx
    └── vite.config.js # Asset compilation & local API proxy configuration

Prerequisites
1. Node.js (v18+)
2. npm

Installation & Execution
1. Clone the repository:
    git clone <your-github-repo-url>
    cd expense-tracker
2. Launch the Backend API Server:
    cd backend
    npm install
    npm start
--> The server will initialize data.db, auto-seed financial categories, and run at http://localhost:3001.
3. Launch the Frontend Interface:
    Open a second terminal window:
    cd frontend
    npm install
    npm run dev
--> Open http://localhost:5173 in your browser to interact with the system.
