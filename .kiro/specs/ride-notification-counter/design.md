# Design Document: Ride Notification Counter

## Overview

The Ride Notification Counter is an Expo-based React Native application that tests users' ability to count notifications. The app uses a single-screen interface with React hooks for state management, expo-notifications for local push notifications, and Firebase Firestore for data persistence.

The core flow involves:
1. User enters their name
2. User starts a ride, triggering random notification scheduling
3. Notifications are delivered over a 10-minute window
4. User ends the ride and guesses the count
5. Results are compared and saved to Firestore

## Architecture

### Technology Stack

- **Framework**: Expo SDK (latest)
- **Language**: TypeScript
- **UI**: React Native with functional components
- **State Management**: React hooks (useState, useEffect)
- **Notifications**: expo-notifications
- **Backend**: Firebase v9 modular SDK
- **Database**: Cloud Firestore

### Application Structure

```
ride-notification-counter/
├── App.tsx                 # Main application component
├── firebase.ts             # Firebase configuration and initialization
├── notifications.ts        # Notification scheduling and handling logic
├── app.json               # Expo configuration
├── package.json           # Dependencies
└── tsconfig.json          # TypeScript configuration
```

### Module Responsibilities

**App.tsx**:
- Renders the single-screen UI
- Manages application state (name, ride status, counts)
- Handles user interactions (button presses, input changes)
- Coordinates between notification and Firebase modules

**firebase.ts**:
- Initializes Firebase app with configuration
- Exports Firestore database instance
- Provides helper function for saving ride results

**notifications.ts**:
- Requests notification permissions
- Configures notification handler for foreground display
- Generates random notification schedule
- Schedules notifications using expo-notifications
- Cancels pending notifications

## Components and Interfaces

### State Management (App.tsx)

```typescript
interface AppState {
  userName: string;              // User's entered name
  rideStatus: 'not_started' | 'in_progress' | 'complete';
  actualCount: number;           // True number of notifications sent
  scheduledCount: number;        // Total notifications to be sent
  isStartDisabled: boolean;      // Start button disabled state
  isEndDisabled: boolean;        // End button disabled state
}
```

### Notification Schedule

```typescript
interface NotificationSchedule {
  totalCount: number;            // Random number between 3-12
  timestamps: number[];          // Array of delay times in seconds
}

function generateNotificationSchedule(): NotificationSchedule;
```

The schedule generation algorithm:
1. Generate random integer N between 3 and 12 (inclusive)
2. Generate N random timestamps within 600 seconds (10 minutes)
3. Sort timestamps in ascending order
4. Return schedule object

### Notification Scheduling

```typescript
async function scheduleNotifications(
  schedule: NotificationSchedule,
  onNotificationReceived: () => void
): Promise<string[]>;
```

Returns array of notification identifiers for later cancellation.

### Notification Cancellation

```typescript
async function cancelAllNotifications(
  notificationIds: string[]
): Promise<void>;
```

### Firebase Data Model

```typescript
interface RideResult {
  name: string;                  // User's name
  actualCount: number;           // True notification count
  guessedCount: number;          // User's guess
  difference: number;            // |actualCount - guessedCount|
  timestamp: FieldValue;         // Server timestamp
}
```

Firestore collection: `rides`

### Firebase Operations

```typescript
async function saveRideResult(result: Omit<RideResult, 'timestamp'>): Promise<void>;
```

## Data Models

### Application State Flow

```
Initial State:
  userName: ""
  rideStatus: "not_started"
  actualCount: 0
  scheduledCount: 0
  isStartDisabled: true
  isEndDisabled: true

After Name Entry:
  userName: "John"
  isStartDisabled: false

After Start Ride:
  rideStatus: "in_progress"
  scheduledCount: 7 (random 3-12)
  isStartDisabled: true
  isEndDisabled: false

During Ride (notification received):
  actualCount: increments by 1

After End Ride:
  rideStatus: "complete"
  isEndDisabled: true
  [Prompt for guess]

After Save:
  [Reset to Initial State]
```

### Notification Lifecycle

1. **Permission Request**: On app mount, request notification permissions
2. **Handler Setup**: Configure foreground notification handler
3. **Scheduling**: When ride starts, schedule N notifications with random delays
4. **Delivery**: Expo delivers notifications at scheduled times
5. **Reception**: App increments actualCount when notification is received
6. **Cancellation**: When ride ends, cancel any undelivered notifications

### Firebase Data Flow

1. User completes ride and enters guess
2. App calculates difference: `Math.abs(actualCount - guessedCount)`
3. App calls `saveRideResult()` with ride data
4. Firebase SDK sends data to Firestore
5. Firestore adds server timestamp and stores document
6. App resets state for next ride



## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Empty name disables start button

*For any* app state where the user name is empty or contains only whitespace, the Start Ride button should be disabled.

**Validates: Requirements 1.2**

### Property 2: Ride state controls UI element states

*For any* app state, the following invariants should hold:
- When rideStatus is "not_started": Start button enabled (if name valid), End button disabled, name input enabled
- When rideStatus is "in_progress": Start button disabled, End button enabled, name input disabled
- When rideStatus is "complete": Start button enabled (if name valid), End button disabled, name input enabled

