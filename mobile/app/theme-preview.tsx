import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { Btn, H, P, Row } from '../src/components/ui';
import { themeById } from '../src/data/themes';
import { rankForLevel } from '../src/logic/game';
import { useApp } from '../src/store/AppContext';

/** Full theme preview: renders a mock Daily Forge UI in the theme's colors. */
export default function ThemePreview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = themeById(id ?? ''); const c = t.colors;
  const { state, buyTheme, applyTheme } = useApp(); const router = useRouter();
  const owned = state.ownedThemes.includes(t.id); const active = state.activeThemeId === t.id;
  const card = { backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: 20, padding: 16, gap: 8 } as const;
  const txt = { color: c.text } as const; const mut = { color: c.muted } as const;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, padding: 18, gap: 14 }}>
      <LinearGradient colors={c.gradient} style={{ borderRadius: 24, padding: 20, gap: 6, borderWidth: 1, borderColor: c.border }}>
        <P size={12} muted bold>{t.collection.toUpperCase()} COLLECTION · {t.rarity.toUpperCase()}</P>
        <H size={30}>{t.name}</H>
        <P muted>{t.tagline}</P>
        <Row>{[c.primary, c.secondary, c.accent, c.gold].map((col, i) => <View key={i} style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: col }} />)}</Row>
      </LinearGradient>
      <View style={card}>
        <Row style={{ justifyContent: 'space-between' }}>
          <P bold style={txt}>Preview · Level {state.player.level}</P>
          <View style={{ backgroundColor: c.primary, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
            <P bold size={12}>Rank {rankForLevel(state.player.level)}</P>
          </View>
        </Row>
        <View style={{ height: 14, borderRadius: 999, backgroundColor: c.border, overflow: 'hidden' }}>
          <LinearGradient colors={[c.secondary, c.primary, c.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: '68%', height: '100%' }} />
        </View>
        <P size={13} style={mut}>XP bar, cards, buttons, nav, coins and rank badges all recolor with this theme.</P>
        <Row style={{ justifyContent: 'space-between' }}>
          <P bold style={{ color: c.gold }}>● {state.player.coins} coins</P>
          <P size={13} style={mut}>Daily quests 3/5</P>
        </Row>
      </View>
      <View style={[card, { flexDirection: 'row', justifyContent: 'space-around' }]}>
        {['HOME', 'TASKS', 'FITNESS', 'SHOP', 'PROFILE'].map((x, i) => (
          <P key={x} size={10} bold style={{ color: i === 0 ? c.accent : c.muted }}>{x}</P>
        ))}
      </View>
      {active ? <Btn label="Currently Active" disabled />
        : owned ? <Btn label="Apply This Theme" onPress={() => { applyTheme(t.id); router.back(); }} />
        : <Btn label={`Unlock for ● ${t.price} coins (you have ${state.player.coins})`} onPress={() => { if (buyTheme(t.id)) router.back(); }} />}
      <Btn ghost label="Close Preview" onPress={() => router.back()} />
    </View>
  );
}
