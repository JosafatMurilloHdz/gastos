import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { Sheet } from './Sheet';
import { ACCOUNT_LABELS } from '../constants';
import { AccountService } from '../services/AccountService';
import { parseAmount } from '../utils/currency';
import type { AccountType } from '../types/models';

export interface SetInitialBalancesSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function SetInitialBalancesSheet({
  visible,
  onClose,
}: SetInitialBalancesSheetProps): React.JSX.Element {
  const { colors } = useTheme();
  const [efectivo, setEfectivo] = useState('');
  const [debito, setDebito] = useState('');
  const [credito, setCredito] = useState('');
  const [creditoIsDebt, setCreditoIsDebt] = useState(true); // true = Deuda (-), false = Saldo a favor (+)
  const [ahorro, setAhorro] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      void (async () => {
        try {
          const accounts = await AccountService.getAllAccounts();
          accounts.forEach((acc) => {
            if (acc.tipo === 'EFECTIVO') setEfectivo(acc.saldo === 0 ? '' : String(acc.saldo));
            if (acc.tipo === 'TARJETA_DEBITO') setDebito(acc.saldo === 0 ? '' : String(acc.saldo));
            if (acc.tipo === 'AHORRO') setAhorro(acc.saldo === 0 ? '' : String(acc.saldo));
            if (acc.tipo === 'TARJETA_CREDITO') {
              if (acc.saldo < 0) {
                setCreditoIsDebt(true);
                setCredito(String(Math.abs(acc.saldo)));
              } else if (acc.saldo > 0) {
                setCreditoIsDebt(false);
                setCredito(String(acc.saldo));
              } else {
                setCreditoIsDebt(true);
                setCredito('');
              }
            }
          });
        } catch {
          // Fallback silencioso
        }
      })();
    }
  }, [visible]);

  async function handleSave() {
    setIsLoading(true);
    try {
      const valEfectivo = parseAmount(efectivo);
      const valDebito = parseAmount(debito);
      const valAhorro = parseAmount(ahorro);

      const rawCredito = parseAmount(credito);
      const valCredito = creditoIsDebt ? -Math.abs(rawCredito) : Math.abs(rawCredito);

      const balances: Record<AccountType, number> = {
        EFECTIVO: valEfectivo,
        TARJETA_DEBITO: valDebito,
        TARJETA_CREDITO: valCredito,
        AHORRO: valAhorro,
      };

      await AccountService.setInitialBalancesBatch(balances);
      onClose();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudieron guardar los saldos iniciales',
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose} maxHeight="90%">
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Text style={[s.title, { color: colors.textPrimary }]}>Saldos Iniciales de Cuentas</Text>
        <Text style={[s.subtitle, { color: colors.textSecondary }]}>
          Establece el saldo base con el que inicias en la app. No se registrará como ingreso ni gasto en el historial.
        </Text>

        {/* Efectivo */}
        <View style={s.fieldGroup}>
          <Text style={[s.label, { color: colors.textPrimary }]}>
            {ACCOUNT_LABELS.EFECTIVO}
          </Text>
          <TextInput
            value={efectivo}
            onChangeText={setEfectivo}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={colors.textMuted}
            style={[s.input, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
            editable={!isLoading}
          />
        </View>

        {/* Débito */}
        <View style={s.fieldGroup}>
          <Text style={[s.label, { color: colors.textPrimary }]}>
            {ACCOUNT_LABELS.TARJETA_DEBITO}
          </Text>
          <TextInput
            value={debito}
            onChangeText={setDebito}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={colors.textMuted}
            style={[s.input, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
            editable={!isLoading}
          />
        </View>

        {/* Tarjeta de Crédito */}
        <View style={s.fieldGroup}>
          <Text style={[s.label, { color: colors.textPrimary }]}>
            {ACCOUNT_LABELS.TARJETA_CREDITO}
          </Text>
          <View style={s.toggleRow}>
            <Pressable
              onPress={() => setCreditoIsDebt(true)}
              style={[
                s.toggleOption,
                { backgroundColor: colors.surfaceAlt },
                creditoIsDebt && { backgroundColor: colors.danger },
              ]}
            >
              <Text
                style={[
                  s.toggleText,
                  { color: colors.textSecondary },
                  creditoIsDebt && { color: '#FFFFFF', fontWeight: '700' },
                ]}
              >
                Deuda ($-)
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setCreditoIsDebt(false)}
              style={[
                s.toggleOption,
                { backgroundColor: colors.surfaceAlt },
                !creditoIsDebt && { backgroundColor: colors.accent },
              ]}
            >
              <Text
                style={[
                  s.toggleText,
                  { color: colors.textSecondary },
                  !creditoIsDebt && { color: colors.chipActiveText, fontWeight: '700' },
                ]}
              >
                Saldo a favor ($+)
              </Text>
            </Pressable>
          </View>
          <TextInput
            value={credito}
            onChangeText={setCredito}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={colors.textMuted}
            style={[s.input, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
            editable={!isLoading}
          />
        </View>

        {/* Ahorro */}
        <View style={s.fieldGroup}>
          <Text style={[s.label, { color: colors.textPrimary }]}>
            {ACCOUNT_LABELS.AHORRO}
          </Text>
          <TextInput
            value={ahorro}
            onChangeText={setAhorro}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={colors.textMuted}
            style={[s.input, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
            editable={!isLoading}
          />
        </View>

        {/* Acciones */}
        <View style={s.actions}>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              s.cancelButton,
              { backgroundColor: colors.surfaceAlt },
              pressed && s.pressed,
            ]}
          >
            <Text style={[s.cancelText, { color: colors.textPrimary }]}>Cancelar</Text>
          </Pressable>
          <Pressable
            onPress={() => void handleSave()}
            disabled={isLoading}
            style={({ pressed }) => [
              s.saveButton,
              { backgroundColor: colors.accent },
              pressed && s.pressed,
              isLoading && s.disabled,
            ]}
          >
            <Text style={[s.saveText, { color: colors.chipActiveText }]}>
              {isLoading ? 'Guardando…' : 'Guardar saldos'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </Sheet>
  );
}

const s = StyleSheet.create({
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  title: {
    ...typography.subtitle,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.caption,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
  },
  input: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    ...typography.body,
    fontSize: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  toggleOption: {
    flex: 1,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  toggleText: {
    ...typography.caption,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  cancelText: {
    ...typography.body,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  saveText: {
    ...typography.body,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
});
