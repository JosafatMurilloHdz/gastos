import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Header } from '../../components/Header';
import { FormField } from '../../components/FormField';
import { SmallButton } from '../../components/SmallButton';
import { ConfirmDeleteModal } from '../../components/ConfirmDeleteModal';
import { CatalogItem } from './components/CatalogItem';
import { useCatalog } from '../../hooks/useCatalog';
import { CatalogService } from '../../services/CatalogService';
import { useTheme, radii, spacing, typography } from '../../theme';
import { parseAmount } from '../../utils/currency';
import type { RootTabParamList } from '../../navigation/types';

type Nav = BottomTabNavigationProp<RootTabParamList, 'Catalogo'>;

export function CatalogScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { catalog, refresh } = useCatalog();
  const [nombre, setNombre] = useState('');
  const [monto, setMonto] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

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
    setDeleteTarget(id);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      await CatalogService.remove(deleteTarget);
      await refresh();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo eliminar',
      );
    }
  }

  async function handleReactivate(id: string) {
    try {
      await CatalogService.setActivo(id, true);
      await refresh();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo reactivar',
      );
    }
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <Header
        title="Catálogo"
        onBack={() => navigation.navigate('Inicio')}
      />
      <KeyboardAvoidingView
        style={s.flex}
        // UX-fix 2026-06-26: `behavior="height"` en Android
        // para que el ScrollView pueda reorganizarse sobre el
        // teclado cuando el usuario edita el form de nuevo
        // catálogo.
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          contentInsetAdjustmentBehavior="automatic"
        >
        <View style={[s.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[s.infoTitle, { color: colors.textSecondary }]}>¿Cómo funciona?</Text>
          <Text style={[s.infoText, { color: colors.textPrimary }]}>
            Define conceptos fijos con un monto sugerido. Al registrar un gasto
            desde el catálogo, el monto se pre-rellena pero puedes modificarlo.
            Los gastos ya registrados mantienen su monto original aunque luego
            cambies el catálogo.
          </Text>
        </View>

        <View style={[s.addCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[s.label, { color: colors.textSecondary }]}>Agregar concepto</Text>
          <FormField
            label="Nombre"
            value={nombre}
            onChangeText={setNombre}
            placeholder="Nombre (ej. Camión, Café)"
            editable={!isSaving}
          />
          <View style={s.row}>
            <FormField
              label="Monto sugerido"
              value={monto}
              onChangeText={setMonto}
              placeholder="0.00"
              keyboardType="decimal-pad"
              editable={!isSaving}
              style={{ flex: 1 }}
            />
            <SmallButton
              label="Agregar"
              onPress={handleAdd}
              variant="primary"
              disabled={isSaving}
              loading={isSaving}
              accessibilityHint="Crea el nuevo concepto en el catálogo"
              style={{ alignSelf: 'stretch' }}
            />
          </View>
        </View>

        {catalog.length === 0 ? (
          <Text style={[s.empty, { color: colors.textSecondary }]}>
            Aún no hay conceptos. Agrega el primero arriba.
          </Text>
        ) : (
          catalog.map((item) => (
            <CatalogItem
              key={item.id}
              item={item}
              onUpdateMonto={handleUpdateMonto}
              onDelete={handleDelete}
              onReactivate={handleReactivate}
            />
          ))
        )}
        </ScrollView>
      </KeyboardAvoidingView>
      <ConfirmDeleteModal
        visible={deleteTarget !== null}
        title="Eliminar concepto"
        message="¿Eliminar este concepto del catálogo? Los gastos ya registrados no se verán afectados."
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  infoCard: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
  },
  infoTitle: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  infoText: {
    ...typography.body,
  },
  addCard: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  label: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  input: {
    ...typography.body,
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
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    ...typography.button,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
  empty: {
    ...typography.body,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
});
