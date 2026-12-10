'use strict';

const fs = require('fs');
const path = require('path');
const {
  withAndroidManifest,
  withDangerousMod,
  AndroidConfig,
  createRunOncePlugin,
} = require('expo/config-plugins');

const OTA_PERMISSIONS = [
  'android.permission.INTERNET',
  'android.permission.ACCESS_NETWORK_STATE',
  'android.permission.REQUEST_INSTALL_PACKAGES',
];

const OTA_FILE_PATHS_XML = `<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <cache-path name="ota_updates" path="ota_updates/" />
</paths>
`;

/**
 * Plugin custom de Expo para el actualizador OTA vía GitHub Releases:
 * 1. Declara los permisos Android necesarios (INTERNET, ACCESS_NETWORK_STATE,
 *    REQUEST_INSTALL_PACKAGES).
 * 2. Fuerza `android:usesCleartextTraffic="false"` para exigir HTTPS.
 * 3. Registra un `FileProvider` dedicado (`${applicationId}.ota_fileprovider`)
 *    que evita colisiones con el FileProvider interno de `expo-sharing`.
 * 4. Genera `android/app/src/main/res/xml/ota_file_paths.xml` exponiendo
 *    únicamente el subdirectorio `cache/ota_updates/`.
 */
function withApkUpdater(config) {
  config = withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults;

    const existingPerms = new Set(
      (manifest.manifest['uses-permission'] || [])
        .map((p) => p?.$?.['android:name'])
        .filter(Boolean),
    );
    for (const permission of OTA_PERMISSIONS) {
      if (!existingPerms.has(permission)) {
        AndroidConfig.Permissions.addPermission(manifest, permission);
      }
    }

    const mainApplication = manifest.manifest.application?.[0];
    if (!mainApplication) {
      throw new Error(
        'withApkUpdater: no se encontró el elemento <application> en AndroidManifest.xml',
      );
    }

    mainApplication.$['android:usesCleartextTraffic'] = 'false';

    if (!Array.isArray(mainApplication.provider)) {
      mainApplication.provider = [];
    }

    const authority = '${applicationId}.ota_fileprovider';
    const existingProvider = mainApplication.provider.find(
      (p) => p.$?.['android:authorities'] === authority,
    );

    if (!existingProvider) {
      mainApplication.provider.push({
        $: {
          'android:name': 'androidx.core.content.FileProvider',
          'android:authorities': authority,
          'android:exported': 'false',
          'android:grantUriPermissions': 'true',
        },
        'meta-data': [
          {
            $: {
              'android:name': 'android.support.FILE_PROVIDER_PATHS',
              'android:resource': '@xml/ota_file_paths',
            },
          },
        ],
      });
    }

    return modConfig;
  });

  config = withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const xmlDir = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'res',
        'xml',
      );
      fs.mkdirSync(xmlDir, { recursive: true });
      fs.writeFileSync(
        path.join(xmlDir, 'ota_file_paths.xml'),
        OTA_FILE_PATHS_XML,
        'utf8',
      );
      return modConfig;
    },
  ]);

  return config;
}

module.exports = createRunOncePlugin(withApkUpdater, 'withApkUpdater', '1.0.0');
