# Runbook — BugBoard Lite

## Local app

Requirements: Node.js 22 or newer.

1. From `D:\Projects\bugboard-lite`, install dependencies with `npm ci`.
2. Typecheck: `npm run dev`
3. Build: `npm run build`
4. Run: `npm start`. Leave that terminal open.
5. In a second terminal, verify health. Use `curl.exe` so PowerShell does not treat `curl` as `Invoke-WebRequest`:

```bat
curl.exe -i http://127.0.0.1:3000/health
```

Expect `HTTP/1.1 200 OK` and a body of `{"status":"ok","service":"bugboard-lite"}`.

6. `GET /` returns `BugBoard Lite is running. Try GET /health`.
7. `GET /tasks` returns a JSON array.
8. Stop the server with `Ctrl+C`.

Do not commit `.env`.

## Jenkins on this machine

Start the controller from `D:\Jenkins-Setup`:

```bat
cd /d D:\Jenkins-Setup
java -jar jenkins.war --enable-future-java
```

- UI: http://localhost:8080
- Freestyle job: http://localhost:8080/job/bugboard-lite-freestyle/
- Console for a build: http://localhost:8080/job/bugboard-lite-freestyle/<number>/console

The job checks out `https://github.com/SujalTesting/bugboard-lite.git`, branch `*/main`. It does not use `D:\Projects\bugboard-lite`. Uncommitted local files are not in the build.

Build step (Execute Windows batch command):

```bat
call npm ci
call npm run build
call npm run test:api
call npx playwright test
```

`cmd.exe` is intentional. PowerShell 5 rejects `&&`.

### Where files live

| What | Path |
|---|---|
| Jenkins home | `C:\Users\Shubham\.jenkins` |
| Job config | `C:\Users\Shubham\.jenkins\jobs\bugboard-lite-freestyle\config.xml` |
| Workspace | `C:\Users\Shubham\.jenkins\workspace\bugboard-lite-freestyle` |
| Console log | `C:\Users\Shubham\.jenkins\jobs\bugboard-lite-freestyle\builds\<number>\log` |

Read a failed console from the bottom up and stop at the first non-zero exit. `Finished: SUCCESS` only means the saved batch commands exited 0.

### Baseline already observed

- Build **#1** cloned `main` at `b22502ce` and ran only `npm ci`, then `Finished: SUCCESS`. It did not compile or test.
- Build **#2** is the green baseline: `npm ci`, `tsc`, 3 API tests passed, 2 Playwright tests passed (`4.4s`), `Finished: SUCCESS`. Same commit: `b22502ce73d82c67dbd3be4c22c981242e012201`.

The console line `Running as SYSTEM` is Jenkins' build identity. The process still uses this Windows user: the home directory is `C:\Users\Shubham\.jenkins`.

Never commit `C:\Users\Shubham\.jenkins\secrets\` or any `.env`.

## Stuck port 8080 or 3000

Find the listener, then stop that PID:

```bat
netstat -ano | findstr :8080
netstat -ano | findstr :3000
taskkill /PID <pid> /F
```

- **8080** is Jenkins. After killing it, start `jenkins.war` again from `D:\Jenkins-Setup`.
- **3000** is the app. `tests/api.test.mjs` starts `dist/server.js` on 3000 and kills it when the test finishes. If a run is cancelled, the process can stay up and the next API test exits before it is healthy. Free 3000, then rebuild the job.

## Missing Playwright browsers

This green run did not need a new browser download. If a later build fails with a missing-executable error, install Chromium as the same Windows user that launched Jenkins (browsers are per user):

```bat
npx playwright install chromium
```

Default cache: `%USERPROFILE%\AppData\Local\ms-playwright` (`C:\Users\Shubham\AppData\Local\ms-playwright` on this machine). Override only when `PLAYWRIGHT_BROWSERS_PATH` is set; if it is set, install into that directory or the Jenkins user will not see the browsers.
