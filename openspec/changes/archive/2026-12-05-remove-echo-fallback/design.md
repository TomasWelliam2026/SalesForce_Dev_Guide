# Design

## Context

`server/server.js` reads `FALLBACK` (`echo` or `silence`, default `silence`). With `echo`:
- `/call` binary frames from an 0.8.x extension go straight back to it;
- `/teams-sound` frames go to every untaken call whose extension sends no caller audio.

`handler` in `/call`'s `ready` and `fallback` in `/operator`'s `ready` report the setting. Neither
`bridge.js` nor `console.js` reads them. The smoke test runs the server with `FALLBACK=echo` and uses
echo for three checks.

## Decisions

1. **Remove the setting, not just the default.** There's no `FALLBACK` constant and no echo branch left.
   Silence needs no code: the server sends nothing, and the extension's engine already writes silence
   whenever no frames are queued. A test-only echo kept behind a flag would still be reachable in
   production, which is what the user asked to rule out.
2. **Keep the fields' shape for compatibility.**
   - `ready.handler` stays, with the value `operator` or `silence`, so an older client that logs it
     still gets a value.
   - `fallback` is dropped from `/operator`'s `ready`, because nothing reads it.
3. **Leftover settings are ignored, not errors.** The production `.env` has `FALLBACK=silence`, and
   refusing to start on it would break a working server for no gain. The installers just stop writing
   the line.
4. **Replacement tests** in `server/test/smoke.js`:
   - **Untaken call:** frames sent on `/call`, and Teams sound sent on `/teams-sound`, bring nothing
     back to the call within 500 ms; `ready.handler` is `silence`.
   - **`bridge.js` round trip:** an operator takes the call and sends a frame. The port must deliver it
     as `audio`, and the bridge's own frame must reach the operator.

## Risks / Trade-offs

- **[Trade-off]** Testing the audio path without an operator is no longer possible. The bench always
  uses an app (or the scripted fake one), so this loses nothing in practice.
