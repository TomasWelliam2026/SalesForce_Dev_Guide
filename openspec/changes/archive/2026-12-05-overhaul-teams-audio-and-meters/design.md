# Design

## Context

Today Teams sound reaches the operator by two routes:

- **Per call, through the extension.** `page-audio.js` (in the page's own JavaScript world) hooks every
  `RTCPeerConnection`. Once a call is bridged, `createReceiver` reads the call's incoming tracks, removes
  duplicates and sends 20 ms PCM frames. They go `content.js` → `bridge.js` port → background → `/call`
  → server → `/operator` → app. Before it was answered, and outside calls, nothing is sent.
- **Everything else, through the JetKVM tab.** JetKVM carries the Teams computer's speakers, so the
  operator hears it there.

Since 2026-12-03 the per-call route goes silent after about 6 s. The stall log shows the bridged
connection at 0 packets/s and "Teams players: none", while Teams plays the caller out loud somewhere
the hooks don't reach. During the bridge, `silenceSpeakers()` sets every Teams player it can find to
volume 0.

Extension 0.7.0 (commit 3eba45a) already streamed the whole tab's sound: tab capture in an offscreen
document, a `/tab-sound` socket and a `/listen` socket. It was dropped in the blanket revert 21ea86d,
not because it failed. It played the sound back locally and kept the per-call caller audio alongside
it.

Camera control: the app offers WebRTC video. `page-audio.js` answers it, and swaps the operator's track
onto Teams' video sender. `showSelfView()` then points `<video>` elements in that same document at the
operator's track. Teams' camera request gets a black canvas track (`placeholderVideoTrack`).

The protocol format is PCM s16le, mono, 16 kHz, in 20 ms frames (`FORMAT` in `bridge.js` and
`server.js`).

## Goals / Non-Goals

**Goals:**
- Tab capture becomes the single source of Teams sound for the app.
- `/call` keeps working unchanged for 0.8.x extensions, so the server and the app can be deployed first.
- No new dependencies, keeping the code style plain JS with no build step.

**Non-Goals:**
- No change to the wire format (16 kHz PCM). A wider-band codec could come later.
- No automatic start of the capture without a click: Chrome doesn't allow it for extensions.
- No capture of an Outlook tab. Teams runs in its own tab; Outlook is only switched to.
- No change to ring detection, answering, End call, Hand back or the camera background effects.

## Decisions

### 1. Capture the tab, not the WebRTC tracks
`chrome.tabCapture.getMediaStreamId({ targetTabId })` in the background worker. The stream is opened in
an offscreen document (reason `USER_MEDIA`), read with `MediaStreamTrackProcessor`, downmixed,
low-passed at 7 kHz, resampled to 16 kHz and framed. This is the 0.7.0 `offscreen.js` pipeline. Unlike
0.7.0, nothing is played back, so the Teams computer is silent: Chrome takes a captured tab's sound off
the speakers.
- *Alternatives:*
  - Extend the WebRTC hooks to more frames and hosts. This still misses ringtones and notifications, and
    breaks whenever Teams moves playback again.
  - `captureStream()` on Teams' media elements. That misses Web Audio playback, and needs CORS for
    `src` audio.
- The capture starts from two places, each of which counts as invoking the extension on the tab:
  - A context-menu item, "Send Teams sound to Safe Job".
  - A command, Alt+Shift+S.
- *Found live (2026-12-05):* opening the side panel (it opens on the toolbar icon click) and a button in
  it do **not** count. Chrome answers "Extension has not been invoked for the current page (see activeTab
  permission)". The panel only shows the state and how to start it.
- *Also found live:* the menu item started the capture every time; Alt+Shift+S only sometimes (no
  cause found). The instructions lead with the menu item.
- Invoking it on a tab that isn't Teams says so and does nothing.
- One tab is captured at a time. Invoking it on another Teams tab moves the capture there.
- The capture follows its tab across reloads and navigations. It ends when the tab closes, Chrome
  stops it, or the extension reloads. The background stores `{ tabId, state }` in `storage.session`.

### 2. Separate sockets: `/teams-sound` in, `/listen` out
- **`/teams-sound` (extension → server).** Hello `{ token: BRIDGE_TOKEN, client, format }`, then binary
  frames. The server keeps one current source: a new one replaces the old, and the replacement is
  logged.
- **`/listen` (app → server).** Hello `{ token: OPERATOR_TOKEN }`. The server fans every frame out to
  every listener. It skips a listener whose `bufferedAmount` exceeds about 300 ms of audio, so nothing
  queues. It sends JSON `{ type: 'teams-sound', live, reason }` on changes, and reports `teamsSound` in
  `/healthz` and in the `calls` broadcast.
- The extension side drops frames when its own `bufferedAmount` exceeds about 300 ms (0.7.0 allowed
  2 s, which breaks the 500 ms latency target).
- Nothing is stored.
- *Alternative:* multiplexing onto `/operator`. Rejected: `/operator` binary frames are the call's
  numbered audio, with resume and replay accounting (`have`, `rewind`). Mixing a live, unnumbered stream
  in would corrupt those counts.

