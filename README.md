# 🎓 CR Connect - Smart Class Representative & Student Hub

CR Connect is an all-in-one digital communication, academic management, and grievance platform designed for college Class Representatives (CRs), Ladies Representatives (LRs), Students, and College Administration.

---

## 🌟 Key Features

* **📢 Categorized Announcements & Emergency Alerts**: Priority broadcasting with instant automated push notifications (Exam, Hackathon, Placement, Holiday, Emergency, and Girls-Only channels).
* **📚 Notes & Resource Hub**: Cloud-backed PDF notes storage powered by **Supabase Cloud Storage**, verified and curated by CRs & LRs.
* **📝 Assignments & Tasks Tracking**: Subject-wise assignment management with deadlines, descriptions, and submission status.
* **📊 Live Division Polls**: Real-time polling for extra classes, event dates, and college initiatives.
* **💬 1-on-1 Academic Queries & Forum**: Direct communication between students and representatives with status tracking.
* **🛡️ Confidential Grievance Box**: Safe and private grievance submission channel for student welfare.
* **🔔 Automated Firebase Cloud Messaging (FCM)**: Real-time mobile push notifications sorted chronologically with the latest on top.
* **👑 Super Admin Analytics**: Division management, user roster controls, and real-time activity metrics.

---

## 🛠️ Tech Stack

* **Mobile App (Frontend)**: React Native, Expo SDK 51, React Navigation, Axios, Socket.io-client.
* **Backend**: Node.js, Express.js, Socket.io.
* **Database**: MongoDB Atlas.
* **Cloud Storage**: Supabase (PDFs & Documents).
* **Push Notifications**: Firebase Cloud Messaging (FCM) Admin SDK.

---

## 🚀 Quick Start Guide

### 1. Clone the repository:
```bash
git clone https://github.com/zakiali2006/cr-connect.git
cd cr-connect
```

### 2. Start the Backend Server:
```bash
cd server
npm install
npm start
```

### 3. Start the Frontend App:
```bash
cd ../client
npm install
npx expo start
```

---

## 📱 How to Build the Android APK

1. In the `client` folder, log in to EAS:
   ```bash
   cd client
   npx eas login
   ```
2. Build the standalone APK:
   ```bash
   npx eas build -p android --profile preview
   ```
3. Download and install the `.apk` file directly onto your phone!
