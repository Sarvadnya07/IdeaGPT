# Contributing to IdeaGPT

Thank you for contributing to IdeaGPT!

---

## 🚀 Quick Start for Contributors

1. **Fork & Clone:** Fork the repository and create your feature branch (`git checkout -b feature/amazing-feature`).
2. **Bootstrap:** Run the automated setup workflow:
   ```bash
   pnpm install
   pnpm setup
   ```
3. **Develop:** Start local dev servers:
   ```bash
   pnpm dev
   ```

---

## 🧪 Pre-PR Verification

Before opening a pull request, ensure all local checks pass:

```bash
# 1. Run full test suite (Vitest + Pytest)
pnpm test

# 2. Verify static types
pnpm typecheck

# 3. Verify code quality (ESLint + Flake8)
pnpm lint

# 4. Verify production build
pnpm build
```

---

## 📖 Key Documentation

* [**Environment Setup Guide (`docs/SETUP.md`)**](./docs/SETUP.md)
* [**Daily Development Workflows (`docs/DEVELOPMENT.md`)**](./docs/DEVELOPMENT.md)
* [**Testing & Database Parity (`docs/TESTING.md`)**](./docs/TESTING.md)
* [**Architecture Blueprint (`docs/ARCHITECTURE.md`)**](./docs/ARCHITECTURE.md)
* [**REST API Specification (`docs/API.md`)**](./docs/API.md)

---

## 🔒 Security & Code Standards

* **TypeScript:** Strict mode is enforced across all frontend code.
* **Python:** Code must conform to Flake8 formatting and pass Pytest with zero regressions.
* **Authentication:** Never bypass Clerk or hardcode credentials.
* **Tenancy:** All database queries must be scoped strictly to `current_user.id`.

---

## 🐙 Git & Review Workflow

* **Branching:** GitHub Flow — branch from `main`, keep branches short-lived, and delete after merge.
* **Commits:** Keep commits focused and atomic (avoid mixing unrelated refactors, formatting, and migrations) so `git bisect` and `git revert` remain reliable.
* **Review Focus:** Automated CI handles lint, types, tests, and dependency audits; human review focuses on correctness, security, DB migration safety, and architecture.
* **Recovery:** Never force-push or `git reset` shared `main` history. Undo merged changes with `git revert` in a new PR.


