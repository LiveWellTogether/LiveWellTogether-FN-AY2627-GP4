# DV-61: mobile readability

This change increases shared small/helper text to 16 points and native dashboard reading text to at least 14 points. System font scaling remains enabled. Decorative information glyphs retain their small visual size inside 48-point buttons. Form fields and buttons have vertical padding rather than relying solely on minimum height.

The movement card uses a larger ring, with the goal outside it. Narrow containers and enlarged text use a vertical layout. Long or enlarged step counts move below the ring instead of shrinking. LiveWell Score also reflows, and enlarged score text moves outside its ring. Operating-system font scale is used for layout decisions only; React Native applies it to text, avoiding double scaling.

Automated validation: lint, TypeScript and unit tests, including ring layout decisions for four/six-digit counts, narrow containers and combined app/system font scales up to 300%. These tests do not measure native rendered glyphs.

## Native acceptance still required

- On a small iPhone and Android phone, test English and Chinese at default and 200% system text size, with Larger text and Simple mode on/off. Check Home, Progress, Calendar/check-in, profile, settings, authentication and bottom sheets for clipping, overlap and reachable controls.
- Check steps 128, 8,000, 12,345 and 100,000, plus scores 0, 100 and missing data. Confirm ring clearance on device.
- With VoiceOver/TalkBack, check focus order, metric names/values/goals, information buttons and sheet dismissal. Confirm the movement values are not announced twice.
- Check Reduced Motion, high contrast and colour-blind modes on device; verify meaning remains available through labels rather than colour alone.

DV-61 remains in progress until this broader native acceptance and team review are completed. No new translation keys or dependencies were added.

## Larger default text follow-up

All shared text and input fields now use a 15% larger baseline before Larger text/Simple mode and system font scaling. Dashboard labels have the same readable minimum on all platforms. Explicit ThemedText style overrides are included before scaling so customised labels also grow. Native tab labels use 14-point text. Decorative glyphs are excluded. Recheck the native acceptance matrix above with this baseline.
