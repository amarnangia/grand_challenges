import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  requestNotificationPermissions,
  setupNotificationHandler,
  generateNotificationSchedule,
  scheduleNotifications,
  cancelAllNotifications,
} from './notifications';
import { saveRideResult } from './firebase';

// Type for ride status
type RideStatus = 'not_started' | 'in_progress' | 'complete';

export default function App() {
  // State management
  const [userName, setUserName] = useState<string>('');
  const [rideStatus, setRideStatus] = useState<RideStatus>('not_started');
  const [actualCount, setActualCount] = useState<number>(0);
  const [scheduledCount, setScheduledCount] = useState<number>(0);
  const [notificationIds, setNotificationIds] = useState<string[]>([]);
  const [permissionsGranted, setPermissionsGranted] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [rideStartTime, setRideStartTime] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [scheduledTimestamps, setScheduledTimestamps] = useState<number[]>([]);

  // Set up notification listener on mount
  useEffect(() => {
    // Request permissions and setup handler
    const initializeNotifications = async () => {
      setupNotificationHandler();
      const granted = await requestNotificationPermissions();
      setPermissionsGranted(granted);
      
      if (!granted) {
        Alert.alert(
          'Permissions Required',
          'Notifications are required for this app to function. Please enable notifications in your device settings.',
          [{ text: 'OK' }]
        );
      }
    };

    initializeNotifications();

    // Set up notification received listener
    const subscription = Notifications.addNotificationReceivedListener((notification) => {
      console.log('Notification received:', notification);
      // Increment actual count only if ride is in progress
      setActualCount((prev) => prev + 1);
    });

    // Cleanup listener on unmount
    return () => {
      subscription.remove();
    };
  }, []);

  // Timer effect for ride in progress
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (rideStatus === 'in_progress') {
      interval = setInterval(() => {
        setElapsedTime(Date.now() - rideStartTime);
      }, 100); // Update every 100ms for smooth display
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [rideStatus, rideStartTime]);

  // Handle Start Ride button press
  const handleStartRide = async () => {
    if (userName.trim() === '') {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    if (isProcessing) return; // Prevent double-tap
    setIsProcessing(true);

    try {
      // Generate notification schedule
      const schedule = generateNotificationSchedule();
      setScheduledCount(schedule.totalCount);
      setScheduledTimestamps(schedule.timestamps);
      setActualCount(0);
      setRideStatus('in_progress');
      setRideStartTime(Date.now());
      setElapsedTime(0);

      // Schedule notifications
      const ids = await scheduleNotifications(schedule, () => {
        // This callback is not used in current implementation
        // Actual count is incremented via notification listener
      });
      setNotificationIds(ids);

      console.log(`Ride started: ${schedule.totalCount} notifications scheduled`);
      console.log('Timestamps:', schedule.timestamps.map(t => `${t.toFixed(1)}s`).join(', '));
    } catch (error) {
      console.error('Error starting ride:', error);
      Alert.alert('Error', 'Failed to start ride. Please try again.');
      setRideStatus('not_started');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle End Ride button press
  const handleEndRide = async () => {
    if (isProcessing) return; // Prevent double-tap
    setIsProcessing(true);

    try {
      // Cancel remaining notifications
      await cancelAllNotifications(notificationIds);
      setRideStatus('complete');

      // Prompt user for their guess
      Alert.prompt(
        'Ride Complete',
        'How many notifications did you count?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => {
              // Reset state if user cancels
              resetState();
              setIsProcessing(false);
            },
          },
          {
            text: 'Submit',
            onPress: async (guessText) => {
              await handleGuessSubmission(guessText || '0');
              setIsProcessing(false);
            },
          },
        ],
        'plain-text',
        '',
        'number-pad'
      );
    } catch (error) {
      console.error('Error ending ride:', error);
      Alert.alert('Error', 'Failed to end ride properly.');
      setIsProcessing(false);
    }
  };

  // Handle guess submission
  const handleGuessSubmission = async (guessText: string) => {
    const guessedCount = parseInt(guessText, 10);

    // Validate input
    if (isNaN(guessedCount) || guessedCount < 0) {
      Alert.alert('Invalid Input', 'Please enter a valid positive number.');
      // Re-prompt
      handleEndRide();
      return;
    }

    // Calculate difference
    const difference = Math.abs(actualCount - guessedCount);

    // Display comparison result
    Alert.alert(
      'Results',
      `You guessed: ${guessedCount}\nActual count: ${actualCount}\nDifference: ${difference}`,
      [
        {
          text: 'OK',
          onPress: async () => {
            // Save to Firestore
            try {
              await saveRideResult({
                name: userName,
                actualCount,
                guessedCount,
                difference,
              });
              Alert.alert('Success', 'Results saved successfully!');
            } catch (error) {
              console.error('Error saving results:', error);
              Alert.alert('Error', 'Failed to save results. Please check your internet connection.');
            }

            // Reset state
            resetState();
          },
        },
      ]
    );
  };

  // Reset state to initial values
  const resetState = () => {
    setRideStatus('not_started');
    setActualCount(0);
    setScheduledCount(0);
    setNotificationIds([]);
    setElapsedTime(0);
    setRideStartTime(0);
    setScheduledTimestamps([]);
  };

  // Format time in seconds
  const formatTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Helper function to get status text
  const getStatusText = (): string => {
    switch (rideStatus) {
      case 'not_started':
        return 'Ride not started';
      case 'in_progress':
        return 'Ride in progress…';
      case 'complete':
        return 'Ride complete';
    }
  };

  // Check if start button should be disabled
  const isStartDisabled = userName.trim() === '' || rideStatus !== 'not_started' || !permissionsGranted || isProcessing;
  const isEndDisabled = rideStatus !== 'in_progress' || isProcessing;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ride Notification Counter</Text>
      
      {/* Status Display */}
      <Text style={styles.status}>{getStatusText()}</Text>
      
      {/* User Name Input */}
      <TextInput
        style={styles.input}
        placeholder="Enter your name"
        value={userName}
        onChangeText={setUserName}
        editable={rideStatus !== 'in_progress'}
      />
      
      {/* Start Ride Button */}
      <TouchableOpacity
        style={[styles.button, isStartDisabled && styles.buttonDisabled]}
        onPress={handleStartRide}
        disabled={isStartDisabled}
      >
        <Text style={styles.buttonText}>Start Ride</Text>
      </TouchableOpacity>
      
      {/* End Ride Button */}
      <TouchableOpacity
        style={[styles.button, styles.endButton, isEndDisabled && styles.buttonDisabled]}
        onPress={handleEndRide}
        disabled={isEndDisabled}
      >
        <Text style={styles.buttonText}>End Ride</Text>
      </TouchableOpacity>
      
      {/* Debug Info */}
      <View style={styles.debugInfo}>
        <Text style={styles.debugText}>Scheduled: {scheduledCount}</Text>
        <Text style={styles.debugText}>Actual: {actualCount}</Text>
        
        {/* Timer */}
        {rideStatus === 'in_progress' && (
          <Text style={styles.timerText}>
            Timer: {formatTime(elapsedTime)}
          </Text>
        )}
        
        {/* Scheduled Timestamps */}
        {scheduledTimestamps.length > 0 && (
          <View style={styles.timestampsContainer}>
            <Text style={styles.debugText}>Expected notification times (seconds):</Text>
            <Text style={styles.timestampText}>
              {scheduledTimestamps.map(t => t.toFixed(1)).join(', ')}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  status: {
    fontSize: 18,
    marginBottom: 20,
    color: '#666',
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 20,
  },
  button: {
    width: '100%',
    height: 50,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  endButton: {
    backgroundColor: '#FF3B30',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  debugInfo: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    width: '100%',
  },
  debugText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  timerText: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 5,
  },
  timestampsContainer: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  timestampText: {
    fontSize: 12,
    color: '#888',
    marginTop: 5,
    flexWrap: 'wrap',
  },
});
