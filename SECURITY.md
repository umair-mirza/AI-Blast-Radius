# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **AIBlastRadius**, please do not open a public GitHub issue with exploit details. Instead, report it privately via [GitHub Security Advisories](https://github.com/umair-mirza/AI-Blast-Radius/security/advisories/new) or contact the repository maintainer directly.

## Important Security Notes for Self-Hosters

- **Keep `.env` Local:** AIBlastRadius runs as a local/self-hosted React application that reads your LLM API key from `.env` (`VITE_LLM_API_KEY`). Because Vite exposes `VITE_*` variables to the client bundle, **do not deploy a build containing secret API keys to a public static host**.
- **Never Commit Secrets:** `.env` is listed in `.gitignore`. Always verify `git status` before pushing commits.
- **No Telemetry:** AIBlastRadius has no backend server of its own; assessment requests go directly from your browser to the LLM provider configured in your `.env`.
