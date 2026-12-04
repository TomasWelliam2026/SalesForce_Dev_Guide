# Proposal

## Why

`FALLBACK=echo` plays an untaken call's sound back into the call. Since 0.9.0 that sound is everything
the Teams tab plays, so in a live meeting on the local test server (2026-12-05) Timur heard himself,
and every other participant would have too. It's a test aid, and in production it would be harmful. It
should not exist at all, not even as an option that stays off.

## What Changes

- **BREAKING (configuration):** the `FALLBACK` setting is removed. A call no operator has taken always
  gets silence, the same as the old default. A `FALLBACK=` line left in an existing `.env` is ignored.
- `server/server.js` loses both echo paths:
  - echoing an 0.8.x extension's `/call` audio;
  - echoing the Teams sound into an untaken call.
- Values the server reports:
  - `/call`'s `ready.handler` is now `operator` or `silence`;
  - `/operator`'s `ready` no longer carries `fallback`;
  - the startup log line no longer prints a fallback.
- New `.env` files from the Windows and Linux installers no longer get a `FALLBACK=silence` line.
- Tests:
  - the two echo tests in `server/test/smoke.js` become one silence test (an untaken call gets
    nothing back);
  - the `bridge.js` round-trip test gets its audio back from a real operator instead of from echo.
- The local test bench (`.claude/launch.json`, `teams-media-measure`'s `test-server.js`, the
  `teams-test-setup` notes) stops setting echo.
- The READMEs and the mock Teams page stop describing echo.

## Capabilities

### New Capabilities
- `untaken-call-audio`: what the server sends into a Teams call that no operator has taken (silence,
  with no echo option).

### Modified Capabilities
<!-- None: no existing main spec describes the fallback. -->

## Impact

- **Code and tests:** `server/server.js`, `server/test/smoke.js`.
- **Installers:** `server/deploy/linux/install.sh`, `server/deploy/windows/install.ps1`.
- **Docs:** `server/README.md`, `teams-auto-answer/README.md`, `teams-auto-answer/test/mock-teams.html`.
- **Test bench:** `.claude/launch.json`, `.claude/skills/teams-media-measure/scripts/test-server.js`,
  `.claude/skills/teams-test-setup/SKILL.md`.
- **Packages:** the server package in `dist/` and `release/`.
- **Deployment:** no action needed. The production `.env` already has `FALLBACK=silence`, which is now
  simply ignored.
- **Not touched:** shell `echo` print commands in scripts; Chrome's acoustic echo cancellation (a
  different thing); the archived change's history.
