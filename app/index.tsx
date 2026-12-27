import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BlockCard, GhostButton, GlassCard, MoonDial, PhasePill, PrimaryButton, Rise, Screen, SectionTitle } from '@/components/ui';
import { clockLabel, phaseFor, planOrder, progressFor, summarize } from '@/lib/quiet';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DEMO_NOTE } from '@/lib/types';

export default function HomeScreen() {
  const router = useRouter();
  const { blocks, demoActive, clearDemo, completeBlock, recordHistory } = useApp();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [tick, setTick] = useState(0);
  const summary = useMemo(() => { void tick; return summarize(blocks); }, [blocks, tick]);
  const ordered = useMemo(() => planOrder(blocks).slice(0, 4), [blocks]);
  const tonight = summary.tonight;
  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => { setTick((t) => t + 1); setRefreshing(false); }, 650);
  };
  const dial = (
    <GlassCard>
      <Text style={styles.cardLabel}>TONIGHT ON THE MOON DIAL</Text>
      {tonight ? (
        <>
          <MoonDial
            progress={Math.max(progressFor(tonight), tonight.durationMin / 180)}
            centre={clockLabel(tonight.startMinutes)}
            caption={tonight.durationMin + ' quiet minutes'}
            size={r.twoPane ? 280 : 240}
          />
          <Text style={[type.subtitle, styles.center]}>{tonight.title}</Text>
          <Text style={[styles.body, styles.center]}>
            {tonight.members.join(', ')} · {tonight.ritual || 'Ritual to choose'}
          </Text>
          <View style={styles.rowCenter}>
            <PhasePill phase={phaseFor(tonight)} />
            {tonight.demo ? <Badge label="DEMO" /> : null}
          </View>
          <PrimaryButton label="Mark tonight done" onPress={() => {
            completeBlock(tonight.id);
            recordHistory('Finished ' + tonight.title, 'block', tonight.durationMin + ' quiet minutes');
          }} />
          <GhostButton label="Ask the coach for a ritual plan" onPress={() => router.push('/coach')} />
        </>
      ) : (
        <>
          <MoonDial progress={0.08} centre="No block yet" caption="plan tonight together" size={r.twoPane ? 280 : 240} />
          <Text style={[styles.body, styles.center]}>No quiet block is planned. A short one counts.</Text>
          <PrimaryButton label="Plan a quiet block" onPress={() => router.replace('/plan')} />
        </>
      )}
    </GlassCard>
  );
  const stats = (
    <>
      <View style={styles.statRow}>
        <GlassCard style={styles.statCard}>
          <Text style={styles.statNumber}>{summary.streak}</Text>
          <Text style={styles.cardLabel}>DAY STREAK</Text>
        </GlassCard>
        <GlassCard style={styles.statCard}>
          <Text style={styles.statNumber}>{summary.minutes}</Text>
          <Text style={styles.cardLabel}>QUIET MINUTES DONE</Text>
        </GlassCard>
        <GlassCard style={styles.statCard}>
          <Text style={styles.statNumber}>{summary.upcoming}</Text>
          <Text style={styles.cardLabel}>BLOCKS AHEAD</Text>
        </GlassCard>
      </View>
      <SectionTitle>Coming up</SectionTitle>
      {ordered.length === 0 ? <Text style={styles.body}>Nothing planned yet. Add a block on the Plan tab.</Text> : null}
      {ordered.map((b, i) => (
        <Rise key={b.id} index={i}>
          <BlockCard>
            <View style={styles.rowBetween}>
              <Text style={[type.subtitle, styles.flex]}>{b.title}</Text>
              {b.demo ? <Badge label="DEMO" /> : null}
            </View>
            <Text style={styles.body}>{b.dateISO} · {clockLabel(b.startMinutes)} · {b.durationMin} minutes · {b.members.join(', ')}</Text>
            <PhasePill phase={phaseFor(b)} />
          </BlockCard>
        </Rise>
      ))}
      {demoActive ? (
        <GhostButton label="Remove the demo blocks" onPress={clearDemo} />
      ) : null}
      <Text style={styles.note}>{DEMO_NOTE}</Text>
    </>
  );
  return (
    <Screen eyebrow="QUIETHOURS · HOME" title="Phones down, together."
      sub="Plan a phone free block with your household, then let the evening be the evening."
      refreshing={refreshing} onRefresh={refresh}>
      {r.twoPane ? (
        <View style={styles.twoPane}>
          <View style={styles.paneMain}>{dial}</View>
          <View style={styles.paneSide}>{stats}</View>
        </View>
      ) : (<>{dial}{stats}</>)}
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  center: { textAlign: 'center' },
  flex: { flex: 1 },
  cardLabel: { ...type.label, color: palette.moonDeep },
  rowCenter: { flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  statRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1 },
  statNumber: { fontFamily: 'Fraunces_800ExtraBold', fontSize: 34, lineHeight: 38, color: palette.ink },
  twoPane: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  paneMain: { flex: 1.1 },
  paneSide: { flex: 1, gap: 16 },
  note: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
});
