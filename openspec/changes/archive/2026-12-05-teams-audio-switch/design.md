# Design

## Context

Today:
- `background.js` sets `sidePanel.setPanelBehavior({ openPanelOnActionClick: true })`, so a toolbar
  click opens the panel and grants nothing.
- `startTabSound(tabId)` calls `chrome.tabCapture.getMediaStreamId({ targetTabId })`. Chrome allows
  that only when the extension was invoked on the tab: by the action, a context menu item or a command.
  A click in the side panel failed live ("Extension has not been invoked for the current page").
- The panel has a Stop sending button (`tab-sound-stop`).

## Decisions

1. **The action click is the invocation.**
   - Turn off `openPanelOnActionClick`, and handle `chrome.action.onClicked`. That event fires with
     `activeTab` granted for the clicked tab.
   - In it, call `chrome.sidePanel.open({ tabId })` first (it needs the click's user gesture, so before
     any `await`). Then, if the switch is on and the tab is a Teams tab, call `startTabSound(tab.id)`.
   - *Alternative:* keep `openPanelOnActionClick` and start from the panel. Rejected: it was tested
     live and Chrome refuses it.
2. **The switch reuses the grant.** `activeTab` lasts until the tab navigates or closes. So turning the
   switch on sends `tab-sound-start` with the panel's active tab, and the background calls
   `getMediaStreamId` again for it.
   - If Chrome refuses (the grant is gone), `startTabSound` returns the error.
   - The background then stores `{ state: 'stopped', reason: <click the toolbar icon on the Teams
     tab…> }`, and the panel flips the switch back to off. The words follow from `tabSound`, as today.
3. **Remembered choice:** `chrome.storage.local.teamsSoundWanted`, default `true`.
   - The switch writes it when turned on or off.
   - The right-click item and Alt+Shift+S set it to `true`.
   - Turning the switch off also stops the capture (`tab-sound-stop`).
   - The action click starts sending only while it's `true`.
4. **Panel:** a switch (`<input type="checkbox" role="switch">`, styled as a toggle) replaces the Stop
   sending button at the right of the Teams audio heading.
   - It shows on exactly while the capture is sending or connecting, and off otherwise. A refused start
     leaves it off. It never shows "on" next to "Not sent".
   - The remembered choice decides only what the toolbar icon does: start sending (on) or just open
     the panel (off).
   - Its label, for screen readers and as a tooltip: "Send Teams sound to Safe Job".
5. **Instructions** (`SOUND_HOWTO` in background, panel and app) lead with "Click the extension's
   toolbar icon on the Teams tab", then the right-click item.
6. **Version 0.9.2.**

## Risks / Trade-offs

- **[Risk]** Chrome might not keep the grant for a later `getMediaStreamId` from the switch.
  → **Mitigation:** the icon click itself starts sending when the switch is on, so the main path doesn't
  depend on it. A refused switch start falls back visibly to "click the toolbar icon". The live check
  tests both paths.
- **[Trade-off]** Clicking the icon no longer closes the panel. The panel's own close (X) does that.
