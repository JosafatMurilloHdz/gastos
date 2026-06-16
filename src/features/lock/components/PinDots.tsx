import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../../../theme';

interface PinDotsProps {
  length: number;
  filled: number;
  error: boolean;
}

export function PinDots({ length, filled, error }: PinDotsProps): React.JSX.Element {
  return (
    <View style={styles.row}>
      {Array.from({ length }).map((_, i) => {
        const isFilled = i < filled;
        return (
          <View
            key={i}
            style={[
              styles.dot,
              isFilled && styles.dotFilled,
              error && styles.dotError,
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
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
    borderColor: colors.border,
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  dotError: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
});
