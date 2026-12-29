# AIBlastRadius

[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg)](./LICENSE)

**Evaluate AI, MCP, and SaaS integration requests before they ship.**

![AIBlastRadius Product Walkthrough](./media/aiblastradius-intro.gif)

**AIBlastRadius** is an open-source React application that helps business teams, engineers, IT, and security reviewers quickly understand the security implications, real-world risks, legal oversight requirements, and concrete next steps of proposed AI integrations — complete with an interactive **Blast View vs. Hardened** architecture whiteboard and downloadable PDF report.

---

## Features

- **3-Step Interactive Studio + Live Blast Preview**
  - Clean, jargon-free intake (`Blueprint` → `Access` → `Data & Legal`) paired with a live animated architecture and blast-radius preview that updates in real time.
  - Hoverable Integration Type examples covering SaaS integrations, custom MCP servers, 3rd-party MCP servers, RAG pipelines, and autonomous agents.
- **Interactive Security Whiteboard (`@xyflow/react`)**
  - Spacious **2D Flow** and **Vertical** layouts showing how data flows across *Initiator → AI Runtime → Trust Bridge → Target Data*.
  - Toggle live between **Blast View** (animated red risk paths and vulnerabilities) and **Hardened** (visible `+ CONTROL ADDED` security guardrails on every node and neutralized threat pins).
- **Plain-English Reporting (`What Could Go Wrong` | `Legal Check` | `Next Steps`)**
  - Color-coded step-by-step blast escalation sequence, expandable real-world exploit examples, product-specific assumption checks, legal/privacy sign-off determination, and an interactive checklist.
- **Multi-Provider LLM Support with Automatic Fallback**
  - Supports **Google Gemini**, **OpenAI**, **Anthropic**, and **OpenAI-Compatible** endpoints, with automatic 3–4 model fallback per provider on 404/429/503 responses plus custom `VITE_LLM_MODEL` override.
- **1-Click PDF Assessment Export (`jsPDF`)**
  - Exports a clean multi-page PDF dossier with the risk score, vector flow diagram, legal verdict, best practices, and sign-off checklist.

---

## Local Setup

1. **Clone & install dependencies:**
   ```bash
   git clone https://github.com/umair-mirza/AI-Blast-Radius.git
   cd AI-Blast-Radius
   npm install
   ```

2. **Configure your `.env` API Key (Required):**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your LLM API key:
   ```env
   VITE_LLM_PROVIDER=gemini          # gemini | openai | anthropic | openai-compatible
   VITE_LLM_API_KEY=your_key_here
   VITE_LLM_MODEL=                   # Optional: pin a custom model (otherwise uses automatic fallback chain)
   VITE_LLM_BASE_URL=                # Optional: only needed for openai-compatible endpoints
   ```

3. **Run locally:**
   ```bash
   npm run dev
   ```

> **Note:** Keep `.env` strictly local (it is gitignored). Do not build and deploy static bundles with secret `VITE_LLM_API_KEY` values to public hosts.

---

## Contributing & Security

- Read [CONTRIBUTING.md](./CONTRIBUTING.md) to get started with PRs and improvements.
- Read [SECURITY.md](./SECURITY.md) for responsible disclosure and self-hosting security guidance.
- Participation is governed by our [Code of Conduct](./CODE_OF_CONDUCT.md).

---

## License

This project is open source and licensed under the **[MIT License](./LICENSE)** — Copyright © 2026 Umair Mirza and AIBlastRadius Contributors.