**Validates: Requirements 1.3, 1.4, 2.2, 2.3, 2.5, 2.6**

### Property 3: Start ride initiates session

*For any* valid user name, pressing the Start Ride button should transition the ride status from "not_started" to "in_progress".

**Validates: Requirements 2.1**

### Property 4: End ride terminates session

*For any* ride in progress, pressing the End Ride button should transition the ride status from "in_progress" to "complete".

**Validates: Requirements 2.4**

### Property 5: Notification count within bounds

*For any* generated notification schedule, the total notification count should be an integer between 3 and 12 inclusive.

**Validates: Requirements 3.1**

### Property 6: Timestamps within window

*For any* generated notification schedule, all timestamps should be non-negative and less than or equal to 600 seconds (10 minutes).

**Validates: Requirements 3.2**

### Property 7: Schedule count matches notification count

*For any* generated notification schedule, the number of timestamps should equal the total notification count.

**Validates: Requirements 3.3**

### Property 8: Notification body text is consistent

*For any* scheduled notification, the notification body text should be "Notification! Count this one."

**Validates: Requirements 3.4**

### Property 9: Ending ride cancels notifications

*For any* ride that is ended before all notifications are delivered, all pending notifications should be cancelled and no further notifications should be delivered.

**Validates: Requirements 3.5**

### Property 10: Notification increments actual count

*For any* notification received during an active ride, the actual count should increase by exactly 1.

**Validates: Requirements 4.3**

### Property 11: Status text reflects ride state

*For any* app state, the displayed status text should be:
- "Ride not started" when rideStatus is "not_started"
- "Ride in progress…" when rideStatus is "in_progress"
- "Ride complete" when rideStatus is "complete"

**Validates: Requirements 5.1, 5.2, 5.3**

### Property 12: Difference calculation is correct

*For any* actual count and guessed count, the calculated difference should equal the absolute value of (actualCount - guessedCount).

**Validates: Requirements 6.2**

### Property 13: Ride result document structure

*For any* saved ride result document, it should contain all required fields: name (string), actualCount (number), guessedCount (number), difference (number equal to |actualCount - guessedCount|), and timestamp (server timestamp).

**Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6**

### Property 14: Timestamps are sorted

*For any* generated notification schedule, the timestamps array should be sorted in ascending order.

**Validates: Requirements 3.2** (implicit requirement for proper scheduling)

## Error Handling

### Notification Permission Denial

If the user denies notification permissions:
- Display an alert explaining that notifications are required for the app to function
- Provide instructions to enable notifications in device settings
- Disable the Start Ride button until permissions are granted

### Firebase Connection Errors

If Firestore save operation fails:
- Log the error to console for debugging
- Display a user-friendly error message: "Failed to save results. Please check your internet connection."
- Allow the user to retry or continue without saving

### Invalid User Input

If the user enters an invalid guess (non-numeric or negative):
- Display validation error message
- Prompt the user to enter a valid number
- Do not proceed with save until valid input is provided

### Notification Scheduling Failures

If notification scheduling fails:
- Log the error to console
- Display error message: "Failed to schedule notifications. Please try again."
- Reset ride state to allow retry

### Edge Cases

- **App backgrounded during ride**: Notifications continue to be delivered by the OS; actual count may not increment if app is terminated
- **Very rapid button presses**: Disable buttons during state transitions to prevent race conditions
- **Empty notification schedule**: Should never occur due to bounds (3-12), but validate schedule before proceeding
- **Negative or zero counts**: Validate that generated counts are always positive integers

## Testing Strategy

### Dual Testing Approach

The app will use both unit tests and property-based tests for comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs using randomized test data

### Property-Based Testing

We will use **fast-check** (for TypeScript/JavaScript) to implement property-based tests. Each property test will:
- Run a minimum of 100 iterations with randomized inputs
- Reference its corresponding design document property
- Use the tag format: **Feature: ride-notification-counter, Property N: [property text]**

### Unit Testing Focus

Unit tests will focus on:
- Specific examples demonstrating correct behavior (e.g., starting a ride with name "Alice")
- Edge cases (e.g., empty strings, whitespace-only names, boundary values)
- Error conditions (e.g., permission denial, network failures)
- Integration between React components and Firebase/notification modules

### Test Coverage Areas

**State Management Tests**:
- Initial state is correct
- State transitions work as expected
- Button states update correctly based on ride status

**Notification Scheduling Tests**:
- Schedule generation produces valid counts and timestamps
- Notifications are scheduled with correct content
- Cancellation removes all pending notifications

**Firebase Integration Tests**:
- Documents are saved with correct structure
- Server timestamp is applied
- Error handling works for network failures

**UI Component Tests**:
- Components render correctly based on state
- User interactions trigger correct state changes
- Input validation works properly

### Testing Tools

- **Jest**: Test runner and assertion library
- **React Native Testing Library**: Component testing
- **fast-check**: Property-based testing
- **Firebase Emulator**: Local Firestore testing without hitting production

### Test Execution

Tests should be run:
- Before each commit (pre-commit hook)
- In CI/CD pipeline on pull requests
- Before production deployments

Each property-based test must run at least 100 iterations to ensure adequate coverage of the input space.
