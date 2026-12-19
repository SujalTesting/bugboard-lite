# Daily Engineering Log — BugBoard Lite

## Day 1 (2026-12-19) — Dev + DevOps
- **Built:** Repo skeleton, `.gitignore`, `.env.example`, TypeScript config, `/health` HTTP server.
- **Verified:** Typecheck (`npm run dev`), compile (`npm run build`), local `/health` response.
- **Bug / Friction Note:** <write 1 concrete thing that surprised you or failed first try>
- **Next (Day 2):** Add API/unit tests + Playwright smoke spec; intentionally break one to inspect failure output.

## Day 2 (2026-12-19) — Tests
- **Built:** `GET /tasks`, `tests/api.test.mjs`, Playwright smoke spec, and `test:api` / `test:e2e` scripts.
- **Verified:** `npm run build && npm run test:api && npm run test:e2e` exited 0 (3 API tests, 2 e2e). Expecting `201` on `/health` failed the API test and stopped the chain before e2e. Restored `200` and the chain was green again.
- **Bug / Friction Note:** Windows PowerShell 5 rejected that `&&` chain before npm ran: `The token '&&' is not a valid statement separator in this version.` The same command through `cmd /c` worked, and `$LASTEXITCODE` then matched the test runner (`0` green, `1` on the broken assertion). Failure text was `AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: 200 !== 201` at `tests/api.test.mjs:41`, with `actual: 200` and `expected: 201`.