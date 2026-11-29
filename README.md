<p align="center">
  <img src="https://img.icons8.com/clouds/200/graduation-cap.png" width="120" alt="CR Connect Logo" />
</p>

<h1 align="center">🎓 CR Connect</h1>

<p align="center">
  <strong>Your Campus. Your Class. Connected in Real-Time.</strong><br>
  <em>Next-Generation Real-Time Academic Management, Broadcasts & Grievance Platform</em>
</p>

<p align="center">
  <a href="#-key-features"><img src="https://img.shields.io/badge/Features-Comprehensive-6366F1?style=for-the-badge&logo=starship&logoColor=white" alt="Features" /></a>
  <a href="#-tech-stack"><img src="https://img.shields.io/badge/Stack-React_Native_%7C_Node.js-3B82F6?style=for-the-badge&logo=react&logoColor=white" alt="Tech Stack" /></a>
  <a href="#-deploying-to-render--vercel"><img src="https://img.shields.io/badge/Deploy-Render_%26_Vercel-10B981?style=for-the-badge&logo=render&logoColor=white" alt="Deploy" /></a>
  <a href="#-how-to-build-android-apk"><img src="https://img.shields.io/badge/Mobile-Android_APK-EC4899?style=for-the-badge&logo=android&logoColor=white" alt="Android APK" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-SDK_51-000020?style=flat-square&logo=expo&logoColor=white" />
  <img src="https://img.shields.io/badge/React_Native-0.74-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-v18+-339933?style=flat-square&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-Backend-000000?style=flat-square&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Supabase-Cloud_Storage-3ECF8E?style=flat-square&logo=supabase&logoColor=white" />
  <img src="https://img.shields.io/badge/Firebase-FCM_Push-FFCA28?style=flat-square&logo=firebase&logoColor=black" />
  <img src="https://img.shields.io/badge/Socket.IO-Realtime-010101?style=flat-square&logo=socket.io&logoColor=white" />
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen?style=flat-square" />
</p>

---

## 📌 Table of Contents

