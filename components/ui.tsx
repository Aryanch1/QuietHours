import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MoonMark } from '@/lib/icons';
import Svg, { Circle, Path } from 'react-native-svg';
import { font, palette, radii, shadows, type, useResponsive } from '@/lib/theme';
import type { BlockPhase } from '@/lib/quiet';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/**
 * House card: moon cream block card with a teal-night strip across
 * the top and an amber moon pin notch on the left edge.
 */
export function BlockCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={styles.blockWrap}>
      <View style={styles.blockUnder} />
      <View style={[styles.blockCard, shadows.float, style]}>
        <View style={styles.blockPin} />
        <View style={styles.blockRibbon} />
        {children}
      </View>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled, tone = 'ember' }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'ember' | 'teal' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'teal' ? [palette.deep, palette.deepDark] as const : [palette.moon, '#E09A2B'] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.primaryButton, shadows.glow]}>
          <Text style={[styles.primaryButtonText, tone === 'teal' ? null : { color: palette.nightDark }]}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, icon, selected, onPress, danger }: { label: string; icon?: string; selected: boolean; onPress: () => void; danger?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const selectedStyle = danger ? styles.chipDanger : styles.chipSelected;
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.1, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); void Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button" accessibilityState={{ selected }}
        style={[styles.chip, selected ? selectedStyle : styles.chipPlain]}>
        {icon ? <Ionicons name={icon as never} size={17} color={selected ? '#FFFFFF' : palette.deep} /> : null}
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
export function Stepper({ label, value, unit, step = 1, min = 0, max = 100, onChange, format }: {
  label: string; value: number; unit: string; step?: number; min?: number; max?: number; onChange: (v: number) => void; format?: (v: number) => string;
}) {
  const bump = (d: number) => { void Haptics.selectionAsync(); onChange(Math.round(Math.max(min, Math.min(max, value + d)) * 100) / 100); };
  return (
    <View style={styles.stepperWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Less ' + label} onPress={() => bump(-step)} style={styles.stepBtn}>
          <Ionicons name="remove" size={20} color={palette.deep} />
        </Pressable>
        <Text style={styles.stepValue}>{format ? format(value) : value}<Text style={styles.stepUnit}> {unit}</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={'More ' + label} onPress={() => bump(step)} style={styles.stepBtn}>
          <Ionicons name="add" size={20} color={palette.deep} />
        </Pressable>
      </View>
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
const PHASE_STYLE: Record<BlockPhase, { bg: string; fg: string; icon: string; label: string }> = {
  upcoming: { bg: palette.nightSoft, fg: palette.night, icon: 'moon-outline', label: 'Planned' },
  live: { bg: palette.moonSoft, fg: palette.moonDeep, icon: 'moon', label: 'Quiet now' },
  past: { bg: palette.errorSoft, fg: palette.error, icon: 'time-outline', label: 'Missed' },
  done: { bg: palette.okSoft, fg: palette.ok, icon: 'checkmark-circle', label: 'Done' },
};
export function PhasePill({ phase }: { phase: BlockPhase }) {
  const s = PHASE_STYLE[phase];
  return (
    <View style={[styles.urgencyPill, { backgroundColor: s.bg }]}>
      <Ionicons name={s.icon as never} size={16} color={s.fg} />
      <Text style={[styles.urgencyText, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}
export function Rise({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: ViewStyle }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(index * 70, withSpring(1, { damping: 16, stiffness: 180 })); }, [index, t]);
  const animated = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 18 }] }));
  return <Animated.View style={[animated, style]}>{children}</Animated.View>;
}
/**
 * Custom refresh motif: a crescent moon filling with amber light,
 * scrubbed by the pull on native and by the header button on web.
 * Native pull uses RefreshControl with the same amber tint.
 */
export function MoonRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const t = useSharedValue(0.2);
  useEffect(() => {
    if (active) t.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
    else t.value = withSpring(0.2, { damping: 14, stiffness: 160 });
  }, [active, t]);
  const glow = useAnimatedStyle(() => ({
    opacity: 0.25 + t.value * 0.75,
    transform: [{ scale: 0.85 + t.value * 0.3 }],
  }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh your quiet blocks" style={styles.refreshBtn}>
      <View style={styles.refreshWell}>
        <Animated.View style={glow}>
          <Ionicons name="moon" size={24} color={palette.moonDeep} />
        </Animated.View>
      </View>
    </Pressable>
  );
}
/**
 * Circular moon-arc dial: tonight's block as an amber arc over a
 * teal-night disc, with a crescent at the centre. Progress 0 to 1
 * fills the arc; the centre carries the big clock label.
 */
