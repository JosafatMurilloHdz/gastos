'use strict';

const { withAndroidManifest, createRunOncePlugin } = require('expo/config-plugins');

/**
 * Plugin custom de Expo: deshabilita Android Auto Backup y remueve
 * las reglas de backup seguro inyectadas por `expo-secure-store`.
 *
 * Contexto (VUL-012):
 * - `expo-secure-store` requiere `android:allowBackup="true"` para
 *   que el SO pueda respaldar/restaurar las entradas del Keystore
 *   en migraciones de dispositivo. Lo activa por defecto vía
 *   `withAndroidManifest` en su config plugin.
 * - El problema: con `allowBackup="true"`, el SQLite de la app
 *   (con todos los datos financieros del usuario) también queda
 *   dentro del alcance del backup. Con `adb backup -f backup.ab
 *   com.gastos.app`, un atacante con acceso temporal al
 *   dispositivo extrae la DB completa en un archivo que se
 *   restaura en cualquier otro.
 * - Las reglas XML de secure-store (`secure_store_backup_rules.xml`,
 *   `secure_store_data_extraction_rules.xml`) sólo excluyen
 *   `sharedpref/SecureStore`, no el SQLite.
 *
 * Solución: este plugin corre DESPUÉS de `expo-secure-store` y
 * sobreescribe sus valores:
 *   - `android:allowBackup="false"`
 *   - remueve `android:fullBackupContent`
 *   - remueve `android:dataExtractionRules`
 *
 * Riesgo aceptado: la migración del Keystore entre dispositivos
 * vía Android Auto Backup queda deshabilitada. Para esta app
 * (offline-first, datos locales), el riesgo de filtración de
 * datos financieros via `adb backup` es mucho mayor que el
 * beneficio de la migración automática de SecureStore. Si en el
 * futuro se quiere restaurar esa capacidad, considerar VUL-012
 * opción 2 (custom backup rules que excluyan databases/files).
 */
function withAndroidDisableBackup(config) {
  return withAndroidManifest(config, (config) => {
    const mainApplication = config.modResults.manifest.application[0];
    if (!mainApplication) {
      throw new Error(
        'withAndroidDisableBackup: no se encontró el elemento <application> en AndroidManifest.xml',
      );
    }
    const attrs = mainApplication.$;
    // Forzar allowBackup="false" (override del default de Expo y de
    // expo-secure-store, que requiere true para su mecanismo de
    // respaldo de Keystore — incompatibles con offline-first).
    attrs['android:allowBackup'] = 'false';
    // Remover las referencias a los XML de secure-store. Asignamos
    // `undefined` en lugar de `delete` porque xml2js (que Expo usa
    // internamente) tiene comportamiento inconsistente con `delete`
    // sobre el objeto `$` de atributos — la reasignación a
    // `undefined` sí se refleja en la serialización final.
    if ('android:fullBackupContent' in attrs) {
      attrs['android:fullBackupContent'] = undefined;
    }
    if ('android:dataExtractionRules' in attrs) {
      attrs['android:dataExtractionRules'] = undefined;
    }
    return config;
  });
}

module.exports = createRunOncePlugin(
  withAndroidDisableBackup,
  'withAndroidDisableBackup',
  '1.0.0',
);
