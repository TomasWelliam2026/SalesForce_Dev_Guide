# audio-level-meters Specification

## Purpose

Shows live audio levels so the people at both ends can see that sound is flowing. The extension's side
panel shows the app's audio and the Teams audio. The Safe Job app shows what it sends and what it
receives.

## Requirements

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

### Requirement: Incoming meter in the app
The app SHALL show a live "From Teams" level meter of the Teams sound it receives. The meter SHALL be shown whenever the app is connected, in or out of a call. It SHALL say when no Teams sound is arriving.

#### Scenario: No call, Teams quiet
- **GIVEN** the app is connected and Teams is silent
- **WHEN** the operator looks at the app
- **THEN** the From Teams meter is shown at its floor, and says the sound is live

#### Scenario: No capture on the Teams computer
- **WHEN** the server has no Teams sound from the extension
- **THEN** the From Teams meter says Teams sound isn't available and tells the operator to click the extension on the Teams computer

### Requirement: Outgoing meter in the app
During a taken call, the app SHALL show a live "Your microphone" level meter of the operator's microphone. A label SHALL say whether the audio is being sent, held (Send audio off) or muted.

#### Scenario: Talking
- **GIVEN** a call is taken, Send audio is on and the call isn't muted
- **WHEN** the operator speaks
- **THEN** the meter moves with the voice and is labelled Sending

#### Scenario: Held or muted
- **GIVEN** a call is taken and Send audio is off, or the call is muted
- **WHEN** the operator speaks
- **THEN** the meter still moves with the microphone, so the operator can check it works, and is labelled Held or Muted accordingly

#### Scenario: Clipping
- **GIVEN** a call is taken
- **WHEN** the microphone peaks at 0 dBFS
- **THEN** the meter marks the clipping visibly
