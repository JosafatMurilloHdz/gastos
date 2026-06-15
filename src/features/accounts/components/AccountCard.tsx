import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radii, spacing, typography } from '../../../theme';
import { formatCurrency, parseAmount } from '../../../utils/currency';
import { ACCOUNT_LABELS } from '../../../constants';
import { TransferSheet } from '../../../components/TransferSheet';
import type { Account, AccountType } from '../../../types/models';
import { AccountService } from '../../../services/AccountService';

export interface AccountCardProps {
  account: Account;
  onSaved: () => Promise<void>;
}

const TRANSFERS: Record<AccountType, Array<{ to: AccountType; label: string }>> = {
  EFECTIVO: [],
  TARJETA_DEBITO: [
    { to: 'AHORRO', label: 'Para ahorro' },
    { to: 'TARJETA_CREDITO', label: 'Pagar crédito' },
  ],
  TARJETA_CREDITO: [],
  AHORRO: [{ to: 'TARJETA_DEBITO', label: 'Mover a débito' }],
};

export function AccountCard({ account, onSaved }: AccountCardProps): React.JSX.Element {
  const [amount, setAmount] = useState('');
  const [concepto, setConcepto] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [sheetDestino, setSheetDestino] = useState<AccountType | null>(null);

  const isCredit = account.tipo === 'TARJETA_CREDITO';
  const isDebt = account.saldo < 0;
  const caption = isDebt ? 'Deuda actual' : 'Saldo actual';
  const balanceColor = isDebt ? colors.danger : colors.accent;
  const inputLabel = isCredit ? 'Pagar deuda' : 'Agregar saldo';
  const buttonLabel = isCredit ? 'Pagar' : 'Agregar';
  const transfers = TRANSFERS[account.tipo] ?? [];

  function openTransferSheet(destino: AccountType) {
    setSheetDestino(destino);
    setSheetVisible(true);
  }

  async function handleDeposit() {
    const monto = parseAmount(amount);
    if (!Number.isFinite(monto) || monto <= 0) {
      Alert.alert('Monto inválido', 'Ingresa un monto mayor a 0');
      return;
    }
    setIsSaving(true);
    try {
      await AccountService.deposit(account.tipo, monto, concepto.trim() || null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setAmount('');
      setConcepto('');
      await onSaved();
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', err instanceof Error ? err.message : 'No se pudo registrar el movimiento');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleTransfer(monto: number) {
    if (!sheetDestino) return;
    await AccountService.transfer({ origenTipo: account.tipo, destinoTipo: sheetDestino, monto });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await onSaved();
  }

  return (
    <View>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.tipo}>{ACCOUNT_LABELS[account.tipo]}</Text>
            <Text style={styles.saldoCaption}>{caption}</Text>
          </View>
          <Text style={[styles.saldoActual, { color: balanceColor }]}>
            {formatCurrency(account.saldo)}
          </Text>
        </View>
        <Text style={styles.label}>{inputLabel}</Text>
        <TextInput
          value={concepto}
          onChangeText={setConcepto}
          placeholder="Concepto (ej. Nómina, Cambio)"
          placeholderTextColor={colors.textMuted}
          style={styles.conceptInput}
          editable={!isSaving}
        />
        <View style={styles.row}>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            editable={!isSaving}
          />
          <Pressable
            onPress={() => void handleDeposit()}
            disabled={isSaving}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, isSaving && styles.buttonDisabled]}
          >
            <Text style={styles.buttonText}>{isSaving ? '…' : buttonLabel}</Text>
          </Pressable>
        </View>
        {transfers.length > 0 ? (
          <View style={styles.transferRow}>
            {transfers.map((t) => (
              <Pressable
                key={t.to}
                onPress={() => openTransferSheet(t.to)}
                style={({ pressed }) => [styles.transferChip, pressed && styles.buttonPressed]}
              >
                <Text style={styles.transferText}>→ {t.label}</Text>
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
        onClose={() => setSheetVisible(false)}
        onConfirm={handleTransfer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  headerRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  tipo: { ...typography.title, color: colors.textPrimary },
  saldoCaption: { ...typography.caption, color: colors.textMuted, marginTop: spacing.xs },
  saldoActual: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  label: { ...typography.caption, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 },
  conceptInput: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  row: { flexDirection: 'row', gap: spacing.md },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flex: 1,
  },
  button: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { ...typography.button, color: colors.chipActiveText },
  buttonPressed: { opacity: 0.85 },
  buttonDisabled: { opacity: 0.4 },
  transferRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  transferChip: { backgroundColor: colors.surfaceAlt, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radii.pill },
  transferText: { ...typography.caption, color: colors.accent, fontWeight: '600' },
});
