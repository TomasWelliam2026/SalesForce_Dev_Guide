# untaken-call-audio Specification

## Purpose

Defines what the server sends into a Teams call that no operator has taken: silence, so nobody in the
call hears anything from the Teams computer until an operator takes it.

## Requirements

### Requirement: Untaken calls get silence
While no operator has taken a bridged call, the server SHALL send no audio into it, so the extension sends silence to the call. The server SHALL NOT play any of the call's own sound, or the Teams sound, back into it.

#### Scenario: Meeting nobody has taken
- **GIVEN** the Teams computer is in a bridged meeting and no app has taken it
- **WHEN** a participant speaks
- **THEN** nothing from the Teams computer reaches the participants: they don't hear themselves or anyone else back

#### Scenario: Older extension sending caller audio
- **GIVEN** an 0.8.x extension that sends the caller's audio on the call bridge
- **WHEN** no app has taken the call
- **THEN** the server sends nothing back into that call

#### Scenario: Operator takes over
- **GIVEN** an untaken call that is getting silence
- **WHEN** an operator takes the call
- **THEN** the operator's microphone goes into the call

### Requirement: No echo setting
The server SHALL have no setting that plays an untaken call's sound back into it. A leftover `FALLBACK` setting in the environment SHALL have no effect.

#### Scenario: Old configuration
- **GIVEN** the server's `.env` still contains `FALLBACK=echo`
- **WHEN** the server starts and a call is left untaken
- **THEN** the call gets silence, and the bridge reports its handler as `silence`
