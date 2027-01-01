import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Bar, Btn, Card, Chip, H, Input, MiniBars, P, Row, Screen, Stat } from '../../src/components/ui';
import { WORKOUT_PLANS } from '../../src/data/content';
import { readHealthConnectSteps } from '../../src/health';
import { STEP_MILESTONES, bmi, bmiClass, milestoneReward, todayKey } from '../../src/logic/game';
import { useApp } from '../../src/store/AppContext';

export default function Fitness() {
  const { state, update, claimMilestone, logSteps, toast } = useApp();
  const router = useRouter();
  const [tab, setTab] = useState<'steps' | 'body' | 'workouts'>('steps');
  const [manual, setManual] = useState('');
  const [weight, setWeight] = useState(String(state.player.weightKg));
  const [waist, setWaist] = useState(String(state.player.waistCm));
  const [height, setHeight] = useState(String(state.player.heightCm));
  const [bodyFilter, setBodyFilter] = useState<'all' | 'weight' | 'waist'>('all');
  const [planCat, setPlanCat] = useState('All');

  const today = state.steps.find((d) => d.date === todayKey()) ?? { steps: 0, source: 'none', claimedMilestones: [] as number[] };
  const week = state.steps.slice(-7); const month = state.steps.slice(-30);
  const bmiVal = bmi(state.player.weightKg, state.player.heightCm);
  const isRestDay = !state.player.workoutDays.includes(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()]);

  const connectHealth = async () => {
    try { const r = await readHealthConnectSteps(); logSteps(r.steps, 'health-connect'); toast(`Health Connect verified: ${r.steps.toLocaleString()} steps`); }
    catch (e: any) { toast(e?.message ?? 'Health Connect unavailable'); }
  };

  return (
    <Screen>
      <H size={26}>Fitness Forge</H>
      <Row>
        <Chip label="Steps" active={tab === 'steps'} onPress={() => setTab('steps')} />
        <Chip label="Body & BMI" active={tab === 'body'} onPress={() => setTab('body')} />
        <Chip label="Workouts" active={tab === 'workouts'} onPress={() => setTab('workouts')} />
      </Row>

      {tab === 'steps' && <>
        <Card>
          <P muted size={12} bold>TODAY · SOURCE: {today.source.toUpperCase()}{today.source === 'manual' ? ' (unverified)' : today.source === 'health-connect' ? ' (verified)' : ''}</P>
          <H size={36}>{today.steps.toLocaleString()} steps</H>
          <Bar value={today.steps} max={state.player.stepGoal} />
          <Row>
            <Stat label="Goal" value={state.player.stepGoal.toLocaleString()} />
            <Stat label="Distance" value={`${(today.steps * 0.00075).toFixed(1)} km`} />
            <Stat label="Active" value={`${Math.round(today.steps / 100)} min`} />
            <Stat label="Calories" value={`${Math.round(today.steps * 0.04)}`} />
          </Row>
          <Btn label="Sync Health Connect" onPress={connectHealth} />
          <P muted size={12}>Health Connect + step sensor need a dev build; in Expo Go use manual logging (marked unverified, rewards still claimable).</P>
          <Row>
            <View style={{ flex: 1 }}><Input label="Manual steps to add" value={manual} onChangeText={setManual} keyboardType="numeric" placeholder="e.g. 1500" /></View>
          </Row>
          <Btn ghost label="Log Manual Steps" onPress={() => { const n = parseInt(manual); if (n > 0) { logSteps(n, 'manual'); setManual(''); toast(`Logged ${n} manual steps (unverified)`); } }} />
        </Card>
        <Card>
          <H size={17}>Milestones (claim once per day)</H>
          {STEP_MILESTONES.map((m) => {
            const claimed = today.claimedMilestones.includes(m); const reached = today.steps >= m; const r = milestoneReward(m);
            return (
              <Row key={m} style={{ justifyContent: 'space-between' }}>
                <P>{reached ? '✓' : '○'} {m.toLocaleString()} steps · +{r.xp} XP/+{r.coins}</P>
                <Btn label={claimed ? 'Claimed' : 'Claim'} disabled={claimed || !reached} onPress={() => claimMilestone(m)} />
              </Row>
            );
          })}
        </Card>
        <Card><H size={17}>Last 7 days</H><MiniBars data={week.map((d) => d.steps)} labels={week.map((d) => d.date.slice(8))} /></Card>
        <Card><H size={17}>Last 30 days</H><MiniBars data={month.map((d) => d.steps)} height={70} /></Card>
      </>}

      {tab === 'body' && <>
        <Card>
          <P muted size={12} bold>BMI</P>
          <H size={36}>{bmiVal || '—'} <P muted size={16}>{bmiClass(bmiVal)}</P></H>
          <Bar value={bmiVal} max={40} />
          <P muted size={12}>Under 18.5 underweight · 18.5–24.9 healthy · 25–29.9 overweight · 30+ obese</P>
          <Row>
            <Stat label="Weight" value={`${state.player.weightKg} kg`} />
            <Stat label="Waist" value={`${state.player.waistCm} cm`} />
            <Stat label="Height" value={`${state.player.heightCm} cm`} />
          </Row>
        </Card>
        <Card>
          <H size={17}>Log measurements</H>
          <Input label="Weight (kg)" value={weight} onChangeText={setWeight} keyboardType="numeric" />
          <Input label="Waist (cm)" value={waist} onChangeText={setWaist} keyboardType="numeric" />
          <Input label="Height (cm)" value={height} onChangeText={setHeight} keyboardType="numeric" />
          <Btn label="Save & Recalculate BMI" onPress={() => {
            const w = parseFloat(weight), wa = parseFloat(waist), h = parseFloat(height);
            update((s) => ({ ...s, player: { ...s.player, weightKg: w || s.player.weightKg, waistCm: wa || s.player.waistCm, heightCm: h || s.player.heightCm }, body: [...s.body, { date: todayKey(), weightKg: w || s.player.weightKg, waistCm: wa || s.player.waistCm }] }));
            toast(`Saved. BMI ${bmi(w, h)} (${bmiClass(bmi(w, h))})`);
          }} />
        </Card>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}><H size={17}>History</H>
            <Row>{(['all', 'weight', 'waist'] as const).map((x) => <Chip key={x} label={x} active={bodyFilter === x} onPress={() => setBodyFilter(x)} />)}</Row>
          </Row>
          {bodyFilter !== 'waist' && <><P muted size={12}>Weight (kg)</P><MiniBars data={state.body.map((b) => b.weightKg)} labels={state.body.map((b) => b.date.slice(5))} /></>}
          {bodyFilter !== 'weight' && <><P muted size={12}>Waist (cm)</P><MiniBars data={state.body.map((b) => b.waistCm)} /></>}
          <P muted size={13}>Goal: {state.player.fitnessGoal} · Experience: {state.player.fitnessExperience}</P>
        </Card>
      </>}

      {tab === 'workouts' && <>
        {isRestDay
          ? <Card><H size={17}>Rest Day</H><P muted>Today is outside your workout days ({state.player.workoutDays.join(', ')}). Recovery is part of the forge — walk, stretch, sleep well. You can still train below.</P></Card>
          : <Card><H size={17}>Training Day</H><P muted>{state.player.fitnessGoal} · {state.player.equipment} · {state.player.location}</P></Card>}
        <Row>{['All', 'Strength', 'Core', 'Cardio', 'Mobility'].map((x) => <Chip key={x} label={x} active={planCat === x} onPress={() => setPlanCat(x)} />)}</Row>
        {WORKOUT_PLANS.filter((p) => planCat === 'All' || p.category === planCat).map((plan) => (
          <Card key={plan.id}>
            <Row style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <P bold size={17}>{plan.name}</P>
                <P muted size={12}>{plan.category} · {plan.level} · {plan.minutes} min · {plan.equipment} · +60 XP/+30 coins</P>
                <P muted size={12}>{plan.exercises.map((e) => e.name).join(' · ')}</P>
              </View>
            </Row>
            <Btn label="View & Start" onPress={() => router.push({ pathname: '/workout', params: { id: plan.id } })} />
          </Card>
        ))}
        <Card>
          <H size={17}>Workout History</H>
          {state.workouts.length === 0 && <P muted>No workouts yet.</P>}
          {state.workouts.slice(0, 10).map((w) => <P key={w.id} muted size={13}>✓ {w.name} · {w.date} · {w.minutes} min</P>)}
        </Card>
      </>}
    </Screen>
  );
}
