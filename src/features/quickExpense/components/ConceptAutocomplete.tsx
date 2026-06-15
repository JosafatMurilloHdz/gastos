import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../../theme';
import { useConceptSuggestions } from '../../../hooks/useConceptSuggestions';
import { useCatalog } from '../../../hooks/useCatalog';
import { formatCurrency } from '../../../utils/currency';
import type { CatalogoConcepto } from '../../../types/models';

export interface ConceptAutocompleteProps {
  value: string;
  onChange: (next: string) => void;
  onCommit: () => void;
  onSelectCatalogItem?: (monto: number) => void;
}

function filterCatalog(
  catalog: CatalogoConcepto[],
  search: string,
): CatalogoConcepto[] {
  if (!search.trim()) return catalog.slice(0, 4);
  const needle = search.trim().toLowerCase();
  return catalog
    .filter(
      (c) => c.activo === 1 && c.nombre.toLowerCase().includes(needle),
    )
    .slice(0, 4);
}

export function ConceptAutocomplete({
  value,
  onChange,
  onCommit,
  onSelectCatalogItem,
}: ConceptAutocompleteProps): React.JSX.Element {
  const { catalog } = useCatalog();
  const dynamic = useConceptSuggestions(value, 5);
  const filteredCatalog = filterCatalog(catalog, value);

  return (
    <View>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="Concepto (ej. Café, Camión…)"
        placeholderTextColor={colors.textMuted}
        returnKeyType="done"
        onSubmitEditing={onCommit}
        style={styles.input}
      />

      {filteredCatalog.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Catálogo</Text>
          <View style={styles.chipRow}>
            {filteredCatalog.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  onChange(item.nombre);
                  onSelectCatalogItem?.(item.montoSugerido);
                  onCommit();
                }}
                style={({ pressed }) => [
                  styles.catalogChip,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.catalogChipName}>{item.nombre}</Text>
                <Text style={styles.catalogChipPrice}>
                  {formatCurrency(item.montoSugerido)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {dynamic.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Usados antes</Text>
          <View style={styles.chipRow}>
            {dynamic.map((s) => (
              <Pressable
                key={s.id}
                onPress={() => {
                  onChange(s.nombre);
                  onCommit();
                }}
                style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
              >
                <Text style={styles.chipText}>{s.nombre}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  section: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  catalogChip: {
    backgroundColor: colors.accentMuted,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  catalogChipName: {
    ...typography.caption,
    color: colors.textPrimary,
    textTransform: 'capitalize',
    fontWeight: '600',
  },
  catalogChipPrice: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '700',
  },
  chip: {
    backgroundColor: colors.chipBg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
  },
  chipText: {
    ...typography.caption,
    color: colors.textPrimary,
    textTransform: 'capitalize',
  },
  pressed: { opacity: 0.7 },
});
