# Teams Call Answerer

A Chrome / Edge extension (Manifest V3) for the **Teams computer**: it links Teams web to your Call Bridge
server, so calls are answered and talked on from the **Call Bridge app** on another computer
(the server and the app are in [`../server`](../server/README.md)).

- Every Teams call that rings here also rings in the app. **Answer** / **Decline** there presses Teams' own button here.
- **Everything the Teams tab plays** (callers, meetings, ringtones, notifications) is sent to the server
  all the time, in or out of a call, and every signed-in app plays it. This computer stays silent
  meanwhile, so nothing is heard twice or picked up by a microphone in the room (or JetKVM).
- Once a call is answered (in the app, by a person clicking Teams' Accept here, or by joining a meeting),
  the app's microphone goes to the caller in place of this computer's.
- **Mute**, **camera control** and **End call** in the app act on Teams here. The app's **Send audio**
  switch holds its voice without muting Teams.

Its side panel shows the connection settings and two audio sections, each just a live level bar
with one state word beside it (nothing is drawn on the Teams page). Hovering the word shows the reason
in full.

- **Teams audio**: the Teams tab's sound as it's sent (offscreen.js measures every 20 ms frame and sends
  the loudest of each 50 ms). The word is **Sending** when all is well. Otherwise it's **Not sent** (the
  hover text says how to start), **Connecting**, **Not reaching server** (captured, but the connection
  is down) or **No signal**. A switch on the heading turns the sending on and off (see Teams audio below).
