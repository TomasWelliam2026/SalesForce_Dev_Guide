# Spec Delta

## MODIFIED Requirements

### Requirement: Starting the capture
The user SHALL be able to start the capture on the Teams tab with one action: clicking the extension's toolbar icon there (which opens the side panel), the side panel's Teams audio switch, a keyboard shortcut, or a context-menu item. The side panel switch SHALL also stop it. Whether the user wants sending on SHALL be remembered. The extension SHALL show when the capture isn't running, and say how to start it.

#### Scenario: After Chrome starts
- **GIVEN** Chrome has just started on the Teams computer, with Teams open, and the switch was left on
- **WHEN** nobody has invoked the extension yet
- **THEN** the toolbar badge shows SND and its tooltip says how to start the capture, the side panel's Teams audio label says "Not sent" (its tooltip says how to start), and the app says Teams sound isn't available and how to start it

#### Scenario: Toolbar icon with the switch on
- **GIVEN** the switch is on and the capture isn't running
- **WHEN** the user clicks the extension's toolbar icon on the Teams tab
- **THEN** the side panel opens and the capture starts; the panel shows "Sending" once the server accepts it

#### Scenario: Switch turned on
- **GIVEN** the side panel was opened from the toolbar icon on the Teams tab, and the switch is off
- **WHEN** the user turns the switch on
- **THEN** the capture starts and the panel shows "Sending"

#### Scenario: Switch turned off
- **GIVEN** the capture is running
- **WHEN** the user turns the switch off
- **THEN** the capture stops, the Teams computer plays Teams' sound again, and a later click on the toolbar icon doesn't start it until the switch is turned on

#### Scenario: Chrome refuses the start
- **GIVEN** Chrome no longer lets the extension capture the tab (for example, the Teams page reloaded since the toolbar icon was clicked)
- **WHEN** the user turns the switch on
- **THEN** nothing is captured, the switch goes back to off, and the label says "Not sent" with a tooltip saying to click the toolbar icon on the Teams tab

#### Scenario: One action
- **WHEN** the user presses Alt+Shift+S on the Teams tab, or chooses "Send Teams sound to Safe Job" from its right-click menu
- **THEN** the capture starts, the switch turns on, and the side panel shows "Sending" once the server accepts it

#### Scenario: Started on the wrong tab
- **WHEN** a start action is used on a tab that isn't Teams
- **THEN** nothing is captured; the side panel's label says "Not sent", and its tooltip says the tab isn't Teams

#### Scenario: Captured tab closed
- **GIVEN** the capture is running
- **WHEN** the captured Teams tab is closed
- **THEN** the extension shows the capture as stopped, and the app shows that Teams sound is unavailable
