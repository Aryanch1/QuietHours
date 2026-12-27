# QuietHours design notes

Identity: "the household moon dial". Deep teal-night #0C2B2E with
warm amber #F2B544 on soft moon cream, Fraunces display serif
(700/800), a circular moon-arc dial hero showing tonight's block,
and a labeled bottom dock (Home, Plan, History, Profile). Cards at
30px radius, two-layer glass (outer background and shadow, inner
overflow-hidden BlurView), spring press scale 0.95 with haptics,
crescent moon filling with amber light as the pull-to-refresh
motif (header refresh button on web). Breakpoints at 600, 840
(two-pane), and 1280.

Distinctness vs SwapWindow (the previous app): plum and coral
became teal-night and amber; Archivo became Fraunces; the calendar
ribbon hero became a circular moon-arc dial; top segmented tabs
became a labeled bottom dock; gift cards became moon-pinned block
cards. No home-screen structure, navigation chrome, or display
font is shared.

## Per-screen quality and distinctness

- Welcome: moon mark, Fraunces headline "Phones down, together.",
  four account options as full pills. Premium: bold display type,
  one theme color, generous whitespace. Distinct: night and amber
  palette with a crescent mark, nothing like a deadline ribbon.
- Home: moon dial hero in a glass card with tonight's clock time
  at the centre, streak and minutes as big Fraunces numbers with
  quiet labels, coming-up block cards below. Premium: data hero,
  layered glass, restraint. Distinct: circular dial, no photo
  hero, no timeline rail.
- Plan: glass form card with pill selectors for start time,
  duration, and ritual ideas, then the block list with phase
  pills. Premium: circular and pill micro-components, filled
  selected states. Distinct: ritual chips and moon phase pills.
- Coach: tonight summary, kind selector chips, result card with
  LIVE or DEMO badge and tips, question box. Premium: clear single
  primary action, animated loading dots. Distinct: invite and
  gentle restart kinds fit the household subject.
- History: streak as a big number, all blocks with phase pills,
  past plans with a Show action that highlights the block in place.
  Premium: big number, small quiet label. Distinct: streak-first
  layout.
- Profile (settings): account card or guest card, profile editing,
  demo block controls, history clearing, help and about with the
  version read from app config. Distinct: labeled Profile in the
  dock instead of a settings tab.
- Help: question cards and the no-medical-claims note.

## Flow and motion

Welcome gate on every open for signed-out, non-guest users; guest
mode lasts one visit. Dock switches Home, Plan, History, Profile;
Coach and Help open from Home, Plan, and Profile. Cards rise with
a stagger, chips pop on selection, buttons compress with a spring
and haptic tap, the crescent fills while refreshing, and saved
blocks confirm in place with a notice. Empty states always name
the next step.