### 3. The app plays Teams sound through a WebRTC loopback
- `/listen` frames go into a jitter buffer: 150 ms start depth; above 400 ms waiting, quiet frames are
  dropped, never speech (same rule as `play()`).
- From there they go through an `AudioContext` → `MediaStreamDestination` → a local
  `RTCPeerConnection` pair → an `<audio>` element.
- The `<audio>` element follows the Krisp speaker choice (`setSinkId`).
- Chrome's echo canceller uses audio rendered from WebRTC as its reference, so the operator's
  microphone (`echoCancellation: true`, already set in `RAW_AUDIO`) removes the Teams sound even on
  speakers.
- *Alternative:* plain `AudioContext.destination`. Simpler, but Chrome's echo canceller may not
  reference it, which is how the echo on 2026-12-04 happened (that echo came through the JetKVM tab).
- **Playing the caller once.** While the Teams sound is live (a frame within the last 1 s), binary
  caller frames on `/operator` are counted (`have`) but not played. With no Teams sound (a 0.8.x
  extension), they play as before.
- The app's `AudioContext` for Teams sound is created at sign-in, and unlocked by the existing
  `unlockSound()` click handling.

### 4. `page-audio.js` stops reading the caller's audio
- **Removed:**
  - `createReceiver` (duplicate detection, mixing, `revive`).
  - `silenceSpeakers` and `restoreSpeakers`: volume 0 would silence the tab capture too.
  - The audio-reading parts of `checkStall`.
  - `similarity`, `spread` and the `framer` for caller audio.
- **Kept:** connection tracking, frame hooking, outgoing audio injection, mute, video.
- **For `content.js`'s call-gone check:** the voice report sends `inPackets`, the incoming audio packets
  per second on the bridged connections, read with `getStats`. This replaces the caller-level check
  from 0.8.6: the call is gone when the Leave button has been gone for 10 s and `inPackets` is 0 for
  10 s.
- A short stall note (connections, directions, packets/s, frames) is still logged when inbound packets
  stop. This keeps the diagnostics that found the Dec 3 problem.
- Version 0.9.0 doesn't send caller frames on `/call`. The extension's `hello` states this with
  `callerAudio: false`, so the server and the app know not to expect them.

### 5. Clocking the outgoing audio in a background tab
`trackEngine.tick()` is driven today by the caller's incoming frames, with a 20 ms `setInterval` as a
backup. In a background tab Chrome can throttle that timer to about 1 s, giving 1 s bursts, but tick's
catch-up of up to 50 frames hides the gap only partly.
- **Decision:** keep one `MediaStreamTrackProcessor` on a live incoming audio track of the bridged
  connection purely as a clock. It reads and closes `AudioData` with no processing, and `tick()` runs
  on each chunk. Its delivery is paced by the audio pipeline, not by timers. When the track ends, the
  clock moves to another live track. The timer stays as a last resort.
- A tab being captured is also kept from being frozen. The verify step measures dropouts with the
  Teams tab in the background for 60 s, against the spec's 100 ms target.
- *Alternatives:*
  - A Worker-driven tick: Teams' CSP may block `blob:` workers in the page world.
  - An `AudioWorklet` clock: the page's `AudioContext` stays suspended without a click on an unattended
    computer.

### 6. Self-view: Teams' own camera track carries the operator's video
- `placeholderVideoTrack` is replaced by a **relay video source**: one `MediaStreamTrackGenerator`
  (`kind: 'video'`), with a clone handed to each Teams camera request.
- It writes black `VideoFrame`s at 15 fps while no operator video is present. Once the operator's track
  arrives (`vpc.ontrack`), a `MediaStreamTrackProcessor` on that track feeds its frames into the
  generator instead, and black resumes when the operator stops.
- Teams' self-view plays the track Teams got from its camera request, so it shows the operator wherever
  and however Teams renders it. Teams' own video sender sends the same picture.
- `applyVideo()` still injects into every bridged connection's video transceiver (and forces
  `sendrecv`). It now injects the relay track rather than the raw operator track, so both paths carry
  one source.
- `showSelfView()`'s `srcObject` swap is removed. A small style pass keeps `transform: none` on
  `<video>` elements whose track is one of the relay clones, so the self-view isn't mirrored, matching
  the far end.
- `stopVideo()` keeps reverting transceiver directions, to avoid a frozen frame at the far end.
- *Alternative:* keep the swap and extend it to every frame. It still misses canvas or WebGL rendering,
  and fights Teams' re-renders on a 500 ms timer.
- **A virtual camera where there's no camera.** *Found live (2026-12-05):* on a computer with no camera,
  Teams greys out its Camera button and never asks for a camera. Its self-view then never exists, and
  `content.js` can't turn Teams' camera on, so the far end gets no video either. `enumerateDevices()` is
  patched to add a "Safe Job camera" (and a "Safe Job microphone") when the real list has none of that
  kind, shaped like an `InputDeviceInfo`, including `getCapabilities()`. Asking for it goes through
  `relayMedia` like any request.
  - This was tried on 2026-11-23 (9004bcb) and reverted the same day (9b3fbe1), with no reason given.
    That version had empty labels and no `getCapabilities()`. It's verified live this time.

