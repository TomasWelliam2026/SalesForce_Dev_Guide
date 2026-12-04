# Tasks

## 1. Server

- [x] 1.1 In `server/server.js`, remove `FALLBACK` and both echo branches. Report `handler: 'operator' | 'silence'`, drop `fallback` from `/operator`'s `ready`, and remove the fallback from the startup log and the header comment. Verify that `grep -ni "fallback\|echo" server/server.js` finds nothing about the echo fallback.
- [x] 1.2 In `server/test/smoke.js`, start the server without `FALLBACK`. Replace the two echo tests with an untaken-call silence test (nothing comes back within 500 ms on `/call` or from `/teams-sound`; handler `silence`; `FALLBACK=echo` in the environment changes nothing). Make the `bridge.js` round trip go through a real operator. Verify that `npm test` passes.
- [x] 1.3 Remove the `FALLBACK=silence` line from new `.env` files in `server/deploy/linux/install.sh` and `server/deploy/windows/install.ps1`. Verify with `bash -n` on the shell script and a PowerShell parse of the `.ps1`.

## 2. Docs and test bench

- [x] 2.1 Update `server/README.md` (the "Nobody takes it" item, the settings table, the protocol's `handler`, the test description), `teams-auto-answer/README.md` and `teams-auto-answer/test/mock-teams.html` to describe silence for untaken calls. Verify that `grep -rni "FALLBACK\|echo fallback\|echoed" server/README.md teams-auto-answer` finds no echo-fallback mention.
- [x] 2.2 Remove `FALLBACK` from `.claude/launch.json` and `.claude/skills/teams-media-measure/scripts/test-server.js`, and fix the `teams-test-setup` note. Restart the local `bridge-server` and verify that `/healthz` answers and its log line has no fallback.

## 3. Packaging

- [x] 3.1 Rebuild the server package (`npm run package`) and copy it to `release/`. Verify that the packaged `server.js` contains no `FALLBACK`.

## Workflow follow-up

- Verify with `openspec-verify-change`, then archive with `openspec-archive-change`.
- Commit only when the user asks: stage named paths only.
