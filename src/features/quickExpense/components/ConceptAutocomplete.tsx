import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme, radii, spacing, typography } from '../../../theme';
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
  const { colors } = useTheme();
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
        style={[s.input, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
      />

      {filteredCatalog.length > 0 ? (
        <View style={s.section}>
          <Text style={[s.sectionLabel, { color: colors.textMuted }]}>Catálogo</Text>
          <View style={s.chipRow}>
            {filteredCatalog.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  onChange(item.nombre);
                  onSelectCatalogItem?.(item.montoSugerido);
                  onCommit();
                }}
                accessibilityRole="button"
                accessibilityLabel={`Concepto del catálogo ${item.nombre}, monto sugerido ${formatCurrency(item.montoSugerido)}`}
                accessibilityHint="Rellena el concepto y el monto sugerido y continua al siguiente paso."
                style={({ pressed }) => [
                  s.catalogChip,
                  { backgroundColor: colors.accentMuted },
                  pressed && s.pressed,
                ]}
              >
                <Text style={[s.catalogChipName, { color: colors.textPrimary }]}>{item.nombre}</Text>
                <Text style={[s.catalogChipPrice, { color: colors.accent }]}>
                  {formatCurrency(item.montoSugerido)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {dynamic.length > 0 ? (
        <View style={s.section}>
          <Text style={[s.sectionLabel, { color: colors.textMuted }]}>Usados antes</Text>
          <View style={s.chipRow}>
            {dynamic.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  onChange(item.nombre);
                  onCommit();
                }}
                accessibilityRole="button"
                accessibilityLabel={`Concepto usado antes: ${item.nombre}`}
                accessibilityHint="Rellena el concepto y continua al siguiente paso."
                style={({ pressed }) => [
                  s.chip,
                  { backgroundColor: colors.chipBg },
                  pressed && s.pressed,
                ]}
              >
                <Text style={[s.chipText, { color: colors.textPrimary }]}>{item.nombre}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  input: {
    ...typography.body,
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
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  catalogChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  catalogChipName: {
    ...typography.caption,
    textTransform: 'capitalize',
    fontWeight: '600',
  },
  catalogChipPrice: {
    ...typography.caption,
    fontWeight: '700',
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
  },
  chipText: {
    ...typography.caption,
    textTransform: 'capitalize',
  },
  pressed: { opacity: 0.7 },
});
