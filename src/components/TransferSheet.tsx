import React, { useEffect, useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme, radii, spacing, typography } from '../theme';
import { useSheetSpring } from '../hooks/useSheetSpring';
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
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { translateY } = useSheetSpring(visible);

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
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={[s.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={s.flex}
        >
          <Animated.View style={{ transform: [{ translateY }] }}>
          <Pressable style={[s.sheet, { backgroundColor: colors.surface }]} onPress={(e) => e.stopPropagation()}>
            <View style={[s.handle, { backgroundColor: colors.border }]} />
            <Text style={[s.title, { color: colors.textPrimary }]}>
              Transferir a {ACCOUNT_LABELS[destinoTipo]}
            </Text>
            <Text style={[s.subtitle, { color: colors.textSecondary }]}>
              Desde {ACCOUNT_LABELS[origenTipo]}
            </Text>
            <Text style={[s.saldo, { color: colors.textMuted }]}>
              Saldo disponible: {formatCurrency(origenSaldo)}
            </Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.textMuted}
              style={[s.input, { color: colors.textPrimary, backgroundColor: colors.inputBg }]}
              autoFocus
              editable={!isLoading}
            />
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
                onPress={() => void handleConfirm()}
                disabled={isLoading}
                style={({ pressed }) => [
                  s.confirmButton,
                  { backgroundColor: colors.accent },
                  pressed && s.pressed,
                  isLoading && s.disabled,
                ]}
              >
                <Text style={[s.confirmText, { color: colors.chipActiveText }]}>
                  {isLoading ? '…' : 'Confirmar'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
          </Animated.View>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { flex: 1 },
  sheet: {
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.title,
  },
  subtitle: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  saldo: {
    ...typography.body,
  },
  input: {
    ...typography.body,
    fontSize: 28,
    fontWeight: '700',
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
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  cancelText: {
    ...typography.button,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  confirmText: {
    ...typography.button,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
});