export function MoonDial({ progress, centre, caption, size = 240 }: {
  progress: number; centre: string; caption: string; size?: number;
}) {
  const r = 84; const c = 2 * Math.PI * r;
  const clamped = Math.max(0.02, Math.min(1, progress));
  return (
    <View style={[styles.dialWrap, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Circle cx={100} cy={100} r={96} fill={palette.night} />
        <Circle cx={42} cy={44} r={2.4} fill={palette.cream} opacity={0.85} />
        <Circle cx={158} cy={36} r={1.8} fill={palette.cream} opacity={0.7} />
        <Circle cx={166} cy={150} r={2.2} fill={palette.cream} opacity={0.6} />
        <Circle cx={100} cy={100} r={r} stroke="rgba(251,246,234,0.22)" strokeWidth={11} fill="none" />
        <Circle cx={100} cy={100} r={r} stroke={palette.moon} strokeWidth={11} fill="none"
          strokeLinecap="round" strokeDasharray={String(c)} strokeDashoffset={c * (1 - clamped)}
          transform="rotate(-90 100 100)" />
        <Path d="M112 66a30 30 0 1 0 12 46A24 24 0 0 1 112 66z" fill={palette.moon} opacity={0.9} />
      </Svg>
      <View style={styles.dialCentre} pointerEvents="none">
        <Text style={styles.dialCentreText}>{centre}</Text>
        <Text style={styles.dialCaption}>{caption}</Text>
      </View>
    </View>
  );
}
const TABS: { href: string; label: string; icon: string }[] = [
  { href: '/', label: 'Home', icon: 'moon' },
  { href: '/plan', label: 'Plan', icon: 'calendar' },
  { href: '/history', label: 'History', icon: 'time' },
  { href: '/settings', label: 'Profile', icon: 'person-circle-outline' },
];
function isActive(pathname: string, href: string): boolean {
  return pathname === href || (href === '/' && pathname === '/index');
}
/** Labeled bottom dock: Home, Plan, History, Profile. */
export function BottomBar() {
  const router = useRouter(); const pathname = usePathname(); const insets = useSafeAreaInsets();
  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((t) => {
        const active = isActive(pathname, t.href);
        return (
          <Pressable key={t.href} accessibilityRole="button" accessibilityState={{ selected: active }}
            onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
            style={styles.dockTab}>
            <View style={[styles.dockIcon, active ? styles.dockIconActive : null]}>
              <Ionicons name={t.icon as never} size={20} color={active ? palette.nightDark : '#DCEBEA'} />
            </View>
            <Text style={[styles.dockText, active ? styles.dockTextActive : null]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
/** QuietHours screen: labeled bottom dock, two pane content on wide. */
export function Screen({ eyebrow, title, sub, children, refreshing, onRefresh, hideTabs }: {
  eyebrow: string; title: string; sub?: string; children: React.ReactNode;
  refreshing?: boolean; onRefresh?: () => void; hideTabs?: boolean;
}) {
  const insets = useSafeAreaInsets(); const r = useResponsive();
  return (
    <LinearGradient colors={['#FBF6EA', '#F3EAD3', '#DCEBEA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={{ flex: 1 }}>
        <View style={[styles.header, { paddingTop: insets.top + 14, paddingHorizontal: r.pad }]}>
          <View style={[styles.headerInner, { maxWidth: r.contentMaxWidth }]}>
            <View style={styles.headerRow}>
              <MoonMark size={46} fill={0.7} />
              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>{eyebrow}</Text>
                <Text style={[r.display, styles.headerTitle]}>{title}</Text>
              </View>
              {onRefresh ? <MoonRefresh active={!!refreshing} onPress={onRefresh} /> : null}
            </View>
            {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
            
          </View>
        </View>
        <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: r.pad, paddingBottom: 34 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={palette.moonDeep} colors={[palette.moon, palette.night]} /> : undefined}>
          <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center', gap: 16 }}>{children}</View>
        </ScrollView>
        {hideTabs ? null : <BottomBar />}
      </View>
    </LinearGradient>
  );
}
export function ScreenShell({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient colors={['#FBF6EA', '#F3EAD3', '#DCEBEA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>{children}</View>
      </View>
    </LinearGradient>
  );
}
export function HubHeader({ title }: { title: string; current?: string }) {
  return (
    <View style={styles.hubHeader}>
      <Text style={styles.eyebrow}>QUIETHOURS</Text>
      <Text style={[type.title, styles.headerTitle]}>{title}</Text>
    </View>
  );
}
export function BouncingDots() {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withRepeat(withTiming(1, { duration: 600 }), -1, true); }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ translateY: -t.value * 4 }] }));
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={[styles.dot, animated]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  header: { paddingBottom: 6 },
  headerInner: { width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { ...type.label, color: palette.emberDeep, marginBottom: 4 },
  headerTitle: { color: palette.ink },
  headerSub: { ...type.body, color: palette.inkSoft, marginTop: 8, maxWidth: 640 },
  body: { paddingTop: 14 },
  dock: { flexDirection: 'row', backgroundColor: palette.night, borderTopWidth: 1, borderTopColor: palette.nightDark, paddingTop: 8, paddingHorizontal: 8 },
  dockTab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 52 },
  dockIcon: { width: 48, height: 30, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  dockIconActive: { backgroundColor: palette.moon },
  dockText: { fontSize: 12, fontWeight: '700', color: '#DCEBEA' },
  dockTextActive: { color: palette.moon },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' },
  glassInner: { padding: 20, gap: 10 },
  blockWrap: { position: 'relative' },
  blockUnder: { position: 'absolute', left: 12, right: -4, bottom: -7, top: 12, borderRadius: radii.card, backgroundColor: palette.nightSoft, opacity: 0.95 },
  blockCard: { backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1.5, borderColor: palette.line, padding: 20, paddingLeft: 34, gap: 8 },
  blockPin: { position: 'absolute', left: 11, top: 18, width: 15, height: 15, borderRadius: 8, backgroundColor: palette.moon, borderWidth: 2, borderColor: '#FFFFFF' },
  blockRibbon: { position: 'absolute', left: 0, right: 0, top: 0, height: 8, borderTopLeftRadius: radii.card, borderTopRightRadius: radii.card, backgroundColor: palette.night },
  primaryButton: { minHeight: 56, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  primaryButtonText: { fontFamily: font.bold, fontSize: 16, color: '#FFFFFF' },
  ghostButton: { minHeight: 52, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: palette.glassStrong, borderWidth: 1.5, borderColor: palette.line },
  ghostButtonText: { fontWeight: '700', fontSize: 15, color: palette.deep },
  chip: { minHeight: 46, borderRadius: 999, paddingHorizontal: 16, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  chipPlain: { backgroundColor: palette.surface, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.deep, borderColor: palette.deep },
  chipDanger: { backgroundColor: palette.emberDeep, borderColor: palette.emberDeep },
  chipText: { fontWeight: '700', fontSize: 14 },
  chipTextPlain: { color: palette.deep },
  chipTextSelected: { color: '#FFFFFF' },
  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  fieldInput: { minHeight: 54, borderRadius: radii.input, borderWidth: 1.5, borderColor: palette.line, backgroundColor: palette.surface, paddingHorizontal: 14, fontSize: 16, color: palette.ink },
  stepperWrap: { gap: 6, flex: 1, minWidth: 150 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 8, minHeight: 54 },
  stepBtn: { width: 44, height: 44, borderRadius: 999, backgroundColor: palette.moonSoft, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: font.display, fontSize: 20, color: palette.ink },
  stepUnit: { fontFamily: font.bold, fontSize: 12, color: palette.inkSoft },
  sectionTitle: { ...type.title, color: palette.ink, marginTop: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDemo: { backgroundColor: palette.amberSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.deepDark },
  urgencyPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  urgencyText: { fontFamily: font.bold, fontSize: 14, letterSpacing: 0.4 },
  refreshBtn: { minWidth: 52, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  refreshWell: { width: 48, height: 48, borderRadius: 999, backgroundColor: 'rgba(255,253,248,0.8)', borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' },
  hubHeader: { paddingTop: 10, paddingBottom: 8 },
  dialWrap: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  dialCentre: { position: 'absolute', left: 0, right: 0, top: '56%', alignItems: 'center', paddingHorizontal: 24 },
  dialCentreText: { fontFamily: font.display, fontSize: 30, lineHeight: 34, color: palette.cream, textAlign: 'center' },
  dialCaption: { ...type.caption, color: '#DCEBEA', textAlign: 'center', marginTop: 2 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.moon },
});
