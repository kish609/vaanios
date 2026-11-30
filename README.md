# VaaniOS v3.0 — Voice-First Phone OS for India

Built for **India Runs on Voice** (Scaler × Wispr Flow Hackathon — **Everyday access for all** theme).

VaaniOS replaces cluttered English icon grids and nested smartphone menus with one calm, high-contrast voice home screen supporting **Hindi (Devanagari + Hinglish), Kannada, and Indian English**.

## Quick Start (Docker)

Requires **zero API keys** and **zero `.env` setup**:

```bash
docker compose up --build
```

Open **http://localhost:3000** in Google Chrome or Microsoft Edge and allow microphone access.

## Run Locally Without Docker

```bash
node server.js
```

Open **http://localhost:3000**.

## What Works End to End

- **Conflict-Free Live Chrome Mic Capture:** Streams interim + final speech live without Windows mic-driver locks, and never drops speech if you stop early.
- **Multi-Script Indic NLU:** Understands Devanagari Hindi, Hinglish, Kannada, and English (`"बेटा को व्हाट्सएप कॉल लगाओ"`, `"Ramesh ko 500 rupaye bhejne hain"`, `"Naya SMS safe hai kya"`, `"Torch on"`, `"Subah 6 baje alarm lagao"`, `"Time kya hua"`).
- **Dynamic Name Extraction:** Say any name (e.g., *"Call Priya"* or *"Arjun ko 200 rupaye bhejo"*) and VaaniOS extracts it cleanly.
- **Safety Confirmations & Disambiguation:** Large green **HAAN** / red **NAHI** spoken confirmation for UPI & calls, 2-card photo picker for ambiguous contacts (`Beta` → Rahul / Aman), Scam-SMS Shield, Medicine Reminders, and 4-button visual fallback.
