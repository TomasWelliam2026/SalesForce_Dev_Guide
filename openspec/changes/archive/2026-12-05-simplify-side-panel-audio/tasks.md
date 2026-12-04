# Tasks

## 1. Side panel

- [x] 1.1 In `panel.html`, reduce Teams audio and Your voice to a heading row (Stop sending on the right of the Teams audio heading) and a bar row with a state label. Remove the hints, pills, detail paragraphs, dBFS lines and the tab line. In `panel.css`, style the heading row, the bar row and the label colours. Verify by opening `panel.html` with the mock `chrome` shim: no paragraphs are left in the two sections.
- [x] 1.2 In `panel.js`, compute the two labels as in design.md decisions 2 and 3, with the reasons in the label `title`. Keep the Your voice bar always visible. Remove `renderSound`/`renderVoice` text output that is no longer shown. Verify with the mock shim: driving `tabSound`, `voice` and level messages through each state shows the expected word and colour.
- [x] 1.3 Bump `manifest.json` (and `bridge.js` CLIENT) to 0.9.1. Update the side panel description in `teams-auto-answer/README.md`. Verify that the README matches the panel.

## 2. Live check and packaging

- [x] 2.1 On Sisu, after reloading the extension: a screenshot of the panel shows only the headings, the bars, the labels and Stop sending on the heading row. The labels read "Sending" with Teams audio live, "No call" outside a call, "Receiving" during a taken call and "Held" with Send audio off.
- [x] 2.2 Rebuild the extension zip (`tools/package-extension.ps1`) and copy it to `release/`. Verify that the zip's manifest says 0.9.1.

## Workflow follow-up

- Verify with `openspec-verify-change`, then archive with `openspec-archive-change`.
- Commit only when the user asks: stage named paths only.
