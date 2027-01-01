// Local notifications via expo-notifications (lazy require + try/catch so
// Expo Go / web never crash). Remote push needs a dev build + EAS project id.
export async function scheduleLocal(title: string, body: string, secondsFromNow = 3600): Promise<boolean> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const N = require('expo-notifications');
    const perm = await N.requestPermissionsAsync();
    if (!perm.granted) return false;
    await N.scheduleNotificationAsync({
      content: { title, body },
      trigger: { seconds: Math.max(5, secondsFromNow) },
    });
    return true;
  } catch { return false; }
}
