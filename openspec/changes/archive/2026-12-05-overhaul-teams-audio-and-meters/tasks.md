# Tasks

## 1. Server: Teams sound relay, hold relay, compatibility

- [x] 1.1 Add the `/teams-sound` socket to `server/server.js`: a `BRIDGE_TOKEN` hello with a format check, one current source (a new one replaces the old one and is logged), and binary frames fanned out to listeners. Verify with a new `npm test` case: frames sent on `/teams-sound` arrive on `/listen`.
- [x] 1.2 Add the `/listen` socket: an `OPERATOR_TOKEN` hello, a `{type:'teams-sound', live, reason}` message whenever the state changes, and listeners whose `bufferedAmount` is over about 300 ms skipped. Verify with `npm test`: a wrong token is refused, a second listener gets the same frames, and `live` goes false when the source disconnects.
- [x] 1.3 Report `teamsSound` (live, source address, since) in `/healthz` and in the `calls` broadcast. Verify with `npm test` (asserting on `/healthz` JSON) and `curl -s http://127.0.0.1:8080/healthz` on a local run.
- [x] 1.4 Relay `send-hold` from the operator to the call's extension, keep `call.held`, and include `held` in `taken` and on resume. Verify with `npm test`: hold, then a reconnect of the operator socket gets `held: true` back.
- [x] 1.5 Accept `callerAudio: false` in the `/call` hello. With `FALLBACK=echo`, send Teams sound frames to an untaken call's extension. 0.8.x behaviour stays unchanged. Verify with `npm test`: the existing call cases pass, and an echo case gets Teams sound frames.
- [x] 1.6 Document the `/teams-sound` and `/listen` sockets, `teamsSound` health and the echo change in `server/README.md`. Verify that the README's route table matches `ROUTES` in `server.js`.

## 2. Extension: tab capture of Teams sound (offscreen)

- [x] 2.1 Bump `teams-auto-answer/manifest.json` to 0.9.0. Add the `tabCapture`, `offscreen`, `activeTab` and `contextMenus` permissions and a `send-teams-sound` command (Alt+Shift+S). Verify that `chrome://extensions` loads the unpacked extension with no errors.
- [ ] 2.2 Add `offscreen.html` and `offscreen.js`, based on 0.7.0 (`git show 3eba45a:teams-auto-answer/offscreen.js`). Leave out local playback, cap the send buffer at about 300 ms, connect to `/teams-sound`, and report `tab-sound-status` and a 50 ms `teams-level`. Verify against a local server: `/healthz` shows `teamsSound.live: true` while Teams plays a test tone, and the Teams computer's speakers stay silent.
- [x] 2.3 In `background.js`, start the capture from the context menu and the command (the side panel can't: found live, it doesn't count as invoking the extension). Use `getMediaStreamId({ targetTabId })` and only accept Teams hosts. Keep `{tabId, state}` in `storage.session`, follow server URL and token changes, report the capture's state to the server log, and handle the tab closing. Verify live: Alt+Shift+S on the Teams tab starts it, a Teams reload keeps it running, and closing the tab shows "stopped".
- [x] 2.4 Update the badge logic: the voice states take priority during a bridged call, otherwise show amber `SND` while the capture isn't running. Verify by loading the extension without starting the capture (badge shows `SND`), then starting it (badge clears).
- [x] 2.5 Document the one click after each Chrome start, the silent Teams computer, the Outlook-tab behaviour and the new panel section in `teams-auto-answer/README.md`. Verify that the steps in the README work as written on the test bench.

## 3. Extension: page-audio.js without the caller receiver

- [x] 3.1 Remove `createReceiver`, `similarity`, `spread`, the caller `framer` path, `silenceSpeakers`/`restoreSpeakers` and the players' volume handling. Keep connection tracking, outgoing audio injection, mute and video. Verify on `test/mock-teams.html` that the bridge starts, the app's audio reaches the outgoing track, and no Teams player's volume changes.
- [x] 3.2 Add the incoming-track clock: one `MediaStreamTrackProcessor` on a live remote audio track that ticks `trackEngine`, moves to another track when that one ends, and keeps the timer as a backup. Verify with a new `test/background-clock.html`: with the page hidden, the outgoing track gets 50 frames per second ±2 for 30 s.
- [x] 3.3 Report `inPackets` per second in the voice report, and keep a slimmed stall note (connections, directions, packets/s, frames) when inbound packets stop. Verify on the mock page: stopping the fake remote track logs the note, and `inPackets` drops to 0.
- [x] 3.4 In `content.js`, base call-gone on the Leave button being gone for 10 s and `inPackets` at 0 for 10 s, replacing the caller-level check from 0.8.6. Stop sending caller frames on `/call`, and send `callerAudio: false` in the hello (`bridge.js`). Verify with `test/chrome-shim.js` and the mock page: the bridge ends 10 s after the Leave button disappears with no packets, and not while packets continue.
- [x] 3.5 Retire `test/receiver-alone.html` and `test/caller-copies.html`. Rewrite `test/speaker-silence.html` to check that Teams' players keep their volume during a bridge. Verify that the rewritten test passes on `node test/serve.js 8765`.

## 4. Extension: operator camera in Teams' self-view

