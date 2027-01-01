import React, { useState } from 'react';
import { Modal, View } from 'react-native';
import { CATEGORIES, CHALLENGES } from '../../src/data/content';
import { Btn, Card, Chip, H, Input, P, Row, Screen, Toggle, Bar } from '../../src/components/ui';
import { Difficulty, REWARDS, todayKey } from '../../src/logic/game';
import { scheduleLocal } from '../../src/notifications';
import { Task, useApp } from '../../src/store/AppContext';

export default function Tasks() {
  const { state, completeTask, addTask, editTask, deleteTask, grant, update, toast } = useApp();
  const [filter, setFilter] = useState('All');
  const [editing, setEditing] = useState<Task | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [f, setF] = useState<any>({ title: '', description: '', category: 'Study', priority: 'medium', difficulty: 'easy', deadline: todayKey(), schedule: 'Today', recurrence: 'none', reminder: true, kind: 'task' });
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));

  const openNew = () => { setEditing(null); setF({ title: '', description: '', category: 'Study', priority: 'medium', difficulty: 'easy', deadline: todayKey(), schedule: 'Today', recurrence: 'none', reminder: true, kind: 'task' }); setFormOpen(true); };
  const openEdit = (t: Task) => { setEditing(t); setF({ ...t }); setFormOpen(true); };
  const save = async () => {
    if (!f.title.trim()) { toast('Give the task a title'); return; }
    if (editing) editTask(editing.id, f); else addTask(f);
    if (f.reminder) scheduleLocal('Daily Forge reminder', f.title, 3600);
    setFormOpen(false); toast(editing ? 'Task updated' : 'Task forged');
  };

  const visible = state.tasks.filter((t) => filter === 'All' ? t.kind !== 'challenge' : filter === 'Done' ? t.completed : filter === 'Quests' ? t.kind === 'quest' : t.category === filter);
  const challengeProgress = (id: string) => id === 'ch-iron-week' ? state.workouts.length : id === 'ch-step-quest' ? state.steps.reduce((a, d) => a + d.steps, 0) : state.completedCount;

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}><H size={26}>Tasks & Quests</H><Btn label="+ New Task" onPress={openNew} /></Row>
      <Row>{['All', 'Quests', 'Done', ...CATEGORIES].map((x) => <Chip key={x} label={x} active={filter === x} onPress={() => setFilter(x)} />)}</Row>
      {visible.length === 0 && <Card><P muted>No tasks here yet. Forge one with + New Task.</P></Card>}
      {visible.map((t) => (
        <Card key={t.id} style={{ opacity: t.completed ? 0.65 : 1 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <P bold>{t.completed ? '✓ ' : ''}{t.title}</P>
              {t.description ? <P muted size={13}>{t.description}</P> : null}
              <P muted size={12}>{t.kind} · {t.category} · {t.priority} priority · {t.difficulty} (+{REWARDS[t.difficulty].xp} XP/+{REWARDS[t.difficulty].coins}) · due {t.deadline} · {t.recurrence}{t.reminder ? ' · reminder on' : ''}</P>
            </View>
          </Row>
          <Row>
            <Btn label={t.claimed ? 'Claimed' : 'Complete'} disabled={t.claimed} onPress={() => completeTask(t.id)} />
            <Btn ghost label="Edit" onPress={() => openEdit(t)} />
            <Btn ghost danger label="Delete" onPress={() => { deleteTask(t.id); toast('Task deleted'); }} />
          </Row>
        </Card>
      ))}

      <H size={20}>Challenges</H>
      {CHALLENGES.map((ch) => {
        const prog = challengeProgress(ch.id); const claimed = state.challengeClaimed.includes(ch.id);
        return (
          <Card key={ch.id}>
            <P bold>{ch.name}</P><P muted size={13}>{ch.desc} · Reward +{ch.rewardXp} XP / +{ch.rewardCoins} coins</P>
            <Bar value={prog} max={ch.target} />
            <P muted size={12}>{Math.min(prog, ch.target).toLocaleString()} / {ch.target.toLocaleString()}</P>
            <Btn label={claimed ? 'Claimed' : prog >= ch.target ? 'Claim Reward' : 'In Progress'} disabled={claimed || prog < ch.target}
              onPress={() => { update((s) => ({ ...s, challengeClaimed: [...s.challengeClaimed, ch.id] })); grant(ch.rewardXp, ch.rewardCoins, ch.name); }} />
          </Card>
        );
      })}

      <Modal visible={formOpen} animationType="slide" onRequestClose={() => setFormOpen(false)}>
        <Screen>
          <H size={24}>{editing ? 'Edit Task' : 'New Task'}</H>
          <Input label="Title" value={f.title} onChangeText={(v: string) => set('title', v)} placeholder="What will you forge?" />
          <Input label="Description" value={f.description} onChangeText={(v: string) => set('description', v)} />
          <P muted size={13} bold>Category</P>
          <Row>{CATEGORIES.map((x) => <Chip key={x} label={x} active={f.category === x} onPress={() => set('category', x)} />)}</Row>
          <P muted size={13} bold>Priority</P>
          <Row>{['low', 'medium', 'high'].map((x) => <Chip key={x} label={x} active={f.priority === x} onPress={() => set('priority', x)} />)}</Row>
          <P muted size={13} bold>Difficulty (reward)</P>
          <Row>{(['easy', 'medium', 'hard'] as Difficulty[]).map((x) => <Chip key={x} label={`${x} +${REWARDS[x].xp}XP`} active={f.difficulty === x} onPress={() => set('difficulty', x)} />)}</Row>
          <P muted size={13} bold>Type / recurrence</P>
          <Row>{['task', 'quest'].map((x) => <Chip key={x} label={x} active={f.kind === x} onPress={() => set('kind', x)} />)}
            {['none', 'daily', 'weekly'].map((x) => <Chip key={x} label={x} active={f.recurrence === x} onPress={() => set('recurrence', x)} />)}</Row>
          <Input label="Deadline (YYYY-MM-DD)" value={f.deadline} onChangeText={(v: string) => set('deadline', v)} />
          <Input label="Schedule (e.g. Today 18:00, Mon/Wed/Fri)" value={f.schedule} onChangeText={(v: string) => set('schedule', v)} />
          <Toggle label="Reminder notification" value={f.reminder} onChange={(v) => set('reminder', v)} />
          <Btn label={editing ? 'Save Changes' : 'Forge Task'} onPress={save} />
          <Btn ghost label="Cancel" onPress={() => setFormOpen(false)} />
        </Screen>
      </Modal>
    </Screen>
  );
}
