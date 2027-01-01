// Health integration structure.
// - Android Health Connect via react-native-health-connect: requires a DEV
//   BUILD (not Expo Go). The native module is required lazily inside try/catch
//   so Expo Go demo mode never crashes; denial/unavailability is graceful.
// - Device step sensor (expo-sensors Pedometer) can be added the same way.
// - Manual logging always works and is flagged source:'manual' vs verified
//   source:'health-connect' in state, shown distinctly in the UI.
export type StepSource = 'health-connect' | 'sensor' | 'manual' | 'demo';
export interface HealthSteps { steps: number; distanceKm: number; activeMinutes: number; calories: number; source: StepSource }

export async function readHealthConnectSteps(): Promise<HealthSteps> {
  let HC: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    HC = require('react-native-health-connect');
  } catch {
    throw new Error('Health Connect needs a dev build (not Expo Go). Manual logging still works.');
  }
  const ok = await HC.initialize();
  if (!ok) throw new Error('Health Connect is not available on this device.');
  const granted = await HC.requestPermission([
    { accessType: 'read', recordType: 'Steps' },
    { accessType: 'read', recordType: 'Distance' },
    { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
  ]);
  if (!granted?.length) throw new Error('Health Connect permission denied. You can log steps manually instead.');
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const range = { operator: 'between', startTime: start.toISOString(), endTime: new Date().toISOString() };
  const steps = await HC.readRecords('Steps', { timeRangeFilter: range });
  const total = (steps?.records ?? []).reduce((a: number, r: any) => a + (r.count ?? 0), 0);
  return { steps: total, distanceKm: Math.round(total * 0.00075 * 10) / 10, activeMinutes: Math.round(total / 100), calories: Math.round(total * 0.04), source: 'health-connect' };
}
