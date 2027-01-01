import React, { useState } from 'react';
import { View } from 'react-native';
import { AVATARS } from '../src/data/content';
import { Bar, Btn, Card, Chip, H, Input, P, Row, Screen } from '../src/components/ui';
import { uid } from '../src/logic/game';
import { useApp } from '../src/store/AppContext';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export default function Onboarding() {
  const { state, update, toast } = useApp();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ ...state.player, age: String(state.player.age), heightCm: String(state.player.heightCm), weightKg: String(state.player.weightKg) });
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  const toggleDay = (d: string) => set('workoutDays', f.workoutDays.includes(d) ? f.workoutDays.filter((x) => x !== d) : [...f.workoutDays, d]);

  const finish = (skipped = false) => {
    update((s) => ({
      ...s, onboarded: true,
      player: { ...s.player, username: f.username || s.player.username, avatar: f.avatar, age: +f.age || 20, heightCm: +f.heightCm || 170, weightKg: +f.weightKg || 65, fitnessExperience: f.fitnessExperience, fitnessGoal: f.fitnessGoal, equipment: f.equipment, location: f.location, workoutDays: f.workoutDays, wakeTime: f.wakeTime, sleepTime: f.sleepTime, productivityGoal: f.productivityGoal },
      // Generated daily plan from answers
      tasks: skipped ? s.tasks : [
        { id: uid(), title: `${f.fitnessGoal} workout (${f.equipment}, ${f.location})`, description: `Scheduled: ${f.workoutDays.join(', ')}`, category: 'Fitness', priority: 'high' as const, difficulty: 'medium' as const, deadline: new Date().toISOString().slice(0, 10), schedule: f.workoutDays.join('/'), recurrence: 'weekly' as const, reminder: true, kind: 'quest' as const, completed: false, claimed: false, createdAt: new Date().toISOString().slice(0, 10) },
        { id: uid(), title: f.productivityGoal || 'Daily deep-work block', description: `Wake ${f.wakeTime} · Sleep ${f.sleepTime}`, category: 'Study', priority: 'high' as const, difficulty: 'medium' as const, deadline: new Date().toISOString().slice(0, 10), schedule: 'Daily', recurrence: 'daily' as const, reminder: true, kind: 'quest' as const, completed: false, claimed: false, createdAt: new Date().toISOString().slice(0, 10) },
        ...s.tasks,
      ],
    }));
    toast(skipped ? 'Skipped — default plan loaded' : 'Your daily plan is forged');
  };

  const steps = [
    <Card key={0}><H size={20}>Who is forging?</H>
      <Input label="Username" value={f.username} onChangeText={(v: string) => set('username', v)} />
      <P muted size={13} bold>Choose your avatar sigil</P>
      <Row>{AVATARS.map((a) => <Chip key={a} label={a} active={f.avatar === a} onPress={() => set('avatar', a)} />)}</Row>
      <Input label="Age" value={f.age} onChangeText={(v: string) => set('age', v)} keyboardType="numeric" />
    </Card>,
    <Card key={1}><H size={20}>Your body stats</H>
      <Input label="Height (cm)" value={f.heightCm} onChangeText={(v: string) => set('heightCm', v)} keyboardType="numeric" />
      <Input label="Weight (kg)" value={f.weightKg} onChangeText={(v: string) => set('weightKg', v)} keyboardType="numeric" />
      <P muted size={13} bold>Fitness experience</P>
      <Row>{['Beginner', 'Intermediate', 'Advanced'].map((x) => <Chip key={x} label={x} active={f.fitnessExperience === x} onPress={() => set('fitnessExperience', x)} />)}</Row>
      <P muted size={13} bold>Fitness goal</P>
      <Row>{['Build strength', 'Lose fat', 'Build muscle', 'Endurance', 'Stay active'].map((x) => <Chip key={x} label={x} active={f.fitnessGoal === x} onPress={() => set('fitnessGoal', x)} />)}</Row>
    </Card>,
    <Card key={2}><H size={20}>Training setup</H>
      <P muted size={13} bold>Equipment</P>
      <Row>{['None', 'Dumbbells', 'Resistance bands', 'Full gym'].map((x) => <Chip key={x} label={x} active={f.equipment === x} onPress={() => set('equipment', x)} />)}</Row>
      <P muted size={13} bold>Location</P>
      <Row>{['Home', 'Gym', 'Outdoors', 'Hostel'].map((x) => <Chip key={x} label={x} active={f.location === x} onPress={() => set('location', x)} />)}</Row>
      <P muted size={13} bold>Workout days</P>
      <Row>{DAYS.map((d) => <Chip key={d} label={d} active={f.workoutDays.includes(d)} onPress={() => toggleDay(d)} />)}</Row>
    </Card>,
    <Card key={3}><H size={20}>Your rhythm</H>
      <Input label="Wake time (HH:MM)" value={f.wakeTime} onChangeText={(v: string) => set('wakeTime', v)} />
      <Input label="Sleep time (HH:MM)" value={f.sleepTime} onChangeText={(v: string) => set('sleepTime', v)} />
      <Input label="Productivity goal" value={f.productivityGoal} onChangeText={(v: string) => set('productivityGoal', v)} placeholder="e.g. Study 3h + build projects" />
      <P muted size={13}>We generate your daily quests + plan from these answers. Everything is editable later.</P>
    </Card>,
  ];

  return (
    <Screen>
      <View style={{ gap: 6, marginTop: 24 }}>
        <H size={28}>Forge Your Player</H>
        <P muted>Step {step + 1} of {steps.length}</P>
        <Bar value={step + 1} max={steps.length} />
      </View>
      {steps[step]}
      <Row>
        {step > 0 && <Btn ghost label="Back" onPress={() => setStep(step - 1)} />}
        {step < steps.length - 1
          ? <Btn label="Next" onPress={() => setStep(step + 1)} />
          : <Btn label="Generate My Plan" onPress={() => finish(false)} />}
        <Btn ghost label="Skip" onPress={() => finish(true)} />
      </Row>
    </Screen>
  );
}