- **Your voice**: the Call Bridge app's audio as this extension receives it (content.js, the same way).
  The word is **Receiving** when the voice arrives and goes into the call. Otherwise it's **No call**,
  **Held** (the app's Send audio is off), **Muted**, **Not reaching caller** or **No signal**.
- The toolbar icon's badge shows the same:
  **ON** (green) while the voice goes out to the caller, **HOLD** (grey) while the app holds it,
  **MUTE** (grey) while muted, **!** (red) when nothing arrives from the app, or when it arrives but
  Teams sends no audio packets to the caller. page-audio.js measures it once a second: the app's frames
  that arrived, those written into the call's outgoing track, their loudness, and the audio packets that
  track's sender sent. Outside a call the badge shows **SND** (amber) while the Teams tab's sound isn't
  being sent.

Everything else about calls is recorded in the server's log.

> Works with Teams **in the browser** only (teams.microsoft.com, teams.cloud.microsoft, teams.live.com).
> The Teams desktop app can't load browser extensions.

## Install

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select this `teams-auto-answer` folder.
4. Open Teams in a tab (Teams tabs that were already open reload by themselves).
5. In the Teams tab, allow the microphone when the browser asks, so a permission prompt never holds up a call.
6. Click the extension's toolbar icon on the Teams tab: the side panel opens and **Teams audio** starts (see below).

## Connecting to the server

Click the extension's toolbar icon: its side panel opens on the right. Enter the **Server URL**
(`wss://your-server/call`; `wss://your-server`, `wss://your-server/` and `https://your-server` work too)
and the **Access token** (`BRIDGE_TOKEN` from `server\.env` on the server; see
**Server URL and tokens** in [`server/README.md`](../server/README.md)). That's the whole setup: the
extension connects as soon as both are valid, and the status shows **Not set up**, **Connecting…**,
**Connected** or **Disconnected** (with the reason; it keeps retrying).
The token is stored only on this computer (`chrome.storage.local`), not synced.

**Setting up a Teams computer without typing secrets:** put a `bridge-config.json` next to `manifest.json`:

```json
{ "serverUrl": "wss://your-server/call", "token": "<BRIDGE_TOKEN>" }
```

The extension applies it when it's installed or reloaded. The file is git-ignored because it holds a secret.

## Teams audio

Everything the Teams tab plays goes to the server, and from there to every signed-in Safe Job app, all
the time: the caller and everyone else in a call or meeting, ringtones, notifications. That is how the
operator hears Teams; nothing has to be listened to through JetKVM any more.

- **Starting it takes one click on the Teams tab.** Chrome only lets an extension capture a tab after
  someone invoked it there. Clicking the extension's toolbar icon on the Teams tab does that: the side panel
  opens and sending starts. The right-click item **Send Teams sound to Safe Job** and **Alt+Shift+S** do it
  too (the shortcut proved unreliable in testing). A click inside the side panel alone doesn't count, but
  after the toolbar click the panel's switch can turn the sending on and off, until the Teams page reloads.
  If Chrome refuses, the switch stays off and its word's hover text says to click the toolbar icon again.
  This is needed again after every Chrome start or extension update; until then the badge shows **SND**
  and the app says Teams sound isn't available.
- **This computer is silent while it's sent.** Chrome takes a captured tab's sound off the speakers, and the
  extension doesn't play it back. Turning the side panel's switch off gives this computer its sound back
  (and the app stops hearing Teams). Off is remembered: the toolbar icon then only opens the panel until
  the switch is turned on again.
- **It keeps going in the background.** Working in another tab or window (Outlook, say), Teams reloading,
  or Teams moving a call's media between its frames doesn't interrupt it. It stops when the Teams tab is
  closed. Teams must run in its own tab: one tab is captured at a time, and invoking the extension on
  another Teams tab moves the capture there.
- It's live only: the extension and the server drop what can't be sent within about 300 ms, so the app is
  never behind. Nothing is stored.

## What happens on a call

The bridge starts when a person answers: **Answer in the Call Bridge app**, or a click on **Teams' own
Accept button** here. A click the extension makes by itself never starts it, and Decline doesn't either.
**Meetings** have no ring: the bridge starts when Teams' in-call toolbar (Leave + Mic) appears, however
the meeting was joined.

- The caller is heard in the app through **Teams audio** (above), not through the bridge.
- What the server sends back (the app's microphone) replaces this computer's microphone in the call.
  The app's **Send audio** switch stops it without muting Teams: Teams here still shows unmuted, and the
  side panel's Your voice shows **Held**.
- Teams' players here keep their volume (the tab capture needs Teams to keep playing); the tab itself is
  never muted either.
- **Mute is shared.** Mute in the app presses Teams' **Mute mic** here, and Teams' Mute here mutes the
  bridge and shows in the app. If this computer has no microphone, the app's Mute alone decides.
- **Take full control (camera)** in the app puts that computer's camera into the call in place of this
  one's, and turns Teams' Camera button on (and back off, if the extension turned it on).
- **End call** in the app presses Teams' Leave/Hang up here; **Hand back to Teams computer** only stops
  the bridge, and this computer's microphone goes back into the call. If the Leave button has gone 5 s
  later but Teams kept the call's connection open, the bridge ends anyway; if the call is still on (or
  there was no button to press), the server log says so.

The bridge stops, and Teams gets its microphone back, when the call ends or the app hands it back.
Teams sometimes keeps a call's connection open after the call has ended (seen in Teams inside Outlook),
so the call also counts as ended once its Leave button, shown earlier in the same page, has been gone
for 10 s with no audio packets coming in from the caller all that time.
Connection drops of up to a minute, including a server restart, don't lose any of the app's audio: the
last minute is kept and sent again (see the server README, "No audio lost").

> **Consent.** The bridge sends other people's voices to a server. In many places, including several US states and the EU,
> everyone on the call must be told, or must agree, before a call is recorded or relayed. Your organization's Teams policy
> may also forbid it. Tell callers, for example with a greeting from the server, and check the rules that apply to you.

### Teams' media comes from the relay, not this computer's devices

This computer's camera and microphones aren't used. When Teams asks for a camera or microphone, the
extension answers at once with its own tracks, so Teams always sets up sending audio and video, whatever
devices this computer has and whatever other extensions (noise removers) would do with a real device:

- **Audio:** an inaudible track; the bridge puts the server's audio (the app's voice) on Teams' audio
  sender in its place.
- **Video:** the relay video track: black frames, or the Call Bridge app's camera while it's sent. Teams
  plays that same track in its own "you" tile, so the tile shows the app's camera wherever Teams draws it,
  and the bridge also puts it on every video sender of the call.
- **No camera or microphone here:** Teams would grey out its Camera (or Mic) button and never ask for one,
  so its "you" tile could never show the app's camera. Teams is shown a **Safe Job camera** (and **Safe
  Job microphone**) in their place; asking for it gets the relay's track like any other request.

Neither is filtered or processed by the extension.

