# teams-sound-stream Specification

## Purpose

Lets the operator hear everything Teams plays on the Teams computer through the extension, the server
and the Safe Job app, live and at all times, with the Teams computer itself silent.

## Requirements

### Requirement: Capture everything the Teams tab plays
Once started, the extension SHALL capture all sound the Teams tab plays: call and meeting audio from any frame, ringtones and notifications. This SHALL hold whether or not a call is bridged or taken.

#### Scenario: Meeting audio nobody has taken
- **GIVEN** the capture is running and the Teams computer is in a meeting that no operator has taken
- **WHEN** a participant speaks
- **THEN** the speech reaches every signed-in app

#### Scenario: Ringtone
- **GIVEN** the capture is running
- **WHEN** a Teams call rings on the Teams computer
- **THEN** Teams' ringtone reaches every signed-in app

#### Scenario: Call media moved to another frame
- **GIVEN** the capture is running and a call is taken in the app
- **WHEN** Teams moves the call's playback into another frame or connection
- **THEN** the caller's audio keeps reaching the app without a gap longer than 1 s

### Requirement: Teams computer stays silent
While the capture runs, the Teams computer SHALL NOT play the Teams tab's sound on its speakers. The extension MUST NOT play the captured sound back locally, and MUST NOT mute the tab through Chrome.

#### Scenario: Caller not heard at the Teams computer
- **GIVEN** the capture is running and a call is in progress
- **WHEN** the caller speaks
- **THEN** nothing is heard from the Teams computer's speakers, and nothing reaches the JetKVM audio

### Requirement: Capture survives tab switches and reloads
The capture SHALL keep running while the user works in another tab or window (for example Outlook), while the Teams tab is in the background, and across reloads of the Teams page in the same tab.

#### Scenario: User switches to an Outlook tab
- **GIVEN** a call is taken in the app and the capture is running
- **WHEN** the user switches the Teams computer's browser to a separate Outlook tab for several minutes
- **THEN** the caller's audio keeps reaching the app, and the app's voice keeps reaching the caller

#### Scenario: Teams reloads
- **GIVEN** the capture is running
- **WHEN** the Teams page reloads in the same tab
- **THEN** the capture is still running once Teams has loaded again, with no new click needed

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

### Requirement: Live delivery to every signed-in app
The server SHALL relay the Teams sound live to every signed-in app connection. The server SHALL NOT store it. Frames that can't be delivered promptly SHALL be dropped rather than queued.

#### Scenario: Two apps signed in
- **GIVEN** two apps are signed in
- **WHEN** Teams plays a sound
- **THEN** both apps play it

#### Scenario: Latency
- **GIVEN** the network is working normally
- **WHEN** Teams plays a sound
- **THEN** the app plays it within 500 ms

#### Scenario: Server restart
- **WHEN** the server restarts
- **THEN** the extension and the app reconnect by themselves, and the sound resumes without any action on the Teams computer

### Requirement: Access control for the Teams sound
The extension's Teams sound connection SHALL require the extension's access token. An app's listening connection SHALL require the operator token. A connection with a wrong token SHALL be refused.

#### Scenario: Wrong operator token
- **WHEN** a client opens the listening connection with a wrong operator token
- **THEN** the server closes the connection and sends no sound

### Requirement: Caller heard once during a taken call
During a taken call, the app SHALL play the caller exactly once.

#### Scenario: Taken call with Teams sound live
- **GIVEN** the Teams sound is live
- **WHEN** the operator takes a call
- **THEN** the caller is heard once, through the Teams sound, with no second copy from the call bridge

#### Scenario: Older extension
- **GIVEN** an 0.8.x extension that sends caller audio over the call bridge and no Teams sound
- **WHEN** the operator takes a call
- **THEN** the app plays the call bridge's caller audio as before

### Requirement: Operator's voice keeps flowing in a background tab
While a call is taken, the app's voice SHALL go into the Teams call without gaps or bursts, even when the Teams tab isn't the visible tab.

#### Scenario: Teams tab in the background
- **GIVEN** a call is taken and the Teams tab is in the background
- **WHEN** the operator speaks continuously for 60 s
- **THEN** the caller hears the operator without dropouts longer than 100 ms

### Requirement: Echo protection in the app
The app SHALL play the Teams sound so that echo cancellation on the operator's microphone can remove it. This SHALL work while the operator uses speakers instead of headphones.

#### Scenario: Operator on speakers
- **GIVEN** the operator uses speakers and a call is taken
- **WHEN** the caller speaks
- **THEN** the caller doesn't hear their own voice come back through the operator's microphone
