import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import 'react-native-gesture-handler';
import { Btn, H, P } from '../src/components/ui';
import { rankForLevel } from '../src/logic/game';
import { AppProvider, useApp } from '../src/store/AppContext';

function Shell() {
  const { state, ready, theme, toasts, levelUp, clearLevelUp } = useApp();
  const segments = useSegments(); const router = useRouter();
  useEffect(() => {
    if (!ready) return;
    const inAuth = segments[0] === 'auth';
    const inOnboarding = segments[0] === 'onboarding';
    if (!state.auth && !inAuth) router.replace('/auth');
    else if (state.auth && !state.onboarded && !inOnboarding && !inAuth) router.replace('/onboarding');
    else if (state.auth && state.onboarded && (inAuth || inOnboarding)) router.replace('/(tabs)');
  }, [ready, state.auth, state.onboarded, segments]); // eslint-disable-line
  const c = theme.colors;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={state.mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="theme-preview" options={{ presentation: 'modal' }} />
        <Stack.Screen name="workout" />
        <Stack.Screen name="focus" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="admin" />
      </Stack>
      {/* Achievement / reward toasts */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 54, left: 16, right: 16, gap: 8 }}>
        {toasts.map((t, i) => (
          <View key={i} style={{ backgroundColor: c.surface, borderColor: c.gold, borderWidth: 1, borderRadius: 14, padding: 12 }}>
            <Text style={{ color: c.text, fontWeight: '700' }}>{t}</Text>
          </View>
        ))}
      </View>
      {/* Level-up animated modal */}
      <Modal visible={levelUp !== null} transparent animationType="fade" onRequestClose={clearLevelUp}>
        <Pressable onPress={clearLevelUp} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <LinearGradient colors={c.gradient} style={{ borderRadius: 28, padding: 32, alignItems: 'center', gap: 10, borderWidth: 1, borderColor: c.gold, width: '100%' }}>
            <Text style={{ color: c.gold, fontSize: 44 }}>✦</Text>
            <H size={34}>LEVEL UP!</H>
            <P bold>You reached Level {levelUp} · Rank {levelUp ? rankForLevel(levelUp) : ''}</P>
            <P muted>Forge Your Life. Earn Your Power.</P>
            <Btn label="Claim Power" onPress={clearLevelUp} />
          </LinearGradient>
        </Pressable>
      </Modal>
    </View>
  );
}
export default function RootLayout() {
  return <AppProvider><Shell /></AppProvider>;
}