- [✨ Overview](#-overview)
- [🔥 Key Highlights](#-key-highlights)
- [👥 Role Matrix & Permissions](#-role-matrix--permissions)
- [🛠️ Tech Stack](#-tech-stack)
- [🏗️ System Architecture](#️-system-architecture)
- [🚀 Quick Start (Local Setup)](#-quick-start-local-setup)
- [🌐 Cloud Deployment Guide](#-cloud-deployment-guide)
  - [1. Backend Deployment on Render](#1-backend-deployment-on-render)
  - [2. Frontend Deployment on Vercel](#2-frontend-deployment-on-vercel)
- [📱 Building Standalone Android APK](#-building-standalone-android-apk)
- [🔑 Environment Variables Reference](#-environment-variables-reference)
- [📁 Project Structure](#-project-structure)
- [🤝 Contributing & License](#-contributing--license)

---

## ✨ Overview

**CR Connect** is a multi-tier academic coordination ecosystem built for universities and colleges. It bridges the communication gap between **Class Representatives (CRs)**, **Ladies Representatives (LRs)**, **Students**, and **College Administration (Super Admins)**.

Eliminate scattered WhatsApp groups, lost PDF circulars, and unaddressed student grievances with a unified, real-time portal.

---

## 🔥 Key Highlights

| Module | Features & Capabilities |
| :--- | :--- |
| **📢 Broadcasts & Alerts** | Emergency alerts, placement circulars, exam schedules & hackathon announcements with high-priority push notifications and dedicated Girls-Only channels. |
| **📚 Notes & Documents** | Verified class notes, lecture PDFs, and syllabus documents powered by **Supabase Cloud Storage**. |
| **📝 Task & Assignment Tracker** | Subject-wise assignment management with deadlines, download attachments, and completion indicators. |
| **📊 Real-Time Division Polls** | Instant democratic voting for extra class timings, event dates, and student preferences. |
| **💬 1-on-1 Academic Queries** | Direct student-to-representative chat resolution powered by **Socket.IO** with status updates (*Open / Answered*). |
| **🛡️ Confidential Grievance Box** | Safe, private, and encrypted grievance submission for student welfare and faculty intervention. |
| **🔔 Instant Push Notifications** | **Firebase Cloud Messaging (FCM)** background notifications with custom sounds and chronological in-app modal. |
| **👑 Super Admin Console** | Division creator, batch roster manager, role reassignment, and platform metrics dashboard. |

---

## 👥 Role Matrix & Permissions

| Role | Default User ID | Password / DOB | Permissions & Capabilities |
| :--- | :--- | :--- | :--- |
| 👑 **Super Admin** | `ADMIN001` | `admin123` | Full system control: Manage divisions, batch rosters, assign CR/LR privileges, system analytics. |
| 👨‍💼 **CR (Male)** | `22COMP101` | `password123` | Post announcements, upload notes, create polls, post assignments, answer division queries. |
| 👩‍💼 **LR (Female)** | `22COMP102` | `password123` | All CR features + **exclusive access** to post in the private *Girls-Only* announcement channel. |
| 🎓 **Student** | `22COMP103` | `15/06/2004` | View notices, download notes, submit queries, vote on polls, raise grievances. |

---

## 🛠️ Tech Stack

```mermaid
graph TD
    Client["📱 Client: React Native / Expo SDK 51<br/>(Web, Android APK, iOS)"]
    API["⚡ Backend: Node.js + Express.js API<br/>(Render / Cloud Host)"]
    DB[("🍃 MongoDB Atlas<br/>(Users, Polls, Posts, Queries)")]
    Storage["☁️ Supabase Cloud Storage<br/>(PDF Notes & Circulars)"]
    FCM["🔔 Firebase Cloud Messaging<br/>(Instant Mobile Push Notifications)"]
    Socket["🔌 Socket.IO Real-time Engine<br/>(Live Chat & Voting)"]

    Client -->|REST API / JWT| API
    Client <-->|WebSockets| Socket
    API <--> Socket
    API -->|Mongoose ORM| DB
    API -->|Document Uploads| Storage
    API -->|Multicast Push| FCM
    FCM -->|Push Deliveries| Client
```

---

## 🚀 Quick Start (Local Setup)

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/zakiali2006/cr-connect.git
cd cr-connect
```

### 2️⃣ Start Backend Server
```bash
cd server
cp .env.example .env   # Update with your MongoDB URI, JWT secret, etc.
npm install
npm start
```
> Server runs on `http://localhost:5000`. Configure `server/.env` for MongoDB, Firebase, and Supabase integration (see `server/.env.example`).

### 3️⃣ Start Client Application
Open a new terminal tab:
```bash
cd client
cp .env.example .env   # Point EXPO_PUBLIC_API_URL to your backend
npm install
npm start
```
* Press **`w`** for Web Browser (`http://localhost:8081`).
* Press **`a`** for Android Emulator.
* Scan the QR code with **Expo Go** on your physical phone!

---

## 🌐 Cloud Deployment Guide

### 1. Backend Deployment on Render

1. Log in to [Render.com](https://render.com) and click **New + > Web Service**.
2. Connect your GitHub repository: `https://github.com/zakiali2006/cr-connect`.
3. Set the following configuration:
   * **Root Directory**: `server`
   * **Environment**: `Node`
   * **Build Command**: `npm install`
   * **Start Command**: `npm start`
   * **Health Check Path**: `/api/health`
4. Add your **Environment Variables**:
   * `NODE_ENV` = `production`
   * `MONGO_URI` = `mongodb+srv://...`
   * `JWT_SECRET` = `your_jwt_secret_key`
   * `SUPABASE_URL` = `https://your-project-ref.supabase.co`
   * `SUPABASE_KEY` = `your_supabase_key`
   * `FIREBASE_SERVICE_ACCOUNT_JSON` = `{ "type": "service_account", ... }`
5. Click **Deploy Web Service** 🚀. Your API will be live at `https://cr-connect-api.onrender.com`.

---

### 2. Frontend Deployment on Vercel

1. Log in to [Vercel](https://vercel.com) and click **Add New > Project**.
2. Select your `cr-connect` repository.
3. Configure project settings:
   * **Root Directory**: `client` *(or root `./` with included `vercel.json`)*
   * **Framework Preset**: `Other`
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
4. Add the Environment Variable:
   * `EXPO_PUBLIC_API_URL` = `https://your-render-backend-url.onrender.com/api`
5. Click **Deploy**! Your CR Connect portal is now live with global edge CDN.

---

## 📱 Building Standalone Android APK

### Method A: EAS Cloud Build (Zero local configuration)
```bash
cd client
npx eas login
npx eas project:init
npx eas build -p android --profile preview
```
*Expo will compile the APK in the cloud and provide a direct download link and QR code!*

### Method B: Offline Local Gradle Build
```bash
cd client
npx expo prebuild
cd android
.\gradlew assembleRelease
```
*The generated APK is saved at `client/android/app/build/outputs/apk/release/app-release.apk`.*

---

## 🔑 Environment Variables Reference

### Backend (`server/.env`)
| Variable | Description |
| :--- | :--- |
| `PORT` | Port for the Express server (Default: `5000`). |
| `MONGO_URI` | MongoDB Atlas connection string. |
| `JWT_SECRET` | Secret token key for signing authentication tokens. |
| `SUPABASE_URL` | Supabase project URL for cloud document storage. |
| `SUPABASE_KEY` | Supabase API key (anon / service role). |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Firebase Admin SDK credentials JSON string. |

### Frontend (`client/.env`)
| Variable | Description |
| :--- | :--- |
| `EXPO_PUBLIC_API_URL` | Base API URL pointing to the backend (e.g., `https://cr-connect-api.onrender.com/api`). |

---

## 📁 Project Structure

```text
cr-connect/
├── client/                     # React Native / Expo Frontend
│   ├── assets/                 # App icons, splash screens, and images
│   ├── src/
│   │   ├── components/         # GlassCard, Header, NotificationsModal, RoleSwitcher
│   │   ├── context/            # AuthContext (JWT & demo persona states)
│   │   ├── navigation/         # TabNavigator & AppNavigator
│   │   ├── screens/            # Auth, Dashboard, Notes, Polls, Queries, Grievances
│   │   ├── services/           # Axios API instance & push notification helper
│   │   └── theme/              # Color palette, spacing, and glassmorphism styles
│   ├── app.json                # Expo application configuration
│   ├── eas.json                # EAS Build configuration for Android APK
│   └── vercel.json             # Vercel SPA routing configuration
│
├── server/                     # Node.js + Express + Socket.IO Backend
│   ├── src/
│   │   ├── config/             # MongoDB, Supabase & Firebase Admin configs
│   │   ├── controllers/        # Business logic for all modules
│   │   ├── middleware/         # JWT authentication & role-based route guards
│   │   ├── models/             # Mongoose schemas (User, Note, Poll, Event, etc.)
│   │   ├── routes/             # RESTful API route definitions
│   │   └── services/           # FCM Push Notification & Cloud Storage engines
│   ├── package.json
│   └── server.js
│
├── render.yaml                 # 1-Click Render Blueprint configuration
├── vercel.json                 # Root Vercel deployment blueprint
└── README.md                   # Project documentation
```

---

<p align="center">
  Made with ❤️ for Students & Class Representatives everywhere.
</p>
