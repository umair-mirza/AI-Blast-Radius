# Contributing to AIBlastRadius

Thank you for considering contributing to **AIBlastRadius**! Contributions of all kinds — bug fixes, UI/UX improvements, better LLM evaluation prompts, new provider adapters, and documentation — are welcome.

## Getting Started

1. Fork the repository at [github.com/umair-mirza/AI-Blast-Radius](https://github.com/umair-mirza/AI-Blast-Radius).
2. Clone your fork and install dependencies:
   ```bash
   git clone https://github.com/<your-username>/AI-Blast-Radius.git
   cd AI-Blast-Radius
   npm install
   ```
3. Copy `.env.example` to `.env` and add your local LLM API key:
   ```bash
   cp .env.example .env
   ```
4. Start the local development server:
   ```bash
   npm run dev
   ```

## Before Opening a Pull Request

- Never commit `.env` files or real API keys.
- Verify TypeScript compilation and production bundling pass cleanly:
  ```bash
  npm run build
  ```
- Keep UI text plain, concise, and accessible to non-security stakeholders.
- Open a Pull Request describing what changed and why (screenshots are appreciated for UI changes).

## License

By contributing to AIBlastRadius, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
