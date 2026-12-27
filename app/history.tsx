import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BlockCard, GhostButton, GlassCard, PhasePill, Rise, Screen, SectionTitle } from '@/components/ui';
import { clockLabel, phaseFor, planOrder, streakDays, totalQuietMinutes } from '@/lib/quiet';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { dateLabel, timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const { blocks, history, deleteBlock, clearHistory } = useApp();
  const [highlight, setHighlight] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const ordered = useMemo(() => planOrder(blocks), [blocks]);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 650); };
  const reuse = (detail: string | null, title: string) => {
    const block = blocks.find((b) => title.includes(b.title));
    if (block) {
      setHighlight(block.id);
      setNotice('Highlighted below: ' + block.title + ' at ' + clockLabel(block.startMinutes) + '.');
    } else {
      setNotice(detail ?? title);
    }
  };
  return (
    <Screen eyebrow="QUIETHOURS · HISTORY" title="Quiet, kept."
      sub="Selections start fresh every visit. Finished blocks, your streak, and coach plans stay here."
      refreshing={refreshing} onRefresh={refresh}>
      <GlassCard>
        <Text style={styles.cardLabel}>YOUR STREAK</Text>
        <Text style={styles.bigNumber}>{streakDays(blocks)} days</Text>
        <Text style={styles.body}>{totalQuietMinutes(blocks)} quiet minutes finished in total. One missed night just starts a fresh run.</Text>
      </GlassCard>
      {notice ? <Text style={styles.okText}>{notice}</Text> : null}
      <SectionTitle>All blocks</SectionTitle>
      {ordered.length === 0 ? <Text style={styles.body}>No blocks yet. Add one on the Plan tab.</Text> : null}
      {ordered.map((b, i) => (
        <Rise key={b.id} index={i}>
          <BlockCard style={highlight === b.id ? styles.highlight : undefined}>
            <View style={styles.rowBetween}>
              <Text style={[type.subtitle, styles.flex]}>{b.title}</Text>
              {b.demo ? <Badge label="DEMO" /> : null}
            </View>
            <Text style={styles.body}>{b.dateISO} · {clockLabel(b.startMinutes)} · {b.durationMin} minutes · {b.members.join(', ')}</Text>
            <PhasePill phase={phaseFor(b)} />
            <GhostButton label="Remove" onPress={() => deleteBlock(b.id)} />
          </BlockCard>
        </Rise>
      ))}
      <SectionTitle>Past plans and finishes</SectionTitle>
      {history.length === 0 ? <Text style={styles.body}>Nothing yet. Planned blocks, finishes, and coach drafts will appear here.</Text> : null}
      {history.map((h) => (
        <GlassCard key={h.id}>
          <Text style={type.bodyStrong}>{h.title}</Text>
          <Text style={styles.body}>{dateLabel(h.at)} · {timeLabel(h.at)}{h.detail ? ' · ' + h.detail : ''}</Text>
          <GhostButton label="Show" onPress={() => reuse(h.detail, h.title)} />
        </GlassCard>
      ))}
      {history.length ? <GhostButton label="Clear history" onPress={clearHistory} /> : null}
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  flex: { flex: 1 },
  cardLabel: { ...type.label, color: palette.moonDeep },
  bigNumber: { fontFamily: 'Fraunces_800ExtraBold', fontSize: 40, lineHeight: 44, color: palette.ink },
  rowBetween: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  highlight: { borderColor: palette.moon, borderWidth: 3 },
  okText: { ...type.body, color: palette.ok },
});
