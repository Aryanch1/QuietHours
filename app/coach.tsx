import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BouncingDots, Chip, Field, GlassCard, PrimaryButton, Screen, SectionTitle } from '@/components/ui';
import { coachAnswer, coachMessage } from '@/lib/ai';
import { clockLabel, tonightBlock } from '@/lib/quiet';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { COACH_KINDS, DEMO_NOTE, type CoachKind, type CoachResult } from '@/lib/types';

/** Coach selections start fresh every visit; results land in history. */
export default function CoachScreen() {
  const { blocks, recordHistory } = useApp();
  const block = useMemo(() => tonightBlock(blocks) ?? blocks[0] ?? null, [blocks]);
  const [kind, setKind] = useState<CoachKind>('ritual');
  const [note, setNote] = useState('');
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<CoachResult | null>(null);
  const [answer, setAnswer] = useState<{ text: string; source: 'live' | 'demo' } | null>(null);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 650); };
  const run = async () => {
    if (!block) return;
    setBusy(true);
    try {
      const out = await coachMessage(kind, block, note);
      setResult(out);
      recordHistory('Coach: ' + block.title, 'coach', out.message.slice(0, 120));
    } finally { setBusy(false); }
  };
  const ask = async () => {
    if (!block || !question.trim()) return;
    setBusy(true);
    try { setAnswer(await coachAnswer(question.trim(), block)); } finally { setBusy(false); }
  };
  return (
    <Screen eyebrow="QUIETHOURS · COACH" title="A ritual, in plain words."
      sub="The coach turns tonight's block into a simple plan, a kind invite, or a gentle restart."
      refreshing={refreshing} onRefresh={refresh}>
      {block ? (
        <GlassCard>
          <Text style={styles.cardLabel}>TONIGHT</Text>
          <Text style={type.subtitle}>{block.title}</Text>
          <Text style={styles.body}>{clockLabel(block.startMinutes)} · {block.durationMin} minutes · {block.members.join(', ')}</Text>
          <View style={styles.chipRow}>
            {COACH_KINDS.map((k) => (
              <Chip key={k.id} label={k.label} selected={kind === k.id} onPress={() => setKind(k.id)} />
            ))}
          </View>
          <Field label="Anything to add (optional)" placeholder="Kids join for the first half" value={note} onChangeText={setNote} />
          {busy ? <BouncingDots /> : <PrimaryButton label="Write my plan" onPress={() => void run()} />}
        </GlassCard>
      ) : (
        <GlassCard>
          <Text style={styles.body}>Plan a quiet block first, then the coach can write its ritual plan.</Text>
        </GlassCard>
      )}
      {result ? (
        <GlassCard>
          <Badge label={result.source === 'live' ? 'LIVE' : 'DEMO'} tone={result.source === 'live' ? 'live' : 'demo'} />
          <Text style={styles.body}>{result.message}</Text>
          {result.tips.map((tip) => <Text key={tip} style={styles.tip}>· {tip}</Text>)}
        </GlassCard>
      ) : null}
      <SectionTitle>Ask a question</SectionTitle>
      <GlassCard>
        <Field label="Question" placeholder="What if there is an emergency?" value={question} onChangeText={setQuestion} />
        {busy ? <BouncingDots /> : <PrimaryButton label="Ask" tone="teal" onPress={() => void ask()} />}
        {answer ? (
          <>
            <Badge label={answer.source === 'live' ? 'LIVE' : 'DEMO'} tone={answer.source === 'live' ? 'live' : 'demo'} />
            <Text style={styles.body}>{answer.text}</Text>
          </>
        ) : null}
      </GlassCard>
      <Text style={styles.note}>{DEMO_NOTE}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  tip: { ...type.body, color: palette.inkSoft },
  cardLabel: { ...type.label, color: palette.moonDeep },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
});
