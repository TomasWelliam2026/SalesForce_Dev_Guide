# Proposal

## Why

The extension's side panel says too much: hint paragraphs, a dBFS line, the captured tab's title,
status pills and sentences under each section. At a glance the operator only needs to know whether
Teams audio is going out and whether the app's audio is coming in.

## What Changes

- The **Teams audio** and **Your voice** sections each show only:
  - a heading;
  - the level bar;
  - a short state label next to it. "Sending" (Teams audio) and "Receiving" (Your voice) mean all is
    well. Otherwise the label is a short state word in red or grey: Not sent, Connecting, Not reaching
    server, No signal; and for Your voice: Held, Muted, Not reaching caller, No call.
- Removed from these two sections:
  - the hint paragraphs;
  - the status pills;
  - the explanatory sentences under the bars;
  - the dBFS readout;
  - the "From the tab …" line.
- The full reason, and how to start the capture, move into the state label's hover tooltip and the
  toolbar icon's tooltip. They are no longer printed on the panel.
- **Stop sending** becomes a small button at the right of the Teams audio heading. It shows only while
  sound is being sent.
- The Your voice bar is always shown. Outside a call it reads "No call".
- The **Server connection** section is unchanged.
- The extension's version becomes 0.9.1.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `audio-level-meters`: the extension's two bars carry a short state label instead of explanations and
  a dBFS readout.
- `teams-sound-stream`: the side panel no longer prints how to start the capture or that the tab isn't
  Teams. It shows "Not sent" and keeps the reason in a tooltip.
- `outgoing-audio-hold`: the held state shows as the label "Held" on the Your voice bar.

## Impact

- `teams-auto-answer/panel.html`, `panel.js`, `panel.css` and `manifest.json` (0.9.1).
- `teams-auto-answer/README.md`, the side panel description.
- The extension zip in `dist/` and `release/`.
- No server or app changes.
