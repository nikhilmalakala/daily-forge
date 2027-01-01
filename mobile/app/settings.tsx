import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Btn, Card, Chip, H, P, Row, Screen, Toggle } from '../src/components/ui';
import { ALL_THEMES } from '../src/data/themes';
import { scheduleLocal } from '../src/notifications';
import { useApp } from '../src/store/AppContext';

export default function Settings() {
  const { state, update, logout, deleteAccount, resetDemo, apiMode, applyTheme, toast } = useApp();
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const owned = ALL_THEMES.filter((t) => state.ownedThemes.includes(t.id));
  return (
    <Screen>
      <Btn ghost label="← Back" onPress={() => router.back()} />
      <H size={26}>Settings</H>
      <Card>
        <H size={17}>Mode</H>
        <P>{apiMode ? 'API mode — EXPO_PUBLIC_API_URL is set; JWT in SecureStore, state syncs to backend.' : 'Demo mode — fully offline. AsyncStorage persistence, seeded data, local rewards logic. Set EXPO_PUBLIC_API_URL to connect the backend.'}</P>
        <Btn ghost label="Reset Demo Data" onPress={resetDemo} />
      </Card>
      <Card>
        <H size={17}>Appearance</H>
        <Row>
          <Chip label="Dark" active={state.mode === 'dark'} onPress={() => update((s) => ({ ...s, mode: 'dark' }))} />
          <Chip label="Light" active={state.mode === 'light'} onPress={() => update((s) => ({ ...s, mode: 'light' }))} />
        </Row>
        <P muted size={13} bold>Owned themes</P>
        <Row>{owned.map((t) => <Chip key={t.id} label={t.name} active={state.activeThemeId === t.id} onPress={() => applyTheme(t.id)} />)}</Row>
        <Btn ghost label="Get More Themes" onPress={() => router.push('/(tabs)/marketplace')} />
      </Card>
      <Card>
        <H size={17}>Notifications</H>
        {(['quests', 'workouts', 'streak', 'water'] as const).map((k) => (
          <Toggle key={k} label={`${k[0].toUpperCase() + k.slice(1)} reminders`} value={state.notif[k]}
            onChange={(v) => update((s) => ({ ...s, notif: { ...s.notif, [k]: v } }))} />
        ))}
        <Btn ghost label="Send Test Notification" onPress={async () => toast(await scheduleLocal('Daily Forge', 'Your forge is waiting. Complete a quest!', 5) ? 'Test notification scheduled (5s)' : 'Notification permission denied / unavailable in this runtime')} />
        <P muted size={12}>Local notifications via expo-notifications. Remote push needs a dev build + EAS project.</P>
      </Card>
      <Card>
        <H size={17}>Account</H>
        <P muted size={13}>{state.auth?.email} · role {state.player.role}</P>
        <Btn ghost label="Log Out" onPress={async () => { await logout(); router.replace('/auth'); }} />
        {!confirmDelete
          ? <Btn ghost danger label="Delete Account" onPress={() => setConfirmDelete(true)} />
          : <>
              <P bold>Delete account and all local data? This cannot be undone.</P>
              <Btn danger label="Yes, Delete Everything" onPress={async () => { await deleteAccount(); router.replace('/auth'); }} />
              <Btn ghost label="Cancel" onPress={() => setConfirmDelete(false)} />
            </>}
      </Card>
      <P muted size={12}>Daily Forge v1.0.0 · com.nikhilmalakala.dailyforge · Forge Your Life. Earn Your Power.</P>
    </Screen>
  );
}
