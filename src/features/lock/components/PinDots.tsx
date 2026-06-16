import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme, radii, spacing } from '../../../theme';

interface PinDotsProps {
  length: number;
  filled: number;
  error: boolean;
}

export function PinDots({ length, filled, error }: PinDotsProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <View style={s.row}>
      {Array.from({ length }).map((_, i) => {
        const isFilled = i < filled;
        return (
          <View
            key={i}
            style={[
              s.dot,
              { borderColor: colors.border },
              isFilled && { backgroundColor: colors.accent, borderColor: colors.accent },
              error && { backgroundColor: colors.danger, borderColor: colors.danger },
            ]}
          />
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: radii.pill,
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
});
