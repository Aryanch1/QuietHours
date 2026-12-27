import { useWindowDimensions } from 'react-native';
/**
 * QuietHours design tokens.
 * Identity: "the household moon dial". Deep teal-night #0C2B2E with
 * warm amber #F2B544 on soft moon cream, Fraunces display serif, a
 * circular moon-arc dial hero for tonight's block, and a labeled
 * bottom dock (Home, Plan, History, Profile). Deliberately unlike
 * SwapWindow (plum and coral, Archivo, calendar ribbon, top
 * segmented tabs).
 */
export const palette = {
  deep: '#0C2B2E', deepDark: '#071E20', deepSoft: '#DCEBEA',
  ember: '#F2B544', emberDeep: '#9A6B14', emberSoft: '#FBEED3',
  amber: '#F2B544', amberDeep: '#9A6B14', amberSoft: '#FBEED3',
  clay: '#1B4A4E', claySoft: '#DCEBEA',
  ground: '#FBF6EA', groundDeep: '#F3EAD3',
  surface: '#FFFDF7', surfaceSoft: '#F7EFDB',
  ink: '#0C2B2E', inkSoft: '#3E5C5E', inkLight: '#7C9391',
  body: '#24484B', muted: '#D8E4DE', line: 'rgba(12, 43, 46, 0.16)',
  ok: '#1E7A4C', okSoft: '#DDF0E4', warn: '#9A6B14', warnSoft: '#FBEED3',
  error: '#B3261E', errorSoft: '#FBE3E0', success: '#1E7A4C', successSoft: '#DDF0E4',
  glass: 'rgba(255, 253, 247, 0.86)', glassStrong: 'rgba(255, 253, 247, 0.97)',
  night: '#0C2B2E', nightDark: '#071E20', nightSoft: '#DCEBEA',
  moon: '#F2B544', moonDeep: '#9A6B14', moonSoft: '#FBEED3',
  cream: '#FBF6EA', star: '#F2B544',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 30, sheet: 38, pill: 999, input: 16 } as const;
export const font = { display: 'Fraunces_800ExtraBold', displayHeavy: 'Fraunces_800ExtraBold', bold: 'Fraunces_700Bold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 41, letterSpacing: -0.3 },
  displayWide: { fontFamily: font.display, fontSize: 50, lineHeight: 56, letterSpacing: -0.4 },
  dialNumber: { fontFamily: font.display, fontSize: 64, lineHeight: 68, letterSpacing: -1 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 29, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#0C2B2E', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 22, elevation: 6 },
  glow: { shadowColor: '#F2B544', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#0C2B2E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; rail: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints cover 360/390/430 phones, 600 foldable folded, 840 tablet/unfolded (two pane), 1024 and 1440 desktop. Labeled bottom dock at every size. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, rail: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 680, pad: 24, columns: 4, twoPane: false, rail: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1020, pad: 30, columns: 4, twoPane: true, rail: false, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1160, pad: 36, columns: 4, twoPane: true, rail: false, display: type.displayWide };
}
