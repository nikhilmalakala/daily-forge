import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { View } from 'react-native';
import { AuthApi } from '../src/api/client';
import { Btn, Card, Chip, H, Input, P, Row, Screen } from '../src/components/ui';
import { useApp } from '../src/store/AppContext';

type Mode = 'login' | 'register' | 'forgot' | 'reset';
export default function Auth() {
  const { login, register, toast, apiMode, theme } = useApp();
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('Nikhil');
  const [email, setEmail] = useState('nikhil@dailyforge.app');
  const [password, setPassword] = useState('forge123');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<void>) => { setBusy(true); try { await fn(); } catch (e: any) { toast(e?.message ?? 'Something failed'); } finally { setBusy(false); } };

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 8, marginTop: 36 }}>
        <LinearGradient colors={theme.colors.gradient} style={{ width: 84, height: 84, borderRadius: 26, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.colors.gold }}>
          <P size={38} bold>◆</P>
        </LinearGradient>
        <H size={36}>DAILY FORGE</H>
        <P muted bold>Forge Your Life. Earn Your Power.</P>
        <P muted size={12}>{apiMode ? 'API mode: connected to backend' : 'Demo mode: fully offline, no backend needed'}</P>
      </View>
      <Row>
        {(['login', 'register', 'forgot', 'reset'] as Mode[]).map((m) => (
          <Chip key={m} label={m[0].toUpperCase() + m.slice(1)} active={mode === m} onPress={() => setMode(m)} />
        ))}
      </Row>
      <Card>
        {mode === 'register' && <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />}
        <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        {mode !== 'forgot' && <Input label={mode === 'reset' ? 'New password' : 'Password'} value={password} onChangeText={setPassword} secureTextEntry />}
        {mode === 'reset' && <Input label="Reset code (demo: any code)" value={code} onChangeText={setCode} />}
        {mode === 'login' && <Btn label={busy ? 'Signing in…' : 'Enter the Forge'} disabled={busy} onPress={() => run(() => login(email, password))} />}
        {mode === 'register' && <Btn label="Create Account" disabled={busy} onPress={() => run(() => register(username, email, password))} />}
        {mode === 'forgot' && <Btn label="Send Reset Code" disabled={busy} onPress={() => run(async () => { if (apiMode) await AuthApi.forgot(email); toast(apiMode ? 'Reset code sent to your email' : 'Demo: use any code on the Reset tab'); setMode('reset'); })} />}
        {mode === 'reset' && <Btn label="Reset Password" disabled={busy} onPress={() => run(async () => { if (apiMode) await AuthApi.reset(email, code, password); toast('Password reset — sign in now'); setMode('login'); })} />}
        <Btn ghost label="Continue with Google" onPress={() => toast('Google sign-in: wired via backend /auth/google + expo-auth-session ID token (see src/api/client.ts). Demo mode uses local account.')} />
        <P muted size={12}>Demo tip: any email/password works. Use an email starting with "admin" to preview the Admin screen. Session persists across restarts (AsyncStorage; JWT in SecureStore in API mode).</P>
      </Card>
    </Screen>
  );
}
