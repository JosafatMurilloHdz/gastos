import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme, radii, spacing, typography } from '../theme';
import { useSheetSpring } from '../hooks/useSheetSpring';
import { useAppLock } from '../hooks/useAppLock';
import { PinLockedError, PIN_LENGTH } from '../services/AuthService';
import { PinDots } from '../features/lock/components/PinDots';
import { PinPad } from '../features/lock/components/PinPad';

export interface PinConfirmModalProps {
  visible: boolean;
  /** Título en la parte superior del sheet. */
  title?: string;
  /** Mensaje opcional debajo del título. */
  message?: string;
  /** Etiqueta del botón cancelar. */
  cancelLabel?: string;
  /**
   * Callback invocado una vez que el PIN fue verificado correctamente.
   * El modal se cierra ANTES de invocar este callback.
   */
  onVerified: () => void | Promise<void>;
  onClose: () => void;
}

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  if (totalSec >= 60) {
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return sec > 0 ? `${min}m ${sec}s` : `${min}m`;
  }
  return `${totalSec}s`;
}

/**
 * Modal de confirmación por PIN (VUL-3).
 *
 * Se usa antes de cualquier acción destructiva que NO sea cambio de PIN ni
 * desactivación de bloqueo (esos ya tienen su flujo en `LockSetupGate` /
 * `SecuritySettingsScreen`).
 *
 * Comportamiento:
 * - Si NO hay PIN configurado (estado `noPin` de `useAppLock`), se cierra
 *   sin verificar (la app asume que el dispositivo no usa PIN; consistente
 *   con el resto de la superficie donde `noPin` no requiere auth).
 * - Si hay PIN, exige `PIN_LENGTH` dígitos. Llama a `AuthService.verifyPin`
 *   internamente para aprovechar el rate-limiting de VUL-1.
 * - Si el lockout está activo (VUL-1), muestra countdown y deshabilita el
 *   `PinPad`.
 * - Si el PIN es correcto, cierra el modal y llama a `onVerified`.
 *
 * Decisión: NO se hace `verifyPin` desde el caller porque queremos que el
 * rate-limiting de VUL-1 se aplique de forma transparente (el provider
 * expone `lockout` que se actualiza tras cada intento).
 */
export function PinConfirmModal({
  visible,
  title = 'Confirma tu PIN',
  message,
  cancelLabel = 'Cancelar',
  onVerified,
  onClose,
}: PinConfirmModalProps): React.JSX.Element {
  const { colors } = useTheme();
  const { status, lockout, refreshLockout, unlockWithPin } = useAppLock();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const shake = useRef(new Animated.Value(0)).current;
  const { translateY } = useSheetSpring(visible);

  useEffect(() => {
    if (visible) {
      setPin('');
      setError(false);
      setIsVerifying(false);
    }
  }, [visible]);

  // Sin PIN configurado: cerrar el modal automáticamente para no bloquear
  // al usuario (consistente con VUL-3 §4 de la spec).
  useEffect(() => {
    if (visible && status === 'noPin') {
      onClose();
    }
  }, [visible, status, onClose]);

  function triggerError() {
    setError(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start(() => {
      setError(false);
      setPin('');
    });
  }

  function handleDigit(digit: string) {
    if (isVerifying || error || lockout.locked) return;
    if (pin.length >= PIN_LENGTH) return;
    setPin((current) => current + digit);
  }

  function handleDelete() {
    if (isVerifying || error || lockout.locked) return;
    setPin((current) => current.slice(0, -1));
  }

  // Ticker del countdown: dispara un re-render cada 1s mientras el lockout
  // esté activo. Al llegar a 0, refresca el provider para liberar el pad.
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!lockout.locked) return;
    const id = setInterval(() => {
      if (lockout.remainingMs <= 1000) {
        void refreshLockout();
      }
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [lockout.locked, lockout.remainingMs, refreshLockout]);

  // Cuando el PIN está completo, verificar.
  useEffect(() => {
    if (pin.length !== PIN_LENGTH || isVerifying || lockout.locked) return;
    setIsVerifying(true);
    (async () => {
      try {
        const ok = await unlockWithPin(pin);
        if (ok) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          onClose();
          // Llamar onVerified DESPUÉS de cerrar para evitar renders
          // intermedios donde el caller ya abrió otro sheet pero el modal
          // todavía está visible.
          void onVerified();
        } else {
          triggerError();
        }
      } catch (err) {
        if (err instanceof PinLockedError) {
          triggerError();
        } else {
          throw err;
        }
      } finally {
        setIsVerifying(false);
      }
    })();
  }, [pin, isVerifying, lockout.locked, unlockWithPin, onClose, onVerified]);

  const shakeTranslate = shake.interpolate({
    inputRange: [-1, 1],
    outputRange: [-10, 10],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[s.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={s.flex}
        >
          <Animated.View style={{ transform: [{ translateY }] }}>
            <Pressable
              style={[s.sheet, { backgroundColor: colors.surface }]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={[s.handle, { backgroundColor: colors.border }]} />
              <Text style={[s.title, { color: colors.textPrimary }]}>{title}</Text>
              {message ? (
                <Text style={[s.message, { color: colors.textSecondary }]}>
                  {message}
                </Text>
              ) : null}

              <Animated.View
                style={[
                  s.dotsWrap,
                  { transform: [{ translateX: shakeTranslate }] },
                ]}
              >
                <PinDots length={PIN_LENGTH} filled={pin.length} error={error} />
                {lockout.locked ? (
                  <Text style={[s.lockoutText, { color: colors.danger }]}>
                    Bloqueado. Espera {formatRemaining(lockout.remainingMs)}.
                  </Text>
                ) : error ? (
                  <Text style={[s.errorText, { color: colors.danger }]}>
                    PIN incorrecto
                  </Text>
                ) : lockout.attempts > 0 ? (
                  <Text style={[s.hint, { color: colors.textMuted }]}>
                    {lockout.attemptsRemaining} intento{lockout.attemptsRemaining === 1 ? '' : 's'} antes del bloqueo
                  </Text>
                ) : (
                  <Text style={[s.hint, { color: colors.textMuted }]}>
                    Ingresa tu PIN
                  </Text>
                )}
              </Animated.View>

              <View style={s.padWrap}>
                <PinPad
                  onDigit={handleDigit}
                  onDelete={handleDelete}
                  showBiometric={false}
                  disabled={isVerifying || lockout.locked}
                />
              </View>

              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel={cancelLabel}
                style={({ pressed }) => [
                  s.cancelButton,
                  { backgroundColor: colors.surfaceAlt },
                  pressed && s.pressed,
                ]}
              >
                <Text style={[s.cancelText, { color: colors.textPrimary }]}>
                  {cancelLabel}
                </Text>
              </Pressable>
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
    maxHeight: '95%',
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
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    textAlign: 'center',
  },
  dotsWrap: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  padWrap: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  cancelButton: {
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  cancelText: {
    ...typography.button,
  },
  pressed: { opacity: 0.85 },
  errorText: {
    ...typography.caption,
    fontWeight: '600',
  },
  lockoutText: {
    ...typography.caption,
    fontWeight: '700',
  },
  hint: {
    ...typography.caption,
  },
});
