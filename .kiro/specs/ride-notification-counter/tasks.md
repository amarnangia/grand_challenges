# Implementation Plan: Ride Notification Counter

## Overview

This implementation plan breaks down the Ride Notification Counter app into discrete coding tasks. The app will be built using Expo, React Native, TypeScript, expo-notifications, and Firebase Firestore. Tasks are ordered to build incrementally, with core functionality implemented first, followed by integration and testing.

## Tasks

- [x] 1. Initialize Expo project and install dependencies
  - Run `npx create-expo-app ride-notification-counter --template blank-typescript`
  - Install expo-notifications: `npx expo install expo-notifications`
  - Install Firebase: `npm install firebase`
  - Install testing dependencies: `npm install --save-dev jest @testing-library/react-native @testing-library/jest-native fast-check`
  - Configure app.json with notification permissions for iOS and Android
  - _Requirements: 8.1, 9.4_

- [ ] 2. Create Firebase configuration module
  - [x] 2.1 Create firebase.ts with Firebase v9 modular SDK initialization
    - Import and initialize Firebase app with configuration object
    - Export Firestore database instance
    - Add TypeScript interface for RideResult
    - _Requirements: 8.1, 8.2, 9.1_
  
  - [x] 2.2 Implement saveRideResult function
    - Create function that accepts RideResult data (without timestamp)
    - Use Firestore addDoc to save to "rides" collection
    - Include serverTimestamp() for timestamp field
    - Add error handling with try-catch
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_
  
  - [ ]* 2.3 Write property test for saveRideResult document structure
    - **Property 13: Ride result document structure**
    - Generate random ride results and verify saved documents contain all required fields
    - Use Firebase emulator for testing
    - **Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6**

- [ ] 3. Create notification scheduling module
  - [x] 3.1 Implement notification permission request
    - Create requestNotificationPermissions function
    - Use expo-notifications getPermissionsAsync and requestPermissionsAsync
    - Return boolean indicating if permissions granted
    - _Requirements: 4.1_
  
  - [x] 3.2 Configure foreground notification handler
    - Set up notification handler using setNotificationHandler
    - Configure to show notifications in foreground (shouldShowAlert: true)
    - _Requirements: 4.2_
  
  - [x] 3.3 Implement generateNotificationSchedule function
    - Generate random integer between 3 and 12 for totalCount
    - Generate totalCount random timestamps within 600 seconds
    - Sort timestamps in ascending order
    - Return NotificationSchedule object
    - _Requirements: 3.1, 3.2_
  
  - [ ]* 3.4 Write property tests for schedule generation
    - **Property 5: Notification count within bounds**
    - **Property 6: Timestamps within window**
    - **Property 7: Schedule count matches notification count**
    - **Property 14: Timestamps are sorted**
    - Generate multiple schedules and verify all constraints
    - **Validates: Requirements 3.1, 3.2, 3.3**
  
  - [x] 3.5 Implement scheduleNotifications function
    - Accept NotificationSchedule and callback function
    - Schedule notifications using scheduleNotificationAsync for each timestamp
    - Set notification content body to "Notification! Count this one."
    - Return array of notification identifiers
    - _Requirements: 3.3, 3.4_
  
  - [ ]* 3.6 Write property test for notification body text
    - **Property 8: Notification body text is consistent**
    - Verify all scheduled notifications have correct body text
    - **Validates: Requirements 3.4**
  
  - [x] 3.7 Implement cancelAllNotifications function
    - Accept array of notification identifiers
    - Use cancelScheduledNotificationAsync for each identifier
    - Handle errors gracefully
    - _Requirements: 3.5_
  
  - [ ]* 3.8 Write property test for notification cancellation
    - **Property 9: Ending ride cancels notifications**
    - Schedule notifications, cancel them, verify none are delivered
    - **Validates: Requirements 3.5**

- [ ] 4. Checkpoint - Verify notification and Firebase modules
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement main App component state and UI structure
  - [x] 5.1 Create App.tsx with TypeScript interfaces
    - Define AppState interface with all state fields
    - Initialize state using useState hooks
    - Set up initial state values
    - _Requirements: 9.3, 9.5_
  
  - [x] 5.2 Build UI layout with React Native components
    - Create single-screen layout with View container
    - Add TextInput for user name
    - Add "Start Ride" and "End Ride" buttons
    - Add Text component for status display
    - Apply basic styling for clean, minimal design
    - _Requirements: 1.1, 10.1, 10.2, 10.3_
  
  - [ ]* 5.3 Write unit tests for UI rendering
    - Test that all UI elements are present
    - Test initial state rendering
    - **Validates: Requirements 1.1, 10.1**

- [ ] 6. Implement user name input and validation
  - [ ] 6.1 Add onChange handler for name input
    - Update userName state on text change
    - Validate name is not empty or whitespace-only
    - Update isStartDisabled based on validation
    - _Requirements: 1.2_
  
  - [ ]* 6.2 Write property test for empty name validation
    - **Property 1: Empty name disables start button**
    - Generate various empty/whitespace strings and verify button is disabled
    - **Validates: Requirements 1.2**

