import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, radii, spacing, typography } from '../theme';
import { ACCOUNT_LABELS } from '../constants';
import { formatCurrency, parseAmount } from '../utils/currency';
import type { AccountType } from '../types/models';

export interface TransferSheetProps {
  visible: boolean;
  origenTipo: AccountType;
  destinoTipo: AccountType | null;
  origenSaldo: number;
  onClose: () => void;
  onConfirm: (monto: number) => Promise<void>;
}

export function TransferSheet({
  visible,
  origenTipo,
  destinoTipo,
  origenSaldo,
  onClose,
  onConfirm,
}: TransferSheetProps): React.JSX.Element {
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) setAmount('');
  }, [visible]);

  async function handleConfirm() {
    if (!destinoTipo) return;
    const monto = parseAmount(amount);
    if (!Number.isFinite(monto) || monto <= 0) {
      Alert.alert('Monto inválido', 'Ingresa un monto mayor a 0');
      return;
    }
    setIsLoading(true);
    try {
      await onConfirm(monto);
      onClose();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo transferir',
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (!destinoTipo) {
    return <View />;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.handle} />
            <Text style={styles.title}>
              Transferir a {ACCOUNT_LABELS[destinoTipo]}
            </Text>
            <Text style={styles.subtitle}>
              Desde {ACCOUNT_LABELS[origenTipo]}
            </Text>
            <Text style={styles.saldo}>
              Saldo disponible: {formatCurrency(origenSaldo)}
            </Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoFocus
              editable={!isLoading}
            />
            <View style={styles.actions}>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={() => void handleConfirm()}
                disabled={isLoading}
                style={({ pressed }) => [
                  styles.confirmButton,
                  pressed && styles.pressed,
                  isLoading && styles.disabled,
                ]}
              >
                <Text style={styles.confirmText}>
                  {isLoading ? '…' : 'Confirmar'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  saldo: {
    ...typography.body,
    color: colors.textMuted,
  },
  input: {
    ...typography.body,
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  cancelText: {
    ...typography.button,
    color: colors.textPrimary,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: colors.accent,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  confirmText: {
    ...typography.button,
    color: colors.chipActiveText,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
});
