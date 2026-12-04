# Spec Delta

## MODIFIED Requirements

### Requirement: Starting the capture
The user SHALL be able to start the capture on the Teams tab with one action: a keyboard shortcut or a context-menu item there. (Opening the side panel doesn't count as invoking the extension for Chrome's tab capture.) The extension SHALL show when the capture isn't running, and say how to start it.

#### Scenario: After Chrome starts
- **GIVEN** Chrome has just started on the Teams computer, with Teams open
- **WHEN** nobody has invoked the extension yet
- **THEN** the toolbar badge shows SND and its tooltip says how to start the capture, the side panel's Teams audio label says "Not sent" (its tooltip says how to start), and the app says Teams sound isn't available and how to start it

#### Scenario: One action
- **WHEN** the user presses Alt+Shift+S on the Teams tab, or chooses "Send Teams sound to Safe Job" from its right-click menu
- **THEN** the capture starts, and the side panel shows "Sending" once the server accepts it

#### Scenario: Started on the wrong tab
- **WHEN** the start action is used on a tab that isn't Teams
- **THEN** nothing is captured; the side panel's label says "Not sent", and its tooltip says the tab isn't Teams

#### Scenario: Captured tab closed
- **GIVEN** the capture is running
- **WHEN** the captured Teams tab is closed
- **THEN** the extension shows the capture as stopped, and the app shows that Teams sound is unavailable
