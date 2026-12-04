# Design

## Context

`panel.html` has two audio sections. Each has a hint paragraph, a status pill, a `.live` block (a label
row, the bar, a dBFS line) and a detail paragraph. `panel.js` feeds the bars (`meter()`), renders the
pills (`renderSound`, `renderVoice`) and writes the sentences. The states come from
`storage.session` (`tabSound`, `voice`) and the 50 ms level messages (`teams-level`, `app-level`).

## Goals / Non-Goals

**Goals:** one heading, one bar and one short label per section; no change to what is measured or
reported.

**Non-Goals:** the Server connection section, the badge, the app, the server.

## Decisions

1. **Layout per section:**
   - A heading row: the `h1` on the left. In Teams audio, a small Stop sending button sits on the
     right of the same row, shown only while the capture runs.
   - A bar row: the existing `.meter`, with the state label to its right, so the label lines up with
     the bar.
   - The heading's top border and spacing stay as they are.
   - *Alternative:* the label above the bar, as now. Rejected: it needs a separate row and reads as
     explanatory text.
2. **Teams audio label** (first match wins):
   - not capturing: "Not sent" (red);
   - levels arriving and the server has accepted the sound: "Sending" (green);
   - levels arriving but the server connection is down (also while reconnecting): "Not reaching
     server" (red);
   - connecting, no levels yet: "Connecting" (amber);
   - otherwise (no levels for 500 ms): "No signal" (red).
3. **Your voice label:**
   - no fresh voice report and no app level: "No call" (grey);
   - otherwise by voice state: held "Held" (grey), muted "Muted" (grey), blocked "Not reaching
     caller" (red), waiting "No signal" (red);
   - levels arriving and state sending: "Receiving" (green).
   - The bar is always shown (empty outside a call), so the section never collapses.
4. **Reasons in tooltips:** the label's `title` carries the full reason and the start instruction
   (`SOUND_HOWTO`, the stop reason, the voice detail texts). Nothing explanatory is printed, but nothing
   is lost: hovering shows it, and the toolbar tooltip already says how to start.
5. **Version 0.9.1:** only the panel changes.

## Risks / Trade-offs

- **[Risk]** Someone at the Teams computer doesn't know how to start the capture. → **Mitigation:** the
  red "Not sent" label, the SND badge, their tooltips with the instruction, and the README.
- **[Trade-off]** The dBFS number is gone; the bar and its peak marker still show the level.
