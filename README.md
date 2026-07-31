# Empath-AI local backend

## Run

```powershell
npm install
npm start
```

Open `http://localhost:3000/login.html` in the browser. The browser camera works on `localhost` after permission is granted.

Profile edits are saved to `empath-ai-data.json` through `PUT /api/profile` and loaded through `GET /api/profile?email=...`. `localStorage` remains as a fallback when the backend is unavailable.

The current hardware integration uses the device webcam through the browser. An Arduino, ESP32, or other external sensor needs a specific device and sensor protocol before it can be connected safely.
