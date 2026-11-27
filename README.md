# 🏛️ GenGov Portal — Modular Multi-Platform Architecture

This repository is structured into two decoupled, independent application modules:
1. **🌐 Web Platform (`frontend/` + `backend/`)**: Ready for independent deployment to **Vercel** via GitHub.
2. **📱 Android Mobile Application (`android/`)**: Native Capacitor wrapper tested locally over USB / Android Studio.

---

## 📁 Project Structure

```text
majorproject/
├── frontend/             <--- [WEB PLATFORM & UI CLIENT]
│   ├── src/              <--- React 19 web application source
│   │   ├── components/   <--- Citizen, Municipal, Tracking, Wizard components
│   │   ├── services/     <--- API configuration, Translations, Supabase clients
│   │   ├── main.jsx      <--- Web root entry point
│   │   └── style.css     <--- Portal design system & responsive styling
│   ├── index.html        <--- Citizen Portal homepage
│   ├── login.html        <--- Authentication & profile registration
│   ├── dashboard.html    <--- Account details & user profile
│   ├── vercel.json       <--- Vercel deployment rewrites & routing configuration
│   ├── .env.example      <--- Web environment template
│   ├── vite.config.js    <--- Multi-page Vite build & dev proxy configuration
│   └── package.json      <--- Web dependencies & build scripts
│
├── backend/              <--- [CIVIC INTELLIGENCE API SERVER]
│   ├── src/
│   │   ├── routes/       <--- Municipal, Recommendations, and Auth endpoints
│   │   ├── services/     <--- Gemini AI integration & Supabase PostgreSQL service
│   │   └── server.js     <--- Express server entry point (Port 5050)
│   ├── .env.example      <--- Backend environment template
│   └── package.json      <--- Node.js API dependencies
│
├── android/              <--- [ANDROID NATIVE MOBILE APP]
│   ├── app/              <--- Android application module & manifests
│   ├── build.gradle      <--- Root Gradle configuration
│   ├── gradlew.bat       <--- Gradle wrapper executable
│   └── README.md         <--- Android local USB testing & APK instructions
│
├── config/               <--- Database schemas (Supabase PostgreSQL)
│   └── supabase-schema.sql
│
├── .gitignore            <--- Keeps build outputs, APKs, and secrets out of GitHub
└── README.md             <--- This file
```

---

## 🌐 1. Web Deployment (Vercel via GitHub)

The web frontend is completely decoupled and self-contained in `frontend/`.

### Steps to Deploy on Vercel:
1. Push your repository to **GitHub**.
2. Go to [vercel.com](https://vercel.com/) and click **Add New Project**.
3. Import your GitHub repository.
4. In the **Project Configuration** panel:
   - **Root Directory**: Select `frontend` (Click *Edit* and select the `frontend` folder).
   - **Framework Preset**: `Vite` (auto-detected).
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. **Environment Variables**:
   - Add `VITE_API_BASE_URL` pointing to your deployed backend URL (e.g. `https://your-backend.onrender.com` or leave empty if using serverless).
6. Click **Deploy**. Vercel will build the multi-page portal (`index.html`, `login.html`, `dashboard.html`) and deploy it to a live `.vercel.app` domain. Any push to `main` will automatically trigger a new deployment.

---

## 📱 2. Android Mobile Application (Local USB Testing)

The native Android app is housed in `android/` and wraps the web build using Capacitor.

### Building & Testing over USB:
1. **Sync Latest Web Assets**:
   ```powershell
   cd frontend
   npm run build
   npx cap sync android
   ```
2. **Build Debug APK via Command Line**:
   ```powershell
   cd ../android
   ./gradlew.bat assembleDebug
   ```
   The compiled APK will be located at:
   `android/app/build/outputs/apk/debug/app-debug.apk`
3. **Install to Physical Phone via USB**:
   - Enable **Developer Options** and **USB Debugging** on your Android device.
   - Connect via USB cable, then run:
     ```powershell
     & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r app/build/outputs/apk/debug/app-debug.apk
     ```
4. **Testing in Android Studio**:
   - Open Android Studio and choose **Open an existing project**.
   - Select the `e:\majorproject\android` directory.
   - Click the green **Run (▶)** button to install and launch directly on your device.

---

## 💻 3. Local Development (Web + Backend)

To run the full stack locally:

### Start Backend Server:
```powershell
cd backend
npm install
npm run dev
# Server runs on http://localhost:5050
```

### Start Frontend Server:
```powershell
cd frontend
npm install
npm run dev
# Vite runs on http://localhost:5173
```
Open `http://localhost:5173` in your browser. All `/api/*` calls are automatically proxied to the local backend.
