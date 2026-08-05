import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme, radii, spacing, typography } from '../../../theme';
import { formatCurrency, parseAmount } from '../../../utils/currency';
import { ACCOUNT_LABELS } from '../../../constants';
import { TransferSheet } from '../../../components/TransferSheet';
import { getTransfersFrom } from '../../../domain/transferRules';
import type { Account, AccountType } from '../../../types/models';
import { AccountService } from '../../../services/AccountService';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';

export interface AccountCardProps {
  account: Account;
  accounts: Account[];
  onSaved: () => Promise<void>;
}

export function AccountCard({ account, accounts, onSaved }: AccountCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [concepto, setConcepto] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [sheetDestino, setSheetDestino] = useState<AccountType | null>(null);

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const isCredit = account.tipo === 'TARJETA_CREDITO';
  const isDebt = account.saldo < 0;
  const caption = isDebt ? 'Deuda actual' : 'Saldo actual';
  const balanceColor = isDebt ? colors.danger : colors.accent;
  const inputLabel = isCredit ? 'Pagar deuda' : 'Agregar saldo';
  const buttonLabel = isCredit ? 'Pagar' : 'Agregar';
  // MEJ-019: las reglas de transferencia ahora viven en
  // `domain/transferRules.ts` (fuente única de verdad). El service
  // también las consulta via `isTransferAllowed`.
  const transfers = getTransfersFrom(account.tipo);

  const destinoSaldo = sheetDestino 
    ? accounts.find(a => a.tipo === sheetDestino)?.saldo 
    : undefined;

  function openTransferSheet(destino: AccountType) {
    setSheetDestino(destino);
    setSheetVisible(true);
  }

  async function handleDeposit() {
    // BUG-020: guard contra doble-tap. El `disabled` del Pressable
    // depende del re-render después de `setIsSaving(true)`, pero
    // un doble-tap rapidísimo puede llegar antes del re-render
    // y disparar 2 depósitos. La verificación sincrónica de
    // `isSaving` cierra la ventana.
    if (isSaving) return;
    const monto = parseAmount(amount);
    if (!Number.isFinite(monto) || monto <= 0) {
      Alert.alert('Monto inválido', 'Ingresa un monto mayor a 0');
      return;
    }
    setIsSaving(true);
    try {
      await AccountService.deposit(account.tipo, monto, concepto.trim() || null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setAmount('');
      setConcepto('');
      await onSaved();
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      Alert.alert('Error', err instanceof Error ? err.message : 'No se pudo registrar el movimiento');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleTransfer(monto: number) {
    // BUG-020: misma defensa. La prop `onConfirm` se pasa al
    // `TransferSheet`; verificamos isSaving antes de iniciar.
    if (isSaving) return;
    if (!sheetDestino) return;
    setIsSaving(true);
    try {
      await AccountService.transfer({ origenTipo: account.tipo, destinoTipo: sheetDestino, monto });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      await onSaved();
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      Alert.alert('Error', err instanceof Error ? err.message : 'No se pudo registrar la transferencia');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View>
      <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Pressable 
          onPress={() => navigation.push('AccountDetail', { cuentaTipo: account.tipo })}
          style={({ pressed }) => [s.headerRow, pressed && s.buttonPressed]}
        >
          <View>
            <Text style={[s.tipo, { color: colors.textPrimary }]}>{ACCOUNT_LABELS[account.tipo]}</Text>
            <Text style={[s.saldoCaption, { color: colors.textMuted }]}>{caption}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[s.saldoActual, { color: balanceColor }]}>
              {formatCurrency(account.saldo)}
            </Text>
            <Text style={[s.drillDownText, { color: colors.accent }]}>Ver historial →</Text>
          </View>
        </Pressable>
        <Text style={[s.label, { color: colors.textSecondary }]}>{inputLabel}</Text>
        <TextInput
          value={concepto}
          onChangeText={setConcepto}
          placeholder="Concepto (ej. Nómina, Cambio)"
          placeholderTextColor={colors.textMuted}
          style={[s.conceptInput, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
          editable={!isSaving}
        />
        <View style={s.row}>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={colors.textMuted}
            style={[s.input, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
            editable={!isSaving}
          />
          <Pressable
            onPress={() => void handleDeposit()}
            disabled={isSaving}
            accessibilityRole="button"
            accessibilityLabel={`${buttonLabel} saldo a ${ACCOUNT_LABELS[account.tipo]}`}
            accessibilityState={{ disabled: isSaving }}
            style={({ pressed }) => [s.button, { backgroundColor: colors.accent }, pressed && s.buttonPressed, isSaving && s.buttonDisabled]}
          >
            <Text style={[s.buttonText, { color: colors.chipActiveText }]}>{isSaving ? '…' : buttonLabel}</Text>
          </Pressable>
        </View>
        {transfers.length > 0 ? (
          <View style={s.transferRow}>
            {transfers.map((t) => (
              <Pressable
                key={t.to}
                onPress={() => openTransferSheet(t.to)}
                accessibilityRole="button"
                accessibilityLabel={t.label}
                accessibilityHint="Abre el formulario de transferencia"
                style={({ pressed }) => [s.transferChip, { backgroundColor: colors.surfaceAlt }, pressed && s.buttonPressed]}
              >
                <Text style={[s.transferText, { color: colors.accent }]}>→ {t.label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
      <TransferSheet
        visible={sheetVisible}
        origenTipo={account.tipo}
        destinoTipo={sheetDestino}
        origenSaldo={account.saldo}
        destinoSaldo={destinoSaldo}
        onClose={() => setSheetVisible(false)}
        onConfirm={handleTransfer}
      />
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  headerRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  tipo: { ...typography.title },
  saldoCaption: { ...typography.caption, marginTop: spacing.xs },
  saldoActual: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  label: { ...typography.caption, textTransform: 'uppercase', letterSpacing: 1, fontWeight: '700' },
  conceptInput: {
    ...typography.body,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  row: { flexDirection: 'row', gap: spacing.md },
  input: {
    ...typography.body,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flex: 1,
  },
  button: {
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { ...typography.button },
  buttonPressed: { opacity: 0.85 },
  buttonDisabled: { opacity: 0.4 },
  drillDownText: { ...typography.caption, fontWeight: '600', marginTop: 2 },
  transferRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  transferChip: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radii.pill },
  transferText: { ...typography.caption, fontWeight: '600' },
});
