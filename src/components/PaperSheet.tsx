import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '@/lib/theme';

type PaperSheetProps = PropsWithChildren<{
  lineCount?: number;
  style?: StyleProp<ViewStyle>;
  header?: ReactNode;
}>;

/**
 * The ruled-paper surface. Lines are decorative and non-interactive; content sits on
 * top with matching line height (30px) so text rests on the rules.
 */
export function PaperSheet({ children, lineCount = 16, style, header }: PaperSheetProps) {
  const safeLineCount = Math.max(6, Math.min(lineCount, 120));

  return (
    <View style={[styles.sheet, style]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {Array.from({ length: safeLineCount }).map((_, index) => (
          <View key={index} style={[styles.rule, { top: 46 + index * 30 }]} />
        ))}
        <View style={styles.marginRule} />
      </View>
      {header}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.paperElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    overflow: 'hidden',
    shadowColor: colors.ink,
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 1,
  },
  rule: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: colors.rule,
  },
  marginRule: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 46,
    width: 1,
    backgroundColor: colors.accentSoft,
  },
});