Teams' camera on this computer follows the app's camera exactly: on while the app sends its camera,
off at all other times, from the pre-join screen on (it's switched back off if turned on here).

The app controls this computer's voice entirely: its Mute decides whether the caller hears it, and
Teams' Mute button here is pressed to match, so the others see the right state (Teams may join
muted; it's unmuted to match the app). Pressing Teams' Mute here is switched back; it never silences
the app. Teams' "you" tile shows the app's camera, unmirrored, exactly as the other side sees it, and
black when the app's camera is off.

## How it works

`offscreen.js` (the extension's offscreen page, started by `background.js` with a stream id from
`chrome.tabCapture`) holds the capture of the Teams tab: it reads it (`MediaStreamTrackProcessor`),
resamples it to 16 kHz and sends it to the server's `/teams-sound` all the time. It plays nothing, which is
what keeps this computer silent. Until 0.9.0 the caller was read from the call's WebRTC tracks instead;
that lost the caller whenever Teams played the call somewhere those tracks couldn't be followed (every call
from 2026-12-03 on), and never covered ringtones or meetings nobody had taken.

`page-audio.js` runs in Teams' own page context from the first moment, to see the WebRTC connections
Teams creates. Chrome runs it in every frame that shows a Teams page, but not in blank helper frames
(about:blank, srcdoc, blob:). Teams can create a call's connection with such a frame's own
`RTCPeerConnection`, so the script also patches every same-origin helper frame the page opens: when it's
inserted, when its window is asked for, and again after it loads. It does nothing until armed. Then it swaps
the outgoing microphone track (`RTCRtpSender.replaceTrack`) for one that plays the server audio
(`MediaStreamTrackGenerator`, which needs no click in the page), on every connection of the call,
including ones Teams adds mid-call. That track is clocked by one of the call's incoming audio tracks, which
Chrome delivers every 10-20 ms even while the tab is in the background (timers can be slowed to once a
second there). It counts the call's incoming audio packets once a second. What it notices goes to the
server log: a connection Teams adds to the call (and where it was made), Teams renegotiating a connection
so that it no longer brings the caller's audio in, and, when no audio packets come in for 2 s while the
call goes on, each connection's state, where it was made, how its audio was negotiated (both ways, with
the far end's stream ids), Teams' players, the page's frames (and whether connections in them can be
seen), and whether the page is in the background.

`content.js` finds ringing calls, presses Teams' buttons for the app, relays the audio to the background
worker (which holds the WebSocket, `bridge.js`), and decides *when* to arm: a trusted press on a detected
call's Accept button (`personAnswered()`), the app answering (`remote-answer`), or, for a meeting,
`checkMeetingJoin()` noticing the in-call toolbar. A 1:1 call's Leave button is `data-tid="hangup-button"`;
a meeting's is `"hangup-main-btn"`, and as a participant (not the organizer) it has only its label; a
meeting's Mic/Camera buttons also drop `data-tid`. So `callUiActive()` pairs the Leave button with a second,
tid-based signal (`[data-tid="microphone-button"], [data-tid="camera-button"], [data-tid="myself-video-more-menu"]`)
to confirm it's really a call toolbar. It re-checks every scan until the bridge is up, so it also
self-heals if the bridge drops while the meeting continues.

