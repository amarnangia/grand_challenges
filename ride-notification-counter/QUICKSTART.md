# Quick Start Guide

Get the Ride Notification Counter app running in 5 minutes!

## Step 1: Install Dependencies (1 min)

```bash
cd ride-notification-counter
npm install
```

## Step 2: Set Up Firebase (2 min)

### Option A: Quick Test (Skip Firebase)
For immediate testing without Firebase, you can comment out the Firebase save in `App.tsx`:

```typescript
// Comment out this line in handleGuessSubmission:
// await saveRideResult({ ... });
```

### Option B: Full Setup (Recommended)
Follow the detailed guide in `FIREBASE_SETUP.md` or:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Firestore (test mode)
4. Get your config from Project Settings
5. Update `firebase.ts` with your config

## Step 3: Run the App (1 min)

```bash
npx expo start
```

Then:
- **On Phone**: Scan QR code with Expo Go app
- **On Simulator**: Press `i` (iOS) or `a` (Android)

## Step 4: Test It Out (1 min)

1. Enter your name
2. Press "Start Ride"
3. Grant notification permissions
4. Wait for notifications (or check immediately)
5. Press "End Ride"
6. Enter your guess
7. See the results!

## Troubleshooting

### "Start Ride" button is disabled
- Make sure you entered a name
- Check that notification permissions are granted

### No notifications appearing
- Grant notification permissions when prompted
- Check device notification settings
- Try restarting the app

### Firebase errors
- Verify your `firebaseConfig` in `firebase.ts`
- Check that Firestore is enabled
- Ensure you have internet connection

### App won't start
- Clear cache: `npx expo start -c`
- Reinstall: `rm -rf node_modules && npm install`

## What's Next?

- Read `README.md` for full documentation
- Check `TESTING_CHECKLIST.md` for comprehensive testing
- Review `FIREBASE_SETUP.md` for detailed Firebase instructions

## Development Tips

### Faster Testing
To test faster without waiting 10 minutes, temporarily modify `notifications.ts`:

```typescript
// Change this line in generateNotificationSchedule:
timestamps.push(Math.random() * 60); // 60 seconds instead of 600
```

### View Scheduled Notifications
Add this to see what's scheduled:

```typescript
const scheduled = await Notifications.getAllScheduledNotificationsAsync();
console.log('Scheduled notifications:', scheduled);
```

### Clear All Notifications
If you need to reset:

```typescript
await Notifications.cancelAllScheduledNotificationsAsync();
```

## Need Help?

- Check the console logs for errors
- Review the full `README.md`
- Ensure all dependencies are installed
- Try on a physical device if simulator has issues

Happy testing! 🚀
