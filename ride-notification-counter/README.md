# Ride Notification Counter

A React Native testing app built with Expo that evaluates a user's ability to accurately count randomly timed notifications during a simulated ride session.

## Features

- Random notification scheduling (3-12 notifications over 10 minutes)
- User guess comparison with actual count
- Firebase Firestore data persistence
- Clean, minimal UI
- TypeScript support

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo Go app on your mobile device (for testing)
- Firebase project with Firestore enabled

## Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd ride-notification-counter
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

## Firebase Setup

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the setup wizard
3. Give your project a name (e.g., "ride-notification-counter")

### 2. Enable Firestore

1. In your Firebase project, go to "Build" > "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location for your database
5. Click "Enable"

### 3. Set Firestore Security Rules (Testing Mode)

In the Firestore console, go to the "Rules" tab and set:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

**⚠️ Warning:** These rules allow open read/write access. Only use for testing. Update for production.

### 4. Get Firebase Configuration

1. In Firebase Console, go to Project Settings (gear icon)
2. Scroll down to "Your apps" section
3. Click the web icon (`</>`) to add a web app
4. Register your app with a nickname
5. Copy the `firebaseConfig` object

### 5. Update firebase.ts

Open `firebase.ts` and replace the placeholder configuration:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## Running the App

1. **Start the Expo development server:**
   ```bash
   npx expo start
   ```

2. **Run on your device:**
   - Install the "Expo Go" app on your iOS or Android device
   - Scan the QR code shown in the terminal with:
     - iOS: Camera app
     - Android: Expo Go app
   
3. **Run on simulator/emulator:**
   - Press `i` for iOS simulator (requires Xcode on macOS)
   - Press `a` for Android emulator (requires Android Studio)

## How to Use

1. **Enter your name** in the text input field
2. **Press "Start Ride"** to begin the session
3. **Count the notifications** as they appear (they'll be random over 10 minutes)
4. **Press "End Ride"** when you're done
5. **Enter your guess** when prompted
6. **View the results** comparing your guess to the actual count
7. Results are automatically saved to Firestore

## Project Structure

```
ride-notification-counter/
├── App.tsx                 # Main application component
├── firebase.ts             # Firebase configuration and Firestore functions
├── notifications.ts        # Notification scheduling and handling
├── app.json               # Expo configuration
├── package.json           # Dependencies
└── README.md              # This file
```

## Testing

Run tests with:
```bash
npm test
```

## Troubleshooting

### Notifications not appearing

- **iOS**: Make sure you've granted notification permissions when prompted
- **Android**: Check that notification permissions are enabled in device settings
- **Expo Go**: Notifications work in Expo Go, but for production, you'll need to build a standalone app

### Firebase connection errors

- Verify your `firebaseConfig` in `firebase.ts` is correct
- Check that Firestore is enabled in your Firebase project
- Ensure you have an internet connection
- Check Firebase Console for any quota limits

### App crashes on start

- Clear Expo cache: `npx expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check that all dependencies are installed correctly

### Notifications not scheduling

- Ensure notification permissions are granted
- Check console logs for any errors
- Verify the notification handler is set up correctly

## Development Notes

- The app uses Firebase v9 modular SDK
- Notifications are scheduled using `expo-notifications`
- All code is written in TypeScript
- The app uses React hooks for state management
- No authentication is required (testing mode)

## Building for Production

To build standalone apps:

```bash
# iOS
npx expo build:ios

# Android
npx expo build:android
```

**Important:** Before deploying to production:
1. Update Firestore security rules to restrict access
2. Consider adding user authentication
3. Test thoroughly on physical devices
4. Review and update notification permissions

## License

MIT

## Support

For issues or questions, please check:
- [Expo Documentation](https://docs.expo.dev/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [React Native Documentation](https://reactnative.dev/)
