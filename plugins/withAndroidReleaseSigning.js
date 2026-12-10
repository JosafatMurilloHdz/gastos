'use strict';

const { withAppBuildGradle, createRunOncePlugin } = require('expo/config-plugins');

const KEYSTORE_LOADER_MARKER = '// GASTOS_RELEASE_SIGNING_CONFIG';
const RELEASE_GUARD_MARKER = '// GASTOS_RELEASE_SIGNING_GUARD';

const KEYSTORE_LOADER_SNIPPET = `
${KEYSTORE_LOADER_MARKER}
def gastosKeystoreProperties = new Properties()
def gastosKeystorePropertiesFile = rootProject.file("key.properties")
if (gastosKeystorePropertiesFile.exists()) {
    gastosKeystorePropertiesFile.withInputStream { gastosKeystoreProperties.load(it) }
}
`;

const RELEASE_SIGNING_BLOCK_MARKER = '// GASTOS_RELEASE_SIGNING_BLOCK';

const RELEASE_SIGNING_CONFIG_SNIPPET = `
        ${RELEASE_SIGNING_BLOCK_MARKER}
        release {
            def storeFilePath = gastosKeystoreProperties.getProperty("storeFile")
            if (storeFilePath) {
                storeFile file(storeFilePath)
                storePassword gastosKeystoreProperties.getProperty("storePassword")
                keyAlias gastosKeystoreProperties.getProperty("keyAlias")
                keyPassword gastosKeystoreProperties.getProperty("keyPassword")
            }
        }`;

const RELEASE_GUARD_SNIPPET = `
${RELEASE_GUARD_MARKER}
gradle.taskGraph.whenReady { taskGraph ->
    def isReleaseTask = taskGraph.allTasks.any { task ->
        task.name.toLowerCase().contains("release") &&
            (task.name.startsWith("assemble") ||
                task.name.startsWith("bundle") ||
                task.name.startsWith("package"))
    }
    def requireReleaseSigning =
        System.getenv("CI") == "true" || project.hasProperty("requireReleaseSigning")
    if (isReleaseTask && requireReleaseSigning && !gastosKeystoreProperties.getProperty("storeFile")) {
        throw new GradleException(
            "Falta android/key.properties con storeFile para compilar una versión release. " +
            "No se permite firmar releases de CI con la clave debug para evitar romper las actualizaciones OTA."
        )
    }
}
`;

/**
 * Plugin custom de Expo: configura la firma de producción en `android/app/build.gradle`
 * leyendo `android/key.properties` (igual que `Lua`), con una guarda que impide
 * publicar releases en CI firmados accidentalmente con `debug.keystore`.
 *
 * En compilaciones locales sin `android/key.properties`, mantiene fallback a `debug`
 * salvo que se pase `-PrequireReleaseSigning=true` o `CI=true`.
 */
function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;

    if (!contents.includes(KEYSTORE_LOADER_MARKER)) {
      const androidBlockRegex = /^android\s*\{/m;
      if (!androidBlockRegex.test(contents)) {
        throw new Error(
          'withAndroidReleaseSigning: no se encontró el bloque `android {` en android/app/build.gradle',
        );
      }
      contents = contents.replace(
        androidBlockRegex,
        `${KEYSTORE_LOADER_SNIPPET}\nandroid {`,
      );
    }

    if (!contents.includes(KEYSTORE_LOADER_MARKER)) {
      throw new Error(
        'withAndroidReleaseSigning: falló la inyección del cargador de key.properties',
      );
    }

    // Añadir signingConfigs.release justo después de signingConfigs.debug { ... }
    if (!contents.includes(RELEASE_SIGNING_BLOCK_MARKER)) {
      const debugSigningRegex = /(signingConfigs\s*\{\s*debug\s*\{[\s\S]*?\})/;
      if (!debugSigningRegex.test(contents)) {
        throw new Error(
          'withAndroidReleaseSigning: no se encontró `signingConfigs.debug` en android/app/build.gradle',
        );
      }
      contents = contents.replace(
        debugSigningRegex,
        `$1${RELEASE_SIGNING_CONFIG_SNIPPET}`,
      );
    }

    // En buildTypes.release, usar signingConfigs.release cuando exista key.properties
    const releaseBuildTypeRegex =
      /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/;
    if (releaseBuildTypeRegex.test(contents)) {
      contents = contents.replace(
        releaseBuildTypeRegex,
        '$1signingConfig (gastosKeystoreProperties.getProperty("storeFile") ? signingConfigs.release : signingConfigs.debug)',
      );
    }

    if (!contents.includes(RELEASE_GUARD_MARKER)) {
      contents = `${contents.trimEnd()}\n${RELEASE_GUARD_SNIPPET}`;
    }

    modConfig.modResults.contents = contents;
    return modConfig;
  });
}

module.exports = createRunOncePlugin(
  withAndroidReleaseSigning,
  'withAndroidReleaseSigning',
  '1.0.0',
);
