import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { CatalogItem } from './components/CatalogItem';
import { useCatalog } from '../../hooks/useCatalog';
import { CatalogService } from '../../services/CatalogService';
import { colors, radii, spacing, typography } from '../../theme';
import { parseAmount } from '../../utils/currency';
import type { RootTabParamList } from '../../navigation/types';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Catalogo'>;

export function CatalogScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { catalog, refresh } = useCatalog();
  const [nombre, setNombre] = useState('');
  const [monto, setMonto] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleAdd() {
    const trimmed = nombre.trim();
    if (trimmed.length === 0) {
      Alert.alert('Nombre requerido', 'Ingresa un nombre para el concepto');
      return;
    }
    const montoNum = parseAmount(monto);
    if (!Number.isFinite(montoNum) || montoNum <= 0) {
      Alert.alert('Monto inválido', 'Ingresa un monto mayor a 0');
      return;
    }
    setIsSaving(true);
    try {
      await CatalogService.create(trimmed, montoNum);
      setNombre('');
      setMonto('');
      await refresh();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo agregar',
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdateMonto(id: string, nuevoMonto: number) {
    try {
      await CatalogService.updateMonto(id, nuevoMonto);
      await refresh();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo actualizar',
      );
    }
  }

  function handleDelete(id: string) {
    Alert.alert(
      'Eliminar concepto',
      '¿Eliminar este concepto del catálogo? Los gastos ya registrados no se verán afectados.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await CatalogService.remove(id);
              await refresh();
            } catch (err) {
              Alert.alert(
                'Error',
                err instanceof Error
                  ? err.message
                  : 'No se pudo eliminar',
              );
            }
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <Header
        title="Catálogo"
        onBack={() => navigation.navigate('Inicio')}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>¿Cómo funciona?</Text>
          <Text style={styles.infoText}>
            Define conceptos fijos con un monto sugerido. Al registrar un gasto
            desde el catálogo, el monto se pre-rellena pero puedes modificarlo.
            Los gastos ya registrados mantienen su monto original aunque luego
            cambies el catálogo.
          </Text>
        </View>

        <View style={styles.addCard}>
          <Text style={styles.label}>Agregar concepto</Text>
          <TextInput
            value={nombre}
            onChangeText={setNombre}
            placeholder="Nombre (ej. Camión, Café)"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            editable={!isSaving}
          />
          <View style={styles.row}>
            <TextInput
              value={monto}
              onChangeText={setMonto}
              placeholder="Monto sugerido"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
              style={[styles.input, { flex: 1 }]}
              editable={!isSaving}
            />
            <Pressable
              onPress={handleAdd}
              disabled={isSaving}
              style={({ pressed }) => [
                styles.addButton,
                pressed && styles.pressed,
                isSaving && styles.disabled,
              ]}
            >
              <Text style={styles.addButtonText}>
                {isSaving ? '…' : 'Agregar'}
              </Text>
            </Pressable>
          </View>
        </View>

        {catalog.length === 0 ? (
          <Text style={styles.empty}>
            Aún no hay conceptos. Agrega el primero arriba.
          </Text>
        ) : (
          catalog.map((item) => (
            <CatalogItem
              key={item.id}
              item={item}
              onUpdateMonto={handleUpdateMonto}
              onDelete={handleDelete}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  infoTitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  infoText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  addCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    ...typography.button,
    color: colors.chipActiveText,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
  empty: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
});
