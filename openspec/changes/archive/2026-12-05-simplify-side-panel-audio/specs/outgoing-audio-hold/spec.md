# Spec Delta

## MODIFIED Requirements

### Requirement: Held state is visible at the Teams computer
While Send audio is off, the extension's "Your voice" status SHALL show that the app is holding its audio. It SHALL NOT show the error state used when nothing arrives from the app.

#### Scenario: Extension status while held
- **GIVEN** a bridged call with Send audio off in the app
- **WHEN** the extension updates "Your voice"
- **THEN** the side panel's Your voice label says "Held" in grey, and the toolbar badge shows a neutral (not red) state
