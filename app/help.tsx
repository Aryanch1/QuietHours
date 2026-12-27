import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GlassCard, Screen, SectionTitle } from '@/components/ui';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

const FAQS: [string, string][] = [
  ['What is a quiet block?', 'A phone free stretch your household agrees together: a start time, a length, who joins, and one simple ritual like tea and a card game. Phones go in a basket, and the evening gets your full attention.'],
  ['How does the streak work?', 'It counts consecutive days with a finished block, ending today or yesterday. It is gentle on purpose: one missed night starts a fresh run, and nothing is lost.'],
  ['What about emergencies?', 'Agree the rule before phones go away. Real emergencies always break the block, and nobody apologises for one. Keep one phone reachable if your household needs that.'],
  ['How long should a block be?', 'Start shorter than you think: 30 or 45 minutes you finish beats two hours you skip. Grow it once the habit feels easy.'],
  ['Are the demo blocks real?', 'No. Three clearly labelled DEMO blocks show the moon dial, plan list, and streak on first open. Remove them from the Home or Profile screen whenever you like.'],
];

export default function HelpScreen() {
  return (
    <Screen eyebrow="QUIETHOURS · HELP" title="Help and notes" sub="How quiet blocks, the moon dial, and the gentle streak work.">
      {FAQS.map(([q, a]) => (
        <GlassCard key={q}>
          <Text style={type.subtitle}>{q}</Text>
          <Text style={styles.body}>{a}</Text>
        </GlassCard>
      ))}
      <SectionTitle>Good to know</SectionTitle>
      <GlassCard>
        <Text style={styles.body}>{DISCLAIMER}</Text>
      </GlassCard>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
});
