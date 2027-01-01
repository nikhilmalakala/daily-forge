import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Btn, Card, H, P, Row, Screen, Stat } from '../src/components/ui';
import { SyncApi } from '../src/api/client';
import { ALL_THEMES, COLLECTION_NAMES } from '../src/data/themes';
import { REWARDS } from '../src/logic/game';
import { useApp } from '../src/store/AppContext';

export default function Admin() {
  const { state, apiMode, grant, toast } = useApp(); const router = useRouter();
  const [remote, setRemote] = useState<any>(null);
  useEffect(() => { if (apiMode) SyncApi.adminStats().then(setRemote).catch(() => {}); }, [apiMode]);
  if (state.player.role !== 'admin') return (
    <Screen><Btn ghost label="← Back" onPress={() => router.back()} /><Card><H size={20}>Admin only</H><P muted>Sign in with an admin account (demo: email starting with "admin") to view this screen.</P></Card></Screen>
  );
  return (
    <Screen>
      <Btn ghost label="← Back" onPress={() => router.back()} />
      <H size={26}>Admin</H>
      <P muted size={13}>{apiMode ? 'Live stats from API /admin/stats (fallback: local)' : 'Demo mode: local stats. Connect API for real user/catalog management.'}</P>
      <Card>
        <H size={17}>Stats</H>
        <Row>
          <Stat label="Users (demo)" value={String(remote?.users ?? 1)} />
          <Stat label="Themes" value={String(ALL_THEMES.length)} />
          <Stat label="Collections" value={String(COLLECTION_NAMES.length)} />
          <Stat label="Tasks" value={String(state.tasks.length)} />
        </Row>
        <P muted size={13}>Player level {state.player.level} · coins in circulation (this device) {state.player.coins} · workouts {state.workouts.length} · achievements unlocked {state.achievements.length}</P>
        {remote ? <P muted size={12}>{JSON.stringify(remote)}</P> : null}
      </Card>
      <Card>
        <H size={17}>Rewards Config (shared rules)</H>
        {Object.entries(REWARDS).map(([k, v]) => <P key={k} muted size={13}>{k}: +{v.xp} XP / +{v.coins} coins</P>)}
        <P muted size={12}>Edit in src/logic/game.ts (mirrors shared/) or via backend admin API in API mode.</P>
      </Card>
      <Card>
        <H size={17}>Catalog</H>
        {COLLECTION_NAMES.map((name) => <P key={name} muted size={13}>{name}: {ALL_THEMES.filter((t) => t.collection === name).map((t) => `${t.name} (${t.price})`).join(', ')}</P>)}
      </Card>
      <Card>
        <H size={17}>Demo Tools</H>
        <Btn label="Grant 500 Coins (admin)" onPress={() => grant(0, 500, 'Admin grant')} />
        <Btn ghost label="Grant 200 XP (admin)" onPress={() => { grant(200, 0, 'Admin grant'); toast('XP granted'); }} />
      </Card>
    </Screen>
  );
}