- [x] 4.1 Replace `placeholderVideoTrack` with the relay video source: one `MediaStreamTrackGenerator('video')`, black frames at 15 fps, and a clone for each Teams camera request. Verify on the mock page that `getUserMedia({video:true})` returns a live track whose frames are black.
- [x] 4.2 On the operator's track arriving, feed its frames into the relay generator, and go back to black on `stopVideo()`. `applyVideo()` injects the relay track, `sendrecv` is kept, and directions are restored on stop. Verify on the mock page: a fake operator track (coloured canvas) shows up in a `<video>` playing Teams' camera clone, and goes back to black after stop.
- [x] 4.3 Remove the `showSelfView()` `srcObject` swap. Keep `transform: none` on `<video>` elements that play a relay clone. Verify on the mock page that the computed transform is `none` while sending and is restored after.
- [x] 4.4 Run a live check with the `teams-meeting-test` skill (meeting) and the `teams-call-test` skill (1:1 call): Sisu's self-view (`data-tid="calling-stream"`) shows the operator's camera, not mirrored, matching Eric's view, and follows layout changes within 2 s. Record the result in the notes file.
- [x] 4.5 Report a "Safe Job camera" and "Safe Job microphone" from `enumerateDevices()` when the computer has none of that kind (found live: with no camera, Teams greys out its Camera button and never shows a self-view). Verify live on Sisu (no camera): Teams' Camera button is enabled, the app's camera turns it on, and both Sisu's self-view and Eric see the app's camera.

## 5. Extension: side panel Teams audio bar and held state

- [x] 5.1 Factor the meter drawing in `panel.js` into a reusable function, and add the "Teams audio" section (state, captured tab, start hint) with a "Teams audio sent" bar fed by `teams-level`. Verify with the panel open on the bench: the bar moves with Teams sound, says "not capturing" before the click, and says "not reaching the server" with the server stopped.
- [x] 5.2 Pass `send-hold` through `content.js` to `page-audio.js`, add `held` to the voice report, and add a `held` state to `background.js` (grey `HOLD` badge) and `panel.js` ("Held by the app", also on the App audio bar). Verify on the bench: holding in the app shows HOLD within 2 s, and Teams' Mute button doesn't change.

## 6. App: Teams sound, Send audio, meters

- [x] 6.1 Add the `/listen` client to `server/public/console.js`: connect after sign-in, reconnect, a jitter buffer (150 ms start, quiet-frame catch-up above 400 ms), an AudioContext → MediaStreamDestination → local `RTCPeerConnection` loopback → `<audio>` element following the Krisp speaker choice. Verify on a local server with the smoke test's fake source: a tone sent on `/teams-sound` plays in the app within 500 ms.
- [x] 6.2 Play the caller once: while Teams sound is live (a frame within 1 s), count `/operator` caller frames but don't play them. Verify on a local server: with both streams fed, only the Teams sound plays (`audio.played` stays 0), and with `/teams-sound` stopped the call frames play.
- [x] 6.3 Add the Send audio toggle (`index.html` and `console.js`): gate `keepMic` on `held`, send `send-hold`, reset to on for a new call, restore from `taken` on resume, and leave Mute alone. Verify on the bench: the caller stops hearing the operator, Teams stays unmuted, and the next call starts with sending on.
- [x] 6.4 Add the "From Teams" and "Your microphone" meters (`index.html`, `console.css`, `console.js`), using the panel's drawing model, Sending/Held/Muted labels, a 2 s clip marker and the Teams-sound-unavailable notice. Verify in the app on the bench: both meters move, the labels follow Mute and Send audio, and a 0 dBFS test tone shows the clip marker.
- [x] 6.5 Show the server's `teamsSound` status in the app's Connection panel. Verify by stopping the capture on the bench: the app says to click the extension on the Teams computer within 3 s.

## 7. Integration checks, packaging and notes

- [ ] 7.1 Live bench, Outlook switch: take a call from Eric, switch Sisu's Chrome to a separate Outlook tab for 3 minutes, and measure with `teams-media-measure` that the caller reaches the app and the operator reaches Eric with no dropout over 100 ms, and that the Teams computer is silent.
- [ ] 7.2 Live bench, scope: with no call taken, confirm the app hears the ringtone of an incoming call and the audio of a meeting nobody has taken. Check echo on speakers: a tone played by Eric doesn't come back from the operator's outgoing audio above the noise floor.
- [x] 7.3 Rebuild the release artifacts (the extension zip in `dist/` and `release/`, the server package, the operator exe) and verify that each opens or installs: load the unpacked zip, `npm run package`, and the exe starts.
- [x] 7.4 Add lines for the overhaul, the verification results and anything still open to `C:\Users\root\.claude\notes\teams-call-response.md`.

## Open at archive (2026-12-05, archived at the user's request)

These three tasks stay unchecked: the test bench couldn't finish them. Nothing found is missing from the code.
- 2.2: the Teams computer staying silent while captured wasn't confirmed by ear. Everything else in 2.2 was verified live.
- 7.1: in 3.5 minutes with an Outlook tab in front, both directions held (Teams sound to the app at 50 frames/s, worst gap 52 ms). One 40 s window had 5.9% of the audio concealed at Eric's side, with no cause found. Retest on the real Teams computer.
- 7.2: Teams web on Sisu played no ringtone into the tab (the capture was digital silence while it rang; the app's own ringer still rang). Audio of a call nobody had taken did reach the app. Echo on speakers is untested: Sisu has no microphone.
- Seen in passing, outside this change: a Meet-now invite into a meeting doesn't ring in the app, because `detector.js` only knows call notifications.

## Workflow follow-up

- Run `openspec-verify-change` and fix any gaps it finds.
- Archive with `openspec-archive-change` after verification.
- Commit only when the user asks: stage specific paths, never `git add .`.
