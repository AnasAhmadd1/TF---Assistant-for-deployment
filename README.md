# TF AI Assistant — Deployment Guide

**Developed by Anas Ahmad**

Simple step-by-step instructions to deploy the TF AI Assistant on a server.

---

## System Requirements

| Requirement | Minimum |
|---|---|
| Operating system | Windows 10 / 11 / Windows Server |
| Python | Version 3.10 (exact) |
| RAM | 8 GB |
| Free disk space | 15 GB |
| Internet | Needed for setup only |

---

## Deployment Steps

### 1. Download the repository
Download (or clone) this repository to the server and extract it into a folder.

### 2. Run `setup.bat` — one time only
Double-click `setup.bat`.

This installs everything automatically: Python libraries, the Chromium browser, and the AI models (~4 GB download). It takes 10–30 minutes. **Do not close the window until it says it is finished.**

### 3. Add the API keys (`.env`)
1. Make a copy of `.env.example`
2. Rename the copy to `.env`
3. Open `.env` and fill in the API keys
4. Save the file

Keep this file secret — never share it or upload it anywhere.

### 4. Start the chat — `run.bat`
Double-click `run.bat`. The server needs 1–2 minutes to start.

The chat is then available at: **http://localhost:8000**

Keep the window open while the chat is in use.

### 5. (Optional) Automatic data updates — `sync.bat`
Double-click `sync.bat` if you want the data to update automatically on a schedule. It runs in its own window next to `run.bat`.

This step is optional — the chat works without it.

---

## Daily Use

| File | When to run |
|---|---|
| `run.bat` | Every time you want the chat to run |
| `sync.bat` | Optional — keeps data updated automatically |
| `setup.bat` | Only once (or once per new computer) |

---

## Troubleshooting

- **Server does not start:** check that `.env` exists and the API keys are filled in.
- **First start is slow (1–2 min):** this is normal — the AI models are loading.
- **Moved to a new computer?** Run `setup.bat` there once, copy your `.env`, then use `run.bat`.

---

Developed by **Anas Ahmad**