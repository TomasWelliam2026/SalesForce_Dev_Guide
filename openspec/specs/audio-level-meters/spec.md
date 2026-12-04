# audio-level-meters Specification

## Purpose

Shows live audio levels so the people at both ends can see that sound is flowing. The extension's side
panel shows the app's audio and the Teams audio. The Safe Job app shows what it sends and what it
receives.

## Requirements

### Requirement: Teams audio bar in the extension
The extension's side panel SHALL show a live "Teams audio sent" level bar for the captured Teams sound, next to the existing "App audio received" bar, with the same scale, falloff and peak marker. It SHALL be updated at least every 100 ms.

#### Scenario: Teams playing sound
- **GIVEN** the capture is running
- **WHEN** Teams plays speech
- **THEN** the bar moves with it, shows its level in dBFS, and is labelled as sending

#### Scenario: Capture not running
- **WHEN** the Teams sound isn't being captured
- **THEN** the bar says so and tells the user how to start the capture, instead of showing a level

#### Scenario: Captured but not reaching the server
- **GIVEN** the capture is running but the server connection is down
- **WHEN** the panel is open
- **THEN** the bar shows the level and also says the sound isn't reaching the server

### Requirement: App audio bar keeps working
The existing "App audio received" bar SHALL keep showing the app's audio as the extension receives it during a bridged call. While the app holds its audio, it SHALL show the held state rather than "No signal".

#### Scenario: Held by the app
- **GIVEN** a bridged call with Send audio off in the app
- **WHEN** the panel is open
- **THEN** the App audio bar shows that the app is holding its audio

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
