# TF AI Assistant - Deployment Package

A deployment-ready distribution of the **Telecom Foundation RAG chatbot**,
developed by **Anas Ahmad**.

This repository packages the backend as Nuitka-compiled `.pyd` modules together
with the knowledge base, vector indexes, web interface, setup scripts, and
configuration files needed for a Windows server deployment.

## Features

- Retrieval-Augmented Generation for official Telecom Foundation information
- Hybrid search using BM25 and BGE-M3 semantic embeddings
- ChromaDB vector storage and Reciprocal Rank Fusion
- Groq-powered streamed responses
- Spelling correction, abbreviation expansion, and conversational query rewriting
- Grounded answers with API-key rotation and missing-information routing
- Optional scheduled website synchronization
- Offline model caching and pre-built knowledge indexes

## Technologies

- Python 3.10
- FastAPI and Uvicorn
- ChromaDB
- BGE-M3 embeddings
- BM25 and Reciprocal Rank Fusion
- Groq API with `openai/gpt-oss-120b`
- SymSpell and RapidFuzz
- python-docx, Playwright, and Chromium
- Beautiful Soup, Pandas, and LXML
- Nuitka `.pyd` compiled modules
- HTML, CSS, and JavaScript

## System Requirements

| Requirement | Minimum |
|---|---|
| Operating System | Windows 10, Windows 11, or Windows Server |
| Python | 3.10 (exact) |
| RAM | 8 GB |
| Free Disk Space | 15 GB |
| Internet | Required during setup and for Groq API access |

## Deployment

### 1. Download the Package

Download or clone the repository and extract it to the target server.

### 2. Run Initial Setup

Double-click `setup.bat` once to install all required packages and dependencies.

The setup script:

- Creates a Python virtual environment
- Installs the required dependencies
- Installs Chromium for automated website synchronization
- Downloads the required AI model weights

The initial setup may take 10-30 minutes depending on network speed.

### 3. Configure API Keys

Create the environment file:

```bat
copy .env.example .env
```

Open `.env` and configure the Groq keys:

```text
GROQ_API_KEY=your-primary-key
GROQ_API_KEYS=your-primary-key,your-secondary-key
```

Do not share `.env` or commit it to a repository.

### 4. Start the Application

Run:

```bat
run.bat
```

Open:

```text
http://localhost:8000
```

Keep the terminal window open while the chatbot is in use. The first startup
may take 1-2 minutes while the compiled modules and AI models load.

## Repository Contents

| Path | Purpose |
|---|---|
| `app.pyd` | Compiled FastAPI application package |
| `build_index.pyd` | Compiled knowledge-index builder |
| `sync.pyd` | Compiled website-sync package |
| `website_sync.pyd` | Compiled synchronization module |
| `start_sync.py` | Launcher for the compiled sync module |
| `data/` | Official TF knowledge-base documents |
| `artifacts/` | ChromaDB, BM25, SymSpell, and change-detection files |
| `static/` | Web interface assets |
| `setup.bat` | One-time server setup |
| `run.bat` | Starts the chatbot server |
| `.env.example` | API-key configuration template |

## Optional Data Synchronization

The package includes a compiled website synchronization pipeline that can
refresh News, Opportunities, and other TF sections.

The sync tier intervals are:

| Tier | Default Interval |
|---|---|
| News and Opportunities | Every 2 weeks |
| Other sections | Every month |

Start the scheduler by double-clicking `sync.bat`. Keep the synchronization
window open while automatic updates are needed. A failed website page preserves
its previous stored content instead of corrupting the knowledge base.

## Troubleshooting

- **Server does not start:** Verify that `.env` exists and contains valid Groq
  API keys.
- **First startup is slow:** Initial model loading and index preparation are
  normal.
- **Deployment moved to another computer:** Run `setup.bat` once on the new
  computer, copy the `.env` file, and start with `run.bat`.
- **Missing dependencies:** Re-run `setup.bat` and do not close the setup
  window until it reports completion.

## License

Released under the MIT License. See [LICENSE](LICENSE).