### 7. Send audio (hold) is gated in the app; the extension is told for display only
- **In the app:** `held` gates `keepMic()` in the capture path, like `muted`. No frames are produced
  while held, so nothing is queued and resuming has no backlog. The extension's engine fills gaps
  with silence already.
- **Messages:** `{ type: 'send-hold', held }` goes app → server → extension (`call.held`, kept for
  resume, included in `taken`) → `content.js` → `page-audio.js`.
- **In the voice report:** `held` gives the new background state `held`: grey badge `HOLD`, side panel
  "Held by the app".
- `held` never reaches Teams' Mute button or `appMuted`.
- A new call starts with `held = false`, and a resumed call takes `held` from `taken`.
- *Alternative:* send silence frames while held. That costs bandwidth and makes "arriving" ambiguous in
  the indicator.

### 8. Meters share one drawing model
- The side panel's existing meter logic (−60 dBFS floor, 150 ms hold, 30 dB/s fall, 1.5 s peak hold)
  becomes a small reusable function in `panel.js`, used by two bars.
- **Teams sound level:** `offscreen.js` computes the RMS of each 20 ms frame, and sends the loudest per
  50 ms as `{ type: 'teams-level', db, sending }` with `runtime.sendMessage`. With the panel closed,
  nobody listens and the message is dropped.
- **App:** the same model, ported into `console.js`.
  - "From Teams" is fed by `/listen` frames.
  - "Your microphone" is fed in `toPcm` before the hold and mute gates. Its label comes from
    `muted` and `held`.
  - Clipping is a frame peak of 32767 or more, shown as a red marker held for 2 s.
- Meters draw on `requestAnimationFrame` and stop while hidden.

### 9. Status and badge
- Background state for Teams sound: `off` (never started or stopped), `connecting`, `sending` or
  `error`.
- **Badge:** during a bridged call it keeps the voice states (ON, MUTE, HOLD, !). Otherwise it shows
  `SND` in amber when the capture isn't running, and nothing when it's sending.
- The side panel's new "Teams audio" section shows the state, the captured tab's title, and the start
  instructions.
- The app shows the server's `teamsSound` status in the Connection panel and on the From Teams meter.

### 10. `FALLBACK=echo` uses the Teams sound
For an untaken call with `FALLBACK=echo`, the server sends that call's extension the current Teams
sound frames instead of echoing `/call` input, which a 0.9.0 extension no longer sends. `silence` is
unchanged.

## Risks / Trade-offs

- **The capture needs a click after every Chrome start or extension update.** Mitigation: an amber
  `SND` badge, a side panel prompt, and an app notice ("click the extension on the Teams computer"),
  plus a README step. The extension's `onInstalled` reload of Teams tabs already happens at that moment.
- **Teams computer is silent, so a person sitting there hears nothing.** This is intended (the user
  chose it). The README says so. Stopping the capture from the side panel restores local sound.
- **Background throttling of the Teams tab.** Mitigation: the incoming-track clock (decision 5) and a
  measured verify step. If dropouts remain, fall back to a Worker clock, which needs a check of
  Teams' CSP.
- **Echo canceller coverage through the loopback** is an assumption to measure. The verify step plays
  a known tone from Teams on speakers, and checks the operator's outgoing audio (`teams-media-measure`).
- **Only one tab is captured.** Mitigation: the side panel names the captured tab, and invoking the
  extension on another Teams tab moves the capture.
- **Relay video generator cost** (decoding and re-encoding frames in the page). Mitigation: 640x480 at
  15 fps, as the operator already sends.
- **Two linked Teams computers** (seen before) would fight over `/teams-sound`: the last one connected
  wins, and it's logged. The notes already say only one should have this token.
- **Bandwidth:** 32 KB/s per listener and 32 KB/s in, continuously. This is acceptable for the VPS.
- **Privacy:** all Teams sound streams continuously. It's relayed in memory only, never written,
  same as call audio today.

## Migration Plan

1. Deploy the server: new sockets, the compatible `/call`, `send-hold` relay, health. 0.8.x extensions
   keep working.
2. Ship the app (web and the `release/` exe). With no Teams sound live, it falls back to call-bridge
   audio.
3. Install extension 0.9.0 on the Teams computer (zip in `release/`). Open the side panel on the Teams
   tab once. Confirm `SND` is gone and the app's From Teams meter moves.
4. Tell the operator to stop listening through the JetKVM tab, and to mute that tab.
5. **Rollback:** reinstall the 0.8.6 zip. The server and the app keep working with it (decision 3's
   fallback).

## Open Questions

- Whether Chrome also exempts a captured tab from timer throttling on this Chrome version. This only
  changes how much the fallback timer matters, not the design. It's measured in verification.
