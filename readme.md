# MilkCalc - Monthly Milk Delivery Calculation App

MilkCalc is a monorepo-based home-to-home milk delivery tracking and billing application designed for milk distributors. It enables easy logging of daily deliveries, customer preferences (milk quantities, rate per litre), recording of payments, and monthly billing calculations. It also generates pre-formatted billing summaries that can be copied directly to WhatsApp or SMS.

---

## 🛠️ Tech Stack

- **Monorepo Manager**: npm Workspaces
- **Backend Services**: Node.js, Express, MongoDB (Mongoose), TypeScript
- **Frontend client**: React, TypeScript, Vite, **SCSS (Sass)**, Lucide Icons
- **APIs & Documentation**: Swagger UI (hosted at `/api-docs`)
- **Styling Standards**: Clean, dark-mode emerald theme utilizing relative `rem` units for responsive spacing, layout, and typography.

---

## 📁 Directory Structure

```text
/ (Root)
├── package.json          # Root monorepo workspace configurations
├── .gitignore            # Git exclusions
├── readme.md             # Project documentation
├── backend/              # Node.js + Express + TS API Backend
│   ├── src/
│   │   ├── models/       # Mongoose schemas (Customer, Delivery, Payment)
│   │   ├── routes/       # Express route handlers
│   │   └── index.ts      # Backend server entry point
│   ├── swagger.json      # Swagger OpenAPI 3.0 spec definition
│   ├── tsconfig.json     # Backend TypeScript configuration
│   └── package.json      # Backend scripts & packages
└── frontend/             # React + Vite + TypeScript Frontend
    ├── public/
    ├── src/
    │   ├── pages/        # Route components (co-located tsx and scss)
    │   │   ├── dashboard/            # Dashboard stats and collection charts
    │   │   ├── deliveryLog/          # Daily delivery log roll sheet
    │   │   ├── customers/            # Customer directories and creation modals
    │   │   └── showMonthCalculation/ # Monthly calculation invoice rolls and WhatsApp generator
    │   ├── App.tsx       # Main tab router and layout
    │   ├── App.scss      # Main container styles
    │   ├── index.scss    # Global colors, typography variables, resets
    │   ├── main.tsx      # React entry mount
    │   └── types.ts      # Shared TypeScript entity types
    ├── vite.config.ts    # Vite bundler options and proxy setups
    ├── tsconfig.json     # Frontend TypeScript options
    └── package.json      # Frontend scripts & packages
```

---

## 🚀 Getting Started

### 📋 Prerequisites

Ensure you have the following installed:
1. **Node.js** (v20.x or above recommended)
2. **MongoDB Community Server** running locally on port `27017` (default connection: `mongodb://localhost:27017/milk-app`)

---

### 📦 Installation

1. Clone the repository and navigate to the project directory:
   ```bash
   cd milk-app
   ```

2. Install all root and workspace dependencies in a single command:
   ```bash
   npm install
   ```

---

### 🏃 Running the Application

You can start the frontend client and backend server simultaneously or separately using npm scripts.

#### Start Both Frontend & Backend (Recommended)
This runs the backend on port `5000` and the Vite frontend on port `3000` concurrently:
```bash
npm run dev
```

#### Run Backend Server Separately
```bash
npm run dev:backend
```
*The server will start at [http://localhost:5000](http://localhost:5000)*

#### Run Frontend Client Separately
```bash
npm run dev:frontend
```
*The dev client will start at [http://localhost:3000](http://localhost:3000)*

---

## 📄 API Documentation (Swagger)

The backend has integrated Swagger UI API documentation. When the backend server is running, navigate to:

👉 **[http://localhost:5000/api-docs](http://localhost:5000/api-docs)**

This interactive dashboard lets you inspect all routes, query variables, and test API endpoints directly in your browser.

---

## ✨ Features Overview

### 1. Dashboard Analytics
- Quick overview of today's delivery status (delivered vs skipped vs pending).
- Monthly billing aggregations (total volume delivered, target earnings, balance outstanding).
- Payment collection progress bar indicator.

### 2. Daily Delivery Log Roll Sheet
- Date picker to view and record deliveries for any calendar day.
- List of active customers showing their default milk capacity requirements.
- Volume adjusters (`+0.5L` and `-0.5L` buttons) for quickly logging custom milk volumes.
- Toggle between **Delivered** and **Skipped** delivery statuses.
- Batch action: "Set Default Quantities" to pre-log all active customers in one click.

### 3. Customer Directory Management
- CRUD functionality to register, edit, and delete customers.
- Custom field preferences: Name, phone, delivery address, default milk volume, and customized price rate per litre.
- Toggle active states (deactivated customers are hidden from daily log rolls but their history remains saved).

### 4. Monthly Calculation & Invoicing
- Selection of month and year to run audits.
- Summary grid compiling monthly delivered litres, cost, amounts paid, and remaining balance.
- **Record Payment** interface to ledger partial or full payments.
- **WhatsApp Share**: Pre-compiles markdown invoice summaries and provides a **Copy Text** button and a direct **Send WhatsApp** link that redirects to WhatsApp chat.