- [ ] 7. Implement Start Ride functionality
  - [x] 7.1 Create handleStartRide function
    - Validate userName is not empty
    - Generate notification schedule using generateNotificationSchedule
    - Update state: rideStatus to "in_progress", set scheduledCount
    - Disable name input and Start button, enable End button
    - Schedule notifications with callback to increment actualCount
    - Store notification IDs in state for later cancellation
    - _Requirements: 2.1, 2.2, 2.3, 3.1, 3.2, 3.3_
  
  - [ ]* 7.2 Write property test for ride initiation
    - **Property 3: Start ride initiates session**
    - Test with various valid names that ride status transitions correctly
    - **Validates: Requirements 2.1**
  
  - [ ]* 7.3 Write property test for UI state during ride
    - **Property 2: Ride state controls UI element states (in_progress case)**
    - Verify button and input states when ride is in progress
    - **Validates: Requirements 1.3, 2.2, 2.3**

- [ ] 8. Implement notification reception handling
  - [x] 8.1 Set up notification listener
    - Use addNotificationReceivedListener from expo-notifications
    - Create callback that increments actualCount when notification received
    - Only increment if rideStatus is "in_progress"
    - _Requirements: 4.3_
  
  - [ ]* 8.2 Write property test for count increment
    - **Property 10: Notification increments actual count**
    - Simulate notification reception and verify count increases by 1
    - **Validates: Requirements 4.3**

- [ ] 9. Implement End Ride functionality
  - [x] 9.1 Create handleEndRide function
    - Cancel all remaining scheduled notifications
    - Update rideStatus to "complete"
    - Disable End button
    - Show Alert.prompt asking "How many notifications did you count?"
    - _Requirements: 2.4, 2.6, 3.5, 6.1_
  
  - [x] 9.2 Implement guess submission handler
    - Validate guess is a valid positive integer
    - Calculate difference: Math.abs(actualCount - guessedCount)
    - Display comparison result to user
    - Call saveRideResult with all data
    - Reset state to initial values after save
    - Re-enable name input and Start button (if name valid)
    - _Requirements: 6.2, 7.1, 2.5_
  
  - [ ]* 9.3 Write property test for ride termination
    - **Property 4: End ride terminates session**
    - Verify ride status transitions from in_progress to complete
    - **Validates: Requirements 2.4**
  
  - [ ]* 9.4 Write property test for difference calculation
    - **Property 12: Difference calculation is correct**
    - Generate random actual and guessed counts, verify difference is correct
    - **Validates: Requirements 6.2**
  
  - [ ]* 9.5 Write property test for UI state after ride
    - **Property 2: Ride state controls UI element states (complete case)**
    - Verify button and input states when ride is complete
    - **Validates: Requirements 1.4, 2.5, 2.6**

- [ ] 10. Implement status text display
  - [ ] 10.1 Create getStatusText helper function
    - Return "Ride not started" when rideStatus is "not_started"
    - Return "Ride in progress…" when rideStatus is "in_progress"
    - Return "Ride complete" when rideStatus is "complete"
    - Update UI to use this function
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [ ]* 10.2 Write property test for status text mapping
    - **Property 11: Status text reflects ride state**
    - Test all three ride states and verify correct text is returned
    - **Validates: Requirements 5.1, 5.2, 5.3**

- [ ] 11. Add error handling and edge cases
  - [x] 11.1 Handle notification permission denial
    - Check permission result in useEffect on mount
    - Display alert if permissions denied with instructions
    - Disable Start button if permissions not granted
    - _Requirements: 4.1_
  
  - [x] 11.2 Add Firebase error handling
    - Wrap saveRideResult call in try-catch
    - Display user-friendly error message on failure
    - Log errors to console for debugging
    - _Requirements: 7.1_
  
  - [x] 11.3 Add input validation for guess
    - Validate guess is numeric and non-negative
    - Show error message for invalid input
    - Prevent save until valid input provided
    - _Requirements: 6.2_
  
  - [ ]* 11.4 Write unit tests for error conditions
    - Test permission denial handling
    - Test Firebase save failure
    - Test invalid guess input

- [ ] 12. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 13. Add app initialization and lifecycle management
  - [x] 13.1 Set up useEffect for app mount
    - Request notification permissions on mount
    - Configure notification handler
    - Set up notification listener
    - Clean up listener on unmount
    - _Requirements: 4.1, 4.2_
  
  - [x] 13.2 Add button press debouncing
    - Disable buttons during state transitions to prevent race conditions
    - Re-enable after transition completes

- [ ] 14. Create setup documentation
  - [x] 14.1 Create README.md with setup instructions
    - Document Firebase project creation steps
    - Document Firestore setup and security rules
    - Document how to add Firebase config to firebase.ts
    - Document how to run the app with `npx expo start`
    - Document how to test on Expo Go
    - Include troubleshooting section
    - _Requirements: 8.2, 8.3_

- [ ] 15. Final integration and testing
  - [ ]* 15.1 Run all property-based tests
    - Verify all 14 properties pass with 100+ iterations each
    - Fix any failures
  
  - [ ]* 15.2 Run all unit tests
    - Verify all edge cases and error conditions are handled
    - Fix any failures
  
  - [x] 15.3 Manual end-to-end testing
    - Test complete ride flow on physical device or simulator
    - Verify notifications are received
    - Verify data is saved to Firestore
    - Test with various edge cases (empty name, rapid button presses, etc.)

- [x] 16. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests use fast-check library with minimum 100 iterations
- Firebase testing should use Firebase Emulator to avoid hitting production
- Notification testing may require physical device or simulator
- All TypeScript code should have proper type annotations
- Follow React Native and Expo best practices for performance
