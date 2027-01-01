import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { rankForLevel, xpForLevel } from '../logic/game';
import { useApp } from '../store/AppContext';
import { font, radius, spacing } from '../theme/tokens';

export function Screen({ children }: { children: React.ReactNode }) {
  const { theme } = useApp(); const c = theme.colors;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <LinearGradient colors={[c.gradient[0], c.bg]} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: 110, gap: spacing.md }} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </View>
  );
}

export function Card({ children, style }: any) {
  const { theme } = useApp(); const c = theme.colors;
  return <View style={[{ backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm }, style]}>{children}</View>;
}

export function H({ children, size = font.h2 }: any) {
  const { theme } = useApp();
  return <Text style={{ color: theme.colors.text, fontSize: size, fontWeight: '800' }}>{children}</Text>;
}
export function P({ children, muted, size = font.body, bold, style }: any) {
  const { theme } = useApp();
  return <Text style={[{ color: muted ? theme.colors.muted : theme.colors.text, fontSize: size, fontWeight: bold ? '700' : '400', lineHeight: size * 1.4 }, style]}>{children}</Text>;
}

export function Btn({ label, onPress, ghost, danger, disabled }: { label: string; onPress?: () => void; ghost?: boolean; danger?: boolean; disabled?: boolean }) {
  const { theme } = useApp(); const c = theme.colors;
  if (ghost) return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => ({ borderWidth: 1, borderColor: danger ? c.danger : c.primary, borderRadius: radius.pill, paddingVertical: 10, paddingHorizontal: 16, alignItems: 'center', opacity: pressed || disabled ? 0.6 : 1 })}>
      <Text style={{ color: danger ? c.danger : c.accent, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => ({ opacity: pressed || disabled ? 0.6 : 1 })}>
      <LinearGradient colors={danger ? [c.danger, '#9f1239'] : [c.primary, c.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={{ borderRadius: radius.pill, paddingVertical: 12, paddingHorizontal: 18, alignItems: 'center' }}>
        <Text style={{ color: '#fff', fontWeight: '800' }}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const { theme } = useApp(); const c = theme.colors;
  return (
    <Pressable onPress={onPress} style={{ borderRadius: radius.pill, paddingVertical: 7, paddingHorizontal: 13, backgroundColor: active ? c.primary : c.card, borderWidth: 1, borderColor: active ? c.primary : c.border }}>
      <Text style={{ color: active ? '#fff' : c.muted, fontWeight: '700', fontSize: font.small }}>{label}</Text>
    </Pressable>
  );
}

export function Input({ label, ...props }: any) {
  const { theme } = useApp(); const c = theme.colors;
  return (
    <View style={{ gap: 6 }}>
      {label ? <P muted size={font.small} bold>{label}</P> : null}
      <TextInput placeholderTextColor={c.muted} {...props}
        style={{ backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, borderRadius: radius.md, color: c.text, paddingHorizontal: 14, paddingVertical: 12, fontSize: font.body }} />
    </View>
  );
}

export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const { theme } = useApp();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 }}>
      <P>{label}</P>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: theme.colors.primary, false: theme.colors.border }} />
    </View>
  );
}

/** Glowing animated XP bar (Reanimated). */
export function XPBar() {
  const { state, theme } = useApp(); const c = theme.colors;
  const need = xpForLevel(state.player.level);
  const pct = Math.min(100, (state.player.xp / need) * 100);
  const w = useSharedValue(0);
  useEffect(() => { w.value = withTiming(pct, { duration: 700 }); }, [pct]); // eslint-disable-line
  const style = useAnimatedStyle(() => ({ width: `${w.value}%` as any }));
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <P size={font.small} bold>Level {state.player.level} · Rank {rankForLevel(state.player.level)}</P>
        <P size={font.small} muted>{state.player.xp} / {need} XP</P>
      </View>
      <View style={{ height: 14, borderRadius: radius.pill, backgroundColor: c.border, overflow: 'hidden' }}>
        <Animated.View style={[{ height: '100%', borderRadius: radius.pill, shadowColor: c.primary, shadowOpacity: 0.9, shadowRadius: 10, elevation: 6 }, style]}>
          <LinearGradient colors={[c.secondary, c.primary, c.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
        </Animated.View>
      </View>
    </View>
  );
}

export function Bar({ value, max, color }: { value: number; max: number; color?: string }) {
  const { theme } = useApp(); const c = theme.colors;
  return (
    <View style={{ height: 8, borderRadius: radius.pill, backgroundColor: c.border, overflow: 'hidden' }}>
      <View style={{ height: '100%', width: `${Math.min(100, max ? (value / max) * 100 : 0)}%`, backgroundColor: color ?? c.primary, borderRadius: radius.pill }} />
    </View>
  );
}

/** Simple bar chart from numbers. */
export function MiniBars({ data, labels, height = 90 }: { data: number[]; labels?: string[]; height?: number }) {
  const { theme } = useApp(); const c = theme.colors;
  const max = Math.max(...data, 1);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: height + 18 }}>
      {data.map((v, i) => (
        <View key={i} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
          <View style={{ width: '100%', height: Math.max(3, (v / max) * height), borderRadius: 4, backgroundColor: i === data.length - 1 ? c.gold : c.primary, opacity: 0.55 + (v / max) * 0.45 }} />
          {labels ? <Text style={{ color: c.muted, fontSize: 9 }}>{labels[i]}</Text> : null}
        </View>
      ))}
    </View>
  );
}

export function Row({ children, style }: any) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' }, style]}>{children}</View>;
}
export function Stat({ label, value }: { label: string; value: string }) {
  const { theme } = useApp();
  return (
    <View style={{ flex: 1, minWidth: 70, alignItems: 'center', gap: 2 }}>
      <Text style={{ color: theme.colors.text, fontWeight: '800', fontSize: font.h3 }}>{value}</Text>
      <Text style={{ color: theme.colors.muted, fontSize: font.tiny }}>{label}</Text>
    </View>
  );
}
