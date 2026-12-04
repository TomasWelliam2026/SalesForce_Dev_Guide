# outgoing-audio-hold Specification

## Purpose

Gives the operator a "Send audio" control in the Safe Job app that stops or resumes the app's voice going
into the Teams call. It is separate from Mute and never touches Teams' own mute state.

## Requirements

### Requirement: Send audio control
During a taken call, the app SHALL show a "Send audio" toggle. While it is off, none of the operator's microphone audio SHALL reach the Teams call. While it is on, the audio SHALL flow as usual, unless the call is muted.

#### Scenario: Holding the audio
- **GIVEN** a call is taken and the operator is talking
- **WHEN** the operator turns Send audio off
- **THEN** within 200 ms the caller stops hearing the operator

#### Scenario: Resuming
- **GIVEN** Send audio is off
- **WHEN** the operator turns it on again
- **THEN** the caller hears the operator again within 500 ms, with no backlog of audio from the held period

### Requirement: Independent of mute
Turning Send audio on or off SHALL NOT change the app's Mute state, and SHALL NOT press or change Teams' Mute button on the Teams computer. Mute SHALL keep working as before, whatever Send audio is set to.

#### Scenario: Teams still shows unmuted
- **GIVEN** a call is taken and not muted
- **WHEN** the operator turns Send audio off
- **THEN** Teams on the Teams computer and the far end's participant list still show the Teams computer as unmuted, and the app's Mute button is unchanged

#### Scenario: Both controls
- **GIVEN** Send audio is off
- **WHEN** the operator presses Mute and then Unmute
- **THEN** Teams' mute follows Mute as before, and the caller hears nothing until Send audio is turned on

### Requirement: Default for each new call
Each newly taken call SHALL start with Send audio on. A call resumed after a reconnect SHALL keep the state it had.

#### Scenario: Next call after holding
- **GIVEN** Send audio was off when the last call ended
- **WHEN** the operator takes a new call
- **THEN** Send audio is on

#### Scenario: Reconnect mid-call
- **GIVEN** Send audio is off during a call
- **WHEN** the app's connection drops and the call resumes
- **THEN** Send audio is still off

### Requirement: Held state is visible at the Teams computer
While Send audio is off, the extension's "Your voice" status SHALL show that the app is holding its audio. It SHALL NOT show the error state used when nothing arrives from the app.

#### Scenario: Extension status while held
- **GIVEN** a bridged call with Send audio off in the app
- **WHEN** the extension updates "Your voice"
- **THEN** the side panel's Your voice label says "Held" in grey, and the toolbar badge shows a neutral (not red) state
