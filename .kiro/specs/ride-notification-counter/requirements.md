# Requirements Document

## Introduction

The Ride Notification Counter is a testing application that evaluates a user's ability to accurately count randomly timed notifications during a simulated ride session. The app schedules local notifications at random intervals, prompts the user to recall the count, and stores the results in Firebase Firestore for analysis.

## Glossary

- **App**: The Ride Notification Counter mobile application
- **User**: A person using the app to test their notification counting ability
- **Ride**: A timed session during which notifications are delivered
- **Notification**: A local push notification displayed to the user
- **Actual_Count**: The true number of notifications sent during a ride
- **Guessed_Count**: The user's estimate of notifications received
- **Firestore**: Firebase's NoSQL cloud database service
- **Expo**: A framework and platform for universal React applications

## Requirements

### Requirement 1: User Identification

**User Story:** As a user, I want to enter my name before starting a ride, so that my results can be identified in the database.

#### Acceptance Criteria

1. THE App SHALL display a text input field for entering a user name
2. WHEN the user name field is empty, THE App SHALL disable the Start Ride button
3. WHEN a ride is in progress, THE App SHALL disable the user name input field
4. WHEN a ride completes, THE App SHALL re-enable the user name input field

### Requirement 2: Ride Session Management

**User Story:** As a user, I want to start and end ride sessions, so that I can control when notifications are delivered.

#### Acceptance Criteria

1. WHEN the Start Ride button is pressed with a valid name, THE App SHALL initiate a ride session
2. WHEN a ride session is initiated, THE App SHALL disable the Start Ride button
3. WHEN a ride session is initiated, THE App SHALL enable the End Ride button
4. WHEN the End Ride button is pressed, THE App SHALL terminate the ride session
5. WHEN a ride session terminates, THE App SHALL re-enable the Start Ride button
6. WHEN a ride session terminates, THE App SHALL disable the End Ride button

### Requirement 3: Notification Scheduling

**User Story:** As a user, I want to receive randomly timed notifications during a ride, so that I can test my counting ability under realistic conditions.

#### Acceptance Criteria

1. WHEN a ride session is initiated, THE App SHALL generate a random integer between 3 and 12 inclusive as the total notification count
2. WHEN a ride session is initiated, THE App SHALL create random timestamps distributed over a 10-minute window
3. WHEN a ride session is initiated, THE App SHALL schedule local notifications at the generated timestamps
4. WHEN a notification is scheduled, THE App SHALL set the notification body text to "Notification! Count this one."
5. WHEN the End Ride button is pressed, THE App SHALL cancel all remaining scheduled notifications

### Requirement 4: Notification Permissions and Handling

**User Story:** As a user, I want the app to request notification permissions and display notifications properly, so that I can receive notifications during rides.

#### Acceptance Criteria

1. WHEN the app launches, THE App SHALL request notification permissions from the operating system
2. WHEN a notification is delivered, THE App SHALL display it in the foreground
3. WHEN a notification is delivered during a ride, THE App SHALL increment the actual count

### Requirement 5: Status Display

**User Story:** As a user, I want to see the current ride status, so that I know whether a ride is active.

#### Acceptance Criteria

1. WHEN no ride is active, THE App SHALL display the status text "Ride not started"
2. WHEN a ride is in progress, THE App SHALL display the status text "Ride in progress…"
3. WHEN a ride has just completed, THE App SHALL display the status text "Ride complete"

### Requirement 6: Count Comparison and User Input

**User Story:** As a user, I want to guess how many notifications I counted and see how accurate I was, so that I can evaluate my counting ability.

#### Acceptance Criteria

1. WHEN the End Ride button is pressed, THE App SHALL prompt the user with "How many notifications did you count?"
2. WHEN the user submits their guess, THE App SHALL calculate the difference between the guessed count and actual count
3. WHEN the difference is calculated, THE App SHALL display the comparison result to the user

### Requirement 7: Data Persistence

**User Story:** As a user, I want my ride results saved to a database, so that I can review my performance history.

#### Acceptance Criteria

1. WHEN a ride completes and the user submits their guess, THE App SHALL save a document to the Firestore collection named "rides"
2. WHEN saving to Firestore, THE App SHALL include the field "name" containing the user's name
3. WHEN saving to Firestore, THE App SHALL include the field "actualCount" containing the true notification count
4. WHEN saving to Firestore, THE App SHALL include the field "guessedCount" containing the user's guess
5. WHEN saving to Firestore, THE App SHALL include the field "difference" containing the absolute difference between actual and guessed counts
6. WHEN saving to Firestore, THE App SHALL include the field "timestamp" containing a server-generated timestamp

### Requirement 8: Firebase Configuration

**User Story:** As a developer, I want clear Firebase setup instructions, so that I can configure the backend correctly.

#### Acceptance Criteria

1. THE App SHALL use Firebase v9 modular SDK
2. THE App SHALL connect to Firestore with the provided configuration
3. THE App SHALL use Firestore security rules that allow open read and write access for testing purposes

### Requirement 9: Application Architecture

**User Story:** As a developer, I want a clean separation of concerns, so that the codebase is maintainable.

#### Acceptance Criteria

1. THE App SHALL separate Firebase configuration into a dedicated firebase.ts file
2. THE App SHALL separate notification logic into a dedicated notifications.ts file
3. THE App SHALL implement the main UI in App.tsx
4. THE App SHALL use TypeScript for all source files
5. THE App SHALL use functional React components with hooks

### Requirement 10: User Interface Design

**User Story:** As a user, I want a clean and minimal interface, so that the app is easy to use.

#### Acceptance Criteria

1. THE App SHALL display all controls on a single screen
2. THE App SHALL use a minimal, clean visual design
3. WHEN displaying UI elements, THE App SHALL ensure proper spacing and readability
