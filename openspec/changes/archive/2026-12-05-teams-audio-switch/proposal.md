# Proposal

## Why

Starting the Teams audio takes a right-click menu item or a keyboard shortcut, and the shortcut proved
unreliable. The user wants an on/off switch in the side panel instead.

Chrome only lets an extension capture a tab after the user "invokes" it on that tab. A click inside the
side panel doesn't count (tested live on 2026-12-05). A click on the toolbar icon does, but today that
click only opens the panel, and Chrome then grants nothing.

## What Changes

- **The toolbar icon invokes the extension.** Clicking it on the Teams tab grants Chrome's permission
  for that tab, opens the side panel, and starts sending if the switch is on. It no longer just opens
  the panel by itself.
- **A switch replaces the Stop sending button:** "Teams audio" with an on/off switch at the right of
  its heading.
  - **On:** sends the Teams tab's sound. This works after the icon has been clicked on that tab, since
    Chrome keeps the permission until the tab reloads or navigates away.
  - **Off:** stops sending, and the Teams computer plays its own sound again.
- **The switch's position is remembered** (on by default). With it on, opening the panel from the icon
  on the Teams tab starts sending at once: one click after a Chrome restart.
- **When Chrome refuses a start**, for example because the panel was opened before a Teams reload, the
  switch springs back to off. The state word says "Not sent", and its tooltip says to click the toolbar
  icon on the Teams tab.
- **The right-click item and Alt+Shift+S stay.** They also turn the switch on.
- Extension version 0.9.2.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `teams-sound-stream`: "Starting the capture" gains the toolbar icon and the side panel switch as ways
  to start it, a switch to stop it, and a remembered on/off choice.

## Impact

- **Extension:**
  - `teams-auto-answer/background.js`: the icon click and opening the panel, the remembered choice, and
    the panel's start/stop requests.
  - `panel.html`, `panel.js`, `panel.css`: the switch replaces the button.
  - `manifest.json`: version 0.9.2.
  - `README.md`.
- **Packages:** the extension zip in `dist/` and `release/`.
- **No change** to the server or the app (only the app's "how to start" hint wording).
