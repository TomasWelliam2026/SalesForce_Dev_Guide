# Spec Delta

## MODIFIED Requirements

### Requirement: Teams audio bar in the extension
The extension's side panel SHALL show a live level bar for the captured Teams sound, with the same scale, falloff and peak marker as the app audio bar, updated at least every 100 ms. Next to it, a short state label SHALL say "Sending" when all is well, or one or two words naming the problem otherwise. The panel SHALL NOT print explanatory sentences or a dBFS readout for it.

#### Scenario: Teams playing sound
- **GIVEN** the capture is running
- **WHEN** Teams plays speech
- **THEN** the bar moves with it and the label says "Sending"

#### Scenario: Capture not running
- **WHEN** the Teams sound isn't being captured
- **THEN** the bar is empty and the label says "Not sent"; hovering the label shows why and how to start the capture

#### Scenario: Captured but not reaching the server
- **GIVEN** the capture is running but the server connection is down
- **WHEN** the panel is open
- **THEN** the bar shows the level and the label says "Not reaching server"

### Requirement: App audio bar keeps working
The side panel SHALL keep showing the app's audio as the extension receives it, as a level bar, at all times. A short state label SHALL say "Receiving" when the app's audio arrives and goes to the caller. Otherwise it SHALL say "No call", "Held", "Muted", "Not reaching caller" or "No signal". The panel SHALL NOT print explanatory sentences for it.

#### Scenario: Receiving
- **GIVEN** a bridged call where the app's voice arrives and goes out to the caller
- **WHEN** the panel is open
- **THEN** the bar moves with the app's audio and the label says "Receiving"

#### Scenario: Held by the app
- **GIVEN** a bridged call with Send audio off in the app
- **WHEN** the panel is open
- **THEN** the label says "Held" (grey, not red)

#### Scenario: No call
- **WHEN** no call is bridged
- **THEN** the bar is shown empty and the label says "No call"