Camera control travels over a direct WebRTC connection to the app (signaled through the server), which
needs the server's TURN relay (`server/turn-server.js`) to cross networks; see
[`server/README.md`](../server/README.md#camera-control). `page-audio.js` answers that offer and feeds the
app's camera into the relay video track (the one Teams got as its camera), and puts that track on the
call's video senders, forcing the transceiver to `sendrecv` first if Teams had it `recvonly` or hadn't
negotiated video at all. Stopping goes back to black and puts back the previous track and direction (a
`null` track alone would leave the far end showing a frozen frame).

**Detecting a ringing call.** Teams' markup changes often, so the extension doesn't rely on class names.
It looks for visible buttons whose accessible name (`aria-label`, `title`, `data-tid` or text) looks like
*accept/answer (audio/video)* or *decline*, then walks up from each to a small container (a few buttons,
short text) that mentions an incoming call ("Incoming call from …", "… is calling you", a `data-tid` with
`call-toast`). This keeps it from pressing other "Accept" buttons, such as meeting invites or file transfers.

## Files

| File | Purpose |
|---|---|
| `manifest.json` | Permissions and content-script matches |
| `detector.js` | Finds ringing calls and their Accept/Decline buttons (no Chrome APIs) |
| `content.js` | Runs in Teams: reports rings, presses buttons for the app, arms the bridge, shares mute/camera, relays the app's audio |
| `page-audio.js` | Runs in the page's own context: swaps the mic track, gives Teams the relay video track, answers camera-control offers |
| `offscreen.*` | Holds the capture of the Teams tab's sound and sends it to the server |
| `bridge.js` | WebSocket client for the server (also used by the server's tests) |
| `background.js` | The always-on link to the server, the bridge connections, starts the Teams audio capture, keeps Teams tabs from being put to sleep |
| `panel.*` | Side panel: server URL, access token, connection status, "Teams audio" and "Your voice" |
| `test/` | A mock Teams page plus a `chrome.*` API shim for testing without Teams |

## Testing without Teams

```bash
node test/serve.js 8765
```

Open `http://localhost:8765/test/mock-teams.html`. The page runs the real `detector.js`, `content.js`,
`page-audio.js` and `bridge.js` against fake call notifications and decoy "Accept" buttons. Answering starts
a WebRTC loopback call: the caller sends a 440 Hz tone and the local mic is a 220 Hz tone.

To test the bridge, start the server with `BRIDGE_TOKEN=local-dev-token-not-secret PORT=8787 node ../server/server.js` and run:

```js
__bridgeConfig = { serverUrl: 'ws://localhost:8787/call', token: 'local-dev-token-not-secret' };
__ringFluent('Jane Doe');
const ring = __sentToBackground.find(m => m.type === 'call-detected');
await __sendToContent({ type: 'remote-answer', ringId: ring.ringId, action: 'audio' });   // what the app's Answer does
await __callerHears(2000);   // bridged: mic220 silent (the app's audio replaces it)
```

(Until an app takes the call, the server sends nothing, so the caller hears silence. Take it from an
app, or the fake one in the server's tests, to send audio in.)

Then `__switchServer()`, `__closeOld()`, `__addOtherSpeaker()` and `__speak(seconds)` simulate Teams moving
the call to another media server, another participant, and speech; `__out` records the loudness of every
frame the extension hands on, `__notes` what it noticed. To test camera control without a camera, play the
app's part with a canvas instead of `getUserMedia`, using the same unpatched `window.__NativePC` the mock's
own caller uses:

```js
const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
setInterval(() => canvas.getContext('2d').fillRect(0, 0, 64, 64), 100); // any changing pixels
const opPc = new window.__NativePC();
opPc.addTransceiver(canvas.captureStream(15).getVideoTracks()[0], { direction: 'sendonly' });
opPc.onicecandidate = (e) => e.candidate && __tcaPort.postMessage({ type: 'video-ice', callId: 'cam-test', candidate: e.candidate.toJSON() });
const offer = await opPc.createOffer(); await opPc.setLocalDescription(offer);
__tcaPort.postMessage({ type: 'video-offer', callId: 'cam-test', sdp: offer.sdp });
// then feed opPc the resulting video-answer/video-ice messages the same way __tcaPort delivers them
```

Each of these pages has a Start button and shows PASS or FAIL in its title:

- `test/speaker-silence.html` (about 10 s): Teams' player keeps its volume while bridged, the bridge counts
  the caller's incoming packets (about 50 a second) and reads no caller audio.
- `test/helper-frame.html` (about 20 s): the bridge follows the call when Teams moves it, mid-call, to a
  connection made in a blank helper frame and stops bringing it in on the first one.
- `test/camera-relay.html` (about 10 s): Teams' camera is black until the app's camera is sent, then its
  self-view shows the app's camera, unmirrored, and goes back to black and mirrored after.
- `test/background-clock.html` (about 35 s; switch to another tab right after Start): the app's voice goes
  out evenly while the tab is in the background.
- `test/panel-states.html` (runs by itself, about 5 s): the side panel with a stand-in `chrome.*`, through
  every Teams audio and Your voice state; each shows its one word and colour, and no sentences.

## Limitations

- The Teams tab must stay open and signed in. If calls stop ringing in the app, turn off the browser's
  Memory Saver for Teams.
- Teams audio needs one click on the Teams tab after every Chrome start or extension update (Chrome's rule
  for capturing a tab).
- The extension can't click Windows notifications, only the call UI inside the Teams page.
  Teams web shows that UI even when its tab is in the background.
- Ring detection matches English Teams labels. Another language needs the patterns in `detector.js` extended.
- The audio bridge relies on Teams web using standard WebRTC in the page.
- Camera control adds a video transceiver to an audio-only call and counts on Teams renegotiating on its
  own in response. Meeting join, camera control and End call are verified against a real Teams meeting.
