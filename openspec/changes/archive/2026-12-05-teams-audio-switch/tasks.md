# Tasks

## 1. Extension

- [x] 1.1 In `background.js`: turn off `openPanelOnActionClick`; add `action.onClicked` (open the panel for the tab, then start sending when `teamsSoundWanted` is on and the tab is Teams); keep `teamsSoundWanted` in `storage.local` (default on), set it on from the menu item and the command; on a refused start store the "click the toolbar icon on the Teams tab" reason. Update `SOUND_HOWTO` in background, panel and app. Verify with `node --check` and the extension loading without errors.
- [x] 1.2 In `panel.html`/`panel.css`/`panel.js`: replace Stop sending with a styled switch on the Teams audio heading that starts (`tab-sound-start` with the active tab) and stops (`tab-sound-stop`) the capture, writes `teamsSoundWanted`, and flips back to off on a refused start. Verify by extending `test/panel-states.html`: toggling sends the right messages and the switch follows `tabSound`.
- [x] 1.3 Bump to 0.9.2 (`manifest.json`, `bridge.js` CLIENT) and update the README's Teams audio section. Verify that the README matches the panel.

## 2. Live check and packaging

- [x] 2.1 On Sisu after reloading the extension: the toolbar icon on the Teams tab opens the panel and starts sending; the switch turns it off (Teams computer sound back) and on again; with the switch off, the icon only opens the panel. Record the result in the notes file.
- [x] 2.2 Rebuild the extension zip and copy it to `release/`. Verify that the zip's manifest says 0.9.2.

## Workflow follow-up

- Verify with `openspec-verify-change`, then archive with `openspec-archive-change`.
- Commit only when the user asks: stage named paths only.
