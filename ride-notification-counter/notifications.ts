import * as Notifications from 'expo-notifications';

/**
 * Requests notification permissions from the operating system
 * @returns Promise<boolean> - true if permissions granted, false otherwise
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  return finalStatus === 'granted';
}

/**
 * Configures the notification handler to show notifications in foreground
 */
export function setupNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/**
 * Interface for notification schedule
 */
export interface NotificationSchedule {
  totalCount: number;
  timestamps: number[];
}

/**
 * Generates a random notification schedule
 * @returns NotificationSchedule with random count (3-12) and timestamps within 600 seconds
 */
export function generateNotificationSchedule(): NotificationSchedule {
  // Generate random count between 3 and 12 (inclusive)
  const totalCount = Math.floor(Math.random() * 10) + 3;
  
  // Generate random timestamps within 600 seconds (10 minutes)
  const timestamps: number[] = [];
  for (let i = 0; i < totalCount; i++) {
    timestamps.push(Math.random() * 600);
  }
  
  // Sort timestamps in ascending order
  timestamps.sort((a, b) => a - b);
  
  return {
    totalCount,
    timestamps
  };
}

/**
 * Schedules notifications based on the provided schedule
 * @param schedule - The notification schedule with timestamps
 * @param onNotificationReceived - Callback function to call when notification is received
 * @returns Promise<string[]> - Array of notification identifiers
 */
export async function scheduleNotifications(
  schedule: NotificationSchedule,
  onNotificationReceived: () => void
): Promise<string[]> {
  const notificationIds: string[] = [];
  
  for (const timestamp of schedule.timestamps) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Ride Notification',
        body: 'Notification! Count this one.',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: timestamp,
        repeats: false,
      },
    });
    
    notificationIds.push(id);
  }
  
  return notificationIds;
}

/**
 * Cancels all scheduled notifications
 * @param notificationIds - Array of notification identifiers to cancel
 */
export async function cancelAllNotifications(notificationIds: string[]): Promise<void> {
  try {
    for (const id of notificationIds) {
      await Notifications.cancelScheduledNotificationAsync(id);
    }
    console.log('All notifications cancelled successfully');
  } catch (error) {
    console.error('Error cancelling notifications:', error);
  }
}
