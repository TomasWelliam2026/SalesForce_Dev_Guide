# operator-camera-self-view Specification

## Purpose

Makes the operator's camera, started from the Safe Job app, go into the Teams call or meeting and also
show in Teams' own view of "you" on the Teams computer, so both sides see the same picture.

## Requirements

### Requirement: Operator's camera goes into the call
When the operator starts the camera in the app during a taken call or meeting, the far end SHALL see the app's camera, with the background chosen in the app, in place of the Teams computer's camera.

#### Scenario: Camera started in a 1:1 call
- **GIVEN** a 1:1 call is taken in the app
- **WHEN** the operator clicks "Take full control (camera)"
- **THEN** the caller sees the operator's camera within 5 s

#### Scenario: Camera started in a meeting
- **GIVEN** a meeting is taken in the app
- **WHEN** the operator starts the camera
- **THEN** the other participants see the operator's camera in the Teams computer's tile within 5 s

### Requirement: Operator's camera shows in Teams' self-view
While the app's camera is sent, every self-view Teams shows on the Teams computer (call or meeting tile, any frame) SHALL show the app's camera, not mirrored, matching what the far end sees.

#### Scenario: Self-view in a 1:1 call
- **GIVEN** the operator's camera is being sent in a 1:1 call
- **WHEN** Teams on the Teams computer shows its self-view
- **THEN** the self-view shows the operator's camera with the same background the caller sees, not mirrored

#### Scenario: Self-view in a meeting
- **GIVEN** the operator's camera is being sent in a meeting
- **WHEN** Teams shows the Teams computer's own tile
- **THEN** the tile shows the operator's camera, matching what the other participants see

#### Scenario: Teams re-renders the view
- **GIVEN** the operator's camera is being sent
- **WHEN** Teams changes the layout (gallery, speaker view, minimised call window, or switching from the call to chat and back)
- **THEN** the self-view shows the operator's camera again within 2 s

### Requirement: Teams' camera state follows the app
Teams' camera on the Teams computer SHALL be on exactly while the app's camera is sent, and off otherwise, so Teams and the far end treat the call as having video.

#### Scenario: Camera stopped from the app
- **GIVEN** the operator's camera is being sent
- **WHEN** the operator clicks Stop camera
- **THEN** Teams' camera turns off, the far end no longer sees video (no frozen frame), and the self-view disappears or shows no video

#### Scenario: Camera turned on at the Teams computer
- **GIVEN** the app's camera is not being sent
- **WHEN** someone turns Teams' camera on at the Teams computer
- **THEN** it is switched back off within 3 s, and no picture from the Teams computer's own camera is sent

### Requirement: Works on a Teams computer without a camera
When the Teams computer has no camera (or no microphone), Teams SHALL still offer its Camera (Mic) button, so the app's camera can be turned on in Teams and shown in its self-view.

#### Scenario: Computer with no camera
- **GIVEN** the Teams computer has no camera
- **WHEN** a call is taken and the operator starts the camera in the app
- **THEN** Teams' Camera button is enabled and turned on, the self-view shows the operator's camera, and the far end sees it

### Requirement: No local camera on the Teams computer
The Teams computer's own camera SHALL NOT be opened. Before the app's camera starts, and after it stops, Teams' video source SHALL be black frames.

#### Scenario: Before the operator starts the camera
- **GIVEN** a call is in progress and the app's camera has not been started
- **WHEN** Teams asks for a camera
- **THEN** it gets a black video source, and the Teams computer's camera light stays off
