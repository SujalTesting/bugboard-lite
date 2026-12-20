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

## Day 3 (2026-12-20) — Jenkins freestyle
- **Built:** Freestyle job `bugboard-lite-freestyle` on local Jenkins (`java -jar jenkins.war --enable-future-java` from `D:\Jenkins-Setup`). Git SCM is `https://github.com/SujalTesting/bugboard-lite.git`, branch `*/main`. Windows batch step: `npm ci`, `npm run build`, `npm run test:api`, `npx playwright test`.
- **Verified:** Build **#2** checked out `b22502ce` into `C:\Users\Shubham\.jenkins\workspace\bugboard-lite-freestyle` and finished `SUCCESS`. `npm ci` and `tsc` succeeded. API tests: 3 passed. Playwright: 2 passed in 4.4s. No extra Chromium install was required. Console: http://localhost:8080/job/bugboard-lite-freestyle/2/console
- **Bug / Friction Note:** Build **#1** also said `Finished: SUCCESS`, but its console stops after `npm ci`. A green Jenkins result only covers the batch commands saved for that build. The job also does not run in `D:\Projects\bugboard-lite`; it tests the commit fetched from GitHub.
