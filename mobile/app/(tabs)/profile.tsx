import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { Btn, Card, H, MiniBars, P, Row, Screen, Stat, XPBar } from '../../src/components/ui';
import { ACHIEVEMENTS } from '../../src/data/content';
import { themeById } from '../../src/data/themes';
import { rankForLevel } from '../../src/logic/game';
import { useApp } from '../../src/store/AppContext';

export default function Profile() {
  const { state, theme } = useApp(); const router = useRouter();
  const p = state.player; const c = theme.colors;
  const weekSteps = state.steps.slice(-7).map((d) => d.steps);
  const productivity = state.tasks.filter((t) => t.completed).length;
  return (
    <Screen>
      <LinearGradient colors={c.gradient} style={{ borderRadius: 24, padding: 20, gap: 12, borderWidth: 1, borderColor: c.border, alignItems: 'center' }}>
        <View style={{ width: 76, height: 76, borderRadius: 24, backgroundColor: c.card, borderWidth: 2, borderColor: c.gold, alignItems: 'center', justifyContent: 'center' }}>
          <P size={34} bold>{p.avatar}</P>
        </View>
        <H size={26}>{p.username}</H>
        <P muted size={13}>{state.auth?.email} · {p.role === 'admin' ? 'Admin' : 'Player'}</P>
        <Row>
          <View style={{ backgroundColor: c.primary, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5 }}><P bold size={13}>Rank {rankForLevel(p.level)}</P></View>
          <View style={{ backgroundColor: c.card, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5, borderWidth: 1, borderColor: c.gold }}><P bold size={13} style={{ color: c.gold }}>● {p.coins} coins</P></View>
        </Row>
        <View style={{ alignSelf: 'stretch' }}><XPBar /></View>
        <Row>
          <Stat label="Streak" value={`${p.streak}d`} />
          <Stat label="Best streak" value={`${p.bestStreak}d`} />
          <Stat label="Tasks done" value={String(state.completedCount)} />
          <Stat label="Workouts" value={String(state.workouts.length)} />
        </Row>
        <P muted size={12}>Theme: {themeById(state.activeThemeId).name} ({themeById(state.activeThemeId).collection}) · {state.ownedThemes.length} owned</P>
      </LinearGradient>

      <Row>
        <Btn label="Focus Tools" onPress={() => router.push('/focus')} />
        <Btn ghost label="Settings" onPress={() => router.push('/settings')} />
        {p.role === 'admin' && <Btn ghost label="Admin" onPress={() => router.push('/admin')} />}
      </Row>

      <Card>
        <H size={18}>Analytics</H>
        <P muted size={13} bold>Productivity — tasks completed: {productivity} · focus sessions: {state.focus.length} ({state.focus.reduce((a, f) => a + f.minutes, 0)} min)</P>
        <MiniBars data={weekSteps} labels={state.steps.slice(-7).map((d) => d.date.slice(8))} />
        <P muted size={12}>Fitness — steps, last 7 days · total workouts {state.workouts.length}</P>
        <P muted size={13}>Game — Level {p.level} · Rank {rankForLevel(p.level)} · {p.totalXp} total XP · {state.achievements.length}/{ACHIEVEMENTS.length} achievements</P>
      </Card>

      <H size={19}>Achievements</H>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {ACHIEVEMENTS.map((a) => {
          const unlocked = state.achievements.includes(a.id);
          return (
            <Card key={a.id} style={{ width: '48%', opacity: unlocked ? 1 : 0.45, alignItems: 'center' }}>
              <P size={28} bold style={{ color: unlocked ? c.gold : c.muted }}>{a.symbol}</P>
              <P bold size={14}>{a.name}</P>
              <P muted size={11}>{a.desc}</P>
              <P size={11} bold>{unlocked ? 'Unlocked' : 'Locked'}</P>
            </Card>
          );
        })}
      </View>

      <Card>
        <H size={17}>Player Details</H>
        <P muted size={13}>Age {p.age} · {p.heightCm} cm · {p.weightKg} kg · Waist {p.waistCm} cm</P>
        <P muted size={13}>Goal: {p.fitnessGoal} ({p.fitnessExperience}) · {p.equipment} · {p.location}</P>
        <P muted size={13}>Workout days: {p.workoutDays.join(', ')} · Wake {p.wakeTime} · Sleep {p.sleepTime}</P>
        <P muted size={13}>Productivity: {p.productivityGoal}</P>
        <Btn ghost label="Edit via Onboarding" onPress={() => router.push('/onboarding')} />
      </Card>
    </Screen>
  );
}
