# Zectaysmile AI

**Create. Connect. Automate.**

A Thai-first, responsive web application foundation built with Next.js and TypeScript. The product direction is a single Progressive Web App (PWA) experience for iPhone, iPad, Android, and desktop browsers.

## Current foundation

- Next.js App Router + TypeScript
- Responsive starter dashboard for the four planned agent roles
- PWA web manifest and app icon
- Approval Gate principles visible in the product shell
- No external provider integrations, paid calls, wallet transactions, or publishing actions

## Local development

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Validation

```bash
npm run typecheck
npm run lint
npm run build
```

## Important

This is an initial source-code foundation, not a deployed or production-ready platform. Authentication, server-side RBAC, approval enforcement, persistent storage, agent runtime, provider integrations, automated tests, and deployment configuration remain to be implemented. Never commit credentials or wallet secrets.

Development is occurring on `feature/creator-system-foundation`; do not merge to `main` or deploy without explicit approval.
