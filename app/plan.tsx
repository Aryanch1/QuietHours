import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BlockCard, Chip, Field, GhostButton, GlassCard, PhasePill, PrimaryButton, Rise, Screen, SectionTitle } from '@/components/ui';
import { clockLabel, phaseFor, planOrder, todayISO, validateBlock } from '@/lib/quiet';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DURATION_OPTIONS, RITUAL_IDEAS, START_OPTIONS } from '@/lib/types';

/**
 * Plan screen. Form selections start fresh every visit (never
 * persisted); saved blocks and history are kept.
 */
export default function PlanScreen() {
  const { blocks, addBlock, deleteBlock, completeBlock, reopenBlock, recordHistory } = useApp();
  const r = useResponsive();
  const [title, setTitle] = useState('');
  const [dateISO, setDateISO] = useState(todayISO());
  const [startMinutes, setStartMinutes] = useState(20 * 60);
  const [durationMin, setDurationMin] = useState(60);
  const [membersText, setMembersText] = useState('');
  const [ritual, setRitual] = useState(RITUAL_IDEAS[0]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const ordered = useMemo(() => planOrder(blocks), [blocks]);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 650); };
  const submit = () => {
    const input = {
      title: title.trim(), dateISO: dateISO.trim(), startMinutes, durationMin,
      members: membersText.split(',').map((m) => m.trim()).filter(Boolean),
      ritual: ritual.trim(),
    };
    const errors = validateBlock(input);
    if (errors.length) { setError(errors.join(' ')); setNotice(null); return; }
    const block = addBlock(input);
    recordHistory('Planned ' + block.title, 'block', clockLabel(block.startMinutes) + ' · ' + block.durationMin + ' minutes');
    setError(null);
    setNotice('Saved: ' + block.title + ' at ' + clockLabel(block.startMinutes) + '. It is in the list below.');
    setTitle(''); setMembersText('');
  };
  const form = (
    <GlassCard>
      <Text style={styles.cardLabel}>NEW QUIET BLOCK</Text>
      <Field label="Title" placeholder="Dinner without phones" value={title} onChangeText={setTitle} />
      <Field label="Date (yyyy-mm-dd)" placeholder={todayISO()} value={dateISO} onChangeText={setDateISO} />
      <Text style={styles.cardLabel}>START TIME</Text>
      <View style={styles.chipRow}>
        {START_OPTIONS.map((o) => (
          <Chip key={o.minutes} label={o.label} selected={startMinutes === o.minutes} onPress={() => setStartMinutes(o.minutes)} />
        ))}
      </View>
      <Text style={styles.cardLabel}>DURATION</Text>
      <View style={styles.chipRow}>
        {DURATION_OPTIONS.map((d) => (
          <Chip key={d} label={d + ' min'} selected={durationMin === d} onPress={() => setDurationMin(d)} />
        ))}
      </View>
      <Field label="Who joins (comma separated)" placeholder="Alex, Sam" value={membersText} onChangeText={setMembersText} />
      <Text style={styles.cardLabel}>RITUAL IDEA</Text>
      <View style={styles.chipRow}>
        {RITUAL_IDEAS.map((idea) => (
          <Chip key={idea} label={idea} selected={ritual === idea} onPress={() => setRitual(idea)} />
        ))}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {notice ? <Text style={styles.okText}>{notice}</Text> : null}
      <PrimaryButton label="Save quiet block" onPress={submit} />
    </GlassCard>
  );
  const list = (
    <>
      <SectionTitle>Your blocks</SectionTitle>
      {ordered.length === 0 ? <Text style={styles.body}>No blocks yet. Save your first one above.</Text> : null}
      {ordered.map((b, i) => (
        <Rise key={b.id} index={i}>
          <BlockCard>
            <View style={styles.rowBetween}>
              <Text style={[type.subtitle, styles.flex]}>{b.title}</Text>
              {b.demo ? <Badge label="DEMO" /> : null}
            </View>
            <Text style={styles.body}>{b.dateISO} · {clockLabel(b.startMinutes)} · {b.durationMin} minutes</Text>
            <Text style={styles.body}>With {b.members.join(', ')} · {b.ritual || 'Ritual to choose'}</Text>
            <PhasePill phase={phaseFor(b)} />
            <View style={styles.actionRow}>
              {b.done
                ? <GhostButton label="Reopen" onPress={() => reopenBlock(b.id)} />
                : <GhostButton label="Mark done" onPress={() => { completeBlock(b.id); recordHistory('Finished ' + b.title, 'block', b.durationMin + ' quiet minutes'); }} />}
              <GhostButton label="Remove" onPress={() => deleteBlock(b.id)} />
            </View>
          </BlockCard>
        </Rise>
      ))}
    </>
  );
  return (
    <Screen eyebrow="QUIETHOURS · PLAN" title="Plan the quiet."
      sub="Agree the time, the people, and one simple ritual. Short and finished beats long and skipped."
      refreshing={refreshing} onRefresh={refresh}>
      {r.twoPane ? (
        <View style={styles.twoPane}>
          <View style={styles.paneMain}>{form}</View>
          <View style={styles.paneSide}>{list}</View>
        </View>
      ) : (<>{form}{list}</>)}
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  flex: { flex: 1 },
  cardLabel: { ...type.label, color: palette.moonDeep },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowBetween: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  actionRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  errorText: { ...type.body, color: palette.error },
  okText: { ...type.body, color: palette.ok },
  twoPane: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  paneMain: { flex: 1 },
  paneSide: { flex: 1, gap: 16 },
});
