# AIBlastRadius

**Before IT or Security says "No" — map the blast radius first.**

**AIBlastRadius** is an open-source React application for evaluating **AI, Model Context Protocol (MCP), and SaaS integration requests** (such as connecting an internal portal to **SharePoint**, building a custom **MCP server** over internal databases, or connecting desktop agents to external MCP servers like **Adobe**).

---

## Key Features

- **4-Step Interactive Intake Wizard + 1-Click Real-World Presets**
  - Prefill realistic org scenarios (*Internal App → SharePoint*, *Custom Billing MCP Server*, *Adobe Creative MCP Bridge*, *Autonomous Support Triage Agent*) or enter custom integration details.
  - Live **Pre-Flight Heat Signal** reacts in real time as you choose auth mechanisms, write/destructive capabilities, and data classifications.
- **Interactive Threat & Trust-Boundary Whiteboard (`@xyflow/react`)**
  - Visualizes your integration across 4 swimlane trust zones (*Initiator → AI Runtime → MCP / Connector Bridge → Crown Jewels*).
  - Toggle live between **Unmitigated Blast Path** (animated attack vectors, pulsing risk rings, sticky threat callouts) and **Hardened Target Blueprint**.
  - Drag cards, zoom/pan, and click any component to inspect its security exposure and required architectural control.
- **Security Implications & Realistic Exploit Stories**
  - Explains *why* a setup is dangerous in plain English alongside concrete exploit scenarios (Indirect Prompt Injection, SharePoint Permission Flattening, Confused Deputy Service Accounts, MCP Tool Schema Poisoning).
- **Legal, Privacy & Compliance Oversight Verdict**
  - Determines whether **Formal Legal Oversight is Required, Recommended, or Not Required**, flagging GDPR / EU AI Act triggers, Sub-Processor DPAs, Zero-Data-Retention clauses, and IP/licensing questions to bring to Counsel.
- **1-Click Vector PDF Assessment Export (`jsPDF`)**
  - Generates a multi-page architectural review dossier complete with a drawn trust-boundary flow diagram, blast score, legal verdict, best practices, and sign-off checklist ready to attach to Jira / ServiceNow tickets.

---

## Local Setup & Configuration

1. **Install dependencies:**
   ```bash
   cd aiblastradius
   npm install
   ```

2. **Configure your `.env` API Key (Required):**
   Copy `.env.example` to `.env` and add your LLM provider API key:
   ```bash
   cp .env.example .env
   ```

   ```env
   VITE_LLM_PROVIDER=gemini          # gemini | openai | anthropic | openai-compatible
   VITE_LLM_API_KEY=your_key_here    # Or VITE_GEMINI_API_KEY / VITE_OPENAI_API_KEY / VITE_ANTHROPIC_API_KEY
   VITE_LLM_MODEL=gemini-2.5-flash   # Optional override
   VITE_LLM_BASE_URL=                # Optional custom endpoint when using openai-compatible
   ```

3. **Run locally:**
   ```bash
   npm run dev
   ```

---

## License

MIT — Built for open-source security, IT, and AI platform teams.
