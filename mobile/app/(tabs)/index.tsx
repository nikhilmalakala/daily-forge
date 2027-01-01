import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { Bar, Btn, Card, H, P, Row, Screen, Stat, XPBar } from '../../src/components/ui';
import { REWARDS, rankForLevel, todayKey } from '../../src/logic/game';
import { useApp } from '../../src/store/AppContext';

export default function Home() {
  const { state, theme, completeTask } = useApp();
  const router = useRouter(); const c = theme.colors; const p = state.player;
  const quests = state.tasks.filter((t) => t.kind === 'quest');
  const done = quests.filter((t) => t.completed).length;
  const pct = quests.length ? Math.round((done / quests.length) * 100) : 0;
  const steps = state.steps.find((d) => d.date === todayKey())?.steps ?? 0;
  const workedOut = state.workouts.some((w) => w.date === todayKey());
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const dateStr = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <View>
          <P muted size={13}>{dateStr}</P>
          <H size={26}>{greeting}, {p.username}</H>
        </View>
        <Pressable onPress={() => router.push('/(tabs)/profile')}>
          <LinearGradient colors={c.gradient} style={{ width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.gold }}>
            <P size={24} bold>{p.avatar}</P>
          </LinearGradient>
        </Pressable>
      </Row>

      <LinearGradient colors={c.gradient} style={{ borderRadius: 24, padding: 18, gap: 12, borderWidth: 1, borderColor: c.border }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <P size={12} muted bold>PLAYER · RANK {rankForLevel(p.level)}</P>
            <H size={24}>{p.username}</H>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <P bold size={18}>● {p.coins}</P>
            <P muted size={12}>coins</P>
          </View>
        </Row>
        <XPBar />
        <Row>
          <Stat label="Day streak" value={`${p.streak} ✦`} />
          <Stat label="Daily quests" value={`${done}/${quests.length}`} />
          <Stat label="Completion" value={`${pct}%`} />
          <Stat label="Total XP" value={String(p.totalXp)} />
        </Row>
        <Bar value={pct} max={100} color={c.gold} />
      </LinearGradient>

      <Row>
        <Card style={{ flex: 1 }}>
          <P muted size={12} bold>STEPS TODAY</P>
          <H size={22}>{steps.toLocaleString()}</H>
          <Bar value={steps} max={p.stepGoal} />
          <P muted size={12}>Goal {p.stepGoal.toLocaleString()} · {Math.round((steps / p.stepGoal) * 100)}%</P>
          <Btn ghost label="Fitness" onPress={() => router.push('/(tabs)/fitness')} />
        </Card>
        <Card style={{ flex: 1 }}>
          <P muted size={12} bold>WORKOUT</P>
          <H size={22}>{workedOut ? 'Done' : 'Pending'}</H>
          <P muted size={12}>{workedOut ? 'Iron will proven today.' : `${p.fitnessGoal} · ${p.equipment}`}</P>
          <Btn ghost label={workedOut ? 'View plans' : 'Start workout'} onPress={() => router.push('/(tabs)/fitness')} />
        </Card>
      </Row>

      <Row style={{ justifyContent: 'space-between' }}>
        <H size={20}>Daily Quests</H>
        <P muted size={13}>{pct}% complete</P>
      </Row>
      {quests.map((q) => (
        <Card key={q.id} style={{ opacity: q.completed ? 0.65 : 1 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <P bold>{q.completed ? '✓ ' : ''}{q.title}</P>
              <P muted size={12}>{q.category} · {q.difficulty} · +{REWARDS[q.difficulty].xp} XP · +{REWARDS[q.difficulty].coins} coins</P>
            </View>
            <Btn label={q.claimed ? 'Claimed' : 'Complete'} disabled={q.claimed} onPress={() => completeTask(q.id)} />
          </Row>
        </Card>
      ))}
      <Card>
        <H size={17}>Unlock anime themes with coins</H>
        <P muted size={13}>15 collections × 5 themes each — every theme bought individually in the Marketplace.</P>
        <Btn label="Open Marketplace" onPress={() => router.push('/(tabs)/marketplace')} />
      </Card>
    </Screen>
  );
}
