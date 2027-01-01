import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Btn, Card, Chip, H, Input, P, Row, Screen } from '../../src/components/ui';
import { ALL_THEMES, COLLECTION_NAMES, themesInCollection } from '../../src/data/themes';
import { ThemeConfig } from '../../src/theme/tokens';
import { useApp } from '../../src/store/AppContext';

export default function Marketplace() {
  const { state, buyTheme, applyTheme } = useApp();
  const router = useRouter();
  const [filter, setFilter] = useState('All collections');
  const [search, setSearch] = useState('');
  const collections = filter === 'All collections' ? COLLECTION_NAMES : [filter];

  const ThemeCard = ({ t }: { t: ThemeConfig }) => {
    const owned = state.ownedThemes.includes(t.id);
    const active = state.activeThemeId === t.id;
    const afford = state.player.coins >= t.price;
    return (
      <View style={{ width: '48%', gap: 8 }}>
        <Pressable onPress={() => router.push({ pathname: '/theme-preview', params: { id: t.id } })}>
          <LinearGradient colors={t.colors.gradient} style={{ height: 104, borderRadius: 18, padding: 12, justifyContent: 'flex-end', borderWidth: active ? 2 : 1, borderColor: active ? t.colors.gold : t.colors.border }}>
            <P bold size={15}>{t.name}</P>
            <P size={11} muted>{t.rarity} · {t.collection}</P>
            <Row>
              {[t.colors.primary, t.colors.secondary, t.colors.accent, t.colors.gold].map((col, i) => (
                <View key={i} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: col, borderWidth: 1, borderColor: '#ffffff55' }} />
              ))}
            </Row>
          </LinearGradient>
        </Pressable>
        {active ? <Btn label="Active" disabled />
          : owned ? <Btn ghost label="Apply Theme" onPress={() => applyTheme(t.id)} />
          : <Btn label={`Unlock · ● ${t.price}${afford ? '' : ' (need more)'}`} onPress={() => buyTheme(t.id)} />}
        <Btn ghost label="Preview" onPress={() => router.push({ pathname: '/theme-preview', params: { id: t.id } })} />
      </View>
    );
  };

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <View><H size={26}>Marketplace</H><P muted size={13}>15 anime collections · 5 themes each · unlock individually with coins</P></View>
        <Card><P bold>● {state.player.coins}</P><P muted size={11}>coins</P></Card>
      </Row>
      <Input label="Search themes" value={search} onChangeText={setSearch} placeholder="e.g. Beru, Bankai, Neon…" />
      <H size={17}>All Collections</H>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {COLLECTION_NAMES.map((name) => {
          const themes = themesInCollection(name);
          const ownedCount = themes.filter((t) => state.ownedThemes.includes(t.id)).length;
          return (
            <Pressable key={name} style={{ width: '48%' }} onPress={() => setFilter(filter === name ? 'All collections' : name)}>
              <LinearGradient colors={themes[4].colors.gradient} style={{ borderRadius: 18, padding: 14, minHeight: 92, justifyContent: 'flex-end', borderWidth: filter === name ? 2 : 1, borderColor: filter === name ? '#f5c451' : themes[0].colors.border }}>
                <P bold>{name}</P>
                <P size={11} muted>{themes[0].tagline}</P>
                <P size={11} bold>5 themes · {ownedCount}/5 owned</P>
              </LinearGradient>
            </Pressable>
          );
        })}
      </View>
      <Row>
        <Chip label="All collections" active={filter === 'All collections'} onPress={() => setFilter('All collections')} />
        <Chip label="Owned" active={filter === 'Owned'} onPress={() => setFilter('Owned')} />
      </Row>

      {filter === 'Owned' ? (
        <>
          <H size={19}>Your Themes ({state.ownedThemes.length})</H>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {ALL_THEMES.filter((t) => state.ownedThemes.includes(t.id)).map((t) => <ThemeCard key={t.id} t={t} />)}
          </View>
        </>
      ) : collections.map((name) => {
        const themes = themesInCollection(name).filter((t) => !search || t.name.toLowerCase().includes(search.toLowerCase()) || name.toLowerCase().includes(search.toLowerCase()));
        if (!themes.length) return null;
        return (
          <View key={name} style={{ gap: 12 }}>
            <View>
              <H size={19}>{name}</H>
              <P muted size={12}>{themesInCollection(name)[0].tagline} · each theme unlocked individually — no bundle purchase</P>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {themes.map((t) => <ThemeCard key={t.id} t={t} />)}
            </View>
          </View>
        );
      })}
      <Card><P muted size={12}>Earn coins from quests (easy +5, medium +10, hard +25), workouts (+30), step milestones and challenges. Prices: Rare 250 · Epic 400 · Legendary 600. Default Daily Forge theme is free.</P></Card>
    </Screen>
  );
}
