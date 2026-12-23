## Why & What Changed

Summarize the motivation, the change, and any linked issue (`Closes #...`).

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Infrastructure / CI / Docs
- [ ] Breaking change

## How It Was Tested

- [ ] `pnpm --filter web test` / `pnpm --filter web exec tsc --noEmit`
- [ ] `pytest` / `alembic check`
- [ ] Manual / UI verification (attach screenshot if UI changed)

## Risks, Migration & Rollback

- **DB Migration:** None / Backward-compatible (expand-contract)
- **Rollback Plan:** Revert PR / redeploy previous `sha-` image
