# 🚗 RideCompare AI

**Smart Commute Decision Platform** — Compare ride prices in real-time, get AI-powered recommendations, and save money on every trip.

---

## 🎯 Problem Statement

Users waste time switching between Uber, Ola, and Rapido to compare prices — and still can't decide when to book due to constantly fluctuating pricing. RideCompare AI solves this with a single intelligent dashboard.

---

## ✨ Features

### Core
- **⚡ Real-Time Price Simulation** — Prices update every 4 seconds with demand spikes, peak hours & random fluctuation
- **🧠 AI Recommendation Engine** — Smart scoring tags rides as Cheapest, Fastest, or Best Value
- **📊 Price History Charts** — Sparkline charts per ride card showing recent price trends
- **🗺️ Simulated Map** — Canvas-based animated map showing route and nearby drivers
- **🎚️ Advanced Filters** — Filter by max price, ETA, ride type, and comfort level
- **💡 Insights Panel** — Rotating live insights about demand, surge, and savings
- **⏱️ Wait & Save Timer** — 2-minute countdown while monitoring prices
- **🏆 Gamified Savings Tracker** — Log smart bookings and track total savings

### UI/UX
- Dark/Light mode toggle
- Glassmorphism design system
- Animated price updates with directional arrows
- Surge glow effects on high-demand cards
- Expandable ride cards with tip simulator & driver info
- Fully responsive (mobile + desktop)

### Backend (Firebase)
- Firebase Auth — Signup, Login, Logout, persistent sessions
- Protected routes
- Firestore CRUD — Saved routes, ride history, user preferences, profiles

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Framework | React 18 + Vite |
| Styling | Tailwind CSS |
| Animations | CSS keyframes + transitions |
| Charts | Recharts |
| Routing | React Router v6 |
| State | Context API + useState/useReducer |
| Backend | Firebase (Auth + Firestore) |
| Icons | Lucide React |
| Fonts | Syne (display) + DM Sans (body) |

---

## 🚀 Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** → Email/Password
4. Enable **Firestore Database** (start in test mode)
5. Go to **Project Settings** → Your Apps → Add Web App
6. Copy the config and paste it into `src/services/firebase.js`

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 4. Build for production

```bash
npm run build
```

---

## 📁 Folder Structure

```
src/
├── components/
│   ├── RideCard/         # Ride card with tip sim & chart
│   ├── Filters/          # Filter panel
│   ├── Insights/         # Live insights + wait timer
│   ├── Charts/           # Price sparkline (Recharts)
│   ├── Map/              # Canvas animated map
│   ├── Sidebar.jsx       # Desktop sidebar nav
│   ├── MobileNav.jsx     # Mobile bottom nav
│   ├── LoadingScreen.jsx
│   └── NotificationToast.jsx
├── pages/
│   ├── Landing.jsx       # Public landing page
│   ├── Login.jsx
│   ├── Signup.jsx
│   ├── Dashboard.jsx     # Main compare page
│   ├── Saved.jsx         # Saved routes CRUD
│   ├── History.jsx       # Ride history + charts
│   └── Profile.jsx       # Settings & preferences
├── context/
│   ├── AuthContext.jsx   # Firebase auth state
│   └── AppContext.jsx    # Theme, savings, notifications
├── hooks/
│   └── useRides.js       # useRides, useFilters, useWaitTimer
├── services/
│   ├── firebase.js       # Firebase init
│   └── firestore.js      # All CRUD operations
└── data/
    └── rides.js          # Mock data + simulation engine
```

---

## 🔥 Key Implementation Details

### Price Simulation Engine
```js
// Price updates every 4s with realistic noise
price = basePrice * demandFactor * peakMult * nightMult * distanceMult
```

### AI Scoring Formula
```js
score = (0.4 * priceScore) + (0.3 * etaScore) + (0.2 * comfortScore) + (0.1 * surgeScore)
```

### Firebase Firestore Structure
```
users/{userId}
  ├── preferences (doc)
  ├── savedRoutes/ (collection)
  └── rideHistory/ (collection)
```

---

## 📸 Pages

| Route | Page |
|-------|------|
| `/` | Landing (public) |
| `/login` | Sign In |
| `/signup` | Create Account |
| `/dashboard` | Ride Comparison (protected) |
| `/saved` | Saved Routes (protected) |
| `/history` | Ride History (protected) |
| `/profile` | Profile & Settings (protected) |

---

Built with ❤️ · RideCompare AI 2025
