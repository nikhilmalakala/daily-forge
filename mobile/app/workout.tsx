import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Btn, Card, Chip, H, Input, P, Row, Screen, Bar } from '../src/components/ui';
import { WORKOUT_PLANS } from '../src/data/content';
import { useApp } from '../src/store/AppContext';

export default function Workout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = WORKOUT_PLANS.find((p) => p.id === id) ?? WORKOUT_PLANS[0];
  const { finishWorkout, toast } = useApp(); const router = useRouter();
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [rest, setRest] = useState(0);
  const [doneSets, setDoneSets] = useState<Record<string, number>>({});
  const [actualReps, setActualReps] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState(plan.exercises[0].id);
  const timer = useRef<any>(null);

  useEffect(() => {
    if (started && !paused) timer.current = setInterval(() => { setElapsed((e) => e + 1); setRest((r) => Math.max(0, r - 1)); }, 1000);
    return () => clearInterval(timer.current);
  }, [started, paused]);

  const totalSets = plan.exercises.reduce((a, e) => a + e.sets, 0);
  const doneTotal = Object.values(doneSets).reduce((a, b) => a + b, 0);
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0'); const ss = String(elapsed % 60).padStart(2, '0');
  const sel = plan.exercises.find((e) => e.id === selected)!;

  return (
    <Screen>
      <Btn ghost label="← Back" onPress={() => router.back()} />
      <H size={26}>{plan.name}</H>
      <P muted>{plan.category} · {plan.level} · {plan.minutes} min · {plan.equipment} · Finish reward +60 XP / +30 coins</P>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <H size={22}>{mm}:{ss}</H>
          <P bold>{rest > 0 ? `Rest ${rest}s` : 'Ready'}</P>
          <P muted size={13}>{doneTotal}/{totalSets} sets</P>
        </Row>
        <Bar value={doneTotal} max={totalSets} />
        <Row>
          {!started && <Btn label="Start Workout" onPress={() => setStarted(true)} />}
          {started && <Btn ghost label={paused ? 'Resume' : 'Pause'} onPress={() => setPaused(!paused)} />}
          {started && <Btn label="Finish Workout" onPress={() => { finishWorkout(plan.id, plan.name, Math.max(1, Math.round(elapsed / 60)) || plan.minutes); router.back(); }} />}
        </Row>
      </Card>

      <H size={18}>Exercises</H>
      <Row>{plan.exercises.map((e) => <Chip key={e.id} label={e.name} active={selected === e.id} onPress={() => setSelected(e.id)} />)}</Row>
      <Card>
        <P bold size={17}>{sel.name}</P>
        <P muted size={13}>Muscle: {sel.muscle} · {sel.sets} sets × {sel.reps} · rest {sel.restSec}s</P>
        <P>{sel.instructions}</P>
        <Input label="Actual reps (last set)" value={actualReps[sel.id] ?? ''} onChangeText={(v: string) => setActualReps({ ...actualReps, [sel.id]: v })} keyboardType="numeric" placeholder={sel.reps} />
        <P muted size={13}>Sets done: {doneSets[sel.id] ?? 0}/{sel.sets}</P>
        <Row>
          <Btn label="Complete Set" disabled={!started || (doneSets[sel.id] ?? 0) >= sel.sets}
            onPress={() => { setDoneSets({ ...doneSets, [sel.id]: (doneSets[sel.id] ?? 0) + 1 }); setRest(sel.restSec); toast(`Set complete — rest ${sel.restSec}s`); }} />
          <Btn ghost label="Skip Rest" onPress={() => setRest(0)} />
          <Btn ghost label="Reset Sets" onPress={() => setDoneSets({ ...doneSets, [sel.id]: 0 })} />
        </Row>
      </Card>
      {plan.exercises.map((e) => (
        <Card key={e.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <P bold>{e.name}</P><P muted size={12}>{doneSets[e.id] ?? 0}/{e.sets} sets · {e.reps}</P>
          </Row>
          <Bar value={doneSets[e.id] ?? 0} max={e.sets} />
        </Card>
      ))}
    </Screen>
  );
}
