# Proposal

## Why

The operator still hears the Teams computer through the JetKVM tab. That leaks the meeting back into the
call as echo (standup on 2026-12-04). Since 2026-12-03 the extension's per-call capture has also lost the
caller after about 6 s in every call: Teams moves the call's playback where the extension's WebRTC hooks
can't see it, so the caller plays out loud on the Teams computer instead. The extension should be the
only path for Teams sound, and it should catch everything Teams plays.

The same overhaul covers three smaller gaps:
- The operator's camera may not show in Teams' own self-view in every case.
- The app can't pause its outgoing audio without also pressing Teams' Mute.
- Neither side shows how loud the Teams audio is, and the app shows no levels at all.

## What Changes

- **Teams sound is captured from the whole tab.** The extension captures everything the Teams tab plays:
  callers, meetings, ringtones and notifications. It uses Chrome tab capture held in an offscreen
  document, and streams the sound live to the server at all times, in or out of a call. Capture keeps
  going when the user switches to another tab (for example Outlook) and when Teams reloads or moves
  media between frames.
- **The Teams computer goes silent.** A captured tab no longer plays to its speakers, and the extension
  doesn't play it back. Nothing reaches JetKVM or a room microphone.
- **One click starts the capture.** Chrome only allows tab capture after the extension is invoked on the
  tab. The side panel, a context-menu item and a keyboard shortcut start it, and the toolbar badge and
  the app both show when it isn't running.
- **The app plays the Teams sound at all times** through a new `/listen` socket on the server. During a
  taken call this stream is the caller's audio. It goes through a local WebRTC loopback, so Chrome's
  echo canceller on the operator's microphone covers it.
- **BREAKING (internal protocol):** the per-call path from Teams to the app is retired. `page-audio.js`
  no longer reads the call's incoming tracks, and no longer sets Teams' players to volume 0, because
  that would silence the capture. `/call` now carries only the app's audio to Teams, plus control
  messages. The server still accepts caller frames from 0.8.x extensions, and the app plays them only
  while no Teams sound stream is live.
- **The outgoing audio clock no longer depends on the page's timers,** which Chrome slows down in
  background tabs. The app's voice keeps going into the call while Teams is a background tab.
- **The operator's camera shows in Teams' own self-view.** The video track Teams gets from its camera
  request carries the operator's camera. Teams' self-view then shows it wherever Teams draws it (any
  frame, any element), and the caller still sees the same video. Today's code swaps the `srcObject` of
  `<video>` elements in the call's own frame only (`showSelfView`, added in 8ebcfe5). This change
  replaces that approach, and the result is checked live in a 1:1 call and in a meeting.
- **New app button: "Send audio" (on/off).** It stops or resumes the app's microphone going to Teams. It
  doesn't press Teams' Mute and doesn't change the app's Mute. The extension's "Your voice" status shows
  a distinct "Held by the app" state instead of an error. Each new call starts with sending on.
- **New level bar in the extension's side panel:** "Teams audio sent", next to the existing "App audio
  received" bar.
- **New level meters in the app:** "From Teams" (incoming, always shown while connected) and "Your
  microphone" (outgoing, labelled Sending / Held / Muted).
- The extension's version becomes 0.9.0. It builds on the uncommitted 0.8.6 work.

## Capabilities

### New Capabilities
- `teams-sound-stream`: capturing everything the Teams tab plays, keeping the Teams computer silent,
  streaming the sound live through the server to every signed-in app, and keeping it running across
  tab switches, reloads and reconnects.
- `operator-camera-self-view`: the operator's camera going into the call and showing in Teams' own
  self-view on the Teams computer.
- `outgoing-audio-hold`: the app's control to hold or send its outgoing audio, separate from Mute.
- `audio-level-meters`: live level displays for Teams audio and the app's audio, in the extension's side
  panel and in the app.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. Existing behaviour is documented only in the READMEs. -->

## Impact

- **Extension (`teams-auto-answer/`):**
  - New `offscreen.html` and `offscreen.js`.
  - `manifest.json`: adds the `tabCapture`, `offscreen`, `contextMenus` and `activeTab` permissions and a
    command; version 0.9.0.
  - `background.js`: starts the capture, shows its status on the badge, routes the level.
  - `page-audio.js`: removes the receiver and the speaker silencing, adds the relay video track and the
    worker clock.
  - `content.js`: call-gone detection no longer uses the caller's level, and adds the hold state.
  - `panel.html`, `panel.js`, `panel.css`: the capture status and the new bar.
  - `README.md` and the tests are updated.
- **Server (`server/server.js`):**
  - New `/teams-sound` socket for the extension, protected by `BRIDGE_TOKEN`.
  - New `/listen` socket for the app, protected by `OPERATOR_TOKEN`.
  - `send-hold` is relayed from the app to the extension.
  - `/healthz` and the call list report Teams sound status.
  - `FALLBACK=echo` echoes the Teams sound into an untaken call.
- **App (`server/public/`):** `index.html`, `console.js` and `console.css` get the Teams sound player
  (loopback), the Send audio button and the two meters. The exe in `release/` is rebuilt.
- **Release artifacts:** the extension zip in `dist/` and `release/`, and the server package.
- **Operations:** after each Chrome start or extension update on the Teams computer, someone must click
  the extension once on the Teams tab. Teams must stay open in its own tab. The Teams computer is
  silent by design.
