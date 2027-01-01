import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Btn, Card, Chip, H, Input, P, Row, Screen, Bar } from '../src/components/ui';
import { todayKey, uid } from '../src/logic/game';
import { scheduleLocal } from '../src/notifications';
import { useApp } from '../src/store/AppContext';

const TYPES = ['Pomodoro', 'Study', 'Reading', 'Meditation'];
export default function Focus() {
  const { state, update, grant, toast } = useApp(); const router = useRouter();
  const [type, setType] = useState('Pomodoro');
  const [minutes, setMinutes] = useState('25');
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [journal, setJournal] = useState('');
  const [sleepHrs, setSleepHrs] = useState('7');
  const timer = useRef<any>(null);
  const today = todayKey();
  const water = state.water[today] ?? 0;

  useEffect(() => {
    if (running) timer.current = setInterval(() => setLeft((l) => {
      if (l <= 1) { setRunning(false); finish(); return 0; } return l - 1;
    }), 1000);
    return () => clearInterval(timer.current);
  }, [running]); // eslint-disable-line

  const finish = () => {
    const mins = parseInt(minutes) || 25;
    update((s) => ({ ...s, focus: [{ id: uid(), type, minutes: mins, date: today }, ...s.focus] }));
    grant(25, 10, `${type} session complete`);
    scheduleLocal('Daily Forge', `${type} session complete. Well forged.`, 5);
  };
  const mm = String(Math.floor(left / 60)).padStart(2, '0'); const ss = String(left % 60).padStart(2, '0');

  return (
    <Screen>
      <Btn ghost label="← Back" onPress={() => router.back()} />
      <H size={26}>Focus Tools</H>
      <Card>
        <H size={18}>Focus Timer</H>
        <Row>{TYPES.map((t) => <Chip key={t} label={t} active={type === t} onPress={() => setType(t)} />)}</Row>
        <Row>{['5', '15', '25', '45', '60'].map((m) => <Chip key={m} label={`${m} min`} active={minutes === m} onPress={() => setMinutes(m)} />)}</Row>
        <Input label="Custom minutes" value={minutes} onChangeText={setMinutes} keyboardType="numeric" />
        <H size={44}>{left ? `${mm}:${ss}` : `${minutes}:00`}</H>
        <Bar value={(parseInt(minutes) * 60 - left)} max={parseInt(minutes) * 60 || 1} />
        <Row>
          {!running && <Btn label={left ? 'Resume' : 'Start Focus'} onPress={() => { if (!left) setLeft((parseInt(minutes) || 25) * 60); setRunning(true); }} />}
          {running && <Btn ghost label="Pause" onPress={() => setRunning(false)} />}
          <Btn ghost label="Finish Now" onPress={() => { setRunning(false); setLeft(0); finish(); }} />
          <Btn ghost label="Reset" onPress={() => { setRunning(false); setLeft(0); }} />
        </Row>
        <P muted size={12}>Completing a session: +25 XP / +10 coins. Sessions today: {state.focus.filter((f) => f.date === today).length}</P>
      </Card>

      <Card>
        <H size={18}>Water Tracker</H>
        <P bold>{water} / 8 glasses today</P>
        <Bar value={water} max={8} />
        <Row>
          <Btn label="+ Glass" onPress={() => { update((s) => ({ ...s, water: { ...s.water, [today]: (s.water[today] ?? 0) + 1 } })); if (water + 1 === 8) grant(10, 5, 'Hydration goal'); }} />
          <Btn ghost label="Reset" onPress={() => update((s) => ({ ...s, water: { ...s.water, [today]: 0 } }))} />
        </Row>
      </Card>

      <Card>
        <H size={18}>Sleep Log</H>
        <P muted size={13}>Target: sleep {state.player.sleepTime} → wake {state.player.wakeTime}. Logged today: {state.sleep[today] ?? '—'} hrs</P>
        <Input label="Hours slept" value={sleepHrs} onChangeText={setSleepHrs} keyboardType="numeric" />
        <Btn ghost label="Log Sleep" onPress={() => { update((s) => ({ ...s, sleep: { ...s.sleep, [today]: parseFloat(sleepHrs) || 0 } })); toast('Sleep logged'); }} />
      </Card>

      <Card>
        <H size={18}>Journal</H>
        <Input label="Today's entry" value={journal} onChangeText={setJournal} placeholder="What did you forge today?" multiline />
        <Btn label="Save Entry (+10 XP)" onPress={() => {
          if (!journal.trim()) { toast('Write something first'); return; }
          update((s) => ({ ...s, journal: [{ id: uid(), date: today, text: journal }, ...s.journal] }));
          setJournal(''); grant(10, 5, 'Journal entry');
        }} />
        {state.journal.slice(0, 5).map((j) => <P key={j.id} muted size={13}>{j.date}: {j.text}</P>)}
      </Card>

      <Card>
        <H size={18}>Calendar</H>
        <P muted size={13}>Upcoming deadlines & schedule</P>
        {state.tasks.filter((t) => !t.completed).slice(0, 8).map((t) => (
          <P key={t.id} size={13}>◆ {t.deadline} · {t.schedule} — {t.title}</P>
        ))}
        <P muted size={12}>Workout days: {state.player.workoutDays.join(', ')}</P>
      </Card>
    </Screen>
  );
}
