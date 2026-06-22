import { useEffect, useRef } from 'react';
import { Animated, Dimensions } from 'react-native';

/**
 * Hook reutilizable para animar Sheets con efecto rebote (spring overshoot).
 *
 * Devuelve un `Animated.Value` para usar como `translateY` del sheet:
 * - Arranca en `SHEET_HIDDEN_OFFSET` (fuera de la pantalla por debajo).
 * - Cuando `visible` pasa a `true`, dispara `Animated.spring` hacia `0`
 *   con tension/friction calibradas para un overshoot natural ("rebote").
 * - Usa `useNativeDriver: true` para rendimiento óptimo.
 *
 * El consumidor debe envolver el contenido del sheet con:
 * ```tsx
 * <Animated.View style={{ transform: [{ translateY }] }}>
 *   {sheetContent}
 * </Animated.View>
 * ```
 *
 * El `<Modal>` contenedor debe usar `animationType="fade"` para que el
 * backdrop aparezca con fade; el sheet real pega el spring.
 */
const SHEET_HIDDEN_OFFSET = Dimensions.get('window').height;

export interface UseSheetSpringResult {
  translateY: Animated.Value;
}

export function useSheetSpring(visible: boolean): UseSheetSpringResult {
  const translateY = useRef(new Animated.Value(SHEET_HIDDEN_OFFSET)).current;

  useEffect(() => {
    if (visible) {
      // Reinicia posición oculta y dispara spring con rebote.
      translateY.setValue(SHEET_HIDDEN_OFFSET);
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 9,
        overshootClamping: false,
      }).start();
    }
  }, [visible, translateY]);

  return { translateY };
}